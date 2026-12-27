import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'
import { projectImage } from '@/data/images'
import { projects } from '@/data/projects'
import type { Project } from '@/data/types'

export function Projects() {
  return (
    <section
      id="projects"
      data-scene="frames"
      aria-labelledby="projects-title"
      className="px-gutter pt-[14svh] pb-[8svh]"
    >
      <h2 id="projects-title" className="text-title wide">
        Projects
      </h2>
      <ul className="mt-12 grid gap-12 md:grid-cols-2 md:gap-10 lg:gap-14">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const image = projectImage(project.id)
  return (
    <article
      data-node
      className="group relative flex h-full flex-col rounded-control border border-rule bg-ink-raised transition-colors hover:border-signal has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-signal"
    >
      {/* Tall pictures show from the top and run off the bottom; wide ones show whole. */}
      <div
        className={`flex aspect-[16/10] justify-center overflow-hidden rounded-t-control bg-stage ${image.isTall ? 'items-start pt-6' : 'items-center p-5'}`}
      >
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.isTall ? '(min-width: 48rem) 21vw, 45vw' : '(min-width: 48rem) 42vw, 85vw'}
          width={image.width}
          height={image.height}
          alt={project.picture.alt}
          className={`h-auto ${image.isTall ? 'w-1/2' : 'w-full'}`}
        />
      </div>
      <div className="flex flex-1 flex-col border-t border-rule p-5 lg:p-7">
        <h3 className="text-2xl font-bold lg:text-3xl">{project.name}</h3>
        <p className="mt-3 text-base leading-relaxed text-mist lg:text-lg">{project.summary}</p>
        {/* The link's ::after covers the card, so the whole card is clickable. */}
        <Link
          to={`/projects/${project.id}`}
          aria-label={`View project: ${project.name}`}
          className="mt-auto inline-flex w-fit items-center gap-2 pt-6 font-semibold group-hover:text-signal after:absolute after:inset-0 focus-visible:outline-none"
        >
          View project
          <ArrowRightIcon
            aria-hidden
            className="size-5 transition-transform motion-safe:group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  )
}
