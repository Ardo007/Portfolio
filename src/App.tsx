import { Route, Routes } from 'react-router'
import { Nav } from '@/components/Nav'
import { PageEffects } from '@/components/PageEffects'
import { Starfield } from '@/components/Starfield'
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
        className="sr-only z-50 bg-chalk px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <div className="mx-auto my-2 w-[calc(100%-1rem)] max-w-[72rem] space-y-3 sm:my-5 sm:w-[calc(100%-3rem)] sm:space-y-4">
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:id" element={<ProjectPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
      <Starfield />
      <PageEffects />
      <Toaster />
    </TooltipProvider>
  )
}
