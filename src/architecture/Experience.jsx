import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BuildingFallback } from './BuildingFallback.jsx'
import { LEVELS } from './levels.js'

gsap.registerPlugin(ScrollTrigger)

const ImmersiveScene = lazy(() => import('./ImmersiveScene.jsx').then((module) => ({ default: module.ImmersiveScene })))

const LEVEL_BY_NUMBER = Object.fromEntries(LEVELS.map((level) => [level.number, level.id]))

function useMotionPreference() {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  return reducedMotion
}

function useMobileLayout() {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)

  useEffect(() => {
    const breakpoint = window.matchMedia('(max-width: 760px)')
    const update = () => setMobile(breakpoint.matches)
    breakpoint.addEventListener('change', update)
    return () => breakpoint.removeEventListener('change', update)
  }, [])

  return mobile
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('NŌMA 3D scene failed; using its architectural fallback.', error)
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

function LoadingOverlay({ progress, revealed }) {
  return (
    <div className={`scene-loader${revealed ? ' is-exiting' : ''}`} aria-hidden={revealed}>
      <div className="scene-loader__top">
        <span>NŌMA</span>
        <span>Architecture Studio</span>
      </div>
      <div className="scene-loader__bottom">
        <span>Loading NŌMA · 25.6 MB</span>
        <div
          className="scene-loader__progress"
          role="progressbar"
          aria-label="Loading the NŌMA building model"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={progress}
        >
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <span>{String(progress).padStart(3, '0')}</span>
      </div>
    </div>
  )
}

function FloorNavigation({ activeFloor, onSelect }) {
  return (
    <nav className="floor-navigation" aria-label="Explore the building by level">
      <span className="floor-navigation__label">Explore by level</span>
      {LEVELS.slice().reverse().map((level) => (
        <button
          className={`floor-navigation__item${activeFloor === level.id ? ' is-active' : ''}`}
          key={level.id}
          type="button"
          aria-pressed={activeFloor === level.id}
          onClick={() => onSelect(level.id)}
        >
          <span>{level.number}</span>
          <i aria-hidden="true">—</i>
          <span>{level.name}</span>
        </button>
      ))}
    </nav>
  )
}

export function ArchitectureExperience() {
  const reducedMotion = useMotionPreference()
  const mobile = useMobileLayout()
  const scrollRootRef = useRef(null)
  const titleRef = useRef(null)
  const progressRef = useRef(null)
  const controllerRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [activeFloor, setActiveFloor] = useState(null)
  const [exploded, setExploded] = useState(false)
  const [inside, setInside] = useState(false)
  const revealed = progress >= 100
  const level = LEVELS.find((item) => item.id === activeFloor)

  const updateProgress = useCallback((value) => {
    const next = Math.min(100, Math.max(0, Math.round(value)))
    setProgress((current) => Math.max(current, next))
  }, [])
  const markFallbackReady = useCallback(() => updateProgress(100), [updateProgress])

  useEffect(() => {
    if (!revealed || reducedMotion || !titleRef.current) return undefined

    const titleParts = titleRef.current.querySelectorAll(
      '.experience-title__eyebrow, h1 > span, h1 > em, .experience-title__description',
    )
    const timeline = gsap.fromTo(
      titleParts,
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.82,
        ease: 'power3.out',
        stagger: 0.11,
        clearProps: 'opacity,visibility,transform',
      },
    )
    return () => timeline.kill()
  }, [reducedMotion, revealed])

  const selectFloor = useCallback((id) => {
    setActiveFloor(id)
    setInside(false)
  }, [])

  const returnToOverview = useCallback(() => {
    setActiveFloor(null)
    setInside(false)
  }, [])

  const handleKeyboard = (event) => {
    if (event.key === 'Escape') {
      if (inside) setInside(false)
      else returnToOverview()
      return
    }

    if (event.target.closest('button, a, input, textarea, select')) return

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      controllerRef.current?.rotate(event.key === 'ArrowLeft' ? -1 : 1)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const currentIndex = LEVELS.findIndex((item) => item.id === activeFloor)
      const direction = event.key === 'ArrowUp' ? 1 : -1
      const nextIndex = currentIndex < 0
        ? (direction > 0 ? 0 : LEVELS.length - 1)
        : (currentIndex + direction + LEVELS.length) % LEVELS.length
      selectFloor(LEVELS[nextIndex].id)
      event.preventDefault()
    } else if (event.key === 'Enter' && activeFloor) {
      setInside(true)
      event.preventDefault()
    } else if (Object.hasOwn(LEVEL_BY_NUMBER, event.key)) {
      selectFloor(LEVEL_BY_NUMBER[event.key])
      event.preventDefault()
    }
  }

  return (
    <div className="experience-scroll" ref={scrollRootRef} onKeyDown={handleKeyboard}>
      <div className="experience-stage" id="experience">
        <div className="scene-canvas-surface" tabIndex={0} role="application" aria-label="Interactive architectural model. Use arrow keys to explore and Escape to return to the overview.">
          <SceneErrorBoundary fallback={<BuildingFallback selectedFloor={activeFloor} onReady={markFallbackReady} />}>
            <Suspense fallback={<div className="scene-loading-surface" aria-hidden="true" />}>
              <ImmersiveScene
                selectedFloor={activeFloor}
                exploded={exploded}
                inside={inside}
                revealed={revealed}
                reducedMotion={reducedMotion}
                mobile={mobile}
                onProgress={updateProgress}
                onSelectFloor={selectFloor}
                controllerRef={controllerRef}
                scrollRootRef={scrollRootRef}
                progressRef={progressRef}
              />
            </Suspense>
          </SceneErrorBoundary>
        </div>

        <div className="experience-vignette" aria-hidden="true" />
        <div className="experience-index" aria-hidden="true">
          <span>Spatial study</span>
          <i />
          <span>01 — 04</span>
        </div>

        <section ref={titleRef} className={`experience-title${inside ? ' is-inside' : ''}`} aria-live="polite">
          <p className="experience-title__eyebrow">
            {inside && level ? `Closer view · ${level.use}` : level ? `${level.number} / ${level.use}` : 'A house in four acts'}
          </p>
          <h1>
            <span>NŌMA</span>
            <em>Beyond Architecture.</em>
          </h1>
          <p className="experience-title__description">
            {inside && level
              ? 'A closer view of this space.'
              : level
                ? level.description
                : 'A living composition of light, matter and time.'}
          </p>
        </section>

        <FloorNavigation activeFloor={activeFloor} onSelect={selectFloor} />

        <div className="experience-actions" aria-label="Building view controls">
          <button
            className={`experience-action${exploded ? ' is-active' : ''}`}
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded((value) => !value)}
          >
            <span className="experience-action__symbol" aria-hidden="true">╱</span>
            <span>{exploded ? 'Reassemble levels' : 'Explode view'}</span>
          </button>
          {activeFloor && (
            <button
              className="experience-action"
              type="button"
              onClick={() => setInside((value) => !value)}
            >
              <span className="experience-action__symbol" aria-hidden="true">{inside ? '↗' : '↘'}</span>
              <span>{inside ? 'Wider view' : 'Look closer'}</span>
            </button>
          )}
          {activeFloor && (
            <button className="experience-action experience-action--quiet" type="button" onClick={returnToOverview}>
              <span className="experience-action__symbol" aria-hidden="true">↖</span>
              <span>Overview</span>
            </button>
          )}
        </div>

        <p className="experience-hint">
          {mobile ? 'Drag to orbit · Scroll to travel' : 'Drag to orbit · Scroll to travel through the house'}
        </p>
        <div className="scroll-progress" aria-hidden="true"><span ref={progressRef} /></div>
        <div className="experience-live-region sr-only" aria-live="polite" aria-atomic="true">
          {level ? `Level ${level.number}, ${level.name}${inside ? ', close view' : ''}` : 'Building overview'}
        </div>

        <LoadingOverlay progress={progress} revealed={revealed} />
      </div>
    </div>
  )
}
