import { CopyIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { contactLinks, profile, resumeUrl } from '@/data/profile'

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast('Email copied')
  } catch {
    toast(`Couldn't copy. The address is ${value}`)
  }
}

export function Contact() {
  return (
    <section
      id="contact"
      data-scene="links"
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col justify-center px-gutter pt-nav pb-16 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,2fr)_minmax(0,5fr)] lg:content-center lg:items-center"
    >
      <div>
        <h2 id="contact-title" className="text-title wide">
          Contact
        </h2>
        <p className="mt-6 max-w-[26rem] text-lede font-semibold">{profile.availability}</p>
        <div className="mt-8 flex flex-wrap gap-3">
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
      </div>
      <div data-stage aria-hidden className="h-16 lg:h-[50svh]" />
      <ul className="pl-8 lg:pl-0">
        {contactLinks.map((link) => (
          <li key={link.label} className="relative flex items-center border-b border-rule">
            <span data-node aria-hidden className="absolute top-1/2 -left-4 size-0" />
            <a
              href={link.href}
              {...(link.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
              className="group min-w-0 flex-1 py-5 lg:py-7"
            >
              <span className="block text-2xl font-bold group-hover:text-signal lg:text-3xl">
                {link.label}
              </span>
              <span className="mt-1 block truncate text-base text-mist">{link.text}</span>
            </a>
            {link.copy && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Copy email address"
                    onClick={() => void copy(link.copy ?? '')}
                  >
                    <CopyIcon aria-hidden />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy email address</TooltipContent>
              </Tooltip>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
