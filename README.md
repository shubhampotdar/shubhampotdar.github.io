# Shubham Potdar · portfolio

A one-page portfolio in Notion's visual language, built around one thread. The page opens on a line-drawn portrait that
draws itself in. As you scroll, the thread unwinds out of the portrait, runs down the side of the page and knits a small
one-line drawing for each chapter of the career, then ends as a paper plane beside the contact buttons.

Static site: [Astro](https://astro.build), TypeScript, hand-written CSS, no UI framework, no animation library.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:4321, live reload
npm run build      # type-checks, then writes the static site to dist/
npm run preview    # serves dist/ at http://localhost:4330
```

`dist/` is plain static files (one HTML page, two small scripts, one font file) and can go on any static host.

## Publishing

Live at **https://shubhampotdar.github.io**, served by GitHub Pages from the `gh-pages` branch. `main` holds the
source; `gh-pages` holds only the built site.

```bash
node scripts/publish.mjs   # builds, checks for a phone number, pushes dist/ to gh-pages; live in about a minute
```

The site is built here rather than on GitHub because GitHub Actions jobs do not start on this account while it has a
billing lock. `.github/workflows/deploy.yml` (build on GitHub on every push to `main`) is kept but switched off; once
the lock is cleared, turn it on in the Actions tab and set Pages' source to "GitHub Actions" to publish on every push.

## Edit the copy

Every word on the page is in [`src/data/site.ts`](src/data/site.ts): the hero, the about figures, each role and its
items, the early experience, the closer and the footer. Change it there; the markup reads from it.
`CONTENT.md` is the source the copy was written from.

- A role with four or more items lays them out in two columns on wide screens.
- Each role names its drawing (`drawing: 'coin'` and so on). The ten drawings live in
  [`src/thread/drawings.ts`](src/thread/drawings.ts).

## How the thread works

- `src/components/Portrait.astro` renders the portrait at build time as an inline SVG, so it shows without JavaScript.
  The artwork is split into one piece of ink per traced stroke (125 of them), and each piece is drawn and un-drawn
  through a mask of its own stroke, so a strand never carries bits of the lines it crosses. Loose ink that two strokes
  share (a little loop, a stub where lines cross) shows only while both are there. The split is made by
  `tools/split_portrait.py` (run with `uv`, see the header of that file) and stored in
  `src/thread/portrait.strokes.json`.
- `src/thread/engine.ts` lays the rest of the thread out in document pixels from the live positions of the drawing
  slots (`<div data-draw="…">`), then, on every scroll frame, shows the stretch of each segment between two lines that
  ride the viewport: the head line draws, the tail line pulls the thread back out. Scroll position is the only clock,
  so it reverses exactly. The one exception is the portrait drawing itself once on load.
- `src/thread/route.ts` routes the loose thread between drawings: down the centre of the drawings column on wide
  screens, down a 44px lane at the right edge on phones, never across text.
- `src/thread/kit.ts` is the small drawing kit (lines, curves, arcs, rounded corners, a hand-drawn warp).
- With `prefers-reduced-motion`, everything is drawn and nothing moves.

`PLAN.md` is the full build spec.

## Dev tools

- `http://localhost:4321/drawings` (dev server only): a contact sheet of all ten drawings at their real sizes. It is
  removed from the production build.
- `node scripts/check.mjs` runs the acceptance checks against a running preview (`npm run preview` first): thread never
  touches text at four widths, scrubbing, reduced motion, no JavaScript, copy matches `CONTENT.md`, no phone number in
  the output, performance. It drives the installed Google Chrome through `playwright-core` and writes screenshots and a
  report to `checks/` (git-ignored).

- `node scripts/artifact.mjs` (after `npm run build`) writes `artifact/portfolio.html` (git-ignored): the whole site in
  one file, with the font and scripts inlined, for publishing as a Claude artifact so it opens from a link on a phone.
  The artifact is a copy and does not follow later changes; regenerate and republish it after a rebuild.

## Privacy

No phone number anywhere on the site or in this repository. The résumé in `reference/resume/` carries one: it is
git-ignored and must never be shipped, linked or committed. Nothing in `reference/` is part of the site.
