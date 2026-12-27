import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'
import { projectMeta } from './data/page-meta'
import { projects } from './data/projects'

const base = import.meta.env.BASE_URL

function render(path: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter basename={base} location={base + path}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}

/** Every page to write to disk. Home keeps the tags already in index.html. */
export function pages() {
  return [
    { file: 'index.html', path: base, html: render(''), meta: undefined },
    ...projects.map(({ id }) => ({
      file: `projects/${id}.html`,
      path: `${base}projects/${id}`,
      html: render(`projects/${id}`),
      meta: projectMeta(id),
    })),
    { file: '404.html', path: '', html: render('404'), meta: undefined },
  ]
}
