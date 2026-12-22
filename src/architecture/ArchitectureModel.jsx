import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useLoader, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const MODEL_URL = '/assets/models/NOMA-FINAL.optimized.glb'
const SITE_GROUND_NAME = 'Landscape | continuous dark earth datum'
const GLAZING_MATERIAL_NAME = 'Low-iron glazing | warm neutral'
const GROUND_LEVEL = -0.34
const FLOOR_SPREAD = 1.1
const DETAIL_MAPS = [
  'map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap',
  'emissiveMap', 'bumpMap', 'alphaMap', 'transmissionMap', 'thicknessMap',
]
const HIDDEN_SOURCE_ASSETS = new Set([
  'potted_plant_02_dirt',
  'potted_plant_02_leaves',
  'potted_plant_02_pot',
  'tree_small_02_LOD0',
])

const MODEL_FLOORS = [
  {
    id: 'ground',
    elevation: 0.08,
    defaultLevelId: 'projects',
    prefixes: ['GF |', 'Ground |', 'Entry |', 'Reception |', 'Gallery |', 'Arrival |', 'Site |', 'Landscape |'],
  },
  {
    id: 'upper',
    elevation: 4.3,
    defaultLevelId: 'studio',
    prefixes: ['L1 |', 'Upper |', 'Studio |', 'Meeting |'],
  },
  {
    id: 'roof',
    elevation: 7.8,
    defaultLevelId: 'contact',
    prefixes: ['Roof |', 'Terrace |', 'Canopy |'],
  },
]

const VIEW_LEVEL_PREFIXES = [
  { prefixes: ['Meeting |'], levelId: 'materials' },
  { prefixes: ['Studio |', 'L1 |', 'Upper |'], levelId: 'studio' },
  { prefixes: ['GF |', 'Ground |', 'Entry |', 'Reception |', 'Gallery |', 'Arrival |', 'Site |', 'Landscape |'], levelId: 'projects' },
  { prefixes: ['Roof |', 'Terrace |', 'Canopy |'], levelId: 'contact' },
]

function prepareModel(source) {
  const scene = source.clone(true)
  const glazingMaterials = new Map()

  scene.traverse((object) => {
    if (object.name === SITE_GROUND_NAME) object.visible = false
    if (HIDDEN_SOURCE_ASSETS.has(object.name)) object.visible = false
    if (!object.isMesh) return

    const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material]
    let hasGlazing = false
    const materials = sourceMaterials.map((material) => {
      if (material.name !== GLAZING_MATERIAL_NAME) return material

      hasGlazing = true
      if (!glazingMaterials.has(material)) {
        const glazing = new THREE.MeshPhysicalMaterial({
          name: material.name,
          color: '#ffffff',
          map: material.map,
          alphaMap: material.alphaMap,
          normalMap: material.normalMap,
          normalScale: material.normalScale,
          roughnessMap: material.roughnessMap,
          metalnessMap: material.metalnessMap,
          aoMap: material.aoMap,
          aoMapIntensity: material.aoMapIntensity,
          emissive: material.emissive,
          emissiveMap: material.emissiveMap,
          emissiveIntensity: material.emissiveIntensity,
          // Low-iron glazing: subtle surface roughness with physically based transmission.
          roughness: 0.045,
          metalness: 0,
          transmission: 0,
          thickness: 0.02,
          ior: 1.48,
          attenuationColor: '#ffffff',
          attenuationDistance: 100,
          transparent: true,
          opacity: 0.12,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
        glazingMaterials.set(material, glazing)
      }

      return glazingMaterials.get(material)
    })

    object.material = Array.isArray(object.material) ? materials : materials[0]
    object.castShadow = !hasGlazing && sourceMaterials.every((material) => !material.transparent && material.opacity === 1)
    object.receiveShadow = true
  })

  scene.updateMatrixWorld(true)
  const bounds = new THREE.Box3()
  scene.traverse((object) => {
    if (object.isMesh && object.visible) bounds.expandByObject(object)
  })

  if (bounds.isEmpty()) throw new Error('The NŌMA GLB contains no visible mesh geometry.')

  const center = bounds.getCenter(new THREE.Vector3())
  scene.position.set(-center.x, GROUND_LEVEL - bounds.min.y, -center.z)
  scene.updateMatrixWorld(true)

  const floorGroups = MODEL_FLOORS.map((floor) => {
    const group = new THREE.Group()
    group.name = `NŌMA | ${floor.id}`
    group.userData.levelId = floor.defaultLevelId
    scene.add(group)
    return group
  })

  for (const object of [...scene.children]) {
    if (floorGroups.includes(object)) continue
    const objectBounds = new THREE.Box3().setFromObject(object)
    const height = objectBounds.getCenter(new THREE.Vector3()).y
    const explicitFloorIndex = MODEL_FLOORS.findIndex((floor) => (
      floor.prefixes.some((prefix) => object.name.startsWith(prefix))
    ))
    const floorIndex = explicitFloorIndex >= 0 ? explicitFloorIndex : MODEL_FLOORS.reduce((closest, floor, index) => (
      Math.abs(floor.elevation - height) < Math.abs(MODEL_FLOORS[closest].elevation - height) ? index : closest
    ), 0)
    const viewLevel = VIEW_LEVEL_PREFIXES.find(({ prefixes }) => (
      prefixes.some((prefix) => object.name.startsWith(prefix))
    ))
    object.userData.levelId = viewLevel?.levelId ?? MODEL_FLOORS[floorIndex].defaultLevelId
    floorGroups[floorIndex].attach(object)
  }

  return { scene, floorGroups }
}

// Keep the embedded GLB maps and improve their clarity at grazing viewing angles.
// This changes only texture sampling on the GPU; the GLB and UVs remain untouched.
function configureTextureFiltering(scene, anisotropy) {
  const materials = new Set()
  const textures = new Set()
  scene.traverse((object) => {
    if (!object.isMesh) return
    const list = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of list) {
      if (!material || materials.has(material)) continue
      materials.add(material)
      for (const key of DETAIL_MAPS) {
        const texture = material[key]
        if (!texture?.isTexture || textures.has(texture)) continue
        textures.add(texture)
        // Anisotropic filtering is useful for mipmapped textures only.
        if (texture.minFilter === THREE.LinearFilter || texture.minFilter === THREE.NearestFilter) continue
        if (texture.anisotropy === anisotropy) continue
        texture.anisotropy = anisotropy
        texture.needsUpdate = true
      }
    }
  })
}

export function ArchitectureModel({ modelRef, exploded, reducedMotion, reducedRender = false, onProgress, onSelectFloor }) {
  const { gl, invalidate } = useThree()
  const { scene: source } = useLoader(
    GLTFLoader,
    MODEL_URL,
    (loader) => loader.setMeshoptDecoder(MeshoptDecoder),
    (event) => {
      if (event.total > 0) {
        const downloadProgress = event.loaded / event.total
        onProgress(18 + Math.round(downloadProgress * 74))
      }
    },
  )
  const model = useMemo(() => prepareModel(source), [source])

  useEffect(() => {
    // Avoid the expense of maximum anisotropy on mobile hardware.
    const limit = reducedRender ? 2 : 8
    const anisotropy = Math.max(1, Math.min(limit, gl.capabilities.getMaxAnisotropy()))
    configureTextureFiltering(model.scene, anisotropy)
    invalidate()
  }, [gl, invalidate, model, reducedRender])

  useEffect(() => {
    const timeline = gsap.timeline({ onUpdate: invalidate })
    model.floorGroups.forEach((group, index) => {
      const offset = exploded ? (index - (model.floorGroups.length - 1) / 2) * FLOOR_SPREAD : 0
      if (reducedMotion) gsap.set(group.position, { y: offset })
      else timeline.to(group.position, { y: offset, duration: 0.9, ease: 'power3.inOut' }, 0)
    })
    invalidate()
    return () => timeline.kill()
  }, [exploded, invalidate, model, reducedMotion])

  const handleModelClick = (event) => {
    let object = event.object
    while (object && !object.userData.levelId) object = object.parent
    if (object?.userData.levelId) onSelectFloor(object.userData.levelId)
  }

  return <primitive ref={modelRef} object={model.scene} dispose={null} onClick={handleModelClick} />
}
