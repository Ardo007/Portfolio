import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { projectImage } from '@/data/images'
import { projects } from '@/data/projects'
import type { Project } from '@/data/types'

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title" className="display w-fit rounded-control bg-night px-2 py-1 text-heading">
        Projects
      </h2>
      <ul className="mt-2 grid gap-3 sm:gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectBox project={project} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ProjectBox({ project }: { project: Project }) {
  const image = projectImage(project.id)
  return (
    <article className="panel zoom flex h-full flex-col overflow-hidden [--zoom:1.02]">
      {/* Tall pictures show from the top and run off the bottom; wide ones show whole. */}
      <div
        className={`flex h-52 justify-center overflow-hidden px-5 ${image.isTall ? 'items-start pt-5' : 'items-center'}`}
      >
        <div
          className={`overflow-hidden ${image.isTall ? 'w-52 rounded-t-2xl' : 'rounded-control'}`}
        >
          <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={image.isTall ? '13rem' : '(min-width: 48rem) 30rem, 85vw'}
            width={image.width}
            height={image.height}
            alt={project.picture.alt}
            data-zoom
            className="h-auto w-full"
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col items-start p-5">
        <h3 className="display text-heading">{project.name}</h3>
        <p className="mt-2 mb-5 leading-normal text-soft">{project.summary}</p>
        <Button asChild className="mt-auto">
          <Link to={`/projects/${project.id}`} aria-label={`See how it works: ${project.name}`}>
            See how it works
          </Link>
        </Button>
      </div>
    </article>
  )
}
