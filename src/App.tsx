import { Nav } from '@/components/Nav'
import { ParticleField } from '@/components/ParticleField'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { projects } from '@/data/projects'
import { Awards } from '@/sections/Awards'
import { Contact } from '@/sections/Contact'
import { Intro } from '@/sections/Intro'
import { ProjectSection } from '@/sections/ProjectSection'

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
        <Intro />
        {projects.map((project) => (
          <ProjectSection key={project.id} project={project} />
        ))}
        <Awards />
        <Contact />
      </main>
      {/* Mounted last, so its scroll triggers are measured after the sections'. */}
      <ParticleField />
      <Toaster />
    </TooltipProvider>
  )
}
