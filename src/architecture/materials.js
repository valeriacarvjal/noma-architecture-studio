import { useMemo } from 'react'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'
import { useThree } from '@react-three/fiber'

export const ARCHITECTURE_TEXTURES = {
  concreteColor: '/assets/textures/concrete/color.jpg',
  concreteNormal: '/assets/textures/concrete/normal.jpg',
  concreteRoughness: '/assets/textures/concrete/roughness.jpg',
  concreteAO: '/assets/textures/concrete/ao.jpg',
  travertineColor: '/assets/textures/travertine/Travertine001_1K-JPG_Color.jpg',
  travertineNormal: '/assets/textures/travertine/Travertine001_1K-JPG_NormalGL.jpg',
  travertineRoughness: '/assets/textures/travertine/Travertine001_1K-JPG_Roughness.jpg',
  travertineAO: '/assets/textures/travertine/Travertine001_1K-JPG_AmbientOcclusion.jpg',
  stoneColor: '/assets/textures/stone/color.jpg',
  stoneNormal: '/assets/textures/stone/normal.jpg',
  stoneRoughness: '/assets/textures/stone/roughness.jpg',
  stoneAO: '/assets/textures/stone/ao.jpg',
  woodColor: '/assets/textures/wood/color.jpg',
  woodNormal: '/assets/textures/wood/normal.jpg',
  woodRoughness: '/assets/textures/wood/roughness.jpg',
  woodAO: '/assets/textures/wood/ao.jpg',
  metalColor: '/assets/textures/metal/Metal012_1K-JPG_Color.jpg',
  metalNormal: '/assets/textures/metal/Metal012_1K-JPG_NormalGL.jpg',
  metalRoughness: '/assets/textures/metal/Metal012_1K-JPG_Roughness.jpg',
  metalness: '/assets/textures/metal/Metal012_1K-JPG_Metalness.jpg',
}

function configureTexture(texture, { color = false, repeat = [1, 1], anisotropy }) {
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(...repeat)
  texture.anisotropy = anisotropy
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createSurfaceMaterial(maps, {
  color,
  roughness,
  metalness = 0,
  normalStrength = 0.2,
  aoMapIntensity = 0.65,
}) {
  return new THREE.MeshStandardMaterial({
    color,
    map: maps.color,
    normalMap: maps.normal,
    normalScale: new THREE.Vector2(normalStrength, normalStrength),
    roughnessMap: maps.roughness,
    aoMap: maps.ao || null,
    aoMapIntensity,
    roughness,
    metalness,
    ...(maps.metalness ? { metalnessMap: maps.metalness } : {}),
  })
}

export function useArchitectureMaterials() {
  const { gl } = useThree()
  const textures = useTexture(ARCHITECTURE_TEXTURES)
  const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())

  return useMemo(() => {
    const surface = (colorMap, normalMap, roughnessMap, aoMap, repeat) => ({
      color: configureTexture(textures[colorMap], { color: true, repeat, anisotropy }),
      normal: configureTexture(textures[normalMap], { repeat, anisotropy }),
      roughness: configureTexture(textures[roughnessMap], { repeat, anisotropy }),
      ao: aoMap ? configureTexture(textures[aoMap], { repeat, anisotropy }) : null,
    })

    const concrete = surface('concreteColor', 'concreteNormal', 'concreteRoughness', 'concreteAO', [1.35, 1.35])
    const travertine = surface('travertineColor', 'travertineNormal', 'travertineRoughness', 'travertineAO', [1.4, 1.4])
    const stone = surface('stoneColor', 'stoneNormal', 'stoneRoughness', 'stoneAO', [1.25, 1.25])
    const wood = surface('woodColor', 'woodNormal', 'woodRoughness', 'woodAO', [2.4, 1.6])
    const metal = {
      ...surface('metalColor', 'metalNormal', 'metalRoughness', null, [1.5, 1.5]),
      metalness: configureTexture(textures.metalness, { repeat: [1.5, 1.5], anisotropy }),
    }

    return {
      stone: createSurfaceMaterial(stone, { color: '#c4bbae', roughness: 0.72, normalStrength: 0.16 }),
      travertine: createSurfaceMaterial(travertine, { color: '#e5ded2', roughness: 0.8, normalStrength: 0.22 }),
      concrete: createSurfaceMaterial(concrete, {
        color: '#e0dbd1',
        roughness: 0.84,
        normalStrength: 0.18,
        aoMapIntensity: 0.52,
      }),
      brushedMetal: createSurfaceMaterial(metal, { color: '#a29b8f', roughness: 0.42, metalness: 0.78, normalStrength: 0.12, aoMapIntensity: 0.35 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: '#292b29', metalness: 0.72, roughness: 0.3 }),
      bronze: new THREE.MeshStandardMaterial({ color: '#786c5b', metalness: 0.62, roughness: 0.38 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#b8c5c1',
        metalness: 0.02,
        roughness: 0.08,
        transmission: 0.94,
        thickness: 0.16,
        ior: 1.48,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide,
      }),
      darkGlass: new THREE.MeshPhysicalMaterial({
        color: '#82908d',
        metalness: 0.06,
        roughness: 0.16,
        transmission: 0.72,
        thickness: 0.2,
        ior: 1.48,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.1,
        side: THREE.DoubleSide,
      }),
      timber: createSurfaceMaterial(wood, { color: '#d3c7b5', roughness: 0.58, normalStrength: 0.16 }),
      paleStone: createSurfaceMaterial(travertine, { color: '#e5ded2', roughness: 0.74, normalStrength: 0.18 }),
      accent: new THREE.MeshStandardMaterial({
        color: '#d8c8a9',
        emissive: '#ab8354',
        emissiveIntensity: 0.08,
        roughness: 0.42,
        metalness: 0.48,
      }),
    }
  }, [anisotropy, textures])
}
