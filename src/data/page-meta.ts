import { profile } from './profile'
import { projects } from './projects'

const SITE = 'https://ardo007.github.io'

export interface PageMeta {
  title: string
  description: string
  url: string
  image: string
  imageAlt: string
}

/** Title, description and preview for a project page. Home's are in index.html. */
export function projectMeta(id: string): PageMeta | undefined {
  const project = projects.find((p) => p.id === id)
  if (!project) return undefined
  const base = `${SITE}${import.meta.env.BASE_URL}`
  return {
    title: `${project.name} | ${profile.firstName} ${profile.lastName}`,
    description: `${project.summary} A project by ${profile.firstName} ${profile.lastName}.`,
    url: `${base}projects/${id}`,
    image: `${base}generated/${id}-social.png`,
    imageAlt: project.picture.alt,
  }
}
