# Portfolio

Personal site of Ardashes Manougian: a single scrolling page built with Vite, React, TypeScript, Tailwind CSS, shadcn/ui and GSAP.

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

Add an entry to the array in `src/data/projects.ts`. The section, the nav link and the scroll animation follow from it. `visual` picks the particle shape:

- `waveform`: a scanned voice waveform. Its captions are specific to FilterPass.
- `pipeline`: packets moving through the project's steps. It is drawn for four steps; give each one a short `label`.

For a new shape, add a formation in `src/lib/formations.ts` and a stage in `src/components/ProjectStage.tsx`.

## How the animation works

`ParticleField` is one canvas over the whole page. Each section marks where its particles go with `data-stage`, and ScrollTrigger supplies the scroll position. Particle positions depend only on scroll position and time, so the motion reverses when scrolling up. With `prefers-reduced-motion`, each section shows a still picture instead.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repository, set **Settings > Pages > Source** to **GitHub Actions** once.

The site is served from `/Portfolio/`. If the repository is renamed, change `base` in `vite.config.ts` and the full URLs in `index.html`.
