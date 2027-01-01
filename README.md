# Portfolio

Personal site of Ardashes Manougian: a scrolling home page and a page for each project, built with Vite, React, TypeScript, Tailwind CSS, shadcn/ui and React Router.

## Run it

Needs Node 24 or newer.

```bash
npm install
npm run dev       # local development
npm run build     # type-check, build and prerender into dist/
npm run preview   # serve the finished build at http://localhost:4173/
```

## Edit the content

All text lives in `src/data/`, separate from the layout:

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, headline, about text, availability line, contact links |
| `projects.ts` | Projects, in the order they appear |
| `awards.ts` | Awards |

- **Resume:** replace `public/Ardashes-Resume.pdf`, keeping the same file name.
- **Colours, fonts and spacing:** the `@theme` block in `src/index.css`. The site uses three colours: `night` (about 60%, the background), `chalk` (30%, boxes, text and the name) and `amber` (10%, only things you can press or that are moving). Every other shade is `chalk` mixed into `night`. If you change them, also change `scripts/prepare-images.mjs`, `public/favicon.svg` and the `theme-color` in `index.html`.
- **Page title, description and social preview:** `index.html` and `public/social-preview.png`.

## Add a project

1. Put a picture in `public/` (PNG, JPG or WebP).
2. Add an entry to `src/data/projects.ts`, with the picture's file name in `picture.file`.

The home page box, the page at `/projects/<id>`, its title and description, the compressed picture sizes and the social preview image all follow from the entry. While the dev server is running, use `npm run images` to pick up a new picture.

Everything in `public/` is published, so crop out anything private first.

`visual` is optional and picks the animation for "How it works". Without it, the steps show as a plain list.

- `waveform`: a scanned voice waveform. Its captions are specific to FilterPass.
- `pipeline`: packets moving through the project's steps. It is drawn for four steps; give each one a short `label`.

For a new shape, add a formation in `src/lib/formations.ts` and any labels in `src/components/HowItWorks.tsx`.

## How the pages work

The build writes each page to its own HTML file (`scripts/prerender.mjs`), so project addresses can be opened or refreshed directly on GitHub Pages. `PageEffects` sets the title and the scroll position when moving between pages.

## How the animation works

**The name on the home page** (`src/components/NameNetwork.tsx`) is a small simulated network. Each letter is a router, and packets take a shortest path to or from the globe. Switching a letter off makes the traffic find another way, or cuts letters off if there is none. An envelope crosses the network every few seconds, and the button sends one by hand. The links and routing are in `src/lib/network.ts`.

**"How it works"** on project pages (`src/components/HowItWorks.tsx`) plays by itself, one step at a time, then starts again. Clicking a step jumps to it. The shapes are in `src/lib/formations.ts`.

**The stars** behind every page are in `src/components/Starfield.tsx`.

The network and "How it works" each have a pause button. With `prefers-reduced-motion`, everything shows a still picture instead.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repository, set **Settings > Pages > Source** to **GitHub Actions** once.

The site is served from [ardashes.org](https://ardashes.org/), set under **Settings > Pages > Custom domain**, with its DNS records at Cloudflare. To change the domain, also update `SITE` in `src/data/page-meta.ts` and the full URLs in `index.html`.
