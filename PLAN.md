# One thread — build spec for Shubham Potdar’s portfolio

A single-page portfolio in Notion’s visual language whose only illustration is one thread. The thread starts as Shubham’s line-drawn portrait. Scrolling pulls it out of the portrait and down the right-hand side of the page, where at each chapter of his career it knits itself into a small one-line drawing of what he worked on, then slides on to the next. It ends as a paper plane beside the contact buttons.

Read this file, then `CONTENT.md` (all copy), then open `spike/thread-demo.html` (a working proof of the mechanic) before writing any code.

## 1. The five rules

Every design and engineering choice below follows from these. When something is unspecified, decide by them.

1. **One thread.** One stroke weight, one colour, never branching. It is the only illustration on the page.
2. **The thread slides along its own path.** It has a head and a tail. Drawings appear at the head and are pulled back out at the tail, so each drawing unwinds as the next one forms. Nothing fades, pops or morphs.
3. **Scroll is the only clock.** The one exception is the portrait drawing itself once on load. Everything is a pure function of scroll position, so it reverses exactly. Native scrolling only: no pinning, no scroll-jacking, no smooth-scroll library.
4. **The thread never touches text.**
5. **Everything else is still.** Type, whitespace, two button styles. No other animation beyond hover and focus states.

## 2. What is already in this folder

| Path | What it is |
| --- | --- |
| `CONTENT.md` | Final copy for every section, with the thread drawing assigned to each role. Source of truth for facts. |
| `reference/portrait/portrait-source.jpg` | The portrait, 1199×1600, line drawing on cream. Do not ship this file. |
| `reference/resume/resume.pdf` | The résumé, for cross-checking only. Do not ship or link it (it carries a phone number). |
| `tools/trace_portrait.py` | Converts the portrait into the two layers the site needs. Already run; re-run only to change options. |
| `spike/portrait-trace/portrait.strokes.json` | The traced portrait: `crop`, `lineWidth`, `maskWidth`, `exitPoint`, `exitTangent`, `strokes` (125 ordered centreline polylines, 11,117px total, source-pixel coordinates) and `art` (the exact drawing as one filled SVG path, 91 KB). |
| `spike/portrait-trace/preview-*.png` | Original vs traced, drawing-order heat map, face zooms. Look at these. |
| `spike/thread-demo.html` | **Reference implementation.** Portrait draw-on, scroll unravel, document-space thread, two drawings (coin, woven table), head/tail logic, all in about 150 lines of script. Serve it with the `thread-spike` config in `.claude/launch.json`. |

The spike is a proof, not a starting codebase: rebuild cleanly, but port its `show()`, `layout()` and `frame()` logic, which is tested.

## 3. The page, top to bottom

| # | Section | Text side | What the thread does |
| --- | --- | --- | --- |
| 0 | Nav | Name, two anchors, pill button | Passes underneath it |
| 1 | Hero | Centred H1, sub, two pills | Draws the portrait once on load. The table line under the figure sweeps left to right and its loose end dangles at bottom right |
| 2 | About | Lead paragraph, three figures | Portrait unravels (body first, face last, table line last) while the loose end runs down into the rail. No drawing here |
| 3 | Toku | Company header, 8 items | Stablecoin |
| 4 | Firstwork | Company header, 3 items | A woven table |
| 5 | Rippling | Company header | Laptop |
| 5a | Rippling, SWE 2 | Phase header, 4 items | Padlock |
| 5b | Rippling, SWE | Phase header, 4 items | Globe |
| 5c | Rippling, SWE (UI) | Phase header, 4 items | Trophy |
| 6 | Early experience | Three compact rows | Building blocks, coffee cup, graduation cap |
| 7 | Closer | Centred H2, sub, two pills | Leaves the rail, sweeps to the centre, loops, ends as a paper plane |
| 8 | Footer | One line | Nothing |

The thread begins in the centre (portrait), spends the career on the side, and returns to the centre to finish.

## 4. Layout

Container: `max-width: 1200px`, inline padding `clamp(20px, 5vw, 48px)`.

**Desktop, 1024px and up.** 12 columns, 24px gap. Text occupies columns 1–7. Column 8 stays empty. Drawings are centred in columns 9–12, and the centre line of those columns is the **rail**: the thread runs down it between drawings. Each drawing’s slot is top-aligned with its role header.

```
│ Shubham Potdar                         Experience  Contact [Get in touch] │
│                         Hi, I’m Shubham.                                  │
│                  Senior full-stack engineer. …                            │
│                   [Get in touch] [LinkedIn]                               │
│                         ( portrait )                                      │
│        ‿‿‿‿‿‿‿‿‿‿‿‿‿‿ table line ‿‿‿‿‿‿‿‿‿‿‿‿‿‿‿‿‿‿‿╮                     │
│ I work AI-native. I direct coding agents …           │  ← rail            │
│ [~1,100]  [100K+]  [2×]                              │                    │
│ Experience                                           │                    │
│ Toku                                              ╭──┴──╮                 │
│ Senior Software Engineer (Full Stack)             │  $  │                 │
│ ▪ item        ▪ item                              ╰──┬──╯                 │
│ ▪ item        ▪ item                                 │                    │
└ text: columns 1–7 ───────────────────────────── drawings: columns 9–12 ───┘
```

**Tablet, 640–1023px.** Same idea, text in columns 1–8, drawings in 9–12 at the smaller sizes below.

**Phone, under 640px.** One column. Reserve a 44px **lane** at the right edge of the container; the rail is the centre of that lane and no text may enter it (role blocks get `padding-right: 44px`). Each drawing sits right-aligned above its role header with 40px of clear space above and below it. The thread comes down the lane, swings left into the top of the drawing through the clear band, and swings back out to the lane through the band below. The spike does **not** do this and its thread crosses the text on a phone; see it fail at 375px before you fix it.

Drawing slot sizes (square unless noted), also capped at `30svh` so they stay whole on short screens:

| Slot | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Portrait | `min(760px, 100%)` wide, aspect from `crop` | same | full width |
| Company (Toku, Firstwork, Rippling) | 280 | 200 | 148 |
| Rippling phase | 160 | 128 | 104 |
| Early experience | 120 | 104 | 88 |
| Closer paper plane | 220×150 | 180×120 | 150×100 |

Vertical rhythm: 160px between major sections on desktop (96px on phones), 120px between companies, 72px between Rippling phases. Hero is `min-height: 100svh` with the portrait pinned to its bottom edge by `margin-top: auto`, so the table line sits at the fold.

Item lists (heading + body pairs) use a two-column grid inside the text area on desktop when a role has four or more items, one column otherwise and on phones.

## 5. Look

Measured from the live notion.com home page on 2026-11-25. Notion’s display face, Die Grotesk, is a licensed typeface; **use Inter**, which is Notion’s own declared fallback and its app typeface.

**Type.** Self-host Inter Variable (`@fontsource-variable/inter`, use the optical-size axis if the package exposes it). One family only.

| Role | Size / line height | Weight | Tracking |
| --- | --- | --- | --- |
| Hero H1, closer H2 | `clamp(44px, 6.4vw, 80px)` / 1.0 | 500 | −0.035em |
| Company name | `clamp(38px, 4.2vw, 54px)` / 1.04 | 500 | −0.03em |
| About lead | `clamp(20px, 2.2vw, 28px)` / 1.35 | 500 | −0.02em |
| Rippling phase title, early-experience name | 24 / 32 | 500 | −0.02em |
| Hero sub, role line | 18 / 28 | 400 | −0.01em |
| Item heading | 16 / 24 | 500 | 0 |
| Body, item body | 16 / 24 | 400 | 0 |
| Section label, meta, nav | 14 / 20 | 500 (label), 400 (meta) | 0 |
| Figure in a stat tile | 40 / 44 | 500 | −0.03em |

Use `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, tabular numerals on dates.

**Colour.** Monochrome. No accent colour anywhere except the focus ring.

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `rgba(0,0,0,.95)` | Headings, the thread, the portrait |
| `--ink-body` | `rgba(0,0,0,.9)` | Body, item headings |
| `--ink-muted` | `rgba(0,0,0,.54)` | Item bodies, meta, labels |
| `--ink-faint` | `oklch(0.7003 0.0079 80.7)` | Footer, footnotes |
| `--paper` | `#fff` | Page |
| `--paper-warm` | `#f6f5f4` | Secondary button, stat tiles, tags |
| `--hairline` | `rgba(0,0,0,.1)` | Borders, nav rule |
| `--hairline-soft` | `oklch(0.9523 0.0028 84.6)` | Quiet dividers |
| `--focus` | `#0075de` | `:focus-visible` outline only |

**Shape.** Buttons are pills: 44px tall, `padding: 0 24px`, 16px/500, radius 999px. Primary is `#000` on white text, secondary is `--paper-warm` with black text. Nav pill is 32px tall, 14px/500, `rgba(0,0,0,.05)`. Stat tiles and tags: `--paper-warm`, radius 12px (tiles) and 6px (tags), no border. Nav is 64px, sticky, white, and gains a 1px `--hairline` bottom rule once the page has scrolled. If a shadow is ever needed, use Notion’s: `0 .175px 1.041px rgba(0,0,0,.01), 0 .8px 2.925px rgba(0,0,0,.02), 0 2.025px 7.847px rgba(0,0,0,.027), 0 4px 18px rgba(0,0,0,.04)`.

**Thread.** Stroke `--ink`, round caps and joins, width `clamp(1.2px, lineWidth × portraitScale, 1.5px)` so it exactly matches the portrait’s line where the two meet.

No dark mode in this version.

## 6. The thread engine

One absolutely positioned `<svg id="thread">` covering the whole document, `pointer-events: none`, `aria-hidden`, above content and below the nav. All geometry is in document pixels and is computed from the live positions of the slot elements, so the layout drives the thread and never the reverse.

**Segments, in order:** portrait strokes → [connector → drawing] for every station → the final drawing. Each segment is its own `<path>` (dash patterns restart on every subpath, so one path per stroke). Each stores its polyline length and a **band**: the vertical range of the document that reveals it. A drawing’s band is its slot’s top to bottom. A connector’s band is its start y to its end y.

**Per frame, two numbers:**

```
P = scrollY + HEAD_LINE × vh      // where the thread's tip rides          HEAD_LINE = 0.72
Q = scrollY + TAIL_LINE × vh      // above this line the thread is pulled out   TAIL_LINE = 0.10
head = clamp01((P − band.start) / (band.end − band.start))
tail = clamp01((Q − band.start) / (band.end − band.start))
show the stretch [tail × length, head × length] of the segment
```

With these values each drawing is knitted as it rises through the lower part of the screen, stays whole across the middle, and unwinds as it slips under the nav, by which time the next one is usually forming. That overlap is the effect Shubham asked for; tune the two constants by eye, not the mechanism.

**Portrait.** Head is time-driven: `intro` runs 0→1 over 2.8s on first paint (ease in-out), mapped through each stroke’s cumulative share of the total length so strokes draw in sequence. Tail is scroll-driven: `u = clamp01(scrollY / (0.62 × vh))`, mapped the same way. If the page loads already scrolled, or motion is reduced, `intro = 1` immediately.

**Three continuity fixes** (the first is in the spike, the other two are not):

1. The first connector’s head band starts at `min(exit.y, HEAD_LINE × vh)` so the thread starts moving on the first pixel of scroll, and it shows a 6% “loose end” once the intro finishes, as the cue to scroll.
2. The tail must never rest. When the portrait finishes unravelling (`scrollY = 0.62 × vh`) the tail should pass straight into the first connector: start that connector’s tail band at `(0.62 + TAIL_LINE) × vh` rather than at the exit point’s y.
3. Ramp `HEAD_LINE` from 0.72 to 1.0 over the last `0.6 × vh` of scroll so the paper plane finishes exactly at the bottom of the page. The final drawing is never pulled out (its tail stays 0).

**Showing a stretch of a path.** Use a positive dash offset; do not use a zero-length leading dash (round caps render it as a stray dot) or a negative offset (unreliable in older Safari):

```js
const A = tail * len, B = (head - tail) * len, G = len + 20;
if (B < 0.5) hide(path); else { dasharray = `${B} ${G}`; dashoffset = B + G - A; }
```

Cache the last `[tail, head]` per segment and skip unchanged ones, which makes off-screen segments free.

**Connectors.** A cubic from the previous exit, leaving along its tangent, to the next entry, arriving vertically, routed through the rail. Add a slow sway (about 7px amplitude, about 330px wavelength) that is pinned to zero at both ends and is a deterministic function of y, so it never changes between layouts. The first connector leaves the portrait from `exitPoint` along `exitTangent`. The last one leaves the rail, crosses to the centre through the empty band above the closer, and enters the paper-plane slot from its right.

**Lifecycle.** Build on load. Rebuild on resize (debounced 120ms), after `document.fonts.ready`, and on a `ResizeObserver` on the main container. Before measuring the document height, set the overlay’s own height to 0, or it inflates the measurement. Scroll listener is passive and coalesced into one `requestAnimationFrame`.

## 7. The portrait

A uniform-width trace of the portrait loses the bold eyebrows and the beard hatching, and with them the likeness (compare `preview-face-original.png` with `preview-face-traced.png`). So the portrait is two layers:

- **Shown:** `art`, the exact drawing as a filled path, in `--ink`.
- **Controlling it:** an SVG `<mask>` holding the 125 centreline `strokes` in white at `maskWidth` (10 source px, which uncovers 99.98% of the ink). Animating those strokes’ dashes draws and un-draws the real artwork along the path of the thread.

Both sit in one `<g transform="translate(…) scale(…)">` that maps `crop` onto the hero’s portrait slot; the mask uses `maskUnits="userSpaceOnUse"`. The spike’s `layout()` does exactly this.

Stroke order is already body first, then hands, face and hair, then the table line left to right, ending at `exitPoint` on the right. This order matters: unravelling head-first leaves a headless body on screen, which reads badly; body-first leaves the face until last. Check `preview-order.png` and, if a few strokes are visibly out of sequence when you scrub, improve the ordering in `tools/trace_portrait.py` (`order_strokes`) rather than patching it in the site.

Polish items: fade the first 24px of the table line’s left end with a gradient so it trails off instead of stopping at the crop edge; give the slot an accessible name (the alt text in `CONTENT.md`).

Without JavaScript the hero must still show the portrait: render `art` inline and unmasked at build time, and let the engine take over (see section 10).

## 8. The drawings

Ten drawings, each a function returning one continuous polyline in a unit square, entering at top centre `(0.5, 0)` and leaving at bottom centre `(0.5, 1)`, mapped onto its slot. Build them from the small kit in the spike (`line`, `cubic`, `ring`, `chaikin`) plus a slight deterministic wobble so they share the portrait’s hand-drawn quality. No fills. Lines may cross and overlap, as they do in one-line art.

The best ones make the entering or leaving thread part of the object:

| Drawing | Used for | Notes |
| --- | --- | --- |
| Stablecoin | Toku | In the spike: the thread drops through the rim and becomes the bar of the `$`, then spirals out through two rims. Refine; consider a second rim offset below to suggest a stack |
| Woven table | Firstwork | In the spike: serpentine rows, then serpentine columns, with the turns bulging into the margin. Consider a doubled top line as a header row |
| Laptop | Rippling | Screen, hinge, keyboard deck in slight perspective. The thread can leave as the charging cable |
| Padlock | Rippling SWE 2 | The thread arrives as the shackle, then the body, then a keyhole |
| Globe | Rippling SWE | Circle, two meridians, equator and one latitude |
| Trophy | Rippling SWE (UI) | Cup, two handles, stem, base |
| Building blocks | Rippling intern | Three offset blocks, like stacked components |
| Coffee cup | NEC | The thread arrives as the steam, then cup, handle, saucer |
| Graduation cap | FusionEra | Board, cap, and the thread leaves as the tassel |
| Paper plane | Closer | Enters from the right, loop-the-loop, then the plane. No exit: the thread ends at it |

**These cannot be judged from code.** Build a dev-only contact sheet page that renders all ten at their real sizes (280, 160, 120) and iterate with screenshots until each is recognisable in under a second at its smallest size. Budget real time for this step; it decides whether the site feels crafted.

## 9. Stack and structure

Astro (latest stable), static output, TypeScript, no UI framework, hand-written CSS with custom properties, no animation library. If Astro scaffolding fights you, plain Vite + TypeScript is an acceptable fallback; the engine is framework-free either way. Scaffold at the folder root and leave `PLAN.md`, `CONTENT.md`, `reference/`, `spike/` and `tools/` where they are.

```
src/
  pages/index.astro            pages/drawings.astro   (dev contact sheet, unlinked)
  components/                  Nav, Hero, About, Role, Phase, EarlyRole, Closer, Footer, Station
  data/site.ts                 every word on the page, from CONTENT.md
  styles/tokens.css  base.css
  thread/engine.ts             layout, frame, show, intro, observers
  thread/route.ts              connectors and the rail/lane
  thread/kit.ts                line, cubic, ring, chaikin, wobble
  thread/drawings.ts           one function per drawing
  thread/portrait.strokes.json copied from spike/portrait-trace/
public/favicon.svg             a small loop of thread
```

A `Station` is just an empty, correctly sized slot element with `data-draw="coin"`; the engine finds every one in document order.

## 10. Accessibility, motion and fallbacks

- Real landmarks and a sane heading order: H1 in the hero, H2 per company and section, H3 per Rippling phase. Buttons are links. A skip link. Visible `:focus-visible` rings.
- `prefers-reduced-motion: reduce`: no intro, no scroll animation. Every segment is fully drawn and static.
- No JavaScript: all content and the full portrait are visible. Add a `js` class to `<html>` from an inline head script; hide the static portrait only under `.js`, and remove the class if the engine has not started within 2 seconds.
- `--ink-muted` on white is 4.6:1, which passes AA at 16px. Do not go lighter for body text.
- Largest contentful paint is the H1, which is plain HTML. The engine must cause no layout shift: every slot has a fixed size or aspect ratio in CSS.
- Budget: under 90 KB gzipped JavaScript including the portrait data; under 8ms of script per frame while scrolling with 4× CPU throttling.

## 11. Build order

1. Scaffold, tokens, base styles, fonts. Build the whole page as static HTML and CSS with every word from `CONTENT.md` and empty slots where drawings go. Screenshot at 1440, 1024, 768 and 375 wide and get the typography and spacing right before any thread exists.
2. Port the engine and the portrait from the spike. Add the rail and lane routing and the three continuity fixes.
3. Draw the ten drawings on the contact sheet. Iterate.
4. Wire the stations, tune `HEAD_LINE`, `TAIL_LINE` and the unravel distance by scrubbing.
5. Reduced motion, no-JS fallback, nav rule, meta tags, favicon.
6. Run every check in section 12 and fix what fails.

## 12. Acceptance checks

Report each of these with evidence (screenshots or numbers), not a summary.

1. `npm run build` passes with no warnings that matter, and the built site serves.
2. Screenshots at 1440×900, 1024×768, 768×1024 and 375×812 of: the hero after the intro, mid-unravel, every station at rest, and the closer.
3. **Thread never touches text.** Run this in the page at each of the four widths; it must return 0:
   ```js
   const rects = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
   let hits = 0;
   for (const p of document.querySelectorAll('#thread .lines path')) {
     for (let d = 0, L = p.getTotalLength(); d <= L; d += 6) {
       const { x, y } = p.getPointAtLength(d), cx = x - scrollX, cy = y - scrollY;
       if (rects.some(r => cx > r.left - 4 && cx < r.right + 4 && cy > r.top - 2 && cy < r.bottom + 2)) hits++;
     }
   }
   hits
   ```
4. Scrub from top to bottom and back in 40px steps: no console errors, the portrait is whole again at the top, the paper plane is complete at the bottom, and no drawing is ever left partially drawn while fully inside the middle 40% of the viewport.
5. Reduced motion emulated: everything drawn, nothing moves.
6. JavaScript disabled: content and portrait present.
7. Every figure, date, title and technology on the page matches `CONTENT.md`. No phone number anywhere in the output.
8. Performance budgets from section 10 met.

## 13. Pitfalls already found, so you do not find them again

- Centreline-only portrait loses the likeness. Use art plus mask.
- Zero-length dashes render dots; negative dash offsets are flaky. Use the positive-offset form above.
- Dashes restart at every subpath. One `<path>` per stroke.
- The thread ran straight through the copy at 375px in the spike. Lane routing plus check 3.
- Unravelling head-first leaves a headless figure. Body-first order is already baked into the JSON.
- An overlay that is as tall as the document inflates `scrollHeight`. Zero it before measuring.
- Do not use `vector-effect: non-scaling-stroke` or transforms on thread paths; convert everything to document coordinates in script so dash lengths stay exact. The portrait group is the one transformed group, and its dash lengths are in source pixels, which is consistent because the mask strokes share that transform.

## 14. Environment

- Node 22 and npm are installed. There is no Homebrew.
- **Do not run `python3` or `git`.** Xcode Command Line Tools are not installed, so both are system stubs that open an install dialog. `xcode-select -p` is safe and tells you whether that has changed. Without git, do not initialise a repository; say so in your report.
- Python is available only through uv: `uv run --no-project --python 3.12 --with numpy --with scipy --with scikit-image --with pillow python -I tools/trace_portrait.py reference/portrait/portrait-source.jpg spike/portrait-trace`.
- `npm create astro` runs `git init` unless told not to, and stops at a prompt in a folder that is not empty. Write the scaffold by hand, or pass `--no-git` and answer nothing interactively.
- The project goes on GitHub later. Keep the existing `.gitignore` (it excludes `reference/resume/`, which holds the phone number) and add a short `README.md`: how to run, build, and edit the copy.
- Port 4173 may already be serving the planning session's copy of the spike. Use another port if it is busy.
- Verify in a real browser with screenshots at every step; this is a visual build.
- Shubham does not want to be asked questions or to approve choices. Decide by the five rules, carry on, and list what you decided in your report.

## 15. Decided, and out of scope

Decided by default, easy to reverse in `src/data/site.ts`: no phone number; email and LinkedIn shown; no résumé download; no Skills or Education sections; the padlock, globe and trophy for the three Rippling phases; the hero and closer wording.

Out of scope: deployment and domain, analytics, dark mode, a CMS, a blog, any second page.
