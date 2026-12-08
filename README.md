# Shubham Potdar · portfolio

A one-page portfolio in Notion's visual language, built around one thread. The page opens on a line-drawn portrait that
draws itself in. As you scroll, the thread unwinds out of the portrait, runs down the side of the page and knits a small
one-line drawing for each chapter of the career, then signs his name under the contact buttons and ends as a paper
plane.

Static site: [Astro](https://astro.build), TypeScript, hand-written CSS, no UI framework, no animation library.

## Versions

- **v1** is the live site: branch `main`, tag `v1.0`, published on `gh-pages`, with a frozen built copy in
  `versions/v1/site` (serve it with `node scripts/serve-static.mjs versions/v1/site 4330`). It is not changed.
- **v2** is built on branch `v2` to `PLAN-v2.md` and is not published yet. It adds colour (a soft wash behind each
  drawing, a disc behind the portrait, tinted tiles and tags, a progress line under the nav, loops and a knotted loose
  end on the thread) and life: the free runs of thread bow when you scroll and can be plucked, the loose end swings and
  can be pulled (with a "Pull the thread" link to About), each drawing answers a hover or tap once, the portrait redraws
  when clicked, and "Email me" sends the paper plane on its dart. The thread ends by signing "Shubham" under the
  contact buttons as the reader reaches the end of the page, and the signature's last stroke folds into the plane.
  There is a night version: it follows the system setting, and a small toggle in the nav pins day or night. And there
  is sound, off by default: with the footer's Sound toggle on, plucking the thread with a click or a tap plays one soft
  note. Every motion is a short answer to the reader and ends
  exactly where scroll puts the thread; a few seconds after the reader stops, nothing moves and no frame is requested.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:4321, live reload
npm run build      # type-checks, then writes the static site to dist/
npm run preview    # serves dist/ at http://localhost:4331 (v2)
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
- Day and night come from one set of tokens in `src/styles/tokens.css`, each written `light-dark(day, night)`. The page
  follows `prefers-color-scheme` (no JavaScript needed); the nav toggle sets `data-theme` on `<html>`, kept in
  `localStorage` and applied by an inline script in `<head>` before the first paint.
- `src/thread/sound.ts` makes the notes: Karplus-Strong (a period of soft noise round a delay line one period long),
  pitched by the plucked run's length and snapped to a pentatonic scale. No AudioContext exists until the Sound toggle
  is switched on, and only plucks made with a click or a tap are voiced, never a pointer passing over.
- v2's motion (`src/thread/life.ts` and the "life" half of `engine.ts`) runs on one `requestAnimationFrame` clock
  that only runs while something moves. Each connector's free run bows on a spring and sums the modes of a plucked
  string; each drawing in `drawings.ts` is a function of a pose `t` from 0 to 1 that is exactly its rest shape at both
  ends. A safety valve puts everything back to rest and stops the clock if it ever runs 4 seconds without input.

`PLAN.md` is the full build spec.

## Dev tools

- `http://localhost:4321/drawings` (dev server only): a contact sheet of all ten drawings at their real sizes. It is
  removed from the production build.
- `node scripts/check.mjs` runs the acceptance checks against a running preview (`npm run preview` first): thread never
  touches text at four widths, scrubbing, reduced motion, no JavaScript, copy matches `CONTENT.md`, no phone number in
  the output, performance. It drives the installed Google Chrome through `playwright-core` and writes screenshots and a
  report to `checks/` (git-ignored).

- `window.__thread` is a small test interface the scripts use: `active()` and `state()` (is the clock running, and
  why), `stress(k)` (every run at full stretch), `react(name)`, `runs()`, `pluck(y, h)`, `swing(v)`, `jam()` (a
  stuck clock, for the valve's check), `sound()` and `noteFor(len)` (the sound's state and its note for a run), and
  `freeze(on)` with `advance(ms)` to step the clock by hand.
- `node scripts/film.mjs [url] [out] [width] [names…]` shoots film strips of the sway, a pluck, the loose end's swing
  and each drawing's reaction, frame by frame on a frozen clock, and (`sign`) the closing signature being written, frame
  by frame in scroll, to `checks/v2/film-<width>-<name>.png`.
- `node scripts/soak.mjs [url] [rounds] [widths] [cpu]` runs the rest and reaction flows over and over (with CPU
  throttling) and reports any time the page fails to go still.
- v2's checks in `scripts/check.mjs` add: washes clear of text, the thread clear of text at full stretch, still at
  rest, every reaction back to its exact rest shape, reduced motion, motion budgets, the safety valve, the night
  toggle (and text contrast in both themes), sound (silent until switched on, one note per click or tap, none on hover), and v1 untouched. Every screenshot check runs by day and by night
  (night shots in `checks/accept/<width>-dark/` and files ending `-dark`).

- `node scripts/artifact.mjs` (after `npm run build`) writes `artifact/portfolio.html` (git-ignored): the whole site in
  one file, with the font and scripts inlined, for publishing as a Claude artifact so it opens from a link on a phone.
  The artifact is a copy and does not follow later changes; regenerate and republish it after a rebuild.

## Privacy

No phone number anywhere on the site or in this repository. The résumé in `reference/resume/` carries one: it is
git-ignored and must never be shipped, linked or committed. Nothing in `reference/` is part of the site.
