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
      aria-labelledby="contact-title"
      className="panel zoom px-gutter py-6"
    >
      <h2 id="contact-title" className="display text-heading">
        Contact
      </h2>
      <p className="mt-4 text-lg leading-normal">{profile.availability}</p>
      <ul className="mt-4">
        {contactLinks.map((link) => (
          <li key={link.label} className="relative flex items-center border-t border-border">
            <a
              href={link.href}
              {...(link.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
              className="grid min-w-0 flex-1 grid-cols-[5.5rem_1fr] py-3 underline-offset-4 hover:underline"
            >
              <span className="text-soft">{link.label}</span>
              <span className="truncate font-semibold">{link.text}</span>
            </a>
            {link.copy && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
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
