import { Link } from 'react-router-dom'
import { ImageReveal } from './ImageReveal.jsx'
import { Reveal } from './Reveal.jsx'

export function StudioPhilosophy() {
  return (
    <section className="studio-philosophy" aria-labelledby="studio-philosophy-title">
      <div className="editorial-index">
        <span>00 / Studio</span>
        <span>Madrid — Lisboa</span>
      </div>

      <div className="studio-philosophy__body">
        <Reveal className="studio-philosophy__lead">
          <h2 id="studio-philosophy-title">
            Architecture begins<br />
            <em>with attention.</em>
          </h2>
        </Reveal>

        <div className="studio-philosophy__copy">
          <p>
            NŌMA is an independent architecture studio working between Madrid and Lisboa.
            We shape places around light, material and the rituals of everyday life.
          </p>
          <p>
            Our work starts with a simple question: what should this place make possible?
            The answer is never a style. It is a careful balance of openness, shelter and time.
          </p>
          <Link className="text-link" to="/#projects">
            <span>Explore the studies</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      <ImageReveal as="figure" className="studio-philosophy__image">
        <img
          src="/assets/studio/light-study.webp"
          alt="Daylight falling through a sculpted roof opening into a quiet interior."
          width="1800"
          height="1150"
          loading="lazy"
          decoding="async"
        />
        <figcaption>
          <span>Light, held in a room</span>
          <span>Atmosphere reference · not a built NŌMA project</span>
        </figcaption>
      </ImageReveal>

      <div className="studio-philosophy__principles" aria-label="Studio principles">
        <span>Measure slowly</span>
        <span>Build with care</span>
        <span>Leave room for life</span>
      </div>
    </section>
  )
}
