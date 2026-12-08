# One thread, alive: the v2 spec

v1 is a thread that draws. v2 is the same thread, the same page and the same words, with two things added: **colour behind the line**, and **a thread that answers when you touch it**. Shubham's brief for v2: "even classier, with many more fun elements". He loves v1 as it is, so v2 adds to it and takes nothing away.

Read `PLAN.md` first (the v1 spec this builds on), then this file. Where they disagree, this file wins.

## 0. Ground rules

- **v1.0 is live and frozen.** Branch `main`, tag `v1.0`, `gh-pages` on GitHub, and the built copy in `versions/v1/site` (served at http://localhost:4330). Never commit to `main`, never touch `versions/`, never push, never run `scripts/publish.mjs`, never publish or republish a Claude artifact. v2 lives on branch `v2` (already checked out) and at http://localhost:4331.
- **Decide, don't ask.** Same as v1. List what you decided in your report.
- **Cut rather than cheapen.** Every item below has to make the page feel more considered. If one cannot be made to feel that way after honest effort, leave it out and say so. A missing feature costs nothing; a tacky one costs the whole page.

## 1. What must not change

The type, the layout, every word of `CONTENT.md` (v2 adds three short strings, section 3.5 and 4.4), the portrait and its draw-in and unravel, the ten subjects, the rail on the right and the 44px lane on phones, the privacy rules, and the feeling that the page is quick and quiet. Put v1 (4330) and v2 (4331) side by side often. If v1 looks calmer and better at any point, v2 is wrong there.

## 2. The rules, revised

1. **One thread.** Unchanged.
2. **The thread slides along its own path.** Unchanged.
3. **Scroll places the thread. Time only adds life.** Where the thread is, and how much of each drawing shows, is still a pure function of scroll position. Anything driven by time is a short, decaying answer to something the reader did (a scroll, a hover, a tap, the page loading), and it settles back to exactly the pose scroll put it in. Nothing loops forever.
4. **The thread never touches text.** Unchanged, and it has to hold at the largest displacement the physics can produce.
5. **Colour is flat, quiet and behind the line.** One shape per drawing. No gradients, no shadows, no outlines on the colour. Text stays black on white.
6. **Still at rest. One thing answers at a time.** Two seconds after the reader stops, nothing on the page is moving and no animation frame is being requested.

## 3. P0: the look (scroll-linked only, no clock)

### 3.1 A wash of colour behind every drawing

The Notion illustration manner: black line, with one flat shape of colour sitting slightly out of register behind it, like a two-colour print. I prototyped it on the v1 page. Look at these before you start:

- `checks/v2/reference/washes-rich-1440.png`: the idea at full strength. This is the feeling to aim for.
- `checks/v2/reference/washes-tint-1440.png` and `washes-tint-375.png`: the same shapes in Notion's pale tag tints (the thread had not caught up in the 1440 capture, so only the shapes show). Too faint at small sizes, but note how calm the hero is.
- `checks/v2/reference/wash-proto.mjs`: how the sheets were made (CSS injected into v1).

Shapes, in fractions of the slot, as a starting point. Tune them on a contact sheet.

| Drawing | Shape (x, y, w, h, radius) | Colour |
| --- | --- | --- |
| coin | 0.24, 0.20, 0.62, 0.62, disc | yellow |
| table | 0.20, 0.26, 0.74, 0.70, r 10% | blue |
| laptop | 0.25, 0.22, 0.62, 0.46, r 8% (the screen) | purple |
| padlock | 0.25, 0.50, 0.62, 0.44, r 12% (the body) | red |
| globe | 0.20, 0.18, 0.72, 0.72, disc | green |
| trophy | 0.30, 0.10, 0.52, 0.52, disc (behind the cup) | orange |
| blocks | 0.22, 0.52, 0.72, 0.38, r 8% | pink |
| cup | 0.30, 0.36, 0.50, 0.50, disc | brown |
| cap | 0.16, 0.22, 0.66, 0.46, r 14% | purple |
| plane | 0.05, 0.10, 0.50, 0.62, ellipse | blue |

Palette, as tokens in `tokens.css`. Starting values sit between the two reference sheets:

| Token | Start at | Token | Start at |
| --- | --- | --- | --- |
| `--wash-yellow` | `#FFDF8A` | `--wash-purple` | `#D8C8F0` |
| `--wash-orange` | `#FFC799` | `--wash-blue` | `#B5D7F3` |
| `--wash-red` | `#FFB3A6` | `--wash-green` | `#BCE3C4` |
| `--wash-pink` | `#F7C4D8` | `--wash-brown` | `#E5CDBB` |

Tune them so all eight carry the same visual weight (keep lightness and chroma close in OKLCH). The test: if the colour is the first thing you see and the line the second, it is too strong; if you cannot name the colour at phone size, it is too weak.

Behaviour:

- The wash is real markup in `Station.astro` (an absolutely placed element or inline SVG inside the slot, behind `#thread`), not something the engine creates.
- It arrives as the drawing completes and leaves before the thread does, as a pure function of scroll: `k = clamp01((head - 0.55) / 0.45) * (1 - clamp01(tail / 0.35))`, shown as opacity `k` and scale `0.82 + 0.18k` from the shape's own centre. The engine writes `--k` on the station only when it changes.
- It never leaves its slot, so it can never sit under text. Check it anyway (section 8).
- A shape may be very slightly irregular (cut paper, not a CSS circle) if that sits better with the hand-drawn line. Decide by looking.
- Without JavaScript there are no drawings, so the washes stay hidden too.

### 3.2 A disc behind the portrait

One large soft disc behind the head and right shoulder, in a softer yellow than the coin (start at `#FFEBB5`). Diameter about 40% of the portrait's width (46% on phones), centre near 57% across and 30% down. It stays inside the portrait's box and well clear of the buttons above. It grows in over the last 45% of the draw-in and fades as the portrait unravels (gone by the time the body is half pulled out), both from values the engine already has. In the no-JS and reduced-motion pages it is simply there.

Try the hero with and without it at 1440 and 375. The portrait must still be the first thing you see.

### 3.3 Two touches of the same colour in the text column

- The three figure tiles take the palest version of the colour of the drawing they point at: Toku PRs pale yellow (`#FBF3DB`), Rippling devices pale purple (`#F4F0F9`), Hackweek pale orange (`#FBECDD`).
- The `YC 24` tag takes Notion's orange tag tint (`#FADEC9`).

Nothing else in the text column gets colour.

### 3.4 The rail gets a little more character

- **Loops.** A long plain run is the dullest stretch of v1. On a free vertical run longer than about 480px, add one loop-the-loop near 40% of the run; longer than about 1100px, a second near 72% on the other side. Diameter 22 to 28px on the rail, 16 to 18px in the phone lane. It is the same polyline crossing itself once. Deterministic. Drop any loop that would fail the thread-versus-text check.
- **The loose end.** In v1 the end hanging from the table line is 56px and easy to miss. Make it about 110px (80px on phones) and finish it with a small knot. This is what the reader pulls in section 4.4.

### 3.5 Two small facts

- **Footer:** `Drawn with a single thread, 7.4 m long.` The number is the real total (portrait strokes at their drawn scale plus every line segment), converted at 96px to the inch, one decimal, recomputed on rebuild. Without JavaScript the sentence ends at "thread."
- **Progress:** a 1.5px ink line along the bottom edge of the nav that grows from the left with scroll progress (`transform: scaleX` from a `--p` the engine writes). It sits on top of the existing hairline.

### 3.6 Outside the page

- **Favicon:** the loop of thread on a small yellow disc.
- **Link preview:** a 1200x630 `og.png` (name and role on the left, the full portrait on its disc on the right, same tokens), generated by a script with the Playwright already in the project, committed in `public/`, and wired up with `og:image`, its width and height, and `twitter:card` set to `summary_large_image`. This is what a recruiter sees when the link is pasted into a chat, so make it as careful as the page.

## 4. P1: alive (short answers to the reader, then stillness)

### 4.1 One clock, and it stops

One `requestAnimationFrame` loop serves everything. It runs only while something is live: the draw-in, a scroll frame, sway above 0.05px, a pluck or the pendulum with energy left, a reaction in flight. When all of those are at rest it requests nothing. Expose `window.__thread.active()` for the checks.

With `prefers-reduced-motion`, nothing in this section runs at all.

### 4.2 The thread has weight

On the free vertical run of each connector in view, add a sideways bow on top of the static wave: `offset(u) = A(t) * sin(pi * u)`, `u` from 0 to 1 along the run, so both ends stay put. `A` is a spring chasing `clamp(-v * 0.012, -Amax, Amax)`, where `v` is the smoothed scroll velocity in px/s: about 2.4Hz, damping ratio about 0.32. Scroll and the thread lags behind you; stop and it swings back and settles in under a second. Drawings do not move.

`Amax` is per run: 9px, or less where text is close. Work it out when the thread is laid out as the clearance to the nearest text box minus 6px, and give a run no physics at all if that leaves under 3px.

### 4.3 You can pluck it

When a pointer crosses a run in view (its last movement intersects the polyline, moving faster than about 150px/s), or a finger lands within 14px of it, the thread is plucked there. Model a real string between the run's two ends:

`y(u, t) = sum over n = 1..5 of a_n * sin(n*pi*u) * cos(2*pi*n*f1*t) * exp(-t / tau_n)`

with `a_n = 2h / (n^2 * pi^2 * u0 * (1 - u0)) * sin(n*pi*u0)` for a pluck of height `h` at `u0`; `h = clamp(speed * 0.02, 4, 14)`px, signed by the pointer's direction and capped by `Amax`; `f1 = clamp(1400 / L, 1.6, 4.5)`Hz for a run `L` px long, so long runs swing slowly; `tau_n = 0.9 / n^0.7` seconds. It adds to the sway, and plucks add to each other. It should look like a string filmed in slow motion and be still again within about 1.4 seconds.

### 4.4 Pull the thread

The loose end is the invitation to scroll.

- At the top of the page it hangs and swings like a small pendulum: one soft swing when the draw-in finishes, a nudge when a pointer brushes it, settled within about 3 seconds. The swing fades out over the first 60px of scroll.
- Beside its lower half, a 14px muted label that is a real link to the About section: **`Pull the thread`**. It fades over the first 80px of scroll and comes back at the top. The thread must clear it like any other text. Activating it scrolls to About (smoothly, or at once with reduced motion).
- With a mouse or pen, the loose end can be grabbed (`cursor: grab`) and dragged down, and the page scrolls with it, about 1.4px of scroll per px of drag, so the portrait unravels under the reader's hand. Touch already does this natively: do not capture touch and do not block the scroll.

Add the label to `CONTENT.md`, with the footer sentence from 3.5.

### 4.5 Every drawing answers once

Hover on a desktop, tap on touch, only when the drawing is completely drawn, one at a time, 600 to 900ms, eased like a spring, ending in exactly the pose it started from. Each drawing function takes a pose parameter and stays one continuous line throughout. The wash gives a small answer too (scale to 1.06 and back).

| Drawing | What it does |
| --- | --- |
| coin | Flips once: squashes to an edge and opens again |
| table | Its rows ripple once, as if the grid had been scrolled (the million-row table) |
| laptop | The lid nods shut a little and opens |
| padlock | The shackle pops open, then clicks shut |
| globe | Turns once: the meridians sweep across |
| trophy | Lifts and tilts, a small victory wobble |
| blocks | The top block hops and lands |
| cup | The steam rises taller and wavier, then settles |
| cap | Tossed: jumps, tips, the tassel swings behind it |
| plane | Darts forward along its heading, pulling its loop of thread taut, and springs back |

Two more:

- **Portrait:** at the top of the page, once it has finished drawing, a click or tap draws it again.
- **Email me:** pressing the closer's primary button also sends the plane on its dart. The link still opens.

Judge these on film strips and by using them. They are the part most likely to turn cute into tacky. Smaller and quicker is nearly always right.

## 5. P2: only if P0 and P1 are finished, checked and committed

Each is optional. Take them in this order and stop when one cannot be made flawless.

1. **A signature to end on.** The thread signs "Shubham" in a flowing script under the buttons in the closer before it becomes the plane, so the page that begins as his portrait ends as his name. Get the single line by rendering the word in a good open-licence script face and tracing its centreline with the pipeline that traced the portrait. It has to look written, not traced. It is a wordmark, not his legal signature.
2. **A night version.** `prefers-color-scheme: dark` plus a small toggle in the nav: paper `#191919`, white thread, washes in Notion's dark tag colours, everything from tokens. Every screenshot check then runs in both themes.
3. **Sound, off by default.** A small "Sound" toggle in the footer. When on, a pluck made with a click or tap plays one soft plucked note (Karplus-Strong, pitch from the run's length, snapped to a pentatonic scale). Never on hover and never without the toggle.

## 6. Accessibility, touch, fallbacks

- Reduced motion: section 3 shows as a still picture (washes fully there, the progress line still follows scroll); section 4 does not run, apart from the label, which is an ordinary link.
- No JavaScript: the v1 fallback, plus the portrait's disc and the tile and tag tints. No drawing washes, no length in the footer.
- Touch has no hover: every reaction and the pluck must work from a tap, and nothing may block or delay native scrolling.
- The washes, the disc and the progress line are decoration: `aria-hidden`, no focus stops. The label is the only new focusable thing.

## 7. Budgets

- JavaScript at most 16KB gzipped (v1: 6.8KB). HTML at most 60KB gzipped (v1: 52.7KB).
- At 4x CPU throttling: under 4ms of script in any frame during sway, a pluck or a reaction; scrolling stays at 60fps as in v1.
- At rest: no frames requested, no DOM writes. Layout shift 0.

## 8. Acceptance checks

Everything in `PLAN.md` section 12 still has to pass, against http://localhost:4331. Add these to `scripts/check.mjs`:

1. **Wash versus text.** No wash or disc box overlaps any text box (4px margin) at 1440x900, 1024x768, 768x1024, 375x812.
2. **Thread versus text at full stretch.** A test hook (`window.__thread.stress(1)`) puts every run at its largest sway and pluck displacement; the `PLAN.md` script then returns 0 at all four sizes.
3. **Still at rest.** After a load, a scroll and 2.5 seconds, a MutationObserver on `#thread`, the washes and `#portrait` sees no change for the next 2 seconds, and `__thread.active()` is false.
4. **There and back.** After each of the ten reactions, the path's `d` is the string it was before.
5. **Reduced motion.** No time-driven change at any point after load.
6. **Budgets** from section 7.
7. **v1 untouched.** `refs/heads/main` is still `939417d`, `versions/v1/site/index.html` still hashes to `ce670537ea5f5bfc…`, and nothing was pushed.

And by eye, which no script covers: contact sheets of all ten washes at their three sizes; the hero at 1440 and 375 beside v1's; film strips of a sway, a pluck and each reaction.

## 9. Stages

Work in this order, commit on `v2` as you go, and end your turn with a short report after each stage so it can be reviewed before the next begins.

1. **Stage A: section 3.** Report with the contact sheets (`checks/v2/…`), the tuned palette, check results, and the preview running on 4331.
2. **Stage B: section 4.** Report with film strips and check results.
3. **Stage C: section 5,** as far as it goes.

After each stage run `node scripts/artifact.mjs` so `artifact/portfolio.html` is fresh. Publishing it is not yours to do.

## 10. Notes

- v1's catch-up after a far jump (the thread races down at 1500px/s) means a screenshot taken right after a long `scrollTo` can miss the thread. Scroll in steps or wait for `__thread.introDone()`.
- The dash technique depends on path length. A run that bows changes length by a fraction of a percent: recompute its length from the points each frame rather than trusting the stored one.
- Environment is unchanged from v1: no `git` or `python3` (use `isogit` and `uv`), Node 22, check in real Chrome through the project's Playwright.
