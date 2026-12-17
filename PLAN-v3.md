# One thread, more of him: the v3 spec

> **v3.1 (2026-12-17), changes on top of this spec at Shubham's word:** Experience points re-picked for impact, with a standout line for Toku; the section after the hint is "What I'm working on right now" and follows it at about 170px (the plane no longer loops: section 6's loop is dropped); Countersign gets a screenshot strip; MACD Monitor gets its NSE / F&O / Nifty 500 story and a dashboard tour loop; section 8 becomes one compact row, "I'm also building an automated content pipeline", with a one-line flowchart instead of the beads (the `flow` drawing is gone), Reel Studio in a sentence (no frame), and the top reels as a fan. `CONTENT-v3.md` has the words.

v2 is a thread that draws his career and signs his name at the end. v3 keeps that thread and that page, and tells more of him. The career comes first, in half the words, with full-time jobs and internships clearly apart. The thread then signs his name **in the middle** of the page. The paper plane it folds into takes off and flies down into what he is building now, his Instagram page, and his music.

- The brief, in Shubham’s words: `reference/v3-request.md`. Section 1 below maps its twelve points to this spec.
- Every word on the page: `CONTENT-v3.md`.
- Read `PLAN.md` (v1) and `PLAN-v2.md` first. Where they disagree with this file, this file wins.

## 0. Ground rules

- **v2 is live and frozen.** `main`, tag `v2.0`, `gh-pages` and the built copies in `versions/` must not change. Work on branch `v3` (checked out). Preview on http://localhost:4331 (`npm run build && npm run preview`). Compare with v2 on http://localhost:4332 (launch config `site-v2`). Commit with `isogit commit . "message"`. Never push, never run `scripts/publish.mjs`, never publish or republish an artifact. Shipping is Shubham’s word; `CLAUDE.md` has the steps.
- **Decide, don’t ask.** List what you decided in each stage report.
- **Cut rather than cheapen.** Each risky idea below names a plainer fallback. Take the fallback as soon as the idea can’t be made flawless, and say so in the report.
- **Never invent a fact.** `[OWED]` items in `CONTENT-v3.md` are left out of the page exactly as that file says, until the real thing arrives.
- **The bar is a phone.** Every section has to feel right at 375 wide before it is done. Section 12 lists what phones deliberately do not get.
- Environment: no `git`, no `python3` (use `isogit`, `uv`). Node 22. Real Chrome through the project’s Playwright. `sharp` is installed (it comes with Astro). There is no ffmpeg on the PATH, but one sits at `~/.claude/skills/reel-studio/node_modules/ffmpeg-static/ffmpeg` (6.0) and works.

## 1. The request, point by point

| # | He asked for | Where |
| --- | --- | --- |
| 1 | Less text in each experience: short, quick, crisp | 4.1; copy in `CONTENT-v3.md` §3. The `words` check holds it to 320 words (v2: 839) |
| 2 | Internships clearly apart from real jobs | 4.2. The `split` check |
| 3 | A section after experience for what he is building, with images or GIFs from the two sessions | 7. Assets in hand: 11.5 |
| 4 | Bombay Decoded as an automated Claude channel, with a short flow diagram | 8.1, 8.2 |
| 5 | Three top reels with the view counts highlighted (500K+, 100K, 99.1K), placeholders for now | 8.4 |
| 6 | 8K+ followers within a month | 8.1 (a figure tile) |
| 7 | Two rap videos in reel shape: engineer by day, rapper by night | 9.1 |
| 8 | The signature and “Let’s talk” in the middle, with “Scroll more to see what I’m working on” | 5 |
| 9 | The plane flies down into what he is building, nicely exaggerated | 6 (the flight), 7.1 (the big figures) |
| 10 | MACD: his father made ₹3 lakh in a week with it | 7.1, the headline figure |
| 11 | The Instagram page: started Nov 2026, 8K in a month, top reels, the Reel Studio kit, the flowchart | 8 |
| 12 | Then the rapper section and its two videos | 9.1 |

Also asked: keep the current version untouched (section 0, and the `frozen` check).

## 2. What stays

The type, the Notion look, the tokens, night mode, the portrait with its draw-in and unravel, the rail on the right and the 44px lane on phones, the washes, the sway and the thread’s play, the pinned company bar, the reactions, the measured length in the footer, the privacy rules, and the feeling that the page is quick and quiet. v2’s six rules (`PLAN-v2.md` section 2) all hold, with two notes:

- **Rule 4, the thread never touches text, now covers media.** Images, videos, reel cards and play buttons count as text.
- **Rule 6, still at rest, covers media too.** Nothing on the page loops or autoplays. A video moves only because the reader pressed play.

Keep v2 (4332) and v3 (4331) side by side. Where v3 changed nothing, the two must feel the same.

## 3. The page, top to bottom

| # | Section | id | Thread drawing (wash) |
| --- | --- | --- | --- |
| 1 | Hero | `hero` | the portrait (yellow disc) |
| 2 | About | `about` | none |
| 3 | Experience, full-time | `experience` | coin (yellow), table (blue), laptop (purple), padlock (red), globe (green), trophy (orange) |
| 4 | Internships and student roles | `early` | blocks (pink), cup (brown), cap (purple) |
| 5 | Let’s talk | `contact` | the signature and the paper plane (blue) |
| 6 | Things I’m building right now | `building` | the plane lands; `doc` (green), `chart` (yellow) |
| 7 | Bombay Decoded | `decoded` | `reel` (orange); `flow`, five beads on the rail (orange) |
| 8 | By night | `night` | `mic` (pink) |
| 9 | Footer | | `end`: the loose end and its knot, beside the sentence that gives the thread’s length |

**The scroll story.** The portrait unwinds into his career as it does today, in half the words. Under the three companies the page drops a gear: small grey cards, each tagged `Internship` or `Student role`. Then the page opens up. “Let’s talk.” stands alone on the screen, and the thread comes to the centre and signs *Shubham* under it, which is v2’s ending moved to the middle. A quiet line says *Scroll more to see what I’m working on*. The reader scrolls, and the plane lifts off the end of the signature, banks over the thread it came in on, loops once and dives down the rail, pulling the thread behind it. Where it lands, the thread draws a signed page for Countersign and a chart whose two lines cross for the MACD Monitor. Further down it draws a phone playing a reel, and then the reel pipeline itself: five small pictures strung down the rail like beads, one beside each step. It draws a microphone for the music. Its cable runs on down the page and ends in a small knot beside the footer’s last sentence: *Drawn with a single thread, 9.1 m long.*

**Headings.** Career sections keep v2’s small muted labels (`Experience`, `Internships and student roles`). The three new sections open with a statement instead: an `h2` at `--fs-section` (new token, `clamp(30px, 3.4vw, 44px)`, weight 700, letter-spacing −0.02em). The page visibly changes voice, from what he has done to what he is doing.

## 4. Experience

### 4.1 Shorter

- A role no longer has a grid of headings with paragraphs. It has `points: string[]`, three or four, shown as a plain list: 17px, line-height 26px, 8px between points, a 4px `--ink-faint` dot as the marker, hanging 16px. `Items.astro` goes; add `Points.astro`.
- Figures (the tinted tiles) stay exactly as they are. They are what a skimmer reads.
- Footnotes go.
- Rippling keeps three phases (SWE 2, SWE Full Stack, SWE UI), each with its drawing. Its intern phase moves to 4.2, and its meta starts at `Jun 2020`.
- **A row is never shorter than its drawing.** With less text, a phase’s text can end before its drawing does. Give each `.row` that holds a station `min-height: calc(var(--station-h) + 48px)` (set `--station-h` per station size), so a drawing never crowds the next heading.
- About’s lead is shorter too (`CONTENT-v3.md` §2).

Targets, enforced by the `words` check: `#experience` holds at most **320 words** (v2: 839), and is at most **60%** of its v2 height at each width. v2 heights, measured: 4,567px at 1440, 4,933 at 1024, 5,334 at 768, 7,700 at 375.

### 4.2 Full-time and internships look like different things

Full-time jobs keep v2’s open layout: the company name at `--fs-company`, role, meta, one line, the tiles, the points, and the pinned bar. Nothing boxes them in. The `Experience` label gains a muted `Full-time` after it (same baseline, 12px to the right, 14px/500, `--ink-muted`).

Internships and student roles:

- **A clear break.** 96px of air above the section (64px on phones), then a hairline across the text column, then the label `Internships and student roles`.
- **Cards.** Each entry is a card in the text column: `--paper-warm` fill, 12px radius, padding 20px 24px (16px 18px on phones), no border, no shadow. Inside: the organisation at 20px/600, the role at 15px/500, the meta in `--ink-muted`, then the one line at 15px. In the card’s top-right corner, a tag in Notion’s grey tag style (`--fill-strong` fill, 12px/500, padding 2px 8px, radius 4px): `Internship` or `Student role`.
- 16px between cards. Each card is a normal `.row` with its small station (`station--early`), so the thread still knits blocks, cup and cap beside them.
- The SRM student roles: one quiet line under the cards, no card and no tag.
- The pinned company bar serves the three full-time companies only.

A reader who reads nothing still sees it: three big open chapters, a break, then three small grey cards with tags.

## 5. The middle: Let’s talk

### 5.1 Layout

- v2’s closer, with its words unchanged, moved between `early` and `building`.
- It is a title card. `min-height: 84svh` (`84vh` fallback), content centred, `margin-top: var(--gap-section)`, and at least 160px of clear space under the hint (120px on phones): the plane needs that room.
- Under the signature slot, 28px down: the hint *Scroll more to see what I’m working on*, a real `<p>`, 15px, `--ink-muted`, centred. 8px under it, a 9px chevron pointing down, drawn with two CSS borders. Nothing here moves by itself; the plane is the motion.
- The nav’s `Contact` and both `Get in touch` buttons still land here.
- On phones the section keeps `padding-right: var(--lane)`, as now.

### 5.2 The signature, written while it is on screen

In v2 the signature is tied to the end of the page (`SIGN_SCROLL`, `SIGN_DONE` and `maxLow` in `build()`). Mid-page it is tied to its own slot. With `box` the slot’s box in document pixels and `vh` the stable viewport height:

```
S        = min(300, 0.34 * vh)                 // px of scroll the writing takes
drawEnd  = box.y + box.h + 0.08 * vh           // head-line position at which the name is finished
bandEnd  = max(from[1] + 40, drawEnd - S)      // head-line position at which writing starts
```

The head line rides at 72% of the viewport, so the name is finished when the slot’s bottom edge is at 64% of the screen, with “Let’s talk.” in view above it, and the writing starts as the slot comes on screen. The signature’s tail band is `[bandEnd, drawEnd]`, as now. Delete `SIGN_DONE` and the `maxLow` branch.

Everything else about the signature is v2’s: the underline sweeping in from the right, the wash waiting for the plane, the dart when “Email me” is pressed (only while the plane is parked, 6.2).

## 6. The flight

The centrepiece of v3. Scroll drives all of it, so it reverses exactly. I sketched the route over the live v2 page at 1440 and 375 before writing this; the numbers below are the ones that looked right.

### 6.1 What the reader sees

The plane sits at the end of the signature. As the reader scrolls on, it leaves along the way it already points, up and to the right. It climbs over the thread that came down the rail, crossing it once, tips over the top, and dives. On tablets and desktops it loops once on the way down. Then it runs down the rail to the first drawing of `building` and shrinks into that drawing’s first stroke. All the way, the thread is paid out behind it, so the plane really is the thread’s moving end. Scroll back and it flies home.

### 6.2 How it is built

The plane is already separable. In `signature.ts` its strokes are `[fold, wing, nose, keel, fold, nose]`, and the thread reaches the plane at `fold`. The v2 dart already cuts the path and redraws its end on a second path (`Drawing.moves`, `stillOf`, `act.part` in `engine.ts`). The flight uses the same idea:

- **A new segment, the flight connector,** follows the signature. It starts at `fold` (not at the nose), heading along the plane’s `HEADING` (−24°). Its head band is `[drawEnd, at[1]]`, where `at` is the entry of the next station (`doc`). Its tail band is `[fold.y, at[1]]`. It is drawn by the ordinary dash.
- **The rider** is one extra `<path class="rider">` holding the plane’s six points in the plane’s own frame, with `fold` at the origin and the nose along +x. It is placed with one attribute per frame: `transform="translate(x y) rotate(a) scale(k)"`. `(x, y)` is the connector’s point at its head. `a` is the direction from the point 10px behind the head to the point 10px ahead of it, which keeps the angle smooth.
- **Hand-over.** While the flight’s head is 0, the page is exactly v2: the whole signature path, plane included, and no rider. As soon as the head is above 0, the signature’s `d` becomes the name, the loop and the lead-in up to `fold` (cut at `fold`, cached once, like `restD`), and the rider appears. At head 0 the rider’s transform equals the parked plane’s pose, so nothing jumps. When the head returns to 0, `restD` goes back and the rider is hidden.
- **Landing.** Over the last 80px of the connector, `k` falls from its flying value to 0 (smoothstep). The first point of `doc` is the connector’s last point.
- **The wash** behind the parked plane fades out over the connector’s first 60px.
- The dart (“Email me”, hover, tap) runs only while the flight’s head is 0.
- `plane` is no longer `final` (9.2).

### 6.3 The route

A new function in `route.ts`, `flight(spec)`, returns the points and the free run’s `y0` and `y1`, like `connector()`. Inputs: `F` (the fold), `Rin` (the x of the rail the thread came down: the incoming connector’s `rail`), `slotBottom`, `to` (the next station’s entry), `lane`, `maxX`, `clear`.

```
off    = lane ? 14 : 56                     // the plane descends this far outside the incoming rail
Rout   = Rin + off
dx     = Rout - F.x
T      = [Rout, F.y + (lane ? 20 : 10)]     // where the dive begins

1. the arch   cubic(F,  F + 0.5*dx * (cos -24°, sin -24°),  [Rout, F.y - clamp(0.48*dx, 56, 150)],  T)
2. the loop   wide screens only: d = min(84, maxX - Rout - 12). If d >= 60 and clear(its box):
              loopPoints([Rout, T.y + 70], [0, 1], d/2, 0.2 * d/2, +1), on the side away from the page.
              Otherwise no loop. Never in the lane.
3. the dive   straight down Rout to yM = slotBottom + (lane ? 40 : 50)
4. the merge  cubic([Rout, yM], [Rout, yM + m/2], [Rc, yM + m/2], [Rc, yM + m]),  m = lane ? 90 : 120,
              Rc = the rail to the next station (laneX on phones, to.x otherwise)
5. the run    railRun(Rc, yM + m, to.y - inRoom) with no small loops, then the usual turn into `to`
```

- The free run that may sway (`y0`, `y1`) is step 5 only. Steps 1 to 4 never move.
- The arch crosses the incoming rail once, near its top, close to a right angle. Apart from that crossing, the flight stays at least 8px from every other part of the thread (the `flight` check).
- Rider scale `k`: 1 on wide screens. In the lane it eases from 1 to 0.8 over the first 60px, so the plane fits the 44px lane.
- Measured on v2, to sanity-check the build: at 1440 the fold is near x 839, `Rin` 1096, `Rout` 1152, and the flight is about 870px long before the rail run. At 1024, `Rin` 829. At 768, `Rin` 622, so the loop shrinks to 72px. At 375, `Rin` 333 and `Rout` 347.

### 6.4 Fallbacks, in order

1. No loop (keep the arch and the dive).
2. No rider: the plane stays parked, and the thread leaves `fold`, arches over and goes down the rail by itself.

Take a fallback if the plane ever stutters at 4x CPU, comes within 4px of text or media, or looks wrong when scrubbed slowly back and forth. Report which.

### 6.5 Reduced motion and no JavaScript

Reduced motion: everything is drawn, the plane is parked, the flight connector is complete, no rider. No JavaScript: no thread, as now.

## 7. Things I’m building right now

### 7.1 Layout

The `h2`, then two project blocks. Each block is a `.row`: text and media in the text column, a station beside it (above it, on phones).

In order, inside the text column:

1. **Name**, an `h3` at `--fs-project` (new, `clamp(24px, 2.4vw, 32px)`, weight 700).
2. **One-liner**, 18px, `--ink-body`.
3. **The headline figure**, where the showing off happens: the figure at `clamp(44px, 5vw, 64px)`/700/−0.03em, with its caption under it at 15px `--ink-muted`. 28px of air above, 20px below. Countersign: `120 → 1`. MACD Monitor: `₹3 lakh`, *My father made this in a single week using it.*
4. **Points**, in the experience list style.
5. MACD Monitor only: the **fine print**, 12px, `--ink-muted`.
6. **Links**, quiet text links with a → after each: 15px/500, underlined on hover.
7. **Media** (7.2), 28px below.

72px between the two blocks (56px on phones).

### 7.2 Media

One component, `Media.astro`, used here and in sections 8 and 9.

- A frame: 12px radius, 1px `--hairline` border, `--ph` behind (new token: day `#efedea`, night `#262524`), and `aspect-ratio` from the file’s real size (read from `media.json`, 11.3), so nothing shifts.
- Inside, an `<img loading="lazy" decoding="async">` with `width`, `height` and `alt`.
- **If the slot has a loop** (Countersign does), a `Play` chip sits bottom-left, 12px in: a `--paper` pill with a small triangle and the word `Play`, 13px/600, on `--shadow`. Pressing it swaps in a `<video muted playsinline preload="none">`, plays the loop **once**, then puts the still back. Nothing loops and nothing autoplays (rule 6). With reduced motion the chip still works: pressing it is the reader’s choice.
- **On phones a dashboard screenshot shrunk to the column is unreadable,** so there the frame is 4:3 and shows the image at 170% width, anchored by `focus` (per slot in `site.ts`; default `0% 0%`, the top-left). A playing video shows whole (`object-fit: contain`).

### 7.3 Drawings

`doc` beside Countersign and `chart` beside MACD Monitor, both `station--company`. See section 10.

## 8. Bombay Decoded

### 8.1 Intro

A `.row`: the `h2`, the lead, three figure tiles (`Nov 2026`, `8K+`, `500K+`) tinted pale orange (`--tint-orange`, new: day `#fbecdd`, night `#2e241c`), and the link to the page. Station: `reel`, `station--company`.

### 8.2 How a reel gets made: five beads on the rail

The flow diagram is the thread itself. The steps are a real list in the text column, and beside each step the thread draws a small picture of it, strung down the rail in order. The rail already runs top to bottom, so it becomes the flow line. It works the same way at every width, phones included.

- **Markup.** One row holds the `h3` and its line. The next, `.row.flow-row`, holds only `<ol class="flow">` in its text column, plus one station: `<div class="station station--flow" data-draw="flow">`.
- **The list.** `display: grid; grid-auto-rows: 1fr`, so the five rows are equal. Each `li` is at least 72px tall with its content centred vertically: a muted numeral (13px/500, `--ink-faint`, 24px wide), the step name (17px/600), and its line (15px, `--ink-muted`). On wide screens the name sits in a 96px column with the line beside it; on phones the line sits under the name. A hairline between rows.
- **The station** stretches to the list’s exact height (`align-self: stretch; aspect-ratio: auto; margin: 0`), so the five beads line up with the five rows. Width 72px, centred in the station column. On phones it sits **in the lane**: `grid-column: 2; grid-row: 1` (the same grid row as the list), width 28px, centred. It is the only station that lives in the lane.
- **The drawing.** `flow` is the one drawing that needs the slot’s shape. `Drawing.pts(t, shape?)` gains an optional `shape: { w, h }` in px, passed in by `placeDrawing`. Bead `i` is centred at `v = (i + 0.5) / 5` and is `g = min(56, w - 4)` px across. Between beads the line runs straight down the middle. On wide screens only, a small arrowhead (a retraced V, 6px) points into each bead.
- **The five beads,** each the simplest shape that reads at 24px: 1 a magnifying glass, 2 a page with two lines, 3 a drop of paint, 4 a clapperboard, 5 a tiny paper plane (sending it out, and an echo of the middle).
- **Wash.** One element, five flat discs: a hard-stopped `radial-gradient` repeated five times down the slot (`background-size: 100% 20%`), pale orange, each disc 0.8 of its bead and a little out of register. It renders flat, so rule 5 holds.
- **Reaction.** The beads hop in turn, 1 to 5, 900ms in all, like a signal passing down the line.
- **Fallback:** if five pictures can’t be made to read on a phone, phones get five small rings in their place (same positions), and the pictures stay for wide screens.

### 8.3 Reel Studio

A `.row` with no station. In the text column: a two-column grid on wide screens, text on the left and one 9:16 frame on the right, 200px wide. On phones the frame sits under the text at 150px wide. The frame is `studio-frame`, in a `Media` frame.

### 8.4 Top reels

No scroller. A fixed mosaic that puts the biggest number first:

- A grid in the text column, `max-width: 480px`, two columns in the ratio 2 : 1 with a 12px gap. `reel-1` fills the left column. `reel-2` and `reel-3` stack in the right column with a 12px gap. Give the cards their height from the grid (the right column is `grid-template-rows: 1fr 1fr` and as tall as `reel-1`, whose `aspect-ratio` is 9 / 16) and let the covers fill them with `object-fit: cover`.
- **Card:** the cover, 12px radius, hairline border.
- **Badge,** the loudest thing in the section: bottom-left of the card, 10px in. A white pill (`#fff` in both themes, like a sticker on a photo), ink `#000`, radius 999px. Inside: a small play triangle, the count in bold, and `views` after it at weight 500 and half the count’s size. Count size: `reel-1` 34px (26px on phones); `reel-2` and `reel-3` 20px (15px on phones, where `views` drops to a second line).
- Under the mosaic: the three titles, one muted line each, when they exist.
- A card with a link is an `<a target="_blank" rel="noopener">`; on devices that hover, it lifts 2px in 160ms. Without a link it is a `<figure>`.

At 375 the mosaic is about 291px wide: `reel-1` 186×331, the small ones 93×160.

## 9. By night, and the end of the thread

### 9.1 By night

- A `.row`: the `h2` (*Software engineer by day, rapper by night.*) and the line under it. Station: `mic`, `station--phase`.
- Then two 9:16 slots side by side in the text column, 12px apart, each `min(300px, 50% - 6px)` wide. At 375 each is about 139×248.
- **A slot** is a `Media` frame showing the poster, with a centred play button: 64px (48px on phones), `--solid` at 0.92 opacity, a white triangle.
- **Play on wide screens:** the video loads (`preload="none"` until then) and plays inline with sound and native controls. The button hides.
- **Play on phones (< 640px):** the video plays **full screen**, the way reels are watched: `requestFullscreen()` where it exists, else iOS’s `webkitEnterFullscreen()`, else inline. Leaving full screen pauses it and puts the poster back.
- Starting one video pauses the other. A video scrolled fully out of view pauses. Nothing autoplays, ever: these have sound.
- A slot whose MP4 hasn’t arrived shows its poster placeholder with the button disabled (`Video coming soon`).

### 9.2 The end of the thread

The microphone’s cable is the thread. It leaves the bottom of `mic`, runs down the rail (the lane, on phones) past the videos, and ends in the footer.

- A last station, `<div class="station station--end" data-draw="end">`, sits in the footer beside its second line: in the station column on wide screens (44×64), at the lane’s position on phones (28×48, `position: absolute`; the footer text gets `padding-right: var(--lane)`).
- The drawing `end`: in at the top, a short lazy curl, and the same small knot the loose end has under the portrait (`knotAt`, `KNOT`). No wash.
- `end` is `final: true`. v2’s ramp (the head line sliding to the bottom edge over the last 0.6 viewport heights) now finishes `end` exactly as it finished the plane. The thread starts with a loose end and a knot under his portrait, and stops with one beside the sentence that says how long it is.

### 9.3 Footer

Line 1: `Email · LinkedIn · GitHub · Instagram`, quiet links (15px, `--ink-muted`, ink on hover). Line 2 is v2’s line. The contact block now lives mid-page, so the last thing on the page still offers a way to reach him.

## 10. Drawings

Six new ones in `drawings.ts`. House manner: one continuous line, edges retraced rather than crossed, `pts(0)` and `pts(1)` exactly the rest pose, in at the top centre and out at the bottom centre. Tune every one on the `/drawings` contact sheet at its three sizes, by day and by night.

| Name | What it is | Wash (x, y, w, h, radius) | Reaction |
| --- | --- | --- | --- |
| `doc` | A sheet with its top-right corner folded, three lines of text, and at the foot a small scribbled signature beside a tick. The thread signs a second time: a countersignature. | green: 0.22, 0.14, 0.60, 0.74, r 8% | 700ms. The tick is struck again, larger, and settles. |
| `chart` | An L of two axes, and two wavy lines that cross once, with a small arrowhead pointing up at the crossing. | yellow disc: 0.30, 0.20, 0.52, 0.52 | 800ms. The crossing slides right and back. |
| `reel` | An upright phone (a 9:16 rounded rectangle), a play triangle in its middle, two short caption bars near the bottom. | orange: 0.28, 0.10, 0.44, 0.80, r 14% | 700ms. The triangle swells once and the caption bars step up a line. |
| `flow` | Five beads down a line (8.2). | orange: five discs | 900ms. The beads hop in turn. |
| `mic` | A handheld microphone, tilted: a round head with two grille lines, a tapering handle, and the cable leaving its base and curving to the bottom centre. | pink disc: 0.26, 0.06, 0.48, 0.48 | 800ms. Two short sound arcs open beside the head and close. |
| `end` | A short curl and a knot (9.2). | none | 700ms. It swings once, like the loose end at the top. |

`REACTIONS` grows from ten to sixteen. The plane’s wash and dart are unchanged.

## 11. Assets

### 11.1 One folder, fixed names

Everything the new sections show is in **`public/v3/`**, served from `/v3/…`. To replace anything, run `node scripts/media.mjs <file> <slot>`. No code changes.

| Slot | File in `public/v3/` | Size and format | Limit | Now |
| --- | --- | --- | --- | --- |
| `countersign` | `building/countersign.webp` | 1200×720 WebP | 150 KB | **real** (90 KB) |
| `countersign` loop | `building/countersign.mp4` | 1200×720 H.264, 12 s, silent | 1 MB | **real** (300 KB) |
| `macd` | `building/macd.webp` (+ `macd.mp4`, a tour of the README's four dashboard views) | 1300×812 WebP | 150 KB | **real** (68 KB; loop 603 KB) |
| ~~`studio-frame`~~ | removed in v3.1 (the section was cut down; Reel Studio is one sentence) | | | |
| `reel-1` | `decoded/reel-1.webp` | 360×640 WebP | 60 KB | real: Instagram's grid cover (not enlarged) |
| `reel-2` | `decoded/reel-2.webp` | 360×640 WebP | 60 KB | real: Instagram's grid cover (not enlarged) |
| `reel-3` | `decoded/reel-3.webp` | 360×640 WebP | 60 KB | real: Instagram's grid cover (not enlarged) |
| `rap-1` | `night/rap-1.mp4` | 720×1280 H.264 + AAC, `+faststart` | 25 MB | absent: owed by Shubham |
| `rap-1` poster | `night/rap-1.webp` | 540×960 WebP | 80 KB | placeholder |
| `rap-2` | `night/rap-2.mp4` | as `rap-1` | 25 MB | absent: owed by Shubham |
| `rap-2` poster | `night/rap-2.webp` | as above | 80 KB | placeholder |

The words that go with each file (alt text, titles, links, `focus`) are in `src/data/site.ts` under `building`, `decoded` and `night`, keyed by slot name.

**Raw files stay private.** `reference/` is git-ignored as a whole (the résumé lives there). Raw files as received go in `reference/v3-assets/<section>/` on this machine. Only the processed files in `public/v3/` are committed.

### 11.2 `scripts/media.mjs`

`node scripts/media.mjs <source> <slot> [--focus=top|center]`

- **Image:** cover-crop to the slot’s aspect, resize to its size, and encode WebP: start at quality 80 and step down by 4 until the file is under the limit; fail below 60. `sharp` drops metadata by default. Keep it that way: phone screenshots can carry a location.
- **Video:** with the ffmpeg at `process.env.FFMPEG` or the path in section 0, transcode with `-vf scale=720:-2 -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 26 -preset slow -c:a aac -b:a 128k -movflags +faststart -map_metadata -1`. If the result is over the limit, retry at CRF 28, then 30, then fail and print the numbers. Without ffmpeg: load the file in Playwright’s Chrome, read `videoWidth`, `videoHeight` and `duration`, and copy it only if it already fits.
- **Poster:** for `rap-N`, take the frame at 1.0 s and write the poster slot, unless a real poster is already there.
- Always finishes by rewriting `public/v3/media.json`.

### 11.3 `media.json` and placeholders

`public/v3/media.json` is the one record of what is real:

```json
{ "countersign": { "file": "building/countersign.webp", "w": 1200, "h": 720, "loop": "building/countersign.mp4", "loopSeconds": 12, "placeholder": false },
  "reel-1":      { "file": "decoded/reel-1.webp", "w": 720, "h": 1280, "placeholder": true },
  "rap-1":       { "poster": "night/rap-1.webp", "w": 540, "h": 960, "video": null, "placeholder": true } }
```

`Media.astro` reads it at build time, for sizes and for whether a loop or a video exists, so a missing file can never become a broken tag.

`node scripts/placeholders.mjs` writes every missing image slot with `sharp`, never overwrites a file, and then writes `media.json`. A placeholder is a flat `#e9e6e2` panel at the slot’s exact size, with a 1px `#d5d1cc` inset line and the slot name in the middle (`reel-1`), 28px, `#8f8a84`.

A slot is a placeholder if and only if `media.json` says so. `placeholders.mjs` sets `placeholder: true` only for files it wrote itself. A file that already exists when it first runs is real: that covers the four committed with this plan. `media.mjs <file> <slot>` sets the flag to false.

### 11.4 Nothing fake ships

- `node scripts/check.mjs --only=media --ship` fails if any slot in `media.json` is a placeholder, if a `rap-N` video is absent, or if the built page contains `OWED`.
- `scripts/publish.mjs` runs that first and refuses to publish on failure. It stays the only way to publish.
- If Shubham decides to ship before everything has arrived, the honest route is to hide what is missing, not to ship a grey box. `site.ts` has one switch per optional block (`decoded.reels.show`, `night.show`), and the `--ship` check skips the slots of a hidden block.

### 11.5 In hand (2026-12-16)

- **Countersign,** from its own public README. `docs/media/diff-tour.gif` (a 12 s tour of a change request on a 12-sheet financial model; demo data only) became `countersign.mp4`, and its first frame became `countersign.webp`. Raw copies of that GIF, of `trace-output.gif` and of three README screenshots are in `reference/v3-assets/building/`. The repository is public, and there is a live demo at countersign-poc.vercel.app. The Countersign session has been told it has nothing to do.
- **MACD Monitor,** from its session: three 1600×1000 screenshots of the live dashboard at the 16 Dec close, with nothing personal in them. Its pick (the NSE tab, three bullish cards) is `macd.webp`; the other two are in `reference/v3-assets/building/`. No loop exists. The repository is public. That session notes that the monitor records no trades, so nothing confirms or contradicts the ₹3 lakh line (it is Shubham’s own). It suggested the fine print too.
- **Bombay Decoded.** `studio-frame.webp` is the opening frame of the posted reel “Bombay went dry. Aunty didn’t.”, from the `decoded-house-style` skill’s reference frames. The pipeline steps and the Reel Studio line come from the page’s master prompt and the `reel-studio` skill.

## 12. Phones: what they do not get

Cut on purpose, so the page stays light under a thumb:

- No loop-the-loop in the flight. The plane banks and dives (6.3).
- No arrowheads between the flow beads (8.2).
- No horizontal scrollers anywhere. The reels are a mosaic and the videos sit side by side.
- No inline video with sound. A tap plays full screen (9.1).
- No hover lifts.
- Dashboard screenshots are shown zoomed and cropped, not shrunk (7.2).

## 13. Accessibility, motion, fallbacks

- **Reduced motion:** every drawing is complete, the plane is parked, there is no rider and no reactions (as v2). Play buttons still work.
- **No JavaScript:** content, portrait, tiles and all media stills are there. The flow is a plain numbered list. Each video is a `<video controls preload="none" poster>` inside a `<noscript>`. No thread, no washes, no length in the footer.
- Stations, washes and the rider are `aria-hidden`. The only new focus stops are real controls: links, the Countersign `Play` chip, the two video buttons, and reel cards that are links.
- The mosaic is a `<ul>`. Each badge is read as part of its card’s name (“…, 500K+ views”).
- **Night mode:** every new colour is a `light-dark()` token. The badge stays white in both themes. The screenshots are light-mode images; by night their hairline border and the night `--ph` keep them from glaring.

## 14. Budgets

- JavaScript at most **19 KB** gzipped (v2 shipped 14.7). HTML at most 60 KB gzipped.
- **Nothing from `/v3/` is fetched until the reader nears it.** Images are `loading="lazy"`. Videos have `preload="none"` and no `src` until play is pressed. The check: after load and 2 s at the top, zero requests to `/v3/`.
- At 4x CPU: under 4ms of script in any frame of the flight or of a new reaction. Beyond the usual dash, the flight costs one `setAttribute` per frame.
- At rest: no frames requested, no DOM writes, layout shift 0. A video the reader started is exempt, and must not keep the thread’s clock awake.
- `public/v3/` without the rap videos: under 1 MB in all.

## 15. Acceptance checks

Everything in `PLAN.md` section 12 and `PLAN-v2.md` section 8 still holds against http://localhost:4331, at 1440×900, 1024×768, 768×1024 and 375×812, by day and by night. Extend `scripts/check.mjs`. Each row below is an `--only` key. v2’s keys keep their names and grow to cover the new drawings.

| Key | Passes when |
| --- | --- |
| `content` | Every string in `CONTENT-v3.md` that is not `[OWED]` is on the page. The built HTML contains no `OWED`, `CONFIRM` or `TODO`. No phone number in `dist/` or `public/` (v2’s pattern). Nothing under `reference/` is referenced. |
| `words` | `#experience` has at most 320 words (not counting the pinned bar, which repeats names), and no `li` on the page’s new or rewritten lists has more than 12. `#experience` is at most 60% of its v2 height at each width (4,567 / 4,933 / 5,334 / 7,700). |
| `split` | No full-time `.role` has a card background. Every card in `#early` has the `--paper-warm` fill and exactly one tag reading `Internship` or `Student role`. A Rippling card is among them. Rippling’s full-time meta contains `Jun 2020`. |
| `rows` | No station’s box overlaps the text of the next row, at every width. |
| `viewports` | v2’s thread-versus-text scan returns 0 with the selector widened by `img, video, .media, .reel-card, .badge, button`. Screenshots of every section at rest, in both themes, go to `checks/accept/`. |
| `sign` | At the scroll position where the signature’s head reaches 1, the closer’s `h2` and the hint are both fully inside the viewport, at every size. |
| `flight` | Scrub from the parked plane to `doc` in 16px steps. The rider’s `getBoundingClientRect()` never comes within 4px of the widened text set. The flight path keeps 8px from every other thread path, except at one crossing. The rider’s angle changes by less than 25° between steps. At head 0 the signature’s `d` is byte-identical to its first render and the rider is hidden; after a scrub down and back, the same. |
| `final` | At maximum scroll, at 375×812 and at 1440×900, `end` is fully drawn (head 1) and nothing follows it. The footer’s length sentence shows a number. |
| `flow` | The five beads’ centres are within 6px, vertically, of the five list rows’ centres, at every width. On phones the flow station lies inside the lane. |
| `media` | Every `/v3/` file the page uses exists, matches `media.json` and its limit, and has `width`, `height` and `alt`. No request to `/v3/` before scrolling. The Countersign chip plays the loop once and the still returns. With `--ship`: 11.4. |
| `video` | Nothing plays after load. Pressing video 1 and then video 2 leaves exactly one playing. A playing video pauses when scrolled out of view. `__thread.active()` is false 2.5 s after a video starts. If the real videos haven’t arrived, run with a stand-in: a 2 s silent 720×1280 clip made with ffmpeg in a temp folder and served by the check, never written to `public/`. |
| `washes`, `stress`, `rest`, `reactions`, `valve`, `theme`, `play`, `reduced`, `nojs` | As v2, over sixteen drawings. `rest` also watches the rider. |
| `perf` | Section 14. |
| `frozen` | Replaces v2’s `v1` key. Tags `v1.0` and `v2.0` resolve. `versions/v1/site/index.html` hashes to `ce670537ea5f5bfc…` and `versions/v2/site/index.html` to `fb2de70bd7d17236…` (sha256). `refs/heads/main` has not moved. Nothing was pushed. |

By eye, with images in `checks/v3/`, because no script can judge it:

- The `/drawings` contact sheet: six new drawings with washes, three sizes, both themes.
- Film strips at 1440 and 375 (`scripts/film.mjs`): `sign`, `flight` (new: twelve frames from parked to landed) and each new reaction.
- Full-page slices of v2 and v3 side by side at 1440 and 375 (`scripts/slices.mjs`).
- The middle alone at 1440, 768 and 375, both themes.
- By hand, in the browser pane: scroll the whole page slowly and fast, at 1440 and at 375. Scrub the flight back and forth ten times.

## 16. Stages

One stage per turn. Commit on `v3` after each, and end the turn with a short report: what changed, the check results as numbers, the images to look at, the decisions made. After each stage run `node scripts/artifact.mjs` so the local artifact copy is fresh (in Stage D, teach it to inline `/v3/` images and to show videos as posters). Publishing it is not yours to do.

| Stage | Build | Done when |
| --- | --- | --- |
| **A. Words and the split** | `site.ts` holds every v3 string, with `CONFIRM` and `OWED` comments. `Points.astro` replaces `Items.astro`. Rippling’s intern moves to `early`. The internship cards and tags, the `Full-time` sub-label, the row min-heights. The shorter About. The nav gains `Building`. The footer gains its links. Rename the check key `v1` to `frozen`. | `content`, `words`, `split`, `rows`, `viewports`, `frozen` pass. The page still ends with the closer, as v2 does. |
| **B. The middle** | Move the closer between `early` and three empty shells (`building`, `decoded`, `night`, each with its `h2`). Its title-card layout and the hint. The signature’s new bands (5.2). The plane is still `final`: for this one stage the thread stops mid-page. | `sign`, `viewports`, `rest` pass. Film `sign` at 1440 and 375. |
| **C. The flight** | The `end` station and drawing in the footer, now the `final` one. `flight()` in `route.ts`, the rider, the hand-over and the landing (section 6). Until `doc` exists, the plane lands on `end`. `film.mjs` gains `flight`. | `flight`, `final`, `stress`, `rest`, `perf` pass. Film `flight` at 1440 and 375. Any fallback taken is reported. |
| **D. Building now** | `media.mjs`, `placeholders.mjs`, `media.json`. `Media.astro` with the play-once chip and the phone crop. The section, the headline figures, `doc` and `chart` with washes and reactions. | `media`, `viewports`, `washes`, `reactions`, `rows`, `flight` pass. Contact sheet for `doc` and `chart`. |
| **E. Bombay Decoded** | The intro and tiles, and `reel`. The flow list and the `flow` drawing with `shape`, in the lane on phones. Reel Studio. The mosaic and badges, on placeholders. | `flow`, `viewports`, `media`, `reactions`, `perf` pass. Contact sheet for `reel` and `flow`. The section at 1440 and 375, both themes. |
| **F. By night** | The two slots and their script (inline on wide screens, full screen on phones). `mic`. The cable’s run to `end`. | `video`, `final`, `media`, `rest` pass. |
| **G. The whole page** | The full `node scripts/check.mjs`. v2 and v3 side by side. Hand-scroll at 1440 and 375, and fix whatever feels slower, busier or louder than v2. Update `README.md`, `CLAUDE.md`’s v3 notes and the `Portfolio versions` memory note. | Every check passes. The report lists each placeholder and each `[CONFIRM]` still open. |

Before Stage D, look in `reference/v3-assets/` and in the shared notes folder for anything that arrived after this plan (section 17). Do not message the other sessions to redirect their work.

## 17. Still owed

| What | From | Goes to |
| --- | --- | --- |
| Three reel covers (the 500K+, 100K and 99.1K reels), with their titles and links | Shubham | `reel-1..3`; `site.ts` `decoded.reels` |
| Two rap videos (9:16), their titles, and his artist name if he wants it shown | Shubham | `rap-1`, `rap-2`; `site.ts` `night` |
| A glance at the `[CONFIRM]` lines: the MACD Monitor name, `120 → 1`, “started Nov 2026” | Shubham | `site.ts` |
| Corrections to the five pipeline steps and the Reel Studio line, if any, and the top three reels by title | The Bombay Decoded master session (`local_4a18d553…`), asked twice on 2026-12-16 with no reply. The page ships the current wording if none comes. | `site.ts` `decoded` |

Nothing is owed by the Countersign or MACD sessions.

## 18. Decided, and why

- **The plane is the thread’s moving end,** not a second plane. One thread is rule 1. The rider is the same six points the signature already draws, handed from one path to another without a jump.
- **The plane crosses its own trail once.** The signature’s underline boxes the plane in from the right and from below, so one crossing can’t be avoided. It is made on purpose, high and square, where it reads as flying over the thread.
- **The flow diagram is the rail.** A drawn box-and-arrow chart needs width a phone doesn’t have. Five beads on the thread need none, read as a flow at every width, and suit a page made of one thread.
- **Countersign’s drawing is a second signature.** The thread signs his name, then countersigns a page: the product’s name, drawn.
- **The thread ends at the footer, not at the microphone.** Its loose end hangs beside the sentence that measures it, and mirrors the loose end under the portrait.
- **New sections open with statements, career sections with labels.** The change of voice marks the change of subject.
- **Internships became small grey cards.** Size and fill say “a different kind of thing” before a word is read, and more quietly than colour would.
- **FusionEra is with the internships,** tagged `Student role`: it was a part-time role during university.
- **Step 5 of the pipeline says “I”.** Claude never posts to Instagram (the page’s own rule), and a person at the end is the stronger story anyway.
- **MACD Monitor carries one line of fine print.** ₹3 lakh in a week, on a public page, reads as a pitch without it. With it, it is a story about his father.
- **Nothing loops, nothing autoplays.** The Countersign tour plays once when asked. The rap videos need sound, and sound must come from a tap.
- **No scrollers on phones.** The reels became a mosaic that shows all three numbers at once, and the videos play full screen.
- **Placeholders can’t ship,** and a block with missing media can be hidden with one switch.
- **About got shorter too.** He asked for less text in the experiences, and the lead above them had the same problem.
