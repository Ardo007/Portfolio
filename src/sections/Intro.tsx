import { Link } from 'react-router'
import { NameNetwork } from '@/components/NameNetwork'
import { Button } from '@/components/ui/button'
import { profile, resumeUrl } from '@/data/profile'

export function Intro() {
  return (
    <section id="intro" aria-label="Introduction" className="space-y-3 sm:space-y-4">
      <div className="panel px-gutter pt-6 pb-5">
        <NameNetwork />
      </div>
      <div className="panel zoom grid gap-6 px-gutter py-6 md:grid-cols-[5fr_6fr] md:gap-10">
        <div>
          <p className="display text-heading text-balance">{profile.headline}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/#projects">View projects</Link>
            </Button>
            <Button asChild variant="outline">
              <a href={resumeUrl} target="_blank" rel="noreferrer">
                Resume
              </a>
            </Button>
          </div>
        </div>
        <p className="leading-relaxed text-soft">
          {profile.statement} {profile.study}
        </p>
      </div>
    </section>
  )
}
