# Portfolio

Personal site of Ardashes Manougian: a scrolling home page and a page for each project, built with Vite, React, TypeScript, Tailwind CSS, shadcn/ui, React Router and GSAP.

## Run it

Needs Node 24 or newer.

```bash
npm install
npm run dev       # local development
npm run build     # type-check, build and prerender into dist/
npm run preview   # serve the finished build at http://localhost:4173/Portfolio/
```

## Edit the content

All text lives in `src/data/`, separate from the layout:

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, headline, bio, availability line, contact links |
| `projects.ts` | Projects, in the order they appear |
| `awards.ts` | Awards |

- **Resume:** replace `public/Ardashes-Resume.pdf`, keeping the same file name.
- **Colours, fonts and spacing:** the `@theme` block in `src/index.css`.
- **Page title, description and social preview:** `index.html` and `public/social-preview.png`.

## Add a project

1. Put a picture in `public/` (PNG, JPG or WebP).
2. Add an entry to `src/data/projects.ts`, with the picture's file name in `picture.file`.

The card, the page at `/projects/<id>`, its title and description, the compressed picture sizes and the social preview image all follow from the entry. While the dev server is running, use `npm run images` to pick up a new picture.

Everything in `public/` is published, so crop out anything private first.

`visual` is optional and picks the scroll animation for "How it works". Without it, the steps show as a plain list.

- `waveform`: a scanned voice waveform. Its captions are specific to FilterPass.
- `pipeline`: packets moving through the project's steps. It is drawn for four steps; give each one a short `label`.

For a new shape, add a formation in `src/lib/formations.ts` and a stage in `src/components/ProjectStage.tsx`.

## How the pages work

The build writes each page to its own HTML file (`scripts/prerender.mjs`), so project addresses can be opened or refreshed directly on GitHub Pages. `PageEffects` sets the title and the scroll position when moving between pages.

## How the animation works

`ParticleField` is one canvas over the whole page, restarted on each page. Each section marks where its particles go with `data-stage` or `data-node`, and ScrollTrigger supplies the scroll position. Particle positions depend only on scroll position and time, so the motion reverses when scrolling up. With `prefers-reduced-motion`, each section shows a still picture instead.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repository, set **Settings > Pages > Source** to **GitHub Actions** once.

The site is served from `/Portfolio/`. If the repository is renamed, change `base` in `vite.config.ts` and the full URLs in `index.html`.
