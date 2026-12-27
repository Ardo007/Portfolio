import { Button } from '@/components/ui/button'
import { profile, resumeUrl } from '@/data/profile'
import { projects } from '@/data/projects'

export function Intro() {
  return (
    <section
      id="intro"
      data-scene="noise"
      aria-labelledby="intro-title"
      className="relative flex min-h-svh flex-col justify-end px-gutter pt-[calc(var(--spacing-nav)+14svh)] pb-[8svh]"
    >
      <h1 id="intro-title" className="text-name wide">
        <span data-avoid className="block w-fit">
          {profile.firstName}
        </span>{' '}
        <span data-avoid className="block w-fit">
          {profile.lastName}
        </span>
      </h1>
      <div data-avoid className="mt-8 max-w-[38rem] lg:mt-10">
        <p className="text-lede font-semibold">{profile.headline}</p>
        <p className="mt-4 text-base leading-relaxed text-mist lg:text-lg">{profile.bio}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <a href={`#${projects[0]?.id ?? 'contact'}`}>View projects</a>
          </Button>
          <Button asChild variant="outline">
            <a href={resumeUrl} target="_blank" rel="noreferrer">
              Resume
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
