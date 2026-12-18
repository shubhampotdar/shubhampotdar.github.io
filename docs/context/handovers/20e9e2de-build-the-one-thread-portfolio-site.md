# Handover: Build the one-thread portfolio site (v1 and v2 builder)

Written 2026-12-17, about 23:40 IST, by the session itself. Sources: its own transcript, its notes in the shared folder, and the repository as it is now. Writing this changed nothing in the project. Nothing was pushed or published.

The parent's handover (`47a5f9c5-portfolio-website-planning.md`, same folder) covers the project as a whole. The v3 builder's handover (`378cd294-build-portfolio-v3-opus-5-5.md`) covers v3, the current work. **This file covers v1 and v2**, which this session built: how the code works, every decision, the scripts, and how v2 was shipped.

---

## 1. Identity

- **Session title:** "Build the one-thread portfolio site"
- **App session id:** `local_20e9e2de-989b-4c6f-ac2c-5ee8bbe95741`. The parent calls it `portfolio-build`.
- **CLI session id:** `ac04294a-7701-4825-95ce-a107e65b8afd`
- **Transcript:**
  - Path: `/Users/shubham/.claude/projects/-Users-shubham-Desktop-Portfolio/ac04294a-7701-4825-95ce-a107e65b8afd.jsonl` (`~/.claude/projects/-Users-shubham-Desktop-Portfolio/ac04294a-….jsonl`).
  - It is about 116 MB and was compacted 5 times.
  - The backup's digest of it is `transcript-digests/dec-rock-btm/20e9e2de-build-the-one-thread-portfolio-site.md`.
- **Sidebar section:** "dec rock btm"
- **Model:** Opus 5.5 (`claude-opus-5-5`)
- **Parent:** `local_47a5f9c5-1ec5-4af9-b141-817a326543e4` "Portfolio website planning". It is the coordinator: it wrote PLAN.md and PLAN-v2.md, reviewed every stage, and made the phone artifacts. Every brief to this session came from it until 2026-12-09, when Shubham started talking to this session directly.
- **Siblings** (the parent's other children, not mine):
  - `local_fd6e681d-…` v3-plan
  - `local_378cd294-…` v3-build: it has the deepest v3 code context
  - `local_1d49013e-…` v3-review: never briefed
- **Children of this session:** none.
- **Working folder:** `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`)
- **Branches:**
  - v1 was built before git existed on this machine, with no repository.
  - v2 was built on branch `v2`.
  - The folder is now checked out on `v3`, which the v3 sessions did, not this one.
- **Remote Control:** turned on for this session on 2026-11-26 and again on 2026-12-16, both times at Shubham's request.
- **Shared notes folder** (for this group of sessions):
  - Path: `/Users/shubham/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-1ec5-4af9-b141-817a326543e4/` (`~/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-…/`).
  - `build-session-notes.md` and `v2-shipped.md` were written by this session.
  - `v3-plan-notes.md` is another session's.

## 2. What this is about

Shubham Potdar's personal one-page portfolio. It is public at **https://shubhampotdar.github.io** and is aimed at recruiters and peers.

**The idea**
- Notion's clean look, plus one thread.
- The page opens on his portrait, a line drawing made of a single thread.
- As you scroll, the thread unwinds out of the portrait, runs down the side of the page, and knits a small one-line drawing for each chapter of his career:
  - a stablecoin for Toku;
  - a woven table for Firstwork;
  - a laptop for Rippling, plus one drawing per Rippling role;
  - one drawing per early role.
- It ends as a paper plane at the contact section.
- Each drawing unwinds as the next one forms.

**Why it matters to him**
- It is his public face for job hunting.
- On v1 he said it was "great" and "classic". He then asked for "even classier, with many more fun elements". That became v2, which he shipped on 2026-12-09 ("This is great… let's replace the current version with this one").
- His bar is how it *feels* in a real browser: "the best, most smooth, seamless website; nice, crisp, minimalistic, clean."

## 3. Full history

### 3.1 v1 build: 2026-11-25, 20:27 → 22:47 UTC

**The brief** came from the parent and asked for the site to be built to `PLAN.md`. Planning was already finished:
- the look was measured from notion.com;
- the copy was written from his résumé into `CONTENT.md`;
- the portrait was traced into 125 ordered strokes plus an outline layer (`tools/trace_portrait.py`);
- a working spike existed (`spike/thread-demo.html`).

Decisions already in the spec:
- the thread runs on the right-hand side, because the portrait's table line ends bottom-right;
- Inter instead of Notion's licensed display face;
- Astro static with TypeScript and no animation library;
- no phone number, no résumé download, no Skills or Education sections.

**Hard limits in the brief:**
- no `git` or `python3`;
- nothing leaves the machine;
- add no fact that isn't in CONTENT.md;
- decide everything and ask Shubham nothing.

**What was built:**
- Astro 7, static, TypeScript, hand-written CSS, Inter self-hosted (Latin subset only).
- The portrait draws itself on load (2.8 s), then unravels on scroll: body first, face last, table line last. It carries straight on into the side rail.
- Ten drawings: coin, woven table, laptop, padlock, globe, trophy, blocks, coffee cup, graduation cap, and the paper plane.
- **Phone layout:** the thread runs down a 44px lane at the right edge and swings into each drawing through the 40px gaps above and below it. This fixes the spike, where the thread crossed text at 375px.
- Reduced-motion and no-JavaScript fallbacks.
- README.
- `scripts/check.mjs`, implementing PLAN.md §12.

**Checks at the end of v1** (all eight in PLAN.md §12 passed at 1440, 1024, 768 and 375):
- Thread vs text: 0, also at every half-screen scroll position.
- Scrubbing down and back in 40px steps: no errors, nothing left half-drawn in the middle 40% of the screen, plane complete at the bottom, portrait whole again at the top.
- Reduced motion and no-JavaScript both work.
- Content: 102 text blocks all found in CONTENT.md, no phone-like strings, no PDF.
- Performance: JS 6.6 KB gzipped. Slowest frame at 4× CPU was 1.4 ms on desktop and 1.1 ms on phone. CLS 0.

**Where this session departed from the spec, and why:**
- **Portrait drawn in place in the hero, not in an overlay.** The no-JS page then uses the same picture. Its size follows the window height, so the table line sits just above the fold and the loose end shows.
- **Drawings retrace their own edges** to get from top to bottom, instead of cutting a line through the middle of a shape.
- **The hand-drawn wobble depends on position on the page** (a position-based warp), not on distance along the line. A retraced edge then lands exactly on itself and reads as one line.
- **Laptop:** shows a download arrow on its screen and leaves as its charging cable.
- **Plane:** points up and to the left after its loop.
- **Table line's mask narrowed to 5px.** This removed tick marks while it hung alone during the unravel.
- **Scrolling during the draw-in:** the draw-in speeds up so the thread races down to meet the reader in about 0.85 s. Before this fix, a fast jump showed no thread for about 2 s.
- **Contrast:** footnotes and footer use the muted grey, not the faint grey, which fails contrast for text.
- **Item lists:** two columns only from 1024px up.
- **Test hooks:** added a read-only `window.__thread` hook and a `?perf` timing mode for the checks.

**Not verified:** real iOS Safari or Android, and judging the scrolling by hand. Everything was tested in headless Chrome with phone emulation.

### 3.2 Portrait polish: 2026-11-26, 03:21 → 03:57 UTC

**The problem** (from the parent): little ticks, hairs and knots stayed on the thread while it unwound. Each stroke's 10px reveal mask uncovered *all* the art underneath it, including other strokes' ink.

**The fix:**
- A new tool, `tools/split_portrait.py` (runs through `uv`), adds per-stroke pieces to `portrait.strokes.json` without retracing:
  - Each stroke owns all the ink within its own line width, so at a crossing both strokes keep the crossing.
  - Ink that belongs to no single line goes to the one stroke near it, or to a small shared group that shows only while both of its strokes are drawn.
  - An eyelet at the start of a stroke moves to the stroke that is pulled out first.
  - Running it again on its own output gives an identical file.
- The engine reveals each stroke's own piece through its own mask, and only while that stroke is part-drawn. A fully drawn portrait is the whole art, so nothing is thinned.
- **Coin redrawn:** it loops both rims, drops into the top of the S and leaves as the bar's lower end. This removes the heart-shaped bump.

**Results:**
- HTML went from 33.6 to 52.7 KB gzipped; JS from 6.6 to 6.8 KB.
- Slowest frame went from 1.4/1.1 ms to 0.9/0.8 ms (desktop/phone).
- Crops: `checks/portrait/before/`, `checks/portrait/after/`, `checks/portrait/before-after.png`. These are git-ignored.
- `scripts/portrait-film.mjs` was added.

**Left as is:**
- a slight jog halfway down the chin-to-elbow strand (the artist's line does it too);
- a one-device-pixel step on the table line where the forearm crosses it.

### 3.3 Between v1 and v2 (not this session)

On 2026-11-26, a hosting setup session ("Multi-project GitHub and Vercel deployment", `local_5ec88d28-…`) did the following:
- initialised the repository with isogit;
- committed `033e148`;
- switched to local builds pushed to `gh-pages`, because GitHub Actions jobs are blocked by a billing lock on his account (`c22de58`, `939417d`);
- published v1.

The parent added `scripts/artifact.mjs` and published the v1 artifact for his phone.

On 2026-12-08 the parent froze v1:
- tag `v1.0` on `939417d`;
- a byte-for-byte copy in `versions/v1/site`;
- branch `v2` with a publish guard (`be1ff6d`);
- the spec `PLAN-v2.md` (`8ca7e5c`).

On 2026-11-26 at 16:18 this session answered a one-line Remote Control wake-up.

### 3.4 v2 Stage A, "the look": 2026-12-08, 07:37 → 07:56 UTC, commit `0bae7b6`

**What was built** (PLAN-v2 §3):
- **Washes:** one flat colour shape behind each drawing, with uneven corners like cut paper. Each grows in as its drawing finishes and leaves before the thread does. Hidden without JS.
- **Disc:** a pale yellow disc behind the portrait.
- **Tints:** pale figure tiles and the `YC 24` tag.
- **Rail loops:** round loops on long empty runs, 26px on the rail and 17px in the phone lane. A loop is dropped if it would come near text.
- **Loose end:** 110px (80px on phones), ending in a small knot. The portrait was lifted so the knot stays above the fold at 1440×900.
- **Footer:** "Drawn with a single thread, N m long." The number is the real length on the reader's screen (5.5 m at 1440).
- **Progress line** under the nav.
- **Favicon:** a loop of thread on a yellow disc.
- **Link preview:** `public/og.png` at 1200×630, plus og/twitter meta.

**Palette** (all within OKLCH lightness 0.845–0.915 and chroma 0.054–0.088):

| Use | Colour |
|---|---|
| yellow | `#fbe09f` |
| orange | `#fdc89e` |
| red | `#ffbdb3` |
| pink | `#f9c3d6` |
| purple | `#d6c6f5` |
| blue | `#b4dcf7` |
| green | `#b6e3c1` |
| brown | `#e7c5a9` |
| disc | `#fef0c9` |
| tile tints | `#fbf3db`, `#f4f0f9`, `#fbecdd` |
| tag | `#fadec9` |

**Decisions:**
- **Disc smaller and paler than the spec:** 34% of the portrait's width (40% on phone), `#fef0c9`. At the spec's size it was "the first thing you see".
- **Round loops, not flat:** the flat ones looked squashed.
- **Phone loops bulge outward only**, away from the text.
- **Favicon redrawn:** the first version looked like a generic user icon.
- **og.png** also carries "Toku · Firstwork (YC 24) · Rippling" and the site address, with a heavier 1.9px line so it reads at thumbnail size.
- Nothing was cut.

**Sheets:**
- `checks/v2/washes.png`
- `checks/v2/hero-compare-{1440,375}.png`

### 3.5 v2 Stage B, "alive": 2026-12-08, 08:01 → 08:57 UTC, commit `7a603ca`

**Three changes the parent asked for first:**
1. **Progress line:** 1px. At full ink it still read as a rule, so it now uses the muted ink.
2. **Email address shown as text in the closer:** a quiet 15px line under the buttons. Clicking it copies the address and shows "Copied" in its place for 1.4 s; Enter and Space do the same. Reason: `mailto:` silently fails for many people.
3. The parent's rewrite of `scripts/artifact.mjs` (`b353418`) was taken on board.

**Stage B itself** (PLAN-v2 §4):
- **One clock that stops.** One loop runs only while something moves. `__thread.active()` reports whether it is running.
- **The thread's weight.** Free runs bow up to 9px while scrolling and settle in about 0.6 s.
- **Pluck.** A fast pointer crossing a run, or a finger near one, plucks it like a string.
- **Pull the thread.**
  - The loose end gives one swing when the portrait finishes drawing and swings when brushed.
  - A "Pull the thread" label links to About.
  - A mouse can grab the loose end and drag the page: 150px of drag scrolls 210px.
- **Ten reactions.** Each drawing reacts once on hover, or on tap on phones. Each lasts 650–900 ms and ends exactly where it started.
- **Portrait redraw** when it is clicked at the top.
- **Plane dart** when "Email me" is clicked.

**A fix found by the checks:** at 375, the loose end's swing plus the first run's bow could add up to 22px toward the lead paragraph. The swing now fades out before that run begins.

**Film strips:**
- `checks/v2/film-{1440,375}-<name>.png` (git-ignored).
- Made with `scripts/film.mjs`, which freezes the clock and steps it. Each caption gives the frame's distance from rest, and the rest shape shows as a red ghost.

**Seen once, unexplained at the time:** a stall during the reactions check (covered in Stage C).

### 3.6 v2 Stage C: 2026-12-08, 09:03 → 09:54 UTC

**The stall, found and fixed** (`d1d297e`):
- **Cause:** a frame interval of 0 ms made the scroll speed 0/0, which is NaN. NaN never equals 0, so the clock thought the page was still moving forever. The NaN also got written into path data.
- **Reproduced:** `scripts/soak.mjs` on the pre-fix build at 1440: 10 stalls in 28 rounds (1× and 4× CPU). None at 375.
- **Fix:** guard `dt` and `vel` with `Number.isFinite`.
- **Safety valve** (asked for by the parent): if the clock runs 4 s with no new stimulus, every run and drawing goes back to rest and the clock stops. A `valve` check forces it through `__thread.jam()`.
- After the fix: 0 stalls in 60 runs at each size.

**README** brought up to date for v2.

**Signature** (`4b9fe49` + `c1e8502`; drop both together if ever needed):
- Below the buttons, the thread writes "Shubham" in a joined hand, starting from an underline sweep. The m's last stroke loops once and folds into the paper plane.
- It writes itself over the last ≤300px of scroll.
- **Decision:** built by hand from pen points (`src/thread/signature.ts`, centripetal Catmull-Rom) instead of tracing a font as the spec said. No open-licence script font was on the machine, and downloading one needs permission, so none was downloaded.
- It is a drawn wordmark, not his legal signature. The plane moved to under the address.

**Night version** (`a1f5f42`):
- Every colour token is `light-dark(day, night)`, so the page follows the system setting, even without JS.
- A moon/sun toggle in the nav (labelled "Dark mode") pins the other theme. The choice is saved in localStorage `theme` and applied before first paint by an inline head script, with a view transition on toggle.
- **Decision:** Notion's dark tag hues kept, but evened to OKLCH L 0.44, because their yellow shouted and their purple sank.
- Sheets: `checks/v2/night/`.

**Sound** (`bd9dc13`):
- Karplus-Strong, off by default, toggled in the footer.
- Pitch comes from the run's length, snapped to a pentatonic scale from D3 to E5.
- It played only on click or tap plucks, never on hover.
- **Removed later** (3.8).

The parent then committed `c2e7a1b`, which makes artifact.mjs bundle all scripts together.

### 3.7 Plane performance follow-up: 2026-12-08, 10:02 → 10:24 UTC, commit `c529252`

**The problem:** the parent's check run showed `lifeUnder4ms` false, with the plane reaction's worst frame at 4.9 ms.

**The fix:** during the dart, the signature keeps its cached path, cut where the moving end begins. Only the loop and the plane are rebuilt each frame, on a second path that is removed when the plane settles. `film.mjs` now counts that second path.

**Results** (plane's worst frame at 1440, 4× CPU, five runs):
- Before: 3.2–4.1 ms.
- After: 2.0–2.3 ms (p95 0.8–1.2).
- JS went to 16,374 bytes gzipped, against a limit of 16,384.

**Left alone:** the **globe's cold first frame** occasionally reaches about 4 ms. It was out of scope.

### 3.8 Shubham directly: 2026-12-09

1. **"show me the final ione"** → sent screenshots of the end of the page and the plane film strips.
2. **"give me the link to the updated websote"** → gave the private v2 artifact link (section 8). I asked whether to refresh it with the speed fix. **He never answered.**
3. **His change list** (typed, plus pasted dictated notes) → commit **`6ed68ec`**:
   - **GitHub link** (`https://github.com/shubhampotdar`) next to LinkedIn, in the hero and the closer.
   - **Figures per company:** the three stat boxes under About's "I work AI-native" line were removed. Each company got its own row of tiles in its tint (Toku yellow, Firstwork blue, Rippling purple):
     - Toku: `~1,100` PRs shipped in 19 months; `150+` teammate PRs reviewed; `250 ms` global documents page load, down from 20 s.
     - Firstwork: `8th` engineer, CTO included; `1M+` rows in a client-side grid table that stays smooth.
     - Rippling: **`100K+` macOS and Windows devices running the agent I worked on**; `5,000+` Macs kept from being bricked by Activation Lock syncing; `2×` company-wide Hackweek winner.
   - **Rippling internship folded into Rippling:**
     - New last phase: "Front End Engineering Intern", Dec 2019 – May 2020, drawing `blocks`.
     - Rippling's meta became "Device Management · Bengaluru · Dec 2019 – Oct 2024".
     - Its line became "One of the first two interns on the Bengaluru team, then the first frontend engineer on Device Management, then full stack across web, backend and the on-device agent."
   - **"Other experience":** NEC (cup) and FusionEra (cap), then an "SRM Institute of Science and Technology" row (Student roles · Chennai · 2016 – 2020):
     - **Tech Team Head**, Software Engineering Association
     - Webmaster, IEEE SRM Student Branch
     - Co-Founder, Extreme Digital Networks
     - Web Development Associate, Camber Racing
   - **Why "Tech Team Head":** he said "Tech Camp Lead… you can find it on my LinkedIn". LinkedIn showed only a sign-in wall, so the title came from his résumé. I told him and offered to change it. **Unconfirmed.**
   - **Pinned company bar:** once a company's heading scrolls past, a slim bar under the nav shows a tinted letter chip (e.g. a purple "R"), the company name, and the role being read. It updates as you scroll through phases. This answers "make the Rippling logo, the Rippling name, or something stay". **Decision:** a letter chip, not real logos, to keep it clean and avoid using their trademarks.
   - **Pluck, "Pull the thread" and the Sound toggle removed.** His words: "the pull the thread or plug feature is not properly working, so chuck that". Sound only ever played on plucks, so it went with them. `src/thread/sound.ts` was deleted.
   - **Thread "playing around":**
     - The sway swings through and back before settling (damping ratio 0.25).
     - Runs can move up to 13px, if there is room.
     - For 30 s after the last scroll or pointer move, every 1.8–4.6 s the thread plucks a visible run a little, or swings its loose end at the top of the page.
     - Never with reduced motion. Off in every capture and check script.
   - **Fix found by the checks:** with the livelier sway, the `rest` check failed at 1440. The fix was damping 0.22 → 0.25 and letting go below 0.05 px or 1 px/s.
4. **"Is there a local server where the updated website is running?"** → yes, http://localhost:4331.
5. **"This is great. Let's deploy this to the GitHub page shubhampotdar.github.io. Basically, let's replace the current version with this one."** → **shipped v2:**
   - Ran the full check suite: everything passed, including `lifeUnder4ms` that run. JS gzip was 14,669.
   - Updated CLAUDE.md, README and memory to say v2 is live. Changed check.mjs's `v1` section to guard the `v1.0` tag and the frozen copy, not "main is v1". Committed as **`70344e7`** on `v2`.
   - Fast-forwarded `main` to `70344e7`, created the annotated tag **`v2.0`**, pointed `.git/HEAD` at `main`, and ran `node scripts/publish.mjs`. That made the `gh-pages` commit `7238ad9`, per `versions/v2/README.md`.
   - Pushed `main` and `refs/tags/v2.0`, then pointed `.git/HEAD` back at `v2`.
   - The live site served v2 within about 30 s. Checks against the live URL passed (viewports, content, play), with CLS 0.007–0.012 from font loading.
   - I asked again whether to refresh the v2 phone artifact. **He never answered.**

### 3.9 After shipping

- **2026-12-16:** answered a Remote Control wake-up ("Ready, Remote Control on").
- The parent froze v2 into `versions/v2/site` and started v3 on branch `v3`. That is other sessions' work.
- **2026-12-17:** wrote this handover.

### 3.10 Options considered and rejected

- **A traced font for the signature:** no font on the machine, and downloading needs his permission. Hand-built instead.
- **Real company logos in the pinned bar:** trademarks, and less clean. Tinted letter chips instead.
- **Disc and progress line at spec size and weight:** both too loud.
- **Flat rail loops:** they looked squashed.
- **Pluck, pull and sound:** all built, then removed at his word.
- **About's three stat boxes:** moved into the companies at his word.
- **Reading LinkedIn for SRM titles:** blocked by a sign-in wall. Used the résumé, and flagged it.
- **Fixing the globe perf flake during the plane task:** out of the brief's scope.

## 4. Shubham's preferences and feedback

- **Do not ask him things.** He said "forcefully" that he does not want questions or step approvals. "Decide, don't ask": pick what makes the site better, do it, and list the choice in the report.
  - Stop only before something irreversible or outward-facing: publish, push, send.
  - Even then, his explicit "deploy this" was enough to ship v2.
- **The bar is feel.** "the best, most smooth, seamless website; nice, crisp, minimalistic, clean."
  - Judge it in a real browser by scrolling at 1440, 1024, 768 and 375, not from the code.
  - When the spec and what you see disagree, what you see wins.
- **The five rules** (PLAN.md §1):
  1. One thread: one stroke weight, one colour, never branching.
  2. The thread slides along its own path: drawings appear at the head and are pulled out at the tail; nothing fades, pops or morphs.
  3. Scroll is the only clock.
  4. The thread never touches text.
  5. Everything else is still.
- **v2 relaxed rules 3 and 5**, at his wish for "more fun elements": a clock that runs only briefly and always goes still. Two seconds after the reader stops, nothing moves and no frame is requested.
- **Parent's standing guidance**, which he accepted:
  - "Smaller and quicker is nearly always right."
  - "Cut a feature rather than ship one that feels cheap, and say what you cut."
- **The live version never changes until he says so.**
  - For v2: "the current version stays exactly as it is, because it is deployed".
  - The same for v3.
  - Work happens on a branch and ships only on his word.
- **Words:** every word on the page lives in `CONTENT.md` (v3: `CONTENT-v3.md`). Add no fact, number or technology that isn't there or that he didn't give.
- **Privacy:**
  - No phone number anywhere: site, repository, artifacts.
  - The résumé (`reference/resume/resume.pdf`) has his phone number. Never ship, link, commit or quote it.
  - None of his name, email or résumé details in requests to outside services.
- **Copy and corrections he gave on 2026-12-09** (quoted in 3.8):
  - add the 100K+ devices;
  - per-company stat boxes;
  - "club" the Rippling internship with Rippling;
  - make the company clear while scrolling;
  - "chuck" the pluck and pull;
  - the thread "playing around".
- **Report style that worked:**
  - Short, results first. The parent only sees the first 400 characters of a report, so commits and outcomes go first.
  - Plain words, no jargon, when talking to him directly.

## 5. Current state (checked 2026-12-17, about 23:40 IST)

**Live**
- **https://shubhampotdar.github.io serves v2.0.**
  - The root returned 200 with v2's markers: the pinned bar and the GitHub link, and no v3 sections.
  - `https://shubhampotdar.github.io/ShubhamPortfolio/` returned 404.
  - `gh repo view shubhampotdar/shubhampotdar.github.io` shows the repository is named `shubhampotdar.github.io` again.
  - So the 2026-12-16 rename to `ShubhamPortfolio` (in CLAUDE.md and other handovers) appears to have been undone. Who undid it is unknown. CLAUDE.md's rename note is out of date on this point.

**Git refs** (local `.git`)

| Ref | Value |
|---|---|
| `main` | `70344e7` (= `origin/main`) |
| `v2` | `70344e7` |
| `v3` | `770c811` (the v3 sessions' work, not pushed) |
| `HEAD` | `ref: refs/heads/v3` |
| `v1.0` | annotated tag object `4f6cd62` → commit `939417d` |
| `v2.0` | annotated tag → commit `70344e7` |
| `gh-pages` (remote only) | publish commit `7238ad9` (built from `70344e7`) |

Branches `v2` and `v3` were never pushed.

**v2 commit history, oldest to newest:**
`0bae7b6` → `b353418` (parent) → `7a603ca` → `d1d297e` → `4b9fe49` → `c1e8502` → `a1f5f42` → `bd9dc13` → `c2e7a1b` (parent) → `c529252` → `6ed68ec` → `70344e7`.
Before these: `be1ff6d` and `8ca7e5c` (parent), then v1's `939417d`, `c22de58`, `033e148`.

**Frozen copies** (git-ignored through `.git/info/exclude`; must be copied by hand to a new machine):

| Folder | What it is | Port |
|---|---|---|
| `versions/v1/site` | `index.html` sha256 starts `ce670537ea5f5bfc` | 4330 |
| `versions/v2/site` | byte-identical to `gh-pages` `7238ad9`; `index.html` sha256 starts `fb2de70bd7d17236` | 4332 |

**v2 health at ship:**
- Every check passed.
- JS was 14,669 bytes gzipped (limit 16,384); HTML about 56.7 KB gzipped (limit 60 KB).

**Known issues in v2:**
- `lifeUnder4ms` flakes on the **globe's cold first reaction frame** at 4× CPU: about 4 ms, roughly 1 run in 3. Later globe frames are about 2 ms.
- At 375 with 4× CPU, the slowest *scroll* frame near the portrait reaches 5–10 ms. That is scroll, not the life budget; 60 fps held.
- On the live site, font loading gives CLS 0.007–0.012.

**Open threads with Shubham:**
- Whether to refresh the v2 phone artifact. Asked twice, never answered. CLAUDE.md now says "never republish the v1 or v2 Claude artifacts", so leave it.
- Whether "Tech Team Head" is right (he said "Tech Camp Lead"). v3 still uses "Tech Team Head" (`CONTENT-v3.md` line ~131, `src/data/site.ts` line ~283).

**v3:** built on branch `v3` by other sessions and not shipped. See the v3 handover. The working tree's code (engine, drawings, check.mjs) now holds v3 changes on top of v2's.

## 6. Files and assets

All paths are under `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`) unless noted. "v2" means as shipped at `70344e7`. Read any file as v2 had it with `git show v2.0:<path>`, or with isomorphic-git `readBlob` until real git exists.

### Docs and specs (sources)

| Path | What |
|---|---|
| `CLAUDE.md` | Working notes for Claude. Read first. |
| `PLAN.md` | v1 spec: five rules, layout and tokens from notion.com, engine, portrait, drawings, checks (§12), pitfalls (§13), environment (§14). |
| `PLAN-v2.md` | v2 spec: §3 look, §4 life, §5 signature/night/sound, §7 budgets, §8 checks, §9 stages. |
| `CONTENT.md` | Every word of v1 and v2. |
| `README.md` | How to run, build and check; what each version adds; test hooks. |
| `PLAN-v3.md`, `CONTENT-v3.md` | v3 (other sessions). |

### Site source (v2)

| Path | What |
|---|---|
| `src/data/site.ts` | All page data: roles, phases, figures, tints, links (`linkedin: https://www.linkedin.com/in/shubhampotdar`, `github: https://github.com/shubhampotdar`), the email (the `mailto:` line). |
| `src/pages/index.astro` | The page, with the inline theme script in `<head>`. |
| `src/pages/drawings.astro` | Dev-only contact sheet of every drawing and wash at its three sizes. Open `/drawings` under `npm run dev`. |
| `src/pages/og.astro` | Dev-only card that `scripts/og.mjs` renders into `public/og.png`. |
| `astro.config.mjs` | `site: https://shubhampotdar.github.io`; inlines stylesheets; a build hook deletes the dev pages from `dist/`. |
| `src/components/*.astro` | v2's: Nav (night toggle), Hero (buttons: Get in touch / LinkedIn / GitHub), Portrait (disc span plus SVG pieces), About (lead only), Experience (pinned-bar script), Role (pin, Figures), Phase (`data-title`), Figures (tiles), Items, Early (NEC, FusionEra, SRM campus row), EarlyRole, Meta, Station (the `.wash` span), Closer (address line, copy-on-click, signature slot), Footer (thread length). v3 added others. |
| `src/styles/tokens.css` | All colours as `light-dark()`: wash palette, tints, `--tint-blue`. |
| `src/styles/base.css` | Layout, `.wash`, `.portrait__disc`, tiles (`.stats`/`.tile`), `.pin` bar, `.campus`, nav progress line, phone grid. |
| `src/styles/fonts.css` | Inter (via `@fontsource-variable/inter`, Latin subset). |

### The thread (`src/thread/`)

| File | What |
|---|---|
| `engine.ts` | Builds the segments, runs `frame()` from scroll, and in v2 owns the one clock. Also owns the reactions, the valve, play, and the `window.__thread` test hooks. |
| `route.ts` | Connectors. `railRun` with loops (prolate trochoid), `knotAt` for the loose end. |
| `life.ts` | Springs, plucked-string modes, the `Run` type. |
| `drawings.ts` | Each drawing as `pts(t)` in a unit box. It enters top centre and leaves bottom centre; the plane enters from the right and ends the thread. `pts(0)` and `pts(1)` are exactly the rest pose. |
| `place.ts` | Maps a drawing onto its slot: chaikin ×2 → resample at 1.2px → position-based `warp`, pinned at both ends. |
| `kit.ts` | Polyline helpers: chaikin, resample, warp. |
| `signature.ts` | The hand-built "Shubham" pen points, Catmull-Rom, the plane. |
| `portrait.strokes.json` | The traced portrait: 125 ordered strokes, plus the art layer and per-stroke pieces. |

### Other folders

| Path | What |
|---|---|
| `public/favicon.svg` | Made by `scripts/favicon.mjs`. |
| `public/og.png` | Made by `scripts/og.mjs`. |
| `tools/trace_portrait.py` | The planning session's tracer. Python through `uv`. |
| `tools/split_portrait.py` | Per-stroke ink split (this session). Python through `uv`. |
| `spike/` | The original mechanic demo and trace previews. |

### Scripts this session wrote (`scripts/`, all in v2)

| Script | What |
|---|---|
| `check.mjs` | The acceptance suite (section 7). |
| `film.mjs` | Film strips of sway, swing and each reaction. Writes `checks/v2/film-<w>-<name>.png`. |
| `soak.mjs` | Repeat reactions and rest to hunt stalls. |
| `portrait-film.mjs` | Draw-in and unravel crops. |
| `shoot.mjs` | Screenshots at widths. `shoot.mjs <url> <prefix> [1440x900,…] [--full] [--at=0,0.5] [--reduced] [--js=off]` |
| `slices.mjs` | Full-page slices. |
| `stations.mjs` | Each drawing at rest. |
| `clips.mjs` | Close-ups at DPR 3. |
| `wash-sheet.mjs` | Washes contact sheet from the dev server. |
| `hero-compare.mjs` | v1 (4330) next to the current preview (4331) at 1440 and 375. |
| `favicon.mjs` | Writes `public/favicon.svg`. |
| `og.mjs` | Writes `public/og.png`. |
| `sheet.mjs`, `strip.mjs` | Image-sheet helpers. Unverified which session wrote them; both are in v2. |
| `serve-static.mjs` | Tiny static server, used for `versions/` and `spike/`. |

`publish.mjs` and `artifact.mjs` were written by other sessions: the hosting session and the parent. `media.mjs`, `placeholders.mjs` and `slots.mjs` are v3's.

### Generated or local only (all git-ignored)

| Path | What |
|---|---|
| `dist/` | Build output. |
| `node_modules/` | Dependencies. |
| `.astro/` | Astro cache. |
| `checks/` | Screenshots, film strips and `report.json`. Includes `checks/v2/` (films, washes, hero compares, `night/`, `reference/` mock-ups) and `checks/portrait/`. |
| `artifact/portfolio.html` | Single-file copy for Claude artifacts. |
| `versions/` | Frozen copies. Excluded via `.git/info/exclude`, not `.gitignore`. |
| `reference/` | **Entirely git-ignored and only on this machine.** `reference/portrait/portrait-source.jpg` (the source drawing; not shipped), `reference/resume/resume.pdf` (**phone number: never ship, link, commit or quote**), `reference/v3-assets/`, `reference/v3-request.md`. Copy `reference/` to the new laptop by hand. Nothing in it is on GitHub. |

### Outside the project folder

| Path | What |
|---|---|
| `~/.local/node/bin/node`, `npx` | Node v22.23.4. Not Homebrew. |
| `~/.local/bin/gh` | GitHub CLI, signed in as `shubhampotdar`. The token lives in gh's own config or Keychain; never copy it. |
| `~/.local/bin/isogit` | Wrapper for `~/.local/opt/isogit/isogit.mjs` and its `node_modules` (isomorphic-git). Commands: `init`, `identity`, `status`, `ls`, `commit`, `remote`, `push`, `log`. |
| `~/.local/bin/uv`, `uvx`, `python3.12` | Python only through `uv`. |
| `~/.claude/projects/-Users-shubham-Desktop-Portfolio/memory/` | Memory: `MEMORY.md`, `v1-frozen-v2-branch.md` (versions), `portfolio-artifact-link.md`, `hosting-and-git-setup.md`, `astro7-servers-detach.md`, `ffmpeg-location.md`. |
| Shared notes | `~/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-…/build-session-notes.md` and `v2-shipped.md`. |
| System Google Chrome | Needed by playwright-core (`channel: 'chrome'`). |

### How the v2 code works (for anyone changing it)

**v1 engine** (PLAN.md §6, as built):
- One `<svg id="thread">` over the whole document, `pointer-events: none`.
- Segments run in order: portrait strokes, then (connector, drawing) for each station, then the plane. Each segment is one `<path>`, with a polyline length and a vertical **band** of the document.
- Each frame:
  - `P = scrollY + HEAD_LINE·vh` (0.72) and `Q = scrollY + TAIL_LINE·vh` (0.10).
  - head and tail = clamp01 of (P or Q − band start) ÷ band height.
  - The stretch [tail·len, head·len] is shown with a **positive** dash offset: `dasharray = B G`, `dashoffset = B+G−A`. Never a zero-length dash, never a negative offset.
  - Unchanged segments are skipped.
- **Portrait:**
  - The head is time-driven: `INTRO_MS 2800`, eased, over cumulative stroke shares.
  - The tail is scroll-driven: `u = scrollY / (0.62·vh)`.
  - If the reader scrolls during the intro, it catches up (`CATCH_TAU 110 ms`, `CATCH_MIN 1500 px/s`).
- **Continuity fixes:**
  - The first connector moves from the first pixel of scroll and shows a loose end.
  - The tail passes straight from the portrait into the first connector.
  - `HEAD_LINE` ramps to 1.0 over the last 0.6·vh, so the plane finishes at the very bottom.
- **Connectors:** they leave along the exit tangent, ride the rail (desktop: the drawings column's centre line; phone: a 44px lane at the right edge) with a deterministic sway pinned at both ends, and bend only in bands with no text.
- **Rebuild triggers:** resize (debounced 120 ms), `document.fonts.ready`, and a ResizeObserver. The overlay's height is zeroed before measuring.

**v2 look:**
- Each station has a `.wash` span positioned by CSS variables. Its strength is `--k = clamp01((head−0.55)/0.45)·(1−clamp01(tail/0.35))`.
- Disc: `--dk`. Nav progress: `--p`.
- Loops: `LOOP_D 26` (phone 17), at 0.4 of runs longer than 480px and also at 0.72 (other side) of runs longer than 1100px. A loop is dropped if it comes within `TEXT_CLEAR 6`px of any text box. Text boxes come from `h1,h2,h3,h4,p,li,dt,dd,a,.tile,.tag`.
- Loose end: `HINT_PX 110` / `80`, plus `KNOT 9`.
- Footer length = ((portrait px + cumulative px) / 96 in) × 0.0254 m.

**v2 life:**
- **One clock**, running only while something moves; `active()` is false at rest.
- **Bow spring per run:**
  - target = clamp(−vel·`SWAY_GAIN 0.018`, ±amp);
  - frequency 2π·clamp(0.6·f1+0.9, 1.7, 3) Hz, damping `SWAY_Z 0.25`;
  - snaps to rest below 0.05 px and 1 px/s;
  - amp = min(`AMP_MAX 13`, clearance − `AMP_GAP 6`), or 0 if that is under `AMP_MIN 3`.
- **Plucked-string modes:** 5 modes, aₙ = 2h·sin(nπu₀)/(n²π²u₀(1−u₀)), f1 = clamp(1400/L, 1.6, 4.5), τₙ = 0.9/n^0.7, fading out by 1.5 s. Plucks are now only used by play.
- **Loose-end pendulum:** `PEND_W 5` rad/s, `PEND_Z 0.3`, fading over `PEND_FADE 60`px of scroll.
- **Reactions:** pose functions of t, writing the drawing's `d` each frame and restoring the cached rest `d` exactly at the end.
- **Plane dart:** the still part's path is cached; the moving end is drawn on a second path.
- **Signature:** `SIGN_SCROLL 300`, `SIGN_DONE 24`, measured with `100lvh`.
- **Valve:** `VALVE_MS 4000`; `stim()` marks the last stimulus.
- **Play:**
  - `PLAY_GAP 1800` + random `PLAY_JITTER 2800` ms, for `PLAY_FOR 30000` ms after the last input.
  - Runs on `setTimeout`, not rAF.
  - Off with reduced motion, and off when `window.__threadPlay = false` is set before load (every capture and check script sets it).
- **Pinned company bar:**
  - Each `article.role`'s first child is a zero-height sticky `.pin` (top = nav height, z-index 4).
  - Experience.astro's script (rAF-throttled scroll and resize) toggles `.is-pinned` while the role's heading is above the nav and the role still extends 64px below it. It sets `.pin__role` to the title of the last phase whose top passed nav+96px.
- **Test hooks** (`window.__thread`): `segments`, `portrait`, `introDone`, `perf`, `perfWorst`, `resetPerf`, `bench`, `active`, `state`, `stress(k)`, `react(name)`, `runs`, `pluck(y,h)`, `swing(v)`, `freeze(on)`, `advance(ms)`, `jam`, `play(on)`. Add `?perf` to the URL to record frame times. Hooks are refused under reduced motion.

**Drawing map in v2:**

| Place on the page | Drawing |
|---|---|
| Toku | coin |
| Firstwork | table |
| Rippling | laptop |
| Rippling: SE2 (Full Stack, Frontend) | padlock |
| Rippling: SE (Full Stack) | globe |
| Rippling: SE (UI, Frontend) | trophy |
| Rippling: intern | blocks |
| NEC | cup |
| FusionEra | cap |
| Closer | signature + plane |

## 7. How to run, build, check and ship

**Tools**
- Node 22 at `~/.local/node/bin`.
- `npm install` once; dependencies: astro 7, @astrojs/check, typescript, playwright-core, @fontsource-variable/inter.
- System Chrome for playwright-core.
- `isogit` for git.
- `uv` for Python.
- `gh` signed in.
- **Never run `git` or `python3` unless `xcode-select -p` succeeds.** Without the Command Line Tools they are stubs that pop an install dialog on his screen. The new laptop may have real git: check first.

**Ports and launch configs** (`.claude/launch.json`):

| Config | Command | Port |
|---|---|---|
| `site-dev` | `npm run dev` | 4321 |
| `site-preview` | `npm run preview`: serves `dist/` for the checked-out branch | 4331 |
| `site-v1` | `node scripts/serve-static.mjs versions/v1/site 4330` | 4330 |
| `site-v2` | the same for `versions/v2/site` | 4332 |
| `thread-spike` | serves `spike/` | 4174 |

**Gotcha:** Astro 7 detaches `astro dev` and `astro preview` into background daemons when there is no TTY. The npm command exits but the server keeps running. Stop them with `npx astro dev stop` / `npx astro preview stop`, and check with `lsof -nP -iTCP:4331 -sTCP:LISTEN`.

**Build**
- `npm run build` runs `astro check` and then `astro build`. It must report 0 errors and 0 warnings.
- The dev pages `/drawings` and `/og` are removed from `dist/`.

**Checks**
- Command: `node scripts/check.mjs [url=http://localhost:4331/] [--only=a,b,c]`.
- It needs the preview running.
- It writes `checks/accept/<w>[-dark]/` screenshots, and `checks/report.json` on a full run only.
- **Sections in v2:**

| Section | What it checks |
|---|---|
| `viewports` | Thread vs text at rest and in a sweep, half-drawn drawings mid-screen, plane at the bottom, portrait whole at the top, errors, CLS. At 1440×900, 1024×768, 768×1024 and 375×812, light and dark. |
| `reduced` | Reduced motion: everything drawn, nothing moves. |
| `nojs` | Page works with JavaScript off. |
| `content` | Visible text vs CONTENT.md, phone-number regex, no PDF. |
| `perf` | 4× CPU. Budgets: `jsGzipOk` ≤ 16,384 B, `htmlGzipOk` ≤ 60 KB, `lifeUnder4ms`. |
| `washes` | Wash and disc vs text, 4px margin. |
| `stress` | Every run at full stretch both ways vs text. |
| `rest` | 2 s after input: 0 frames, 0 DOM writes. |
| `reactions` | Every `d` returns exactly to rest. |
| `valve` | The safety valve fires and the page goes still. |
| `theme` | Toggle works; text contrast ≥ 4.5 (measured 4.59). |
| `play` | Moves, then returns to rest; nothing moves under reduced motion. |
| `v1` | `v1.0` tag and frozen copy intact. |

- v3 renamed `v1` to `frozen` and added more sections; a full v3 run takes about 20 minutes. **Never rebuild `dist/` while a check is running.**
- Flaky: `lifeUnder4ms`, on the globe's first frame. Re-run `--only=perf` before believing a failure.

**Look tools**
- `node scripts/film.mjs [url] [out=checks/v2/film] [width] [names…]` (names: sway, swing, pluck, coin … plane, sign)
- `node scripts/soak.mjs`
- `node scripts/shoot.mjs …`
- `node scripts/hero-compare.mjs`
- `node scripts/wash-sheet.mjs checks/v2/washes.png 2` (needs dev on 4321)

**Gotchas from this work**
- A temporary playwright script must live **inside the project folder** (e.g. `./.shot-tmp.mjs`, deleted afterwards), or `playwright-core` won't resolve.
- Every capture or check script must call `ctx.addInitScript(() => (window.__threadPlay = false))`, or play moves the thread mid-capture.
- In zsh, a glob with no match aborts an `&&` chain. Use `find`, or separate commands.
- With `String.replace`, `$\`` and `$$` in the replacement text are special. Build new text with `indexOf`/`slice` or `split`/`join`.
- `isogit` has no `checkout`, `merge` or `amend`. Move refs with isomorphic-git directly (below).
- Machine load from other sessions' headless browsers can inflate frame timings. Re-run before trusting a perf failure.
- An `npx esbuild` call once silently installed esbuild into the npx cache. Avoid ad-hoc `npx` downloads.

**Commit**
`isogit commit . "message"`. End the message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. The author identity comes from `.git/config` (Shubham Potdar, the GitHub noreply address).

**Ship** (outward-facing: only on Shubham's explicit word). This is exactly how v2 was shipped:
1. Run the full `node scripts/check.mjs` on a fresh build.
2. Commit on the work branch.
3. Check that `main` is an ancestor of the work branch, so the move is a fast-forward.
4. Move `main` to the work branch's commit, create an annotated tag, and point `.git/HEAD` at `main`.
5. Run `node scripts/publish.mjs`. It refuses unless HEAD is `main`. It builds, refuses on any phone number or résumé in `dist/`, then force-pushes `dist/` (plus `.nojekyll`) as a fresh `gh-pages` commit, using the `gh` token. v3's version also runs `check.mjs --only=media --ship` first, which needs the preview running.
6. Push `refs/heads/main` and `refs/tags/<tag>`.
7. Point `.git/HEAD` back at the work branch.
8. Poll the live URL until it serves the new build, then run `check.mjs <live url> --only=viewports,content,play`.

The helper used for steps 3, 4, 6 and 7 (it was in the session scratchpad, which is gone now) was:
```js
// node ship.mjs prepare|push|back   (cwd = repo; edit the branch and tag names)
import fs from 'node:fs'; import { join } from 'node:path'; import { homedir } from 'node:os'; import { execFileSync } from 'node:child_process';
const LIB = join(homedir(), '.local/opt/isogit/node_modules/isomorphic-git');
const git = (await import(join(LIB, 'index.js'))).default;
const http = (await import(join(LIB, 'http/node/index.js'))).default;
const dir = process.cwd(), step = process.argv[2], WORK = 'v2', TAG = 'v2.0';
const author = { name: 'Shubham Potdar', email: '22751544+shubhampotdar@users.noreply.github.com' };
if (step === 'prepare') {
  const w = await git.resolveRef({ fs, dir, ref: `refs/heads/${WORK}` }), m = await git.resolveRef({ fs, dir, ref: 'refs/heads/main' });
  if (!(await git.isDescendent({ fs, dir, oid: w, ancestor: m, depth: -1 }))) throw new Error('not a fast-forward');
  await git.writeRef({ fs, dir, ref: 'refs/heads/main', value: w, force: true });
  await git.annotatedTag({ fs, dir, ref: TAG, object: w, tagger: { ...author, timestamp: Math.floor(Date.now() / 1000), timezoneOffset: -330 }, message: `${TAG}: …` });
  await git.writeRef({ fs, dir, ref: 'HEAD', value: 'refs/heads/main', symbolic: true, force: true });
} else if (step === 'push') {
  const token = execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  for (const ref of ['refs/heads/main', `refs/tags/${TAG}`])
    console.log(ref, (await git.push({ fs, http, dir, remote: 'origin', ref, remoteRef: ref, onAuth: () => ({ username: 'x-access-token', password: token }) })).ok);
} else if (step === 'back') {
  await git.writeRef({ fs, dir, ref: 'HEAD', value: `refs/heads/${WORK}`, symbolic: true, force: true });
}
```

If real git exists on the new laptop, the same is: `git checkout main && git merge --ff-only <work> && git tag -a <tag> -m … && node scripts/publish.mjs && git push origin main <tag> && git checkout <work>`.

**Rolling back to v1 or v2** (only on his word):
- Check out the tag on `main`, or publish the frozen `versions/vN/site` folder as `gh-pages`.
- `publish.mjs` builds from source, so for a frozen copy, push that folder the same way `publish.mjs` does.

## 8. External accounts and links

- **GitHub account:** `shubhampotdar`, signed in through the `gh` CLI. Commits use the noreply address `22751544+shubhampotdar@users.noreply.github.com`.
- **Repository:** https://github.com/shubhampotdar/shubhampotdar.github.io (public).
  - Branches on GitHub: `main` (`70344e7`) and `gh-pages`. Tags: `v1.0`, `v2.0`.
  - `.git/config` remote: `https://github.com/shubhampotdar/shubhampotdar.github.io.git`.
  - Named `shubhampotdar.github.io` as of 2026-12-17 23:40 IST (see section 5 on the rename).
- **Live site:** https://shubhampotdar.github.io, serving v2.0. Pages publishes from the `gh-pages` branch.
  - GitHub Actions jobs don't run because of a billing lock on the account.
  - `.github/workflows/deploy.yml` exists but is switched off.
- **GitHub profile linked from the site:** https://github.com/shubhampotdar
- **LinkedIn linked from the site:** https://www.linkedin.com/in/shubhampotdar. It needs a sign-in to read, so it couldn't be read.
- **Claude artifacts** (phone copies made by `scripts/artifact.mjs`):
  - **v1:** https://claude.ai/artifact/Vbn4HP7FJStnHpfppn42pz. Public ("anyone with the link"). **Frozen: never republish.**
  - **v2:** https://claude.ai/artifact/3mfS2uHxfuaJWqYfKABgK6 (slug `166eb000-f901-4f19-897f-8870113ec5f5`). Private.
    - Last published by the parent with the Stage C build; it does **not** have `6ed68ec`'s changes. It is unverified exactly which build it holds.
    - CLAUDE.md now says never republish it.
  - **v3** (other sessions): https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58.
- **The old site** at `/me` (repository `me`) was left alone (from memory notes).

## 9. Open items and next steps

This session's part (v1 and v2) is **finished and shipped**. The active portfolio work is v3: see the v3 handover. In priority order:

1. **Fix the rename note.** The repository name and root address look restored. Confirm with `gh repo view` and a fetch of the live root, then update the rename notes in CLAUDE.md and memory. Don't rename anything or change Pages settings without Shubham.
2. **Waiting on Shubham:** is "Tech Team Head, Software Engineering Association" right, or is it "Tech Camp Lead"? He named the latter; the résumé says the former. It is still on the page in v3.
3. **Optional perf fix:** warm or precompute the globe reaction's first frame, so `lifeUnder4ms` stops flaking.
4. **Never done:** a real-device pass (iPhone Safari, Android Chrome, trackpad momentum), and checking the og.png link preview in real chat apps.
5. **Waiting on Shubham, now moot:** whether to refresh the v2 phone artifact. He never answered, and CLAUDE.md now freezes it.

**When moving machines, copy these by hand** (they are not on GitHub):
- `versions/`
- `reference/` (portrait source, résumé, v3 assets)
- `checks/` (only if the film strips and sheets are wanted)
- the memory folder
- the shared notes folder

`.git/info/exclude` holds the `versions/` exclusion line. It travels with the `.git` folder, but not with a fresh clone.

## 10. Resume prompt

> You're picking up Shubham Potdar's portfolio on a new laptop. The project is the folder `~/Desktop/Portfolio`. If it isn't there, clone `https://github.com/shubhampotdar/shubhampotdar.github.io` and copy `versions/` and `reference/` from the backup.
>
> Read, in order:
> 1. `CLAUDE.md`
> 2. The backup handovers in `Claude Backup 2026-12-17/handovers/dec-rock-btm/`: `47a5f9c5-portfolio-website-planning.md` (the whole project), `20e9e2de-build-the-one-thread-portfolio-site.md` (how v1 and v2 work and how v2 was shipped), and `378cd294-build-portfolio-v3-opus-5-5.md` (v3, the current work).
> 3. `README.md`, `PLAN.md` §1 and §6, and `PLAN-v2.md`.
>
> Facts:
> - v2.0 is live at https://shubhampotdar.github.io (`main` = tag `v2.0` = `70344e7`; `gh-pages` `7238ad9`).
> - v1 and v2 are frozen in `versions/` and their tags.
> - Work continues on branch `v3`, which is not shipped.
>
> Rules:
> - Decide, don't ask Shubham, except before publishing or pushing, which happens only on his explicit word.
> - No phone number anywhere; never touch `reference/resume/`.
> - Before using `git` or `python3`, run `xcode-select -p`. If it fails, use `isogit` and `uv`.
> - Every capture or check script sets `window.__threadPlay = false`.
> - Judge everything in a real browser at 1440 and 375.
>
> First steps:
> 1. Check the tools: `node -v` (22), `gh auth status`, `isogit` or `git`, and Chrome.
> 2. Run `npm install`, then `npm run build`, then `npm run preview` (port 4331), then `node scripts/check.mjs --only=viewports,content`.
> 3. Confirm the live site and the repository name.
>
> Then carry on with v3's open items from its handover. Ask Shubham one thing only: whether his SRM title is "Tech Team Head" or "Tech Camp Lead".
