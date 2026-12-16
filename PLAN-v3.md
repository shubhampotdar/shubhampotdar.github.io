# One thread, more of him: the v3 spec

v2 is a thread that draws his career and signs his name at the end. v3 has the same thread on the same page, and the page now tells more of him. Experience comes first, shorter and clearly split into full-time jobs and internships. Then the thread signs his name **in the middle** of the page. The paper plane it folds into flies on, down into what he is building now, his Instagram page, and his music.

Shubham’s own words are in `reference/v3-request.md`. That file is the brief; this one is the build spec. Read `PLAN.md` (v1) and `PLAN-v2.md` first. Where they disagree with this file, this file wins. Every word on the page is in `CONTENT-v3.md`.

## 0. Ground rules

- **v2 is live and frozen.** `main`, tag `v2.0`, `gh-pages`, and the built copies in `versions/` must not change. Work on branch `v3` (checked out), preview on http://localhost:4331 (`npm run build && npm run preview`), compare with v2 on http://localhost:4332 (launch config `site-v2`). Commit with `isogit commit . "message"`. Never push, publish, run `scripts/publish.mjs` or republish an artifact: shipping is Shubham’s word, and `CLAUDE.md` has the steps.
- **Decide, don’t ask.** List what you decided in each stage report.
- **Cut rather than cheapen** (as in v2). Every new section has to feel as quiet and considered as the experience section does today. Each risky idea below names a plainer fallback. Use the fallback the moment the idea can’t be made flawless, and say so.
- **Never invent a fact.** `[OWED: …]` items in `CONTENT-v3.md` stay as placeholders (or are left out, as that file says) until the real words arrive.
- Environment as before: no `git` or `python3` (use `isogit`, `uv`), Node 22, real Chrome through the project’s Playwright, `sharp` is available (it comes with Astro), **there is no ffmpeg**: video arrives already encoded (section 7.3).

## 1. What stays

The type, the Notion look, the tokens, night mode, the portrait with its draw-in and unravel, the rail on the right and the 44px phone lane, the washes, the sway and the thread’s play, the pinned company bar, the reactions, the footer’s measured length, the privacy rules, and the feeling that the page is quick and quiet. All of v2’s rules (`PLAN-v2.md` section 2) still hold:

1. One thread.
2. It slides along its own path.
3. Scroll places it; time only adds short, decaying life.
4. It never touches text. **v3 widens “text” to include media:** images, videos, the flow chips and the reel cards (section 6).
5. Colour is flat, quiet and sits behind the line.
6. Still at rest.

Put v2 (4332) and v3 (4331) side by side often. If v2 feels calmer at a point where v3 changed nothing, v3 has a regression there.

## 2. The page, top to bottom

| # | Section | id | Thread drawing (wash) | What it is for |
| --- | --- | --- | --- | --- |
| 1 | Hero | `hero` | the portrait (yellow disc) | unchanged |
| 2 | About | `about` | none | unchanged |
| 3 | Experience, full-time | `experience` | coin (yellow), table (blue), laptop (purple), padlock (red), globe (green), trophy (orange) | shorter copy |
| 4 | Internships and student roles | `early` | blocks (pink), cup (brown), cap (purple) | visibly a different kind of thing |
| 5 | Let’s talk, mid-page | `contact` | the signature, then the paper plane (blue) | the pause: his name, a way to reach him, and “scroll more” |
| 6 | Things I’m building right now | `building` | the plane’s flight, then a signed page (green) and a crossing chart (yellow) | show-off, big and short |
| 7 | Bombay Decoded | `decoded` | a phone playing a reel (orange); on desktop the thread also draws the flow | proof he ships with Claude, and that it works (8K+ in a month) |
| 8 | By night | `night` | a microphone (pink), whose cable ends in a knot | his creative side |
| 9 | Footer | | | links and the thread’s length |

### The scroll story, in one paragraph

The portrait unwinds into his career as before, now half as many words per job. Below the full-time jobs, the page clearly shifts down a gear: smaller cards with grey tags, the internships. The thread then comes to the centre of the page and signs “Shubham” under “Let’s talk.”, which is v2’s ending, word for word. A quiet line says *Scroll more to see what I’m working on*. As the reader does, the paper plane lifts off the signature, loops once, and flies down the rail, trailing the thread behind it. Where it lands, the thread draws a signed page for Countersign and a chart whose two lines cross for the MACD report, then a phone playing a reel for Bombay Decoded. On desktop it also knits the five boxes of the reel pipeline. It ends on a microphone for the rap videos, the cable trailing off into a small knot, the same knot the thread started with under the portrait.

## 3. Experience (sections 3 and 4)

### 3.1 Shorter

The copy is in `CONTENT-v3.md`. Structural changes:

- A role no longer has an `items` grid of heading and paragraph. It has `points: string[]` (at most four), shown as a tight list: 17px body, line-height 1.5, 10px between points, a 4px ink-muted dot as the marker. This replaces `Items.astro` inside roles. Keep `Items.astro` only if something else still uses it; otherwise delete it.
- Figures (the tinted tiles) stay; they are what a skimmer reads.
- Footnotes are gone (the useful ones became points).
- Rippling loses its intern phase (it moves to section 4) and keeps its three full-time phases, each with its drawing.
- **Rows must stay at least as tall as their station.** Shorter text means a phase’s text can end before its drawing does. Give `.row` `min-height` equal to its station’s height plus the station’s margins, so drawings never crowd the next heading. Then check the stations at rest on the contact sheet and in the band checks (section 9).

Target: the experience section is at most **55%** of its v2 height at 1440 (v2: 4,567px) and at most **60%** at 375. Measure and report it.

### 3.2 Full-time versus internships: the visual split

Full-time jobs keep v2’s open layout: big company name (`--fs-company`), role, meta, line, figure tiles, points, and the pinned bar. Nothing boxes them in.

Internships and student roles are visibly a different kind of thing:

- A section break first: the label row `Internships and student roles` with a hairline above it spanning the text column, and 96px of air above that (64px on phones).
- Each entry is a **card**: `--paper-warm` fill, 12px radius, 20px/24px padding, no border, no shadow. Organisation at 20px/600, role at 15px, meta muted, then the one line. A small grey tag sits in the card’s top-right corner, in Notion’s default tag style: `--fill-strong` background, 12px/500, 2px 8px, radius 4px. It reads `Internship` or `Student role`.
- Cards are stacked with 16px gaps, each one in a normal `.row` with its small station beside it (desktop) or above it in the lane (phone), as `EarlyRole` does now. The thread knits blocks, cup and cap beside the cards.
- The SRM student roles: one quiet line under the cards, no card, no tag (copy in `CONTENT-v3.md`).
- Section 3’s label gets the muted sub-label `Full-time` (desktop: on the same baseline, 16px to the right of `Experience`; phone: under it).

So a skimmer sees big open chapters, then a clear break, then small grey cards. Even without reading a word, they can tell full-time from internship.

The pinned company bar stays for the three full-time companies only.

## 4. The middle: Let’s talk (CONTENT-v3 §5)

### 4.1 Layout

- v2’s closer, moved to sit between `early` and `building`, with its words unchanged.
- It becomes a pause in the scroll: `min-height: 92svh` (`92vh` fallback), content centred vertically, 120px of air above (`early` ends) and 40px below the hint.
- Under the signature slot, 28px down: the hint `Scroll more to see what I’m working on`, at 15px in `--ink-muted`, centred, with a 10px down chevron drawn in CSS (two borders, rotated) 6px under it. The hint is plain text with no motion of its own; the plane is the motion. It is a real `<p>`, so the thread routes around it like any text.
- The nav’s `Contact` and both `Get in touch` buttons still point here (`#contact` / mailto).

### 4.2 The signature, written mid-page

In v2 the signature is written over the last 300px of scroll, finished 24px before the page’s end (`SIGN_SCROLL`, `SIGN_DONE` and `maxLow` in `engine.ts` `build()`). In v3 it has to finish while the section is on screen:

- Let `Y_done` be the scroll position at which the signature slot’s bottom edge sits at **64%** of the viewport height (`stableVh('lvh')`, as now). The signature is written over `S = min(300, …)` px of scroll ending at `Y_done`. Same easing, same `headAt` mapping, only the anchor changes from `maxLow` to `Y_done`.
- Its wash still waits for the plane (`Drawing.washFrom`).
- The reader should see the name written while “Let’s talk.” is centred on screen. Check it with a film strip at 1440 and 375 (`film.mjs … sign`).

### 4.3 The plane flies

This is the new centrepiece. Scroll drives it the whole way, so it reverses exactly.

- **Parked.** Once written, the plane sits at the end of the signature exactly as in v2 and answers “Email me” with its dart, also as in v2.
- **Take-off.** The next connector (signature → the first drawing in `building`) begins at the point where the plane starts in the signature drawing, which is the end of the loop. That is where the v2 dart already cuts the path (`Drawing.moves`, `signatureTail`, the cut `restD`). As the head line moves along this connector, the plane portion is drawn on its own path (class `rider`), **moved with one `transform` attribute** (`translate(x y) rotate(a)`) so that its nose sits on the connector’s current head point and points along the connector’s tangent. Smooth the tangent over ±12px of path to stop jitter in the loop. The thread behind it is the connector itself, drawn by the usual dash, so the plane trails the thread out of the signature.
- **The route.** The connector leaves along the plane’s heading (up and to the right), makes **one loop-the-loop**, then joins the rail and runs down it to the first building drawing. Loop diameter: 64px on desktop, 28px in the phone lane. Use `route.ts`’s `loopPoints`, and pick the side and place with the same `clear()` test, so no loop or plane comes near text. On phones the take-off is short: the plane is already near the lane, and the loop happens in the lane below the signature, beside the hint.
- **Landing.** Over the last 80px of the connector the plane scales from 1 to 0 about its nose, so it seems to dive into the first stroke of the Countersign drawing. Scrolling back reverses all of it: the plane rises, flies back up, loops and parks.
- **The wash** behind the parked plane fades as the plane leaves (`k` falls to 0 over the connector’s first 60px).
- **The rider’s size** is the plane’s size in the signature (`station--plane`). On phones it must also fit the lane: scale it to at most 28px across while on the rail.
- **Reduced motion:** the plane stays parked and the connector is drawn complete, as everything is.
- **No JavaScript:** no thread at all, as now.
- Cost: one `setAttribute('transform', …)` per frame while the head is on this connector, and none at rest.

**Fallback** if the rider can’t be made smooth at 4x CPU or can’t clear text at every width: the plane stays parked, and the connector leaves its nose in a single loop-the-loop. Report it.

### 4.4 Finality moves

v2 marks the plane as `final` (the thread ends there, `RAMP` pulls the head line to the bottom edge for it). In v3 the final drawing is the **microphone** (section 6.4). The ramp logic is unchanged and now works for the mic. Make sure the mic is complete at the page’s maximum scroll on a phone with the toolbar hidden, as v2 made sure of the plane.

## 5. Things I’m building right now (CONTENT-v3 §6)

### 5.1 Layout

Label row `Things I’m building right now`. Then two project blocks, each a `.row`:

- **Text column:** project name at `--fs-company` (the size of a company name, so the work reads as equal to a job). Under it, the one-liner at the lead size. Then the **headline** if there is one: a figure at display weight, 56px desktop / 44px phone, with its caption under it in 15px muted. That is the “nicely exaggerated” part. Then up to three points (the experience list style) and a quiet text link (`View on GitHub →` or `Open demo →`) if one exists.
- **Media** under the text, full text-column width, in a frame: 12px radius, 1px `--hairline` border, `--paper-warm` behind it while it loads, `aspect-ratio: 16 / 10` reserved so nothing shifts. A screenshot (`<img>`) or a silent loop (`<video muted playsinline loop>`, section 7.3) with the screenshot as its poster.
- **Station** beside the heading (desktop) / above it in the lane (phone), `station--company` size.

Order: Countersign, then the MACD crossover report. MACD’s headline is `₹3 lakh` with *My father made this in a single week using it.*, the line Shubham asked for. Its fine print (`Not investment advice…`) sits under its points at 12px, muted. Countersign’s headline slot is empty until the Countersign session gives an honest number; leave it out rather than invent one.

### 5.2 The drawings

Add these to `drawings.ts`, each one continuous line, `pts(t)` with t = 0 and t = 1 the rest pose, in the house manner (retraced edges, `kit.warp` wobble).

| Name | Drawing | Wash | Reaction (600–900ms, ends at rest) |
| --- | --- | --- | --- |
| `doc` | A sheet of paper with its top-right corner folded, three text lines, and at the bottom a small signature squiggle beside a tick. The thread signs again, smaller: a countersignature. | green, behind the sheet (0.22, 0.14, 0.62, 0.76, r 8%) | the tick draws again, a little bolder, as if stamped |
| `chart` | Two axes, two wavy lines that cross once (MACD over signal), and a small up-arrow at the crossing | yellow, a disc behind the crossing (0.28, 0.18, 0.56, 0.56) | the crossing slides right and back, the lines swapping places once |

Entry: from the top centre like the others, except `doc`, which is entered where the plane lands. Put the plane’s landing point at the doc’s first point.

## 6. Bombay Decoded (CONTENT-v3 §7)

### 6.1 Layout, top to bottom

1. **Intro row** (text + `reel` station): label `Bombay Decoded`, the lead line, three figure tiles (`Nov 2026 started`, `8K+ followers in the first month`, `500K+ views on the top reel`) tinted pale orange (`--tint-orange`, new token: day `#fbecdd`, night `#2e241c`), and the link `@bombaydecoded_ on Instagram →`.
2. **How a reel gets made**: sub-heading (20px/600), the line under it, then the flow (6.2).
3. **Reel Studio**: sub-heading, line, two points. Beside them on desktop (below on phones): one 9:16 frame from a finished reel in the media frame style, 220px wide on desktop and 160px on phones. This is `public/v3/decoded/studio-frame.webp`, the “Bombay went dry.” hook, which is already in the repository (section 7).
4. **Top reels**: sub-heading, then three cards in a row (6.3).

### 6.2 The flow

The five steps are an ordered list (`<ol class="flow">`), so screen readers and no-JS readers get the real thing. Each step is a chip: the step name at 15px/600, its line at 14px muted, padding 12px 16px, radius 10px.

- **Desktop (≥ 1024px), the thread draws it.** The list sits in the station column, chips stacked vertically, with 28px gaps and a chip width of the column minus 24px. It is also a station (`data-draw="flow"`). The engine builds its drawing from the chips’ boxes, not from a unit box: the line enters at the top, draws each chip’s rounded outline 8px outside its text box, and runs down to the next chip with a small arrowhead into it (a short retraced V). That is one continuous line through all five boxes, and it leaves from the bottom of the last one. This needs one new hook: a drawing may be `fromBoxes(boxes: Box[], slot: Box): Pt[]`, and `placeDrawing` calls it with the `li` boxes when the slot carries `data-draw="flow"`. The chip outlines have no CSS border when the thread draws them (`.js .flow li { border-color: transparent }` at ≥ 1024px). The wash is a pale orange rounded rectangle behind the whole stack, fading in as in v2. Reaction (hover): a short bead of ink, a 12px dash, travels down the line once, from step 1 to step 5, in 900ms.
- **Tablet and phone (< 1024px):** the list sits in the text column as a vertical stack of chips with 1px `--hairline` borders, joined by short CSS connectors (a 1px, 16px vertical line between chips). It is not a station there: the engine skips stations without an `offsetParent`, so hide the `data-draw` wrapper (`display: contents` or a separate element) and only the `reel` drawing sits in the lane.
- **Fallback** if the drawn flow can’t pass thread-versus-text at 1440 and 1024, or reads as busy: the desktop shows the CSS chip stack too, and the thread draws only `reel`. Report it.

### 6.3 Top reels

- Three cards in a row on desktop and tablet (gap 16px). On phones, a horizontal scroll-snap row inside the text column: each card 62% of the column wide, so the second card peeks. `scroll-snap-type: x mandatory`, no scrollbar, `overscroll-behavior-x: contain`. It stays inside the text column, clear of the lane.
- Each card: the 9:16 cover image (`object-fit: cover`, 12px radius, 1px hairline border). The **views badge** sits at the bottom-left, 12px in: a white pill (`--paper` by day, `#fff` by night too, ink `#000`), with a small play triangle and then the count at **28px/700** (22px on phones) with `views` at 13px/500 after it. The badge is the loudest thing in the section; nothing else there may be that bold.
- Under the card: the reel’s title at 14px if known, else nothing.
- A card with a URL is a link (`target="_blank" rel="noopener"`), with hover lift `translateY(-2px)` on desktop only, 160ms. Without a URL it is a plain `<figure>`.
- Order: 500K+, 100K, 99.1K.

### 6.4 The drawings

| Name | Drawing | Wash | Reaction |
| --- | --- | --- | --- |
| `reel` | An upright phone (rounded rect, 9:16), a play triangle in the middle, two short caption bars near the bottom | orange, behind the screen (0.26, 0.12, 0.48, 0.80, r 14%) | the play triangle pulses once and the caption bars slide up one line, like a feed |
| `flow` | built from the chips (6.2), desktop only | orange, the whole stack | the ink bead (6.2) |
| `mic` | A handheld microphone (ball head with a grille cross-hatch, a handle), its cable curving down and away, ending in the small knot from the top of the page (`knotAt`, `KNOT`) | pink, a disc behind the head (0.30, 0.06, 0.46, 0.46) | two small sound arcs open beside the head and fade, then rest |

The mic is in section 8, but it is listed here because it is final (4.4). The cable is the thread’s end: after the knot there is nothing.

## 7. By night (CONTENT-v3 §8)

- Label `By night`, then the line *Software engineer by day, rapper by night.* at `--fs-display` scaled to 0.7 (it is a section headline, not the page title), then *Two of my tracks. Sound on.* at 17px muted.
- Two 9:16 video slots side by side, 16px apart, each `min(300px, 48% of the text column)` wide on desktop and tablet. On phones they use the same scroll-snap row as the reels (each 72% of the column wide).
- Each slot: `<video playsinline preload="none" poster="…">` in the media frame (12px radius, hairline), with `aspect-ratio: 9 / 16` reserved. Over it sits a centred 64px play button (a `--solid` circle with a white triangle, the v2 primary button’s colours, 0.92 opacity), whose name comes from `CONTENT-v3.md`.
- Tap or click: the video loads, plays **with sound**, and gains native `controls`, and the overlay hides. Only one video plays at a time: starting one pauses the other. A video that scrolls fully out of view pauses. Nothing autoplays, ever (these have sound).
- `mic` station beside the label (desktop) / in the lane (phone).
- Under each video: the track title at 14px if known.

## 8. Footer

Line 1: `Email · LinkedIn · GitHub · Instagram` as quiet links (15px, `--ink-muted`, ink on hover). Line 2 is v2’s footer line. The contact block is now mid-page, so the end of the page still offers a way to reach him.

## 9. Assets

### 9.1 One folder, fixed names

Everything the v3 sections show lives in **`public/v3/`** and is served from `/v3/…`. To replace a placeholder, drop a file with **the same name** into the same place (or run `node scripts/media.mjs <source-file> <slot>`, 9.3). No code changes.

| Slot | Path | Format and size | Max bytes | Status |
| --- | --- | --- | --- | --- |
| `countersign` | `public/v3/building/countersign.webp` | WebP, 1600×1000, q 80 | 180 KB | owed by the Countersign session |
| `countersign-loop` (optional) | `public/v3/building/countersign.mp4` | H.264 MP4, ≤ 1280 wide, 16:10, 4–8 s, no audio track, `+faststart` | 2.5 MB | optional |
| `macd` | `public/v3/building/macd.webp` | WebP, 1600×1000, q 80 | 180 KB | **committed** (86 KB, the NSE bullish-signals view) |
| `macd-loop` (optional) | `public/v3/building/macd.mp4` | as above | 2.5 MB | optional |
| `studio-frame` | `public/v3/decoded/studio-frame.webp` | WebP, 540×960, q 70 | 80 KB | **committed** (66 KB, from the posted “Bombay went dry.” reel’s hook frame) |
| `reel-1` | `public/v3/decoded/reel-1.webp` | WebP, 540×960, q 70–78 (lower q until it fits) | 80 KB | **owed by Shubham** (500K+ reel cover) |
| `reel-2` | `public/v3/decoded/reel-2.webp` | as above | 80 KB | **owed by Shubham** (100K reel cover) |
| `reel-3` | `public/v3/decoded/reel-3.webp` | as above | 80 KB | **owed by Shubham** (99.1K reel cover) |
| `rap-1` | `public/v3/night/rap-1.mp4` | H.264 High, AAC 128k, 720×1280, ≤ 60 s, `+faststart` | 12 MB | **owed by Shubham** |
| `rap-1-poster` | `public/v3/night/rap-1.webp` | WebP, 540×960, q 70–78 (lower q until it fits) | 80 KB | made from his video or sent by him |
| `rap-2` | `public/v3/night/rap-2.mp4` | as `rap-1` | 12 MB | **owed by Shubham** |
| `rap-2-poster` | `public/v3/night/rap-2.webp` | as `rap-1-poster` | 80 KB | as above |

A loop file, if present, is used. If absent, the screenshot shows alone. The page checks for each optional file at build time (`fs.existsSync` in the component’s frontmatter), so a missing optional file never becomes a broken `<video>`.

The words that go with each file (titles, URLs, alt text) live in `src/data/site.ts`, under `building`, `decoded` and `night`, with the slot name beside each. Raw files as received (screenshots, Shubham’s originals) go in `reference/v3-assets/<section>/`. **`reference/` is git-ignored as a whole** (it is the private folder, and the résumé lives there), so raw files stay on this machine. Only the processed files in `public/v3/` are committed and shipped. That is also why `media.mjs` strips metadata.

### 9.2 Placeholders

`node scripts/placeholders.mjs` writes every **missing** slot above with `sharp`, never overwriting a real file. Each placeholder is a flat `#e9e6e2` panel at the slot’s exact size and aspect, with a 1px `#d5d1cc` inset outline and the slot name centred in 28px Inter-ish system sans at `#8f8a84` (for example, `reel-1 · 540×960`). Mid-tone, so it sits acceptably by day and by night. For the rap slots, it writes only the poster placeholders. With no MP4, a slot shows the poster and the play button, which is disabled with the title `Video coming soon`.

It also writes **`public/v3/placeholders.json`**, the list of slots that are still placeholders. `media.mjs` removes a slot from the list when a real file goes in. The list is how nothing fake ships (9.4).

### 9.3 `scripts/media.mjs`

`node scripts/media.mjs <source> <slot>`:

- Images (PNG, JPG, WebP, HEIC if `sharp` reads it): cover-crop to the slot’s aspect (centre, or `--top` to keep the top), resize to the slot’s size, encode WebP at the slot’s quality, and fail loudly if the result is over the slot’s byte limit. Strip all metadata (EXIF can carry location).
- Video: no ffmpeg here, so it **only validates**: the container is MP4, the size is within the limit, and (by loading it in Playwright’s Chrome and reading `videoWidth`, `videoHeight` and `duration`) the dimensions and length are within spec. Then it copies the file. If a video fails, print the exact spec it missed. The Bombay Decoded session’s Reel Studio can re-encode (its ffmpeg comes from npm), so the message suggests that.
- For `rap-N`: if no poster exists, grab the frame at 1 s in Playwright (draw the video to a canvas) and write `rap-N.webp`.
- Updates `placeholders.json`.

### 9.4 Nothing fake ships

- `scripts/check.mjs` gains a `media` section (section 10). With `--ship` it **fails** if `placeholders.json` is non-empty, if any `[OWED` marker remains in `site.ts`’s rendered output, or if any `/v3/` file is missing or over its limit.
- `scripts/publish.mjs` runs `check.mjs --only=media --ship` first and refuses to publish on failure. That is a small edit to `publish.mjs`, which stays the only way to publish.
- Until then, the preview shows placeholders, which is what Shubham reviews.

### 9.5 Already received

Fill this in as assets arrive (raw into `reference/v3-assets/`, processed into `public/v3/`). State at the time of writing:

- `reference/v3-assets/decoded/aunty-1.jpg`: the hook frame of the “Bombay went dry. Aunty didn’t.” reel, from the `decoded-house-style` skill’s reference frames (a real, posted Bombay Decoded reel). Processed into `public/v3/decoded/studio-frame.webp` (540×960, q 70, 66 KB) and committed with this plan. `placeholders.mjs` must treat it as real.
- `reference/v3-assets/building/macd-monitor-*.png` (three 1600×1000 PNGs from the MACD session, made from the live dashboard at the 16 Dec close, with no personal details). `macd-monitor-nse-bull-pct5.png` (NSE tab, three bullish cards; the session’s pick) is processed into `public/v3/building/macd.webp` (86 KB) and committed. The other two (`-sectors`, `-bull-pct5` on the F&O tab with a “weak setup” warning) stay raw, as alternatives. There is no loop: the market was closed and there is no ffmpeg there. The session notes that the monitor records no trades or profits, so nothing confirms or contradicts the ₹3 lakh line (it is Shubham’s own), that the first version dates from 11 Nov 2026, and it too suggested the not-investment-advice line.
- Everything else: see section 13 (owed).

## 10. Budgets and acceptance checks

### 10.1 Budgets

- JavaScript: at most **19 KB gzipped** (v2 shipped at 14.7 KB). The rider, the flow drawing, five new drawings and the video and reel-row script have about 4 KB between them.
- HTML: at most 60 KB gzipped (the shorter experience copy should pay for the new sections).
- **The first view fetches no v3 media.** Every `/v3/` image is `loading="lazy" decoding="async"` with `width` and `height`. Every video is `preload="none"`, and a loop’s `src` is only set by an IntersectionObserver within 600px of view. Check it: after load and 2 s at the top of the page, no request to `/v3/` has been made.
- Loops: they play only while at least 20% visible, pause otherwise, and never play with reduced motion (the poster shows instead). Rap videos never autoplay.
- At 4x CPU: under 4ms of script per frame during the plane’s flight and every new reaction. Scrolling stays at 60fps.
- At rest: no frames requested, no DOM writes, layout shift 0. A playing video is the reader’s own doing and is exempt, but it must not keep the thread’s clock awake.

### 10.2 Acceptance checks

Everything in `PLAN.md` section 12 and `PLAN-v2.md` section 8 still holds against http://localhost:4331, adjusted where v3 moved things. Extend `scripts/check.mjs`. Keep each new check in its own `--only` key.

1. **`content`: words match.** Every string in `CONTENT-v3.md` that is not `[OWED` appears on the page. No phone number anywhere in `dist/` or `public/` (the v2 regex, extended to the new folders). Nothing from `reference/resume/` is referenced.
2. **`viewports`: thread versus text and media**, at 1440×900, 1024×768, 768×1024 and 375×812, day and night. This is the PLAN.md script with the selector widened to `h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag,img,video,.flow li,.reel-card,.media` (on desktop, `.flow li` is a chip the thread outlines: its rect is the text inside, `.flow li > *`, not the `li`). Returns 0, scrolled through in 40px steps, as now.
3. **`rider`: the plane clears text.** Scrub from the signature to the first building drawing in 20px steps. At each step take the rider’s `getBoundingClientRect()` (it carries a transform, so `getPointAtLength` misses it) and require 0 overlaps with the widened set, with a 4px margin, at all four sizes. Also: the rider’s transform at the parked end equals identity, and scrolling back to the closer leaves the signature’s `d` byte-identical to its first render.
4. **`sign`: written on screen.** At the scroll position where the signature finishes, the closer’s `h2` is fully inside the viewport, and the hint is visible.
5. **`final`: the mic finishes.** At max scroll at 375×812 with `lvh`, the mic drawing is complete (head = 1) and its knot is drawn.
6. **`split`: full-time versus internship.** Every `.role` (full-time) has no card background. Every `.early-card` has `--paper-warm` background and exactly one `.tag` reading `Internship` or `Student role`. The Rippling intern card exists, and Rippling’s full-time meta starts at `Jun 2020`.
7. **`length`: experience got shorter.** The `#experience` height is at most 55% of v2’s at 1440 and 60% at 375 (v2 values hard-coded from 4332: 4,567px at 1440. Measure 375 on 4332 once and write it in).
8. **`rows`: drawings have room.** For every station, its row’s box contains the station’s box plus margins, so no station overlaps the next row’s text.
9. **`media`:** every `/v3/` path the page references exists and is within its byte and size limits. Images carry `width`, `height` and `alt`. There is no request to `/v3/` before scroll (10.1). Reel cards with a URL are links, and those without are not. Clicking video 1 then video 2 leaves exactly one playing. Nothing plays after load without a click. With `--ship`, the 9.4 rules apply.
10. **`washes`, `stress`, `rest`, `reactions`, `valve`, `theme`, `play`:** as v2, extended to the new drawings (`doc`, `chart`, `reel`, `flow`, `mic`). `REACTIONS` in `check.mjs` grows to fifteen. `rest` also observes the rider path.
11. **`v2`: v2 untouched.** Replace the `v1` section’s guard with both: tags `v1.0` and `v2.0` resolve to their commits, `versions/v1/site/index.html` and `versions/v2/site/index.html` hash to their recorded values (record v2’s hash in Stage A), `refs/heads/main` has not moved, and nothing was pushed.
12. **`perf`:** budgets from 10.1.

By eye, which no script covers, with images in `checks/v3/`: a contact sheet of the five new drawings and their washes at three sizes (`/drawings` dev page). Film strips of the signature, the plane’s flight (`film.mjs … flight`) and each new reaction, at 1440 and 375. Full-page slices of v2 and v3 side by side at 1440 and 375 (`slices.mjs`). The middle section on its own at 1440, 768 and 375, by day and by night.

## 11. Night mode

Every new colour is a token in `tokens.css` as `light-dark(day, night)`: `--tint-orange`, the wash colours reused, the placeholder panel (`--ph`, day `#e9e6e2`, night `#2a2826`, for the frame behind loading media). The views badge stays white with black ink in both themes, like a sticker on a photo. Media frames keep their hairline border by night. Screenshots of every new section run in both themes (the `viewports` check already does).

## 12. Build stages

Commit on `v3` after each stage and end the turn with a short report: what changed, check results, the images listed, decisions made. Keep each stage to what is listed. Run `node scripts/artifact.mjs` after each stage so the local artifact copy is fresh. Publishing it is not yours to do.

1. **Stage A: data, copy, split.** `site.ts` for every v3 string (with `OWED` comments). Points replace items. Rippling’s intern moves. The internship cards and tags, and the `Full-time` sub-label. New section order with empty shells for `building`, `decoded` and `night`. Nav and footer updated. Row min-heights. Checks: `content`, `split`, `length`, `rows`, `viewports`, `v2`. Record v2’s `index.html` hash.
2. **Stage B: the middle.** The closer moves and gets its layout and the hint. The signature anchors to `Y_done`. Finality passes to a temporary last station until the mic exists (keep the plane final until Stage E if that is simpler, but the thread must still end cleanly). Checks: `sign`, `viewports`. Film: `sign` at 1440 and 375.
3. **Stage C: the flight.** The rider plane, its loop and landing (4.3), with the fallback if needed. Checks: `rider`, `rest`, `stress`, `perf`. Film: `flight` at 1440 and 375.
4. **Stage D: building now.** Assets pipeline first (`placeholders.mjs`, `media.mjs`, `public/v3/`, `placeholders.json`), then the section, the `doc` and `chart` drawings, washes and reactions, and the lazy media. Copy in whatever the sessions have sent by then (section 13). Checks: `media`, `viewports`, `washes`, `reactions`.
5. **Stage E: Bombay Decoded.** Intro and tiles, the flow (drawn on desktop, with the fallback ready), Reel Studio, top-reel cards and badges, the `reel` and `flow` drawings. Checks: `viewports` (flow chips), `media`, `reactions`, `perf`.
6. **Stage F: by night, and the end.** Video slots and their script, the `mic` drawing as final with its knot, the footer links. Checks: `final`, `media` (one plays at a time, nothing autoplays), all of `rest`.
7. **Stage G: whole-page pass.** The full `node scripts/check.mjs` at all sizes and both themes. v2 and v3 side by side. Scroll the whole page at 1440 and 375 in the browser pane by hand and fix anything that feels slower, busier or louder than v2. Update `README.md`, `CLAUDE.md`’s v3 notes and the memory note. Report what is still a placeholder.

## 13. Still owed (update this section as things arrive)

| What | From | Where it goes |
| --- | --- | --- |
| 3 top-reel cover images (500K+, 100K, 99.1K), their titles and URLs | Shubham | `reel-1..3`, `site.ts` `decoded.reels` |
| 2 rap videos (Instagram 9:16), their titles, optional artist name | Shubham | `rap-1`, `rap-2`, `site.ts` `night` |
| Countersign screenshot (and optional loop), one-liner, honest headline number, link | Countersign session (`local_bc9e1d2f…`), asked 2026-12-16; it was waiting on Shubham | `countersign`, `site.ts` `building` |
| Real pipeline steps, what the Reel Studio kit is, a frame or clip, numbers | Bombay Decoded master session (`local_4a18d553…`), asked 2026-12-16 | `site.ts` `decoded`, `studio-frame` |

The build session: before Stage D, read the shared notes folder for this group of sessions and `reference/v3-assets/` for anything that arrived after this plan was written. If a session has replied with file paths, copy them into `reference/v3-assets/<section>/` and run `media.mjs`. If one hasn’t, build with placeholders. Do not message those sessions to redirect their work.

## 14. Decided, and why

- **The plane rides the thread** (4.3) rather than a second plane appearing. One thread is rule 1, and the plane being the thread’s own end, pulled out of the signature, keeps it.
- **Countersign’s drawing is a second signature.** The thread signs his name, then countersigns. That is the product’s name made visible, and it echoes the middle.
- **The flow is drawn by the thread on desktop only.** The phone lane is 44px, too narrow for labelled boxes. Off desktop, the chips are plain CSS, and the lane gets the `reel` drawing like any other chapter.
- **Internships became cards, not a second big chapter.** The difference has to show before a word is read. Size and a grey fill do that more quietly than colour.
- **FusionEra moved in with the internships**, tagged `Student role`. It was a part-time role while at university, alongside the other student roles, and calling it full-time would be wrong.
- **Step 5 of the pipeline says “I review it and post it”.** The page’s own rules (the `bombay-decoded-growth` skill) say Claude never posts to Instagram, and the honest version also reads better: a human in the loop.
- **MACD gets a fine-print line.** A public page claiming ₹3 lakh in a week, with no caveat, reads like a pitch. One muted line keeps it a story.
- **Rap videos never autoplay.** They need sound to make sense, and sound must come from a tap.
- **Placeholders can’t ship.** `placeholders.json` plus the `--ship` gate in `publish.mjs`, because the placeholder look is fine for review and wrong in public.
- **Copy budget:** about 12 words a point, at most four points a job. Shubham’s first complaint was “too much text”, so when in doubt, cut.
