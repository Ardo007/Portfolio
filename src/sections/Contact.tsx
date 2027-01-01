import { ArrowUpRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { contactLinks, profile, resumeUrl } from '@/data/profile'

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="panel zoom px-gutter py-6"
    >
      <h2 id="contact-title" className="display text-heading">
        Contact
      </h2>
      <p className="mt-4 text-lg leading-normal">{profile.availability}</p>
      <ul className="mt-4">
        {contactLinks.map((link) => (
          <li key={link.href} className="border-t border-border">
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 py-3 underline-offset-4 hover:underline"
            >
              {link.label && <span className="w-20 shrink-0 text-soft">{link.label}</span>}
              <span className="min-w-0 flex-1 truncate font-semibold">{link.text}</span>
              <ArrowUpRightIcon aria-hidden className="size-5 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button asChild>
          <a href={resumeUrl} target="_blank" rel="noreferrer">
            View resume
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={resumeUrl} download={profile.resumeFile}>
            Download resume
          </a>
        </Button>
      </div>
    </section>
  )
}
