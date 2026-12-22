import { useState } from 'react'
import { Reveal } from './Reveal.jsx'

const MATERIALS = [
  {
    id: 'stone',
    number: '01',
    name: 'Natural stone',
    description: 'Quiet variation, honest weight and a surface that records time.',
    use: 'Thresholds · walls · grounded rooms',
    finish: 'Honed · softly tactile',
    image: '/assets/textures/stone/color.jpg',
  },
  {
    id: 'wood',
    number: '02',
    name: 'Oak',
    description: 'A warm, close-grained counterpoint to mineral surfaces.',
    use: 'Joinery · ceilings · places to touch',
    finish: 'Oiled · low sheen',
    image: '/assets/textures/wood/color.jpg',
  },
  {
    id: 'glass',
    number: '03',
    name: 'Glass',
    description: 'A measured boundary that borrows light without losing shelter.',
    use: 'Screens · openings · filtered views',
    finish: 'Low-iron · clear',
    image: '/assets/projects/house-of-light.webp',
    imageClass: 'material-sample__layer--glass',
  },
  {
    id: 'metal',
    number: '04',
    name: 'Dark metal',
    description: 'A fine, precise line that gives the softer materials their edge.',
    use: 'Frames · hardware · slender structure',
    finish: 'Brushed · deep graphite',
    image: '/assets/textures/metal/Metal012_1K-JPG_Color.jpg',
  },
]

export function MaterialsSection() {
  const [activeId, setActiveId] = useState(MATERIALS[0].id)
  const activeMaterial = MATERIALS.find((material) => material.id === activeId)

  return (
    <section className="materials-section" id="materials" data-site-section aria-labelledby="materials-title">
      <div className="materials-section__heading">
        <Reveal>
          <p className="editorial-index"><span>02 / Material archive</span><span>Touch, light, time</span></p>
          <h2 id="materials-title">A study in <em>matter.</em></h2>
          <p>Choose a surface to see the textures and principles that shape the studio’s material language.</p>
        </Reveal>
      </div>

      <div className="materials-study">
        <div className="material-selector" role="group" aria-label="Select a material">
          {MATERIALS.map((material) => (
            <button
              className={`material-selector__item${activeId === material.id ? ' is-active' : ''}`}
              key={material.id}
              type="button"
              aria-pressed={activeId === material.id}
              onClick={() => setActiveId(material.id)}
            >
              <span>{material.number}</span>
              <span>{material.name}</span>
              <span aria-hidden="true">{activeId === material.id ? '↗' : '＋'}</span>
            </button>
          ))}
          <p className="material-selector__note">Select a material to change the study.</p>
        </div>

        <div className="material-detail" aria-live="polite">
          <div className="material-sample" role="img" aria-label={`${activeMaterial.name} material study`}>
            {MATERIALS.map((material) => (
              <span
                className={`material-sample__layer material-sample__layer--${material.id}${material.imageClass ? ` ${material.imageClass}` : ''}${activeId === material.id ? ' is-active' : ''}`}
                key={material.id}
                aria-hidden="true"
              >
                <img src={material.image} alt="" loading="lazy" decoding="async" />
                <span className="material-sample__light" />
              </span>
            ))}
            <span className="material-sample__caption">{activeMaterial.finish}</span>
          </div>

          <div className="material-detail__copy">
            <div>
              <p className="material-detail__index">{activeMaterial.number} / Surface note</p>
              <h3>{activeMaterial.name}</h3>
              <p>{activeMaterial.description}</p>
            </div>
            <dl>
              <div>
                <dt>Applied to</dt>
                <dd>{activeMaterial.use}</dd>
              </div>
              <div>
                <dt>Character</dt>
                <dd>{activeMaterial.finish}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
