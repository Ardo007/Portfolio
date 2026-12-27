import generated from './images.generated.json'

interface GeneratedImage {
  width: number
  height: number
  widths: number[]
}

/** Paths and dimensions for a project's compressed picture. */
export function projectImage(id: string) {
  const image = (generated as Record<string, GeneratedImage>)[id]
  if (!image) throw new Error(`No picture prepared for "${id}". Run "npm run images".`)
  const url = (width: number) => `${import.meta.env.BASE_URL}generated/${id}-${width}.webp`
  return {
    src: url(image.width),
    srcSet: image.widths.map((w) => `${url(w)} ${w}w`).join(', '),
    width: image.width,
    height: image.height,
    isTall: image.height > image.width,
  }
}
