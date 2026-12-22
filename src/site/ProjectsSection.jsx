import { useCallback, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ImageReveal } from './ImageReveal.jsx'
import { PROJECTS } from './projects.js'
import { Reveal } from './Reveal.jsx'

gsap.registerPlugin(ScrollTrigger)

function ProjectSpread({ project, index }) {
  return (
    <article className={`project-spread${index % 2 ? ' project-spread--reverse' : ''}`}>
      <ImageReveal
        as={Link}
        className="project-spread__image"
        to={`/projects/${project.slug}`}
        viewTransition
        aria-label={`Open ${project.title}, a conceptual study illustrated with reference photography`}
        style={{ viewTransitionName: `project-image-${project.slug}` }}
      >
        <img
          src={project.image}
          alt={project.imageAlt}
          width="1800"
          height="1150"
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="project-spread__image-note">Reference image · project not built</span>
      </ImageReveal>

      <div className="project-spread__copy">
        <p className="project-spread__number">{project.number} / Concept study · 2026</p>
        <h3>{project.title}</h3>
        <p className="project-spread__descriptor">{project.descriptor}</p>
        <p className="project-spread__summary">{project.summary}</p>
        <Link
          className="text-link project-spread__link"
          to={`/projects/${project.slug}`}
          viewTransition
          aria-label={`Read the conceptual study for ${project.title}`}
        >
          <span>Read the study</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  )
}

export function ProjectsSection() {
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const progressFillRef = useRef(null)
  const progressCurrentRef = useRef(null)

  const updateProgress = useCallback((progress) => {
    const boundedProgress = Math.min(1, Math.max(0, progress))
    const currentIndex = Math.round(boundedProgress * (PROJECTS.length - 1))

    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${boundedProgress})`
    }
    if (progressCurrentRef.current) {
      progressCurrentRef.current.textContent = PROJECTS[currentIndex].number
    }
  }, [])

  const updateNativeProgress = useCallback(() => {
    const viewport = viewportRef.current
    if (!viewport || frameRef.current?.classList.contains('is-pinned')) return
    const scrollableWidth = viewport.scrollWidth - viewport.clientWidth
    updateProgress(scrollableWidth > 0 ? viewport.scrollLeft / scrollableWidth : 0)
  }, [updateProgress])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const frame = frameRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!section || !frame || !viewport || !track) return undefined
    updateProgress(0)

    const media = gsap.matchMedia()
    media.add('(min-width: 1024px) and (min-height: 720px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      // Compact windows, touch layouts and reduced motion use native horizontal scrolling.
      frame.classList.add('is-pinned')
      viewport.scrollLeft = 0
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)
      if (distance() <= 1) {
        frame.classList.remove('is-pinned')
        return undefined
      }

      const context = gsap.context(() => {
        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          // Follow the displayed tween (including the smooth scrub), not the raw page scroll.
          onUpdate: function () { updateProgress(this.progress()) },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: frame,
            pinSpacing: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
      }, section)

      const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => {
        cancelAnimationFrame(refreshFrame)
        context.revert()
        frame.classList.remove('is-pinned')
        viewport.scrollLeft = 0
        updateProgress(0)
      }
    })

    return () => media.revert()
  }, [updateProgress])

  return (
    <section className="projects-section" id="projects" data-site-section ref={sectionRef} aria-labelledby="projects-title">
      <div className="projects-frame" ref={frameRef}>
        <div className="projects-section__heading">
          <Reveal className="projects-section__intro">
            <p className="editorial-index"><span>01 / Selected studies</span><span>2026</span></p>
            <h2 id="projects-title">Places to <em>become.</em></h2>
            <p>Three conceptual projects exploring how light, material and ritual give a place its character.</p>
          </Reveal>
          <span className="projects-section__hint" aria-hidden="true">
            <span className="projects-section__hint--desktop">Scroll</span>
            <span className="projects-section__hint--mobile">Swipe</span>
            {' '}to explore <span>→</span>
          </span>
        </div>

        <div
          className="projects-rail__viewport"
          ref={viewportRef}
          role="region"
          tabIndex={0}
          aria-label="Conceptual architecture projects"
          onScroll={updateNativeProgress}
        >
          <div className="projects-track" ref={trackRef}>
            {PROJECTS.map((project, index) => (
              <ProjectSpread key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>

        <div className="projects-section__foot" aria-hidden="true">
          <span>Selected conceptual work</span>
          <span className="projects-progress">
            <span ref={progressCurrentRef}>01</span>
            <span className="projects-progress__track"><span ref={progressFillRef} /></span>
            <span>{PROJECTS.length.toString().padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    </section>
  )
}
