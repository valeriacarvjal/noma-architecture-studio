import { ArchitectureExperience } from '../architecture/Experience.jsx'
import { ContactSection } from './ContactSection.jsx'
import { MaterialsSection } from './MaterialsSection.jsx'
import { ProjectsSection } from './ProjectsSection.jsx'
import { SiteFooter } from './SiteFooter.jsx'
import { StudioPhilosophy } from './StudioPhilosophy.jsx'
import { ArchitectureFilm } from './ArchitectureFilm.jsx'

export function HomePage() {
  return (
    <>
      <main className="studio-home">
        <section id="studio" data-site-section aria-label="00 — Studio">
          <ArchitectureExperience />
          <StudioPhilosophy />
          <ArchitectureFilm />
        </section>
        <ProjectsSection />
        <MaterialsSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}
