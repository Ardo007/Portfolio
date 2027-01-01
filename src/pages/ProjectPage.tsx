import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { HowItWorks } from '@/components/HowItWorks'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { projectImage } from '@/data/images'
import { projects } from '@/data/projects'
import { NotFoundPage } from './NotFoundPage'

export function ProjectPage() {
  const { id } = useParams()
  const index = projects.findIndex((p) => p.id === id)
  const project = projects[index]
  if (!project) return <NotFoundPage />

  const next = projects[(index + 1) % projects.length]
  const image = projectImage(project.id)

  const problem = (
    <Block title="The problem">
      <p>{project.problem}</p>
    </Block>
  )

  return (
    <article key={project.id} className="space-y-3 sm:space-y-4">
      <header className="panel px-gutter pt-3 pb-6">
        <Link
          to="/#projects"
          className="inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline"
        >
          <ArrowLeftIcon aria-hidden className="size-5" />
          Back to projects
        </Link>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h1 className="display text-title">{project.name}</h1>
            <p className="mt-3 max-w-[38rem] text-lg leading-normal">{project.summary}</p>
          </div>
          <Button asChild>
            <a href={project.repo} target="_blank" rel="noreferrer">
              View on GitHub
              <ArrowUpRightIcon aria-hidden />
            </a>
          </Button>
        </div>
      </header>

      <HowItWorks key={project.id} project={project} />

      {/* A tall picture fills its column alone; a wide one leaves room for text under it. */}
      <div
        className={`grid gap-3 sm:gap-4 ${image.isTall ? 'md:grid-cols-[19rem_1fr]' : 'md:grid-cols-2'}`}
      >
        <div className="flex flex-col gap-3 sm:gap-4">
          {/* A tall picture is black, like the page, so it sits on its box rather than filling it. */}
          <div
            className={`panel zoom overflow-hidden ${image.isTall ? 'mx-auto w-full max-w-[19rem] p-4' : ''}`}
          >
            <div className={image.isTall ? 'overflow-hidden rounded-[1.25rem]' : ''}>
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.isTall ? '19rem' : '(min-width: 48rem) 32rem, 88vw'}
                width={image.width}
                height={image.height}
                alt={project.picture.alt}
                data-zoom
                className="h-auto w-full"
              />
            </div>
          </div>
          {!image.isTall && problem}
          <Block title="Built with">
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li key={tech}>
                  <Badge>{tech}</Badge>
                </li>
              ))}
            </ul>
          </Block>
        </div>
        <div className="flex flex-col gap-3 sm:gap-4">
          {image.isTall && problem}
          <Block title="My role">
            <p>{project.role}</p>
            <p className="mt-2 font-semibold text-chalk">{project.team}</p>
          </Block>
          <Block title="Challenges and what I learned">
            <ul className="space-y-4">
              {project.challenges.map((item) => (
                <li key={item.title}>
                  <h3 className="font-bold text-chalk">{item.title}</h3>
                  <p className="mt-1">
                    {item.challenge} <span className="font-semibold text-chalk">What I learned:</span>{' '}
                    {item.learned}
                  </p>
                </li>
              ))}
            </ul>
          </Block>
          {project.award && (
            <Block title="Award">
              <a
                href={project.award.href}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-chalk underline decoration-amber decoration-2 underline-offset-4 hover:no-underline"
              >
                {project.award.text}
              </a>
            </Block>
          )}
        </div>
      </div>

      {next && next.id !== project.id && (
        <footer className="panel zoom">
          <Link
            to={`/projects/${next.id}`}
            className="group flex items-center justify-between gap-4 px-gutter py-5"
          >
            <span>
              <span className="block text-soft">Next project</span>
              <span className="display mt-0.5 block text-heading underline-offset-4 group-hover:underline">
                {next.name}
              </span>
            </span>
            <ArrowRightIcon aria-hidden className="size-6 shrink-0" />
          </Link>
        </footer>
      )}
    </article>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel zoom p-5 last:grow md:px-6">
      <h2 className="display text-xl">{title}</h2>
      <div className="mt-2 max-w-[40rem] leading-relaxed text-soft">{children}</div>
    </section>
  )
}
