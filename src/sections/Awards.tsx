import { ArrowUpRightIcon } from 'lucide-react'
import { awards } from '@/data/awards'

export function Awards() {
  return (
    <section id="awards" aria-labelledby="awards-title" className="panel zoom px-gutter py-6">
      <h2 id="awards-title" className="display text-heading">
        Awards
      </h2>
      <ul className="mt-4 space-y-5">
        {awards.map((award) => (
          <li key={award.title}>
            <h3 className="text-lg font-bold">{award.title}</h3>
            <p className="mt-1 leading-normal text-soft">
              {award.detail}, {award.year}
            </p>
            {award.href && (
              <a
                href={award.href}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex min-h-8 items-center gap-1.5 font-semibold underline decoration-amber decoration-2 underline-offset-4 hover:no-underline"
              >
                See the results page
                <ArrowUpRightIcon aria-hidden className="size-4" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
