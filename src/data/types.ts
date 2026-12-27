/** Which scroll animation "How it works" uses on a project's page. */
export type ProjectVisual = 'waveform' | 'pipeline'

export interface ProjectStep {
  title: string
  body: string
  /** Short label shown under this step in the 'pipeline' visual. */
  label?: string
}

export interface Project {
  /** The page address, /projects/<id>, so keep it lowercase with no spaces. */
  id: string
  name: string
  /** One line for the card and the top of the page. 15 words at most. */
  summary: string
  picture: {
    /** File name inside public/. */
    file: string
    alt: string
  }
  problem: string
  steps: ProjectStep[]
  /** An honest limitation or caveat. */
  note?: string
  role: string
  team: string
  challenges: { title: string; challenge: string; learned: string }[]
  award?: { text: string; href: string }
  stack: string[]
  repo: string
  /** Leave out to show the steps as a plain list. */
  visual?: ProjectVisual
}

export interface Award {
  title: string
  detail: string
  year: string
  href?: string
}

export interface ContactLink {
  label: string
  text: string
  href: string
  /** When set, a copy button is shown that copies this value. */
  copy?: string
}
