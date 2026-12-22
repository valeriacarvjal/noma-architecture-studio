import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { HomePage } from './HomePage.jsx'
import { NotFoundPage, ProjectDetail } from './ProjectDetail.jsx'
import { SiteHeader } from './SiteHeader.jsx'
import { StudioRuntimeProvider, useStudioRuntime } from './StudioRuntime.jsx'

function RouteScrollManager() {
  const location = useLocation()
  const { reducedMotion, scrollTo } = useStudioRuntime()

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (location.pathname === '/' && location.hash) {
        const target = document.getElementById(location.hash.slice(1))
        if (target) {
          scrollTo(target, { offset: -88, duration: reducedMotion ? 0 : 0.9, immediate: reducedMotion })
        }
      } else if (location.pathname.startsWith('/projects/')) {
        scrollTo(0, { immediate: true, offset: 0 })
      }
    })

    return () => cancelAnimationFrame(frame)
  }, [location.hash, location.key, location.pathname, reducedMotion, scrollTo])

  return null
}

function RouteCanonical() {
  const location = useLocation()

  useEffect(() => {
    const url = new URL(location.pathname, window.location.origin).href
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    let openGraphUrl = document.querySelector('meta[property="og:url"]')
    if (!openGraphUrl) {
      openGraphUrl = document.createElement('meta')
      openGraphUrl.setAttribute('property', 'og:url')
      document.head.appendChild(openGraphUrl)
    }
    canonical.href = url
    openGraphUrl.content = url
  }, [location.pathname])

  return null
}

function StudioRoutes() {
  return (
    <>
      <RouteScrollManager />
      <RouteCanonical />
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export function StudioRouter() {
  return (
    <StudioRuntimeProvider>
      <StudioRoutes />
    </StudioRuntimeProvider>
  )
}
