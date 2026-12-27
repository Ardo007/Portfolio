import { useRef } from 'react'
import { ProjectStage } from '@/components/ProjectStage'
import type { Project } from '@/data/types'
import { ScrollTrigger, useGSAP } from '@/lib/gsap'
import { sceneProgress } from '@/lib/scene-progress'

/** The steps, with the project's scroll animation beside them if it has one. */
export function HowItWorks({ project }: { project: Project }) {
  const section = useRef<HTMLElement>(null)
  const steps = useRef<HTMLOListElement>(null)
  const count = project.steps.length
  const animated = project.visual !== undefined

  useGSAP(
    () => {
      if (!animated) return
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
      return () => sceneProgress.delete(project.id)
    },
    { scope: section, dependencies: [project.id], revertOnUpdate: true },
  )

  return (
    <section
      ref={section}
      id={project.id}
      data-scene={project.visual}
      aria-labelledby="how-title"
      className={`group/project relative ${animated ? 'lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]' : ''}`}
    >
      {animated && <ProjectStage project={project} />}

      <div className="px-gutter pt-10 lg:col-start-1 lg:row-start-1 lg:pt-[24svh]">
        <h2 id="how-title" className="text-heading font-bold">
          How it works
        </h2>
        <ol ref={steps} className="mt-8 lg:mt-12">
          {project.steps.map((step, i) => (
            <li
              key={step.title}
              data-step={i}
              className={`group/step max-w-[34rem] border-t border-rule pt-6 pb-10 transition-colors duration-300 motion-safe:data-[on=true]:border-paper ${animated ? 'motion-safe:min-h-[30svh] lg:motion-safe:min-h-[42svh]' : ''}`}
            >
              <h3
                className={`text-2xl font-bold transition-colors duration-300 ${animated ? 'text-mist group-data-[on=true]/step:text-paper motion-reduce:text-paper' : ''}`}
              >
                {step.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-mist lg:text-lg">{step.body}</p>
            </li>
          ))}
        </ol>
        {project.note && (
          <p className="max-w-[34rem] border-t border-rule pt-6 pb-12 text-lg font-semibold lg:pb-[22svh]">
            {project.note}
          </p>
        )}
      </div>
    </section>
  )
}
