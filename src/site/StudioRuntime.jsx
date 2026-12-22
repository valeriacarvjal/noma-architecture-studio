import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const StudioRuntimeContext = createContext(null)

export function StudioRuntimeProvider({ children }) {
  const lenisRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(() => (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ))

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reducedMotion) return undefined

    const lenis = new Lenis({
      duration: 1.05,
      easing: (value) => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      syncTouch: false,
    })
    const onScroll = () => ScrollTrigger.update()
    const tick = (time) => lenis.raf(time * 1000)

    lenisRef.current = lenis
    lenis.on('scroll', onScroll)
    gsap.ticker.add(tick)

    return () => {
      lenis.off('scroll', onScroll)
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  const scrollTo = useCallback((target, options = {}) => {
    const offset = options.offset ?? -88
    const lenis = lenisRef.current

    if (lenis) {
      lenis.scrollTo(target, {
        duration: options.duration ?? 0.9,
        offset,
        immediate: options.immediate ?? false,
      })
      return
    }

    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' })
      return
    }

    const element = typeof target === 'string' ? document.querySelector(target) : target
    if (!element) return
    const top = element.getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top, behavior: 'auto' })
  }, [])

  const value = useMemo(() => ({ reducedMotion, scrollTo }), [reducedMotion, scrollTo])

  return (
    <StudioRuntimeContext.Provider value={value}>
      {children}
    </StudioRuntimeContext.Provider>
  )
}

export function useStudioRuntime() {
  const context = useContext(StudioRuntimeContext)
  if (!context) throw new Error('useStudioRuntime must be used within StudioRuntimeProvider.')
  return context
}
