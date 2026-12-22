import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject, PROJECTS } from './projects.js'
import { SiteFooter } from './SiteFooter.jsx'

function MissingProject() {
  return (
    <>
      <main className="project-not-found">
        <p className="editorial-index">NŌMA · Project archive</p>
        <h1>This study is not in the archive.</h1>
        <Link className="text-link" to="/#projects">
          <span>Return to the studies</span><span aria-hidden="true">↗</span>
        </Link>
      </main>
      <SiteFooter />
    </>
  )
}

export function ProjectDetail() {
  const { slug } = useParams()
  const project = getProject(slug)

  useEffect(() => {
    const description = document.querySelector('meta[name="description"]')
    const meta = (property) => document.querySelector(`meta[property="${property}"]`)
    const twitter = (name) => document.querySelector(`meta[name="${name}"]`)
    const ogTitle = meta('og:title')
    const ogDescription = meta('og:description')
    const ogImage = meta('og:image')
    const twitterTitle = twitter('twitter:title')
    const twitterDescription = twitter('twitter:description')
    const twitterImage = twitter('twitter:image')
    const previous = {
      title: document.title,
      description: description?.content,
      ogTitle: ogTitle?.content,
      ogDescription: ogDescription?.content,
      ogImage: ogImage?.content,
      twitterTitle: twitterTitle?.content,
      twitterDescription: twitterDescription?.content,
      twitterImage: twitterImage?.content,
    }
    const title = project ? `${project.title} — NŌMA Architecture Studio` : 'Project archive — NŌMA Architecture Studio'
    const pageDescription = project
      ? `${project.summary} Conceptual architecture study by NŌMA Architecture Studio.`
      : 'Explore architectural studies from NŌMA Architecture Studio.'
    const pageImage = new URL(project?.image ?? '/assets/studio/light-study.webp', window.location.origin).href

    document.title = title
    if (description) description.content = pageDescription
    if (ogTitle) ogTitle.content = title
    if (ogDescription) ogDescription.content = pageDescription
    if (ogImage) ogImage.content = pageImage
    if (twitterTitle) twitterTitle.content = title
    if (twitterDescription) twitterDescription.content = pageDescription
    if (twitterImage) twitterImage.content = pageImage

    return () => {
      document.title = previous.title
      if (description) description.content = previous.description
      if (ogTitle) ogTitle.content = previous.ogTitle
      if (ogDescription) ogDescription.content = previous.ogDescription
      if (ogImage) ogImage.content = previous.ogImage
      if (twitterTitle) twitterTitle.content = previous.twitterTitle
      if (twitterDescription) twitterDescription.content = previous.twitterDescription
      if (twitterImage) twitterImage.content = previous.twitterImage
    }
  }, [project])

  if (!project) return <MissingProject />

  const index = PROJECTS.findIndex((item) => item.slug === project.slug)
  const previous = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length]
  const next = PROJECTS[(index + 1) % PROJECTS.length]

  return (
    <>
      <main className="project-detail">
        <div className="project-detail__topline">
          <span>{project.number} / Project study</span>
          <Link className="text-link" to="/#projects" viewTransition>
            <span>All studies</span><span aria-hidden="true">↖</span>
          </Link>
        </div>

        <section className="project-detail__hero" aria-labelledby="project-title">
          <div className="project-detail__title">
            <p className="project-detail__status">Conceptual study · fictional brief · not built</p>
            <h1 id="project-title">{project.title}</h1>
            <p>{project.descriptor}</p>
            <span className="project-detail__setting">{project.setting}</span>
          </div>
          <figure className="project-detail__image">
            <img
              src={project.image}
              alt={project.imageAlt}
              width="1200"
              height="820"
              fetchPriority="high"
              style={{ viewTransitionName: `project-image-${project.slug}` }}
            />
            <figcaption>{project.number} / Reference image · conceptual study, not built</figcaption>
          </figure>
        </section>

        <section className="project-detail__concept" aria-labelledby="project-concept-title">
          <div className="project-detail__section-label">
            <span>Architectural concept</span>
            <span>{project.setting}</span>
          </div>
          <div className="project-detail__concept-body">
            <h2 id="project-concept-title">A place shaped<br />by <em>its own rhythm.</em></h2>
            <p>{project.concept}</p>
          </div>
        </section>

        <section className="project-detail__principles" aria-labelledby="project-principles-title">
          <div className="project-detail__section-label">
            <span id="project-principles-title">Spatial principles</span>
            <span>Design intentions, not built specifications</span>
          </div>
          <ul>
            {project.features.map((feature, featureIndex) => (
              <li key={feature}>
                <span>0{featureIndex + 1}</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="project-detail__materials">
            <span>Material palette</span>
            <p>{project.materials.join(' · ')}</p>
          </div>
        </section>

        <nav className="project-detail__next" aria-label="Project studies">
          <Link to={`/projects/${previous.slug}`} viewTransition>
            <span>Previous study</span><strong>{previous.title}</strong>
          </Link>
          <Link to={`/projects/${next.slug}`} viewTransition>
            <span>Next study</span><strong>{next.title}</strong>
          </Link>
        </nav>
      </main>
      <SiteFooter />
    </>
  )
}

export function NotFoundPage() {
  return <MissingProject />
}
