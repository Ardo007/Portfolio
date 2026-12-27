import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { projectMeta } from '@/data/page-meta'
import { ScrollTrigger } from '@/lib/gsap'

const STORE = 'scroll-positions'

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

/**
 * Title and scroll position for each page. Back and forward return to where the
 * reader was, #links go to their section, and any other page opens at the top.
 */
export function PageEffects() {
  const { key, pathname, hash } = useLocation()
  const action = useNavigationType()
  const positions = useRef<Record<string, number>>({})
  const previousPath = useRef<string | null>(null)
  const homeTitle = useRef('')

  useLayoutEffect(() => {
    if (previousPath.current === null) {
      positions.current = readPositions()
      history.scrollRestoration = 'manual'
    }
    const firstLoad = previousPath.current === null
    const samePage = previousPath.current === pathname
    previousPath.current = pathname

    const id = pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1]
    if (firstLoad && !id) homeTitle.current = document.title
    const home = homeTitle.current || 'Ardashes Manougian | Networking and cybersecurity, Sydney'
    document.title = (id && projectMeta(id)?.title) || home

    const saved = positions.current[key]
    const target = hash ? document.getElementById(hash.slice(1)) : null
    const reloaded =
      firstLoad &&
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
        ?.type !== 'navigate'

    let restoring = 0
    if (firstLoad ? reloaded && saved !== undefined : action === 'POP') {
      const restore = () => window.scrollTo({ top: saved ?? 0, behavior: 'instant' })
      restore()
      // For addresses with a #link, the browser jumps to that section just after
      // this, even with manual restoration, so put the position back once more.
      restoring = requestAnimationFrame(restore)
    } else if (target) {
      target.scrollIntoView({ behavior: samePage ? 'auto' : 'instant' })
    } else if (!firstLoad) {
      window.scrollTo({ top: 0, behavior: samePage ? 'auto' : 'instant' })
    }

    // Keep keyboard and screen reader users in step with the new page or section.
    if (!firstLoad && (!samePage || target)) {
      const focus = target ?? document.getElementById('main')
      focus?.setAttribute('tabindex', '-1')
      focus?.focus({ preventScroll: true })
    }
    if (!firstLoad && !samePage) ScrollTrigger.refresh()

    const remember = () => {
      positions.current[key] = window.scrollY
    }
    const store = () => {
      remember()
      sessionStorage.setItem(STORE, JSON.stringify(positions.current))
    }
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('pagehide', store)
    return () => {
      cancelAnimationFrame(restoring)
      window.removeEventListener('scroll', remember)
      window.removeEventListener('pagehide', store)
    }
  }, [key, pathname, hash, action])

  return null
}
