import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, useProgress } from '@react-three/drei'
import { BrightnessContrast, EffectComposer, N8AO, SMAA, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { ArchitectureModel } from './ArchitectureModel.jsx'
import { BuildingFallback } from './BuildingFallback.jsx'

const DEFAULT_TARGET = new THREE.Vector3(0, 5.6, 0)
const OVERVIEW_DIRECTION = new THREE.Vector3(0, 0.09, 1).normalize()
const DEFAULT_CAMERA = OVERVIEW_DIRECTION.clone().multiplyScalar(35).add(DEFAULT_TARGET)
const MOBILE_CAMERA = OVERVIEW_DIRECTION.clone().multiplyScalar(58).add(DEFAULT_TARGET)
const CAMERA_CLEARANCE_HEIGHT = 16
const FRONT_CLEARANCE = 9.5

const FLOOR_CAMERA_VIEWS = {
  studio: {
    target: [-2.5, 5.7, -2.3],
    overview: [0, 6.4, 19],
    close: [0, 6.25, 13.2],
    minDistance: 14.5,
    maxDistance: 22,
    minPolarAngle: 1.05,
    maxPolarAngle: 1.72,
  },
  projects: {
    target: [-1.2, 1.65, 2.8],
    overview: [-1.2, 2.45, 19],
    close: [-1.2, 2.3, 12],
    minDistance: 8,
    maxDistance: 18,
    minPolarAngle: 1,
    maxPolarAngle: 1.72,
  },
  materials: {
    target: [4.5, 5.55, 4.3],
    overview: [4.5, 6.35, 19],
    close: [4.5, 6.15, 12.6],
    minDistance: 6.7,
    maxDistance: 18,
    minPolarAngle: 0.85,
    maxPolarAngle: 1.72,
  },
  contact: {
    target: [0, 8.4, 4.3],
    overview: [0, 13.4, 18],
    close: [0, 11.3, 12.6],
    minDistance: 8.4,
    maxDistance: 22,
    minPolarAngle: 0.55,
    maxPolarAngle: 1.72,
  },
}

function SceneReadiness({ onProgress }) {
  const { progress } = useProgress()

  useEffect(() => {
    if (progress === 100) onProgress(100)
  }, [onProgress, progress])

  return null
}

function CameraSystem({ selectedFloor, inside, revealed, reducedMotion, mobile, controllerRef, scrollRootRef, progressRef, modelRef }) {
  const { camera, invalidate } = useThree()
  const controlsRef = useRef(null)
  const scrubRef = useRef({ progress: 0 })
  const activeViewRef = useRef({ selectedFloor, inside })
  activeViewRef.current = { selectedFloor, inside }

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls || !revealed) return undefined

    const floorView = selectedFloor ? FLOOR_CAMERA_VIEWS[selectedFloor] : null
    const target = floorView ? new THREE.Vector3(...floorView.target) : DEFAULT_TARGET.clone()
    const destination = floorView
      ? new THREE.Vector3(...floorView[inside ? 'close' : 'overview'])
      : (mobile ? MOBILE_CAMERA : DEFAULT_CAMERA).clone()

    if (reducedMotion) {
      camera.position.copy(destination)
      controls.target.copy(target)
      controls.update()
      invalidate()
      return undefined
    }

    const timeline = gsap.timeline({
      defaults: { duration: inside ? 1.35 : 1.05, ease: 'power4.inOut', overwrite: 'auto' },
      onUpdate: () => {
        controls.update()
        invalidate()
      },
    })
    if (camera.position.z < FRONT_CLEARANCE) {
      timeline.to(camera.position, { y: CAMERA_CLEARANCE_HEIGHT, duration: 0.45 }, 0)
      timeline.to(camera.position, {
        x: destination.x,
        z: destination.z,
        y: CAMERA_CLEARANCE_HEIGHT,
        duration: 0.65,
      }, 0.45)
      timeline.to(camera.position, { y: destination.y, duration: 0.45 }, 1.1)
    } else {
      timeline.to(camera.position, { x: destination.x, y: destination.y, z: destination.z }, 0)
    }
    timeline.to(controls.target, { x: target.x, y: target.y, z: target.z }, 0)
    return () => timeline.kill()
  }, [camera, inside, invalidate, mobile, reducedMotion, revealed, selectedFloor])

  useEffect(() => {
    const element = scrollRootRef.current
    const controls = controlsRef.current
    if (!element || !controls || !revealed) return undefined

    const playhead = scrubRef.current
    const scrollTween = gsap.to(playhead, {
      progress: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? true : 1,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        const { progress } = playhead
        const view = activeViewRef.current
        if (view.selectedFloor) {
          if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
          return
        }
        const radius = mobile ? 58 : 35
        const angle = progress * Math.PI * 2
        const elevation = 0.09 + Math.sin(progress * Math.PI * 2) * 0.04
        camera.position.set(
          Math.sin(angle) * radius,
          DEFAULT_TARGET.y + radius * elevation,
          Math.cos(angle) * radius,
        )
        controls.target.copy(DEFAULT_TARGET)
        controls.update()
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
        invalidate()
      },
    })

    return () => {
      scrollTween.scrollTrigger?.kill()
      scrollTween.kill()
    }
  }, [camera, invalidate, mobile, progressRef, revealed, scrollRootRef])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls || !controllerRef) return undefined
    controllerRef.current = {
      rotate: (horizontal, vertical = 0) => {
        controls.rotateLeft(horizontal * 0.16)
        controls.rotateUp(vertical * 0.1)
        controls.update()
        invalidate()
      },
    }
    return () => { controllerRef.current = null }
  }, [controllerRef, invalidate])

  const stopCameraTween = () => {
    gsap.killTweensOf(camera.position)
    if (controlsRef.current) gsap.killTweensOf(controlsRef.current.target)
    if (modelRef.current) gsap.killTweensOf(modelRef.current.rotation)
  }

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      enablePan={false}
      minDistance={selectedFloor ? FLOOR_CAMERA_VIEWS[selectedFloor].minDistance : 22}
      maxDistance={selectedFloor ? FLOOR_CAMERA_VIEWS[selectedFloor].maxDistance : mobile ? 68 : 44}
      minPolarAngle={selectedFloor ? FLOOR_CAMERA_VIEWS[selectedFloor].minPolarAngle : 0.28}
      maxPolarAngle={selectedFloor ? FLOOR_CAMERA_VIEWS[selectedFloor].maxPolarAngle : Math.PI * 0.49}
      minAzimuthAngle={selectedFloor ? -0.22 : undefined}
      maxAzimuthAngle={selectedFloor ? 0.22 : undefined}
      rotateSpeed={0.62}
      onStart={stopCameraTween}
    />
  )
}

export function ImmersiveScene({
  selectedFloor,
  exploded,
  inside,
  revealed,
  reducedMotion,
  mobile,
  onProgress,
  onSelectFloor,
  controllerRef,
  scrollRootRef,
  progressRef,
}) {
  const modelRef = useRef(null)
  const reducedRender = mobile || (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches)

  return (
    <Canvas
      className="architecture-canvas"
      camera={{
        position: [
          (mobile ? MOBILE_CAMERA : DEFAULT_CAMERA).x,
          (mobile ? MOBILE_CAMERA : DEFAULT_CAMERA).y,
          (mobile ? MOBILE_CAMERA : DEFAULT_CAMERA).z,
        ],
        fov: mobile ? 54 : 36,
        near: 0.1,
        far: 140,
      }}
      dpr={reducedRender ? [1, 1.2] : [1, 1.65]}
      shadows="percentage"
      frameloop="demand"
      gl={{ antialias: !reducedRender, alpha: false, powerPreference: 'high-performance', stencil: false, depth: true }}
      fallback={<BuildingFallback selectedFloor={selectedFloor} onReady={() => onProgress(100)} />}
      onCreated={({ gl, scene }) => {
        gl.setClearColor('#e8e4dc', 1)
        gl.toneMapping = THREE.AgXToneMapping
        gl.toneMappingExposure = 0.98
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.transmissionResolutionScale = reducedRender ? 0.7 : 1
        scene.fog = mobile
          ? new THREE.Fog('#e8e4dc', 90, 160)
          : new THREE.Fog('#e8e4dc', 70, 135)
        onProgress(18)
      }}
    >
      <SceneReadiness onProgress={onProgress} />
      <color attach="background" args={['#e8e4dc']} />
      {/* Preserve the neutral studio palette, with more directional definition. */}
      <ambientLight intensity={0.035} />
      <hemisphereLight args={['#f5f4f0', '#686b68', 0.24]} />
      <directionalLight
        position={[-9.3, 13.5, 11.4]}
        color="#fffefa"
        intensity={2.25}
        castShadow
        shadow-mapSize-width={reducedRender ? 768 : 2048}
        shadow-mapSize-height={reducedRender ? 768 : 2048}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={0.5}
        shadow-camera-far={55}
        shadow-normalBias={0.018}
        shadow-bias={-0.00015}
      />
      <directionalLight position={[7, 9, -8]} intensity={0.20} color="#e5e9e9" />
      <Environment
        files="/assets/hdri/photo_studio_01_1k.hdr"
        background={false}
        environmentIntensity={0.82}
      />

      <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshBasicMaterial color="#e8e4dc" toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.338, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <shadowMaterial color="#655d52" transparent opacity={0.11} />
      </mesh>

      <group>
        <ArchitectureModel
          modelRef={modelRef}
          exploded={exploded}
          reducedMotion={reducedMotion}
          reducedRender={reducedRender}
          onProgress={onProgress}
          onSelectFloor={onSelectFloor}
        />
        <ContactShadows
          position={[0, -0.33, 0]}
          opacity={0.24}
          color="#514a40"
          scale={30}
          blur={2.6}
          far={8}
          resolution={reducedRender ? 256 : 512}
          frames={1}
        />
      </group>

      <CameraSystem
        selectedFloor={selectedFloor}
        inside={inside}
        revealed={revealed}
        reducedMotion={reducedMotion}
        mobile={mobile}
        controllerRef={controllerRef}
        scrollRootRef={scrollRootRef}
        progressRef={progressRef}
        modelRef={modelRef}
      />

      {!reducedRender && !reducedMotion && (
        <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
          {/* Local contact detail rather than broad dark halos. */}
          <N8AO aoRadius={0.95} intensity={1.4} quality="medium" halfRes />
          <ToneMapping mode={ToneMappingMode.AGX} />
          <BrightnessContrast brightness={0} contrast={0.11} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  )
}
