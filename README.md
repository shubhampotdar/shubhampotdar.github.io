# Shubham Potdar · portfolio

A one-page portfolio in Notion's visual language, built around one thread. The page opens on a line-drawn portrait that
draws itself in. As you scroll, the thread unwinds out of the portrait, runs down the side of the page and knits a small
one-line drawing for each chapter of the career, signs his name
under "Let's talk" mid-page, and flies on as a paper plane into what he is building now, his Instagram page and his
music, ending in a small knot in the footer.

Static site: [Astro](https://astro.build), TypeScript, hand-written CSS, no UI framework, no animation library.

## Versions

- **v1** was the first live site: tag `v1.0`, with a frozen built copy in `versions/v1/site` (serve it with
  `node scripts/serve-static.mjs versions/v1/site 4330`). It is not changed.
- **v2** is the live site: `main`, tag `v2.0`, published on `gh-pages`. It was built on branch `v2` to `PLAN-v2.md`,
  where work continues. It adds colour (a soft wash behind each
  drawing, a disc behind the portrait, tinted figure tiles for each company, a progress line under the nav, loops and a
  knotted loose end on the thread) and life: the free runs of thread bow and swing when you scroll, each drawing answers
  a hover or tap once, the portrait redraws when clicked, and "Email me" sends the paper plane on its dart. While you
  read, the thread plays a little on its own: every few seconds a run in view twitches, or the loose end swings, for
  half a minute after you last scrolled or moved the pointer. The thread ends by signing "Shubham" under the contact
  buttons as the reader reaches the end of the page, and the signature's last stroke folds into the plane. Past a
  company's heading, its name and the role being read stay pinned under the nav. There is a night version: it follows
  the system setting, and a small toggle in the nav pins day or night. Every motion ends exactly where scroll puts the
  thread; between movements, and once play has stopped, nothing moves and no frame is requested.
- **v3** is being made on branch `v3` to `PLAN-v3.md` (words in `CONTENT-v3.md`), and is not live. Experience is
  shorter and sharper, with internships as small grey cards apart from the full-time jobs. "Let's talk" moves to the
  middle as a title card, where the signature is written while it is on screen; the paper plane then takes off, arches
  down the rail and lands as the first stroke of the next drawing. After it: What I'm working on right now (Countersign,
  with its tour and a strip of screenshots, and MACD Monitor, with a tour of its dashboard), the content pipeline (Bombay
  Decoded as its example: how a reel gets made as a flowchart, Reel Studio in a sentence, the top reels as a fan of
  three), and By night (two music videos), and the thread ends in the footer. Five new drawings: doc, chart, reel, mic
  and end. v2 is kept as tag `v2.0` and `versions/v2/site` (port 4332).

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:4321, live reload
npm run build      # type-checks, then writes the static site to dist/
npm run preview    # serves dist/ at http://localhost:4331 (v3, on branch v3)
```

`dist/` is plain static files (one HTML page, two small scripts, one font file) and can go on any static host.

## Publishing

Live at **https://shubhampotdar.github.io**, served by GitHub Pages from the `gh-pages` branch. `main` holds the
source; `gh-pages` holds only the built site.

```bash
node scripts/publish.mjs   # builds, runs the media check with --ship, checks for a phone number, pushes dist/ to gh-pages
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
- v2's motion (`src/thread/life.ts` and the "life" half of `engine.ts`) runs on one `requestAnimationFrame` clock
  that only runs while something moves. Each connector's free run bows on its own spring (long runs lazier than short
  ones) and, when the thread plays, sums the modes of a plucked string; play is scheduled with a timer, not frames; each drawing in `drawings.ts` is a function of a pose `t` from 0 to 1 that is exactly its rest shape at both
  ends. A safety valve puts everything back to rest and stops the clock if it ever runs 4 seconds without input.

`PLAN.md` is the full build spec.

## Pictures and videos (v3)

Everything the new sections show is in `public/v3/`, under fixed names (the table is in `PLAN-v3.md` section 11). To
put a file in a slot, run `node scripts/media.mjs <file> <slot>`: it crops, resizes and compresses it (ffmpeg for
videos), writes it in place and marks the slot real in `public/v3/media.json`. No code changes. Raw files stay in
`reference/v3-assets/` (git-ignored). `node scripts/placeholders.mjs` writes a grey panel for any slot that is
missing. `node scripts/check.mjs --only=media --ship` fails while any shown slot is a placeholder or a video is owed;
`publish.mjs` runs it first (with the preview running). To ship before the files arrive, switch the block off in
`site.ts` (`decoded.reels.show`, `night.show`).

## Dev tools

- `http://localhost:4321/drawings` (dev server only): a contact sheet of all the drawings (fifteen in v3) at their real sizes. It is
  removed from the production build.
- `node scripts/check.mjs` runs the acceptance checks against a running preview (`npm run preview` first): thread never
  touches text at four widths, scrubbing, reduced motion, no JavaScript, copy matches `CONTENT.md`, no phone number in
  the output, performance. It drives the installed Google Chrome through `playwright-core` and writes screenshots and a
  report to `checks/` (git-ignored).

- `window.__thread` is a small test interface the scripts use: `active()` and `state()` (is the clock running, and
  why), `stress(k)` (every run at full stretch), `react(name)`, `runs()`, `pluck(y, h)`, `swing(v)`, `jam()` (a
  stuck clock, for the valve's check), `play(on)` (the thread's own play; `window.__threadPlay = false` set before
  the page loads keeps it off, as every capture script does), and `freeze(on)` with `advance(ms)` to step the clock
  by hand.
- `node scripts/film.mjs [url] [out] [width] [names…]` shoots film strips of the sway, a pluck, the loose end's swing
  and each drawing's reaction, frame by frame on a frozen clock, and (`sign`) the closing signature being written, frame
  by frame in scroll, to `checks/v2/film-<width>-<name>.png`.
- `node scripts/soak.mjs [url] [rounds] [widths] [cpu]` runs the rest and reaction flows over and over (with CPU
  throttling) and reports any time the page fails to go still.
- v2's checks in `scripts/check.mjs` add: washes clear of text, the thread clear of text at full stretch, still at
  rest, every reaction back to its exact rest shape, reduced motion, motion budgets, the safety valve, the night
  toggle (and text contrast in both themes), play (the thread moves on its own, always back to rest, never with reduced
  motion), and v1 untouched. v3's add: words (Experience at most 320 words and 60% of its v2 height), split, rows,
  sign, flight (the plane's path scrubbed in 16px steps), final, pipeline (the flowchart and the fan), media, video (with a stand-in clip) and frozen
  (v1 and v2 untouched, nothing pushed). Every screenshot check runs by day and by night
  (night shots in `checks/accept/<width>-dark/` and files ending `-dark`).

- `node scripts/artifact.mjs` (after `npm run build`) writes `artifact/portfolio.html` (git-ignored): the whole site in
  one file, with the font and scripts inlined, for publishing as a Claude artifact so it opens from a link on a phone.
  The artifact is a copy and does not follow later changes; regenerate and republish it after a rebuild.

## Privacy

No phone number anywhere on the site or in this repository. The résumé in `reference/resume/` carries one: it is
git-ignored and must never be shipped, linked or committed. Nothing in `reference/` is part of the site.
