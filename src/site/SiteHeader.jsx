import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const SECTIONS = [
  { id: 'studio', number: '00', label: 'Studio' },
  { id: 'projects', number: '01', label: 'Projects' },
  { id: 'materials', number: '02', label: 'Materials' },
  { id: 'contact', number: '03', label: 'Contact' },
]

export function SiteHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('studio')
  const isProjectPage = location.pathname.startsWith('/projects/')

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(isProjectPage ? 'projects' : '')
      return undefined
    }

    const sections = SECTIONS
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean)

    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0]
      if (current) setActiveSection(current.target.id)
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isProjectPage, location.pathname])

  const handleSectionClick = (event, id) => {
    if (location.pathname !== '/') return
    event.preventDefault()
    navigate(`/#${id}`)
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link
          className="site-header__brand"
          to="/#studio"
          viewTransition={isProjectPage}
          onClick={(event) => handleSectionClick(event, 'studio')}
          aria-label="NŌMA Architecture Studio — home"
        >
          <span>NŌMA</span>
          <small>Architecture Studio</small>
        </Link>

        <nav className="site-navigation" aria-label="Main navigation">
          {SECTIONS.map((section) => {
            const active = activeSection === section.id
            return (
              <Link
                key={section.id}
                className={`site-navigation__link${active ? ' is-active' : ''}`}
                to={`/#${section.id}`}
                viewTransition={isProjectPage}
                aria-current={active ? 'location' : undefined}
                onClick={(event) => handleSectionClick(event, section.id)}
              >
                <span>{section.number}</span>
                <span>{section.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="site-header__edition">
          <span>Madrid — Lisboa</span>
          <span>Independent practice · 2026</span>
        </div>
      </div>
    </header>
  )
}
