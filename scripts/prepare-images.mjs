// Runs before dev and build. For every project's picture in public/, writes
// compressed WebP sizes and a social preview into public/generated/, plus a
// small file with the dimensions so the layout never jumps.
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { projects } from '../src/data/projects.ts'

const WIDTHS = [480, 960, 1600]
// Match --color-night and --color-chalk in src/index.css.
const NIGHT = '#000000'
const CHALK = '#e9e8e4'

const pub = new URL('../public/', import.meta.url)
const out = new URL('generated/', pub)
await mkdir(out, { recursive: true })

const images = {}
for (const { id, picture } of projects) {
  const source = sharp(fileURLToPath(new URL(picture.file, pub)))
  const { width, height } = await source.metadata()

  const largest = Math.min(width, WIDTHS.at(-1))
  const widths = [...WIDTHS.filter((w) => w < largest), largest]
  for (const w of widths) {
    const data = await source.clone().resize(w).webp({ quality: 86 }).toBuffer()
    await writeFile(new URL(`${id}-${w}.webp`, out), data)
  }
  images[id] = { width: largest, height: Math.round((height * largest) / width), widths }

  // Social preview: the picture on the site's background. Tall pictures are cut off at the bottom.
  const tall = height > width
  const shot = tall
    ? await source.clone().resize({ width: 470 }).extract({ left: 0, top: 0, width: 470, height: 560 }).toBuffer()
    : await source.clone().resize({ width: 1040, height: 510, fit: 'inside' }).toBuffer()
  const size = await sharp(shot).metadata()
  const card = await sharp({ create: { width: 1200, height: 630, channels: 3, background: NIGHT } })
    .composite([
      { input: { create: { width: 1200, height: 10, channels: 3, background: CHALK } }, top: 0, left: 0 },
      {
        input: shot,
        left: Math.round((1200 - size.width) / 2),
        top: tall ? 70 : Math.round((640 - size.height) / 2),
      },
    ])
    .png({ palette: true })
    .toBuffer()
  await writeFile(new URL(`${id}-social.png`, out), card)
}

await writeFile(new URL('../src/data/images.generated.json', import.meta.url), `${JSON.stringify(images, null, 2)}\n`)
console.log(`Prepared pictures for ${projects.length} projects`)
