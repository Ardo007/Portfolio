import { ArrowUpRightIcon } from 'lucide-react'
import { awards } from '@/data/awards'

export function Awards() {
  return (
    <section
      id="awards"
      data-scene="line"
      aria-labelledby="awards-title"
      className="flex min-h-[80svh] flex-col justify-center px-gutter py-[12svh]"
    >
      <h2 id="awards-title" className="text-title wide">
        Awards
      </h2>
      <ul className="mt-10 grid gap-10 md:grid-cols-2">
        {awards.map((award) => (
          <li key={award.title}>
            <h3 className="text-xl font-bold lg:text-2xl">{award.title}</h3>
            <p className="mt-2 text-base text-mist lg:text-lg">
              {award.detail} {award.year}
            </p>
            {award.href && (
              <a
                href={award.href}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
              >
                See the results page
                <ArrowUpRightIcon aria-hidden className="size-4" />
              </a>
            )}
          </li>
        ))}
      </ul>
      <div data-stage aria-hidden className="mt-14 h-6" />
    </section>
  )
}
