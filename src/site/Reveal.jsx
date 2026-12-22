import { useEffect, useRef } from 'react'
import { useStudioRuntime } from './StudioRuntime.jsx'

export function useRevealVisibility() {
  const ref = useRef(null)
  const { reducedMotion } = useStudioRuntime()

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined

    if (reducedMotion || !('IntersectionObserver' in window)) {
      element.dataset.visible = 'true'
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.dataset.visible = 'true'
      observer.disconnect()
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })

    observer.observe(element)
    return () => observer.disconnect()
  }, [reducedMotion])

  return ref
}

export function Reveal({ as: Element = 'div', children, className = '', ...props }) {
  const ref = useRevealVisibility()

  return (
    <Element ref={ref} className={className} data-reveal="" data-visible="false" {...props}>
      {children}
    </Element>
  )
}
