import { useRevealVisibility } from './Reveal.jsx'

export function ImageReveal({ as: Element = 'div', children, className = '', ...props }) {
  const ref = useRevealVisibility()

  return (
    <Element ref={ref} className={className} data-image-reveal="" data-visible="false" {...props}>
      {children}
    </Element>
  )
}
