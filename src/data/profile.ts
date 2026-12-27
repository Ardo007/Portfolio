import type { ContactLink } from './types'

export const profile = {
  firstName: 'Ardashes',
  lastName: 'Manougian',
  headline: 'Networking and cybersecurity student in Sydney.',
  bio: "I study a Bachelor of Computing Science at UTS, majoring in networking and cybersecurity. I build tools that pick out what doesn't belong, like tunnels hidden in DNS traffic and AI-generated voices. I also work part-time at a service station, where I troubleshoot EFTPOS terminals, barcode scanners and printers.",
  availability: "I'm open to IT support and cybersecurity opportunities in Sydney.",
  /** File name inside public/. */
  resumeFile: 'Ardashes-Resume.pdf',
}

export const resumeUrl = `${import.meta.env.BASE_URL}${profile.resumeFile}`

export const contactLinks: ContactLink[] = [
  { label: 'GitHub', text: 'Ardo007', href: 'https://github.com/Ardo007' },
  {
    label: 'Email',
    text: 'ardashes007@outlook.com',
    href: 'mailto:ardashes007@outlook.com',
    copy: 'ardashes007@outlook.com',
  },
  { label: 'LinkedIn', text: 'ardashes007', href: 'https://www.linkedin.com/in/ardashes007/' },
]
