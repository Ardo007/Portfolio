import { Awards } from '@/sections/Awards'
import { Contact } from '@/sections/Contact'
import { Intro } from '@/sections/Intro'
import { Projects } from '@/sections/Projects'

export function HomePage() {
  return (
    <div className="space-y-3 sm:space-y-4">
      <Intro />
      <Projects />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-[5fr_6fr]">
        <Awards />
        <Contact />
      </div>
    </div>
  )
}
