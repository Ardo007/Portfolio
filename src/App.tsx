import { Route, Routes } from 'react-router'
import { Nav } from '@/components/Nav'
import { PageEffects } from '@/components/PageEffects'
import { ParticleField } from '@/components/ParticleField'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProjectPage } from '@/pages/ProjectPage'

export function App() {
  return (
    <TooltipProvider delayDuration={200}>
      <a
        href="#main"
        className="sr-only z-50 bg-signal px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {/* After the page, so scroll triggers are measured in page order. */}
      <ParticleField />
      <PageEffects />
      <Toaster />
    </TooltipProvider>
  )
}
