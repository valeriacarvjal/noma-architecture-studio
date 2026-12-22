import { Link } from 'react-router-dom'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link to="/#studio" className="site-footer__brand" aria-label="NŌMA — back to studio">
        NŌMA
      </Link>
      <p>Architecture for the spaces between.</p>
      <span>Madrid — Lisboa · 2026</span>
    </footer>
  )
}
