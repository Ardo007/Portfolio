// Runs after both Vite builds: puts the rendered page into dist/index.html, so
// it reads without JavaScript, then inlines the CSS and preloads the font.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const dist = new URL('../dist/', import.meta.url)
const page = new URL('index.html', dist)
let html = await readFile(page, 'utf8')

const swap = (pattern, value) => {
  if (!html.includes(pattern)) throw new Error(`Prerender: ${pattern} not found in dist/index.html`)
  html = html.replace(pattern, () => value)
}

swap('<!--app-->', render())

const files = await readdir(new URL('assets/', dist))
const cssFile = files.find((f) => f.endsWith('.css'))
const fontFile = files.find((f) => f.endsWith('.woff2'))
if (!cssFile || !fontFile) throw new Error('Prerender: CSS or font file missing from dist/assets')

const css = await readFile(new URL(`assets/${cssFile}`, dist), 'utf8')
const [link] = html.match(/<link rel="stylesheet"[^>]*>/) ?? []
if (!link) throw new Error('Prerender: stylesheet link not found')
const fontUrl = link.match(/href="([^"]*)"/)[1].replace(cssFile, fontFile)
swap(link, `<link rel="preload" href="${fontUrl}" as="font" type="font/woff2" crossorigin><style>${css}</style>`)

await writeFile(page, html)
await rm(new URL('../dist-ssr/', import.meta.url), { recursive: true })
console.log(`Prerendered dist/index.html (${(html.length / 1024).toFixed(0)} KB)`)
