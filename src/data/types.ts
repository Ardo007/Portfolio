/** Which particle formation a project's full-screen moment uses. */
export type ProjectVisual = 'waveform' | 'pipeline'

export interface ProjectStep {
  title: string
  body: string
  /** Short label shown under this step in the 'pipeline' visual. */
  label?: string
}

export interface Project {
  /** Used as the anchor (#id), so keep it lowercase with no spaces. */
  id: string
  name: string
  navLabel: string
  tagline: string
  problem: string
  steps: ProjectStep[]
  /** An honest limitation or caveat. */
  note?: string
  role: string
  team: string
  stack: string[]
  repo: string
  visual: ProjectVisual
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
