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

  return (
    <article key={project.id}>
      <header
        className={`px-gutter pt-[calc(var(--spacing-nav)+2rem)] ${image.isTall ? 'lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16' : ''}`}
      >
        <div className={image.isTall ? 'lg:self-center' : ''}>
          <Link
            to="/#projects"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-mist hover:text-signal"
          >
            <ArrowLeftIcon aria-hidden className="size-5" />
            Back to projects
          </Link>
          <h1 className="mt-6 max-w-[14ch] text-title wide text-balance">{project.name}</h1>
          <p className="mt-5 max-w-[36rem] text-lede font-semibold">{project.summary}</p>
          <h2 className="sr-only">Tech stack</h2>
          <ul className="mt-7 flex max-w-[36rem] flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li key={tech}>
                <Badge>{tech}</Badge>
              </li>
            ))}
          </ul>
          {project.award && (
            <p className="mt-7 max-w-[36rem] text-base lg:text-lg">
              <a
                href={project.award.href}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
              >
                {project.award.text}
              </a>
            </p>
          )}
        </div>
        <div className="mt-10 flex justify-center rounded-control border border-rule bg-stage p-5 lg:p-8">
          <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={image.isTall ? `min(${image.width}px, 80vw)` : `min(${image.width}px, 88vw)`}
            width={image.width}
            height={image.height}
            alt={project.picture.alt}
            fetchPriority="high"
            className={image.isTall ? 'h-auto max-h-[80svh] w-auto max-w-full' : 'h-auto max-w-full'}
          />
        </div>
      </header>

      <Block title="The problem">
        <p>{project.problem}</p>
      </Block>

      <HowItWorks project={project} />

      <Block title="My role" ruled>
        <p>{project.role}</p>
        <p className="mt-4 font-semibold text-paper">{project.team}</p>
      </Block>

      <Block title="Challenges and what I learned" ruled>
        <ul className="space-y-10">
          {project.challenges.map((item) => (
            <li key={item.title}>
              <h3 className="text-xl font-bold text-paper lg:text-2xl">{item.title}</h3>
              <p className="mt-3">{item.challenge}</p>
              <p className="mt-3">
                <span className="font-semibold text-paper">What I learned: </span>
                {item.learned}
              </p>
            </li>
          ))}
        </ul>
      </Block>

      <footer className="mx-gutter flex flex-col gap-10 border-t border-rule py-14 md:flex-row md:items-center md:justify-between">
        <Button asChild>
          <a href={project.repo} target="_blank" rel="noreferrer" className="self-start">
            View on GitHub
            <ArrowUpRightIcon aria-hidden />
          </a>
        </Button>
        {next && next.id !== project.id && (
          <Link to={`/projects/${next.id}`} className="group md:text-right">
            <span className="block text-base text-mist">Next project</span>
            <span className="mt-1 inline-flex items-center gap-2 text-2xl font-bold group-hover:text-signal">
              {next.name}
              <ArrowRightIcon aria-hidden className="size-6 shrink-0" />
            </span>
          </Link>
        )}
      </footer>
    </article>
  )
}

function Block({
  title,
  ruled = false,
  children,
}: {
  title: string
  ruled?: boolean
  children: ReactNode
}) {
  return (
    <section
      className={`mx-gutter py-12 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-20 ${ruled ? 'border-t border-rule' : ''}`}
    >
      <h2 className="max-w-[14ch] text-heading font-bold">{title}</h2>
      <div className="mt-6 max-w-[38rem] text-base leading-relaxed text-mist lg:mt-1 lg:text-lg">
        {children}
      </div>
    </section>
  )
}
