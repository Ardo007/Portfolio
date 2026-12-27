import { Awards } from '@/sections/Awards'
import { Contact } from '@/sections/Contact'
import { Intro } from '@/sections/Intro'
import { Projects } from '@/sections/Projects'

export function HomePage() {
  return (
    <>
      <Intro />
      <Projects />
      <Awards />
      <Contact />
    </>
  )
}
