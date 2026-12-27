import { ArrowUpRightIcon } from 'lucide-react'
import { useRef } from 'react'
import { ProjectStage } from '@/components/ProjectStage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Project } from '@/data/types'
import { ScrollTrigger, useGSAP } from '@/lib/gsap'
import { sceneProgress } from '@/lib/scene-progress'

export function ProjectSection({ project }: { project: Project }) {
  const section = useRef<HTMLElement>(null)
  const steps = useRef<HTMLOListElement>(null)
  const count = project.steps.length

  useGSAP(
    () => {
      // Step blocks and stage labels share data-step, so one index lights both.
      const marked = section.current?.querySelectorAll<HTMLElement>('[data-step]') ?? []
      let current = -2
      const update = (progress: number) => {
        sceneProgress.set(project.id, progress)
        const index = progress <= 0 ? -1 : Math.min(count - 1, Math.floor(progress * count))
        if (index === current) return
        current = index
        if (section.current) section.current.dataset.current = String(index)
        marked.forEach((el) => {
          el.dataset.on = String(Number(el.dataset.step) <= index)
        })
      }
      update(0)
      ScrollTrigger.create({
        trigger: steps.current,
        start: 'top 72%',
        end: 'bottom 72%',
        onUpdate: (self) => update(self.progress),
        onRefresh: (self) => update(self.progress),
      })
    },
    { scope: section, dependencies: [project.id] },
  )

  return (
    <section
      ref={section}
      id={project.id}
      data-scene={project.visual}
      aria-labelledby={`${project.id}-title`}
      className="group/project relative lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <ProjectStage project={project} />

      <div className="px-gutter lg:col-start-1 lg:row-start-1">
        <div className="flex flex-col justify-center py-10 lg:min-h-svh lg:py-24">
          <h2 id={`${project.id}-title`} className="text-title wide text-balance">
            {project.name}
          </h2>
          <p className="mt-4 text-lede font-semibold">{project.tagline}</p>
          <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-mist lg:text-lg">
            {project.problem}
          </p>
        </div>

        <h3 className="sr-only">How it works</h3>
        <ol ref={steps}>
          {project.steps.map((step, i) => (
            <li
              key={step.title}
              data-step={i}
              className="group/step min-h-[34svh] max-w-[34rem] border-t border-rule pt-6 pb-10 transition-colors duration-300 motion-safe:data-[on=true]:border-paper lg:min-h-[46svh]"
            >
              <h4 className="text-2xl font-bold text-mist transition-colors duration-300 group-data-[on=true]/step:text-paper motion-reduce:text-paper">
                {step.title}
              </h4>
              <p className="mt-3 text-base leading-relaxed text-mist lg:text-lg">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="flex max-w-[36rem] flex-col justify-center border-t border-rule py-12 lg:min-h-[80svh]">
          {project.note && <p className="text-lg font-semibold">{project.note}</p>}
          <h3 className="mt-8 text-2xl font-bold">My role</h3>
          <p className="mt-3 text-base leading-relaxed text-mist lg:text-lg">{project.role}</p>
          <p className="mt-3 text-base leading-relaxed text-mist lg:text-lg">{project.team}</p>
          <h3 className="sr-only">Tech stack</h3>
          <ul className="mt-8 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li key={tech}>
                <Badge>{tech}</Badge>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-8 w-fit">
            <a href={project.repo} target="_blank" rel="noreferrer">
              View {project.navLabel} on GitHub
              <ArrowUpRightIcon aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
