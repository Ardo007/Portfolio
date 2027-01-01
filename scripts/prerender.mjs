// Runs after both Vite builds. Writes each page to its own HTML file, so it
// reads without JavaScript and its address works when opened directly.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { pages } from '../dist-ssr/entry-server.js'

const dist = new URL('../dist/', import.meta.url)

const swap = (html, find, value) => {
  const found = typeof find === 'string' ? html.includes(find) : find.test(html)
  if (!found) throw new Error(`Prerender: ${find} not found in index.html`)
  return html.replace(find, () => value)
}
const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

let template = await readFile(new URL('index.html', dist), 'utf8')

// Inline the CSS and preload the fonts.
const files = await readdir(new URL('assets/', dist))
const cssFile = files.find((f) => f.endsWith('.css'))
const fontFiles = files.filter((f) => f.endsWith('.woff2'))
if (!cssFile || fontFiles.length === 0) throw new Error('Prerender: CSS or font file missing from dist/assets')
const css = await readFile(new URL(`assets/${cssFile}`, dist), 'utf8')
const [link] = template.match(/<link rel="stylesheet"[^>]*>/) ?? []
if (!link) throw new Error('Prerender: stylesheet link not found')
const cssUrl = link.match(/href="([^"]*)"/)[1]
const preloads = fontFiles.map(
  (f) => `<link rel="preload" href="${cssUrl.replace(cssFile, f)}" as="font" type="font/woff2" crossorigin>`,
)
template = swap(
  template,
  link,
  `${preloads.join('')}<style>${css}</style>`,
)

const setMeta = (html, attribute, name, value) =>
  swap(
    html,
    new RegExp(`<meta\\s+${attribute}="${name}"\\s+content="[^"]*"\\s*/?>`),
    `<meta ${attribute}="${name}" content="${escape(value)}" />`,
  )

for (const { file, path, html: body, meta } of pages()) {
  let html = swap(template, '<div id="root"><!--app--></div>', `<div id="root" data-path="${path}">${body}</div>`)
  if (meta) {
    html = swap(html, /<title>[^<]*<\/title>/, `<title>${escape(meta.title)}</title>`)
    html = swap(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${meta.url}" />`)
    html = setMeta(html, 'name', 'description', meta.description)
    html = setMeta(html, 'property', 'og:url', meta.url)
    html = setMeta(html, 'property', 'og:title', meta.title)
    html = setMeta(html, 'property', 'og:description', meta.description)
    html = setMeta(html, 'property', 'og:image', meta.image)
    html = setMeta(html, 'property', 'og:image:alt', meta.imageAlt)
  }
  if (file === '404.html') {
    html = swap(html, /<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />')
  }
  const target = new URL(file, dist)
  await mkdir(new URL('./', target), { recursive: true })
  await writeFile(target, html)
  console.log(`Prerendered ${file} (${(html.length / 1024).toFixed(0)} KB)`)
}

await rm(new URL('../dist-ssr/', import.meta.url), { recursive: true })
