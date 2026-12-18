# Handover: Build portfolio v3 (Opus 5.5)

Written 2026-12-17 by the session that built v3 and v3.1 of Shubham Potdar's portfolio. Every fact below was checked
against the files on disk when this was written. Anything not checked is marked **unverified**.

> **Read this first. The v3 work exists only on the old laptop.**
> Branch `v3` (head `770c811`) has **never been pushed**: GitHub only has `main` (v2) and `gh-pages`. Three things are
> needed on the new machine, and none of them are in the GitHub repository:
> - **The `.git` folder.** Copy the whole folder `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`), including `.git`.
> - **`reference/`.** It is git-ignored: the résumé, the portrait source and the raw v3 assets.
> - **`versions/`.** It is hidden from git through `.git/info/exclude`.
>
> If only GitHub is available, v3 and v3.1 are lost. Whether this backup includes that folder is **unverified**.

---

## 1. Identity

- **Session title:** "Build portfolio v3" (Opus 5.5). The backup file name gives the app session id as starting with
  `378cd294`; the full id is **unverified**. The transcript on the old laptop is
  `/Users/shubham/.claude/projects/-Users-shubham-Desktop-Portfolio/8c4c3eaa-8df5-42f1-bd0c-81a50dda87eb.jsonl`
  (`~/.claude/projects/-Users-shubham-Desktop-Portfolio/8c4c3eaa-….jsonl`, 38 MB).
- **Sidebar section:** "dec rock btm".
- **Parent session:** "Portfolio website planning", `local_47a5f9c5-1ec5-4af9-b141-817a326543e4`. It started this
  session and relayed every request from Shubham. This session never talked to Shubham directly.
- **Sibling sessions seen in the linked list:**
  - `portfolio-build`: `local_20e9e2de-989b-4c6f-ac2c-5ee8bbe95741`, the v1/v2 builder.
  - `v3-plan`: `local_fd6e681d-c0d3-40bc-9da2-ffe379a2de0a`, the Fable 5.2 session that wrote `PLAN-v3.md` and `CONTENT-v3.md`.
  - The Bombay Decoded master session: `local_4a18d553…`, full id **unverified**. It was asked twice on 2026-12-16 for
    corrections to the pipeline wording and never replied.
- **Child sessions:** none.
- **Working folder:** `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`).
- **Git branch:** `v3`. `.git/HEAD` is `ref: refs/heads/v3`.
- **Model:** Claude Opus 5.5 (`claude-opus-5-5`), at high effort as Shubham asked.
- **Shared notes folder for this session family:**
  `/Users/shubham/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-1ec5-4af9-b141-817a326543e4/`.
  It holds `build-session-notes.md`, `v2-shipped.md` and `v3-plan-notes.md`.

## 2. What this is about

This is Shubham Potdar's public one-page portfolio. It is an Astro 7 static site with Notion's look. A single SVG
**thread** starts as his line-drawn portrait. As you scroll, it unwinds down the side of the page and knits a small line
drawing for each chapter of his career. It signs "Shubham" and folds into a paper plane. In v3 the plane then flies on
into what he is building now.

**v2 is live** at https://shubhampotdar.github.io (but see the repository rename in section 8). **v3** adds:
- shorter, sharper experience copy, with internships set clearly apart from full-time jobs;
- "Let's talk" and the signature moved to the middle of the page;
- a "What I'm working on right now" section: Countersign, and MACD Monitor (his father made ₹3 lakh in a week with it);
- an automated content pipeline section, with his Instagram page Bombay Decoded as the example;
- a "Software engineer by day, rapper by night" section with two of his rap videos.

It matters to him because the site is how he presents himself as a senior engineer and as a creator. He judges it by
feel: smooth, crisp, minimal, on a real phone.

## 3. Full history

**Before this session.**
- v1 shipped on 2026-11-26.
- v2 shipped on 2026-12-09 at his word.
- On 2026-12-16 he asked for v3, in 12 points. His exact words are in `reference/v3-request.md`.
- Session `v3-plan` (Fable 5.2) wrote:
  - `PLAN-v3.md`: the spec, with stages in §16, acceptance checks in §15, budgets in §14 and decisions in §18;
  - `CONTENT-v3.md`: every word on the page.
- It also gathered the Countersign and MACD assets. Branch `v3` was cut from `v2` at `70344e7`. The plan commit is
  `d662628`.

### Round 1 (2026-12-16 to 17): build stages A to G

The parent asked for all stages back to back in one turn, one commit per stage, with no stopping. It interrupted the
first turn once, only to restart at high effort.

| Stage | Commit | What was built |
| --- | --- | --- |
| A. Words and the split | `3b32441` | `site.ts` holds every v3 string, with CONFIRM/OWED comments. `Points.astro` replaces `Items.astro`. Internships became small grey cards. A `Full-time` sub-label. Shorter About. The nav gained "Building". Footer links. Check key `v1` renamed `frozen`. |
| B. The middle | `e1a1a79` | The closer ("Let's talk" plus the signature) moved between the early roles and three new section shells, as a title card, with the hint "Scroll more to see what I'm working on". New bands for the signature. |
| C. The flight | `70294a6` | The plane is the thread's moving end (a "rider"). It leaves the signature, arches, loops, dives down the rail and lands. A new `end` knot in the footer. `flight()` in `src/thread/route.ts`; `flight` and `final` checks; a flight film. |
| D. Building now | `70912de` | `scripts/media.mjs`, `placeholders.mjs`, `slots.mjs` and `public/v3/media.json`. `Media.astro` with a play-once chip and a phone crop. Countersign (headline "120 → 1") and MACD Monitor (₹3 lakh), with drawings `doc` and `chart`. |
| E. Bombay Decoded | `593caab` | Intro, figure tiles, the `reel` drawing, the five-bead `flow` drawing on the rail, Reel Studio with a frame, a mosaic of three reels with badges (placeholders then). |
| F. By night | `85bdeb5` | Two 9:16 video slots (inline on wide screens, full screen on phones), the `mic` drawing, the cable's run to `end`, and a new `video` check. |
| G. The whole page | `3ccfc95` | Polish; content-check fixes (a `$$` in a JS replace string became `$`); a fix for a nav layout shift (an `html.scripted` class, so the night toggle shows from the first paint). Updated README, CLAUDE.md and memory. Full-check time limit raised to 30 minutes. |
| Reel covers | `bef1143` | The parent pulled the real covers from instagram.com/bombaydecoded_ into `reference/v3-assets/decoded/top-reels/` (its README has views, links and captions). Swapped in, see below. |

**Reel covers (`bef1143`).**
- The slots:
  - `reel-1` = "Why Churchgate?", 514K, https://www.instagram.com/bombaydecoded_/reel/DfSBhWnSFqN/
  - `reel-2` = "Bombay went dry. Aunty didn't.", 104K, https://www.instagram.com/bombaydecoded_/reel/Dfjvlo1yf3s/
  - `reel-3` = "Nala Sopara, Vasai Road", 99.1K, https://www.instagram.com/bombaydecoded_/reel/DfTlXw4IrCz/
- All three are 360×640 and never upscaled. The parent said not to.
- "8K+ followers in the first month" was checked against 8,551 followers on 17 Dec 2026.

**Stage G full check.**
- Every key passed.
- Experience was 252 words.
- Flight max turn 20.4–22.9°.
- JS 19,266 B gzipped against a 19,456 B budget; HTML 59,473 B against 60 KiB.
- One perf spike (18.2 ms on the phone) did not recur in two re-runs and was treated as noise.
- No fallbacks were needed in round 1.

**Decisions made in round 1.**
- Building got 96 px more top margin on wide screens, so the flight had room to turn.
- The night play triangle uses the page background colour; white would vanish on the light button at night.
- Owed videos show a disabled "Video coming soon" button.
- The flow discs fade in without growing.

### Round 2 (2026-12-17): v3.1, "Shubham's next round of v3 changes"

The parent relayed five points in his words.

**1. Experience, hit harder** (`566727c`).
- Toku gets a standout line, with the middle phrase highlighted: "I led the product unification and **finished it in
  one month**, after senior engineers with about twice my experience had tried and couldn't."
- Every role's points were re-picked from the résumé for impact: scope, numbers and outcomes over duties.
- The `words` limit went from 320 to 340. The section is 315 words, 53–56% of v2's height.

**2. The middle** (`566727c`).
- The heading after the hint is now "What I'm working on right now".
- The gap from the hint to it went from 489 px to 169 px at 1440, and to 172 px on phones.
- **Fallback taken, and the reason:** in that short scroll the plane's loop turned up to 52° per 16 px of scroll. The
  limit is 25°.
  - The loop was removed: `route.ts` now has `const looped = false`.
  - `FLY_PARK` went from 0.06 to 0.02 in `src/thread/engine.ts`.
  - The phone `#building` top margin is 150 px.
- Max turn is now 17–22°.

**3. Countersign** (`f4b8eac`).
- The tour video is kept.
- Three screenshots from the README were added: `cs-formula`, `cs-diff` and `cs-request`.
- They sit in a thumbnail strip under the frame. Pressing a thumbnail shows that shot in the frame.

**4. MACD Monitor** (`f4b8eac`).
- New copy about the scan: NSE, F&O stocks and the Nifty 500, about 2,450 stocks, multi-timeframe agreement and
  desktop alerts.
- **Fallback, and the reason:** the repo `shubhampotdar/fno-macd-monitor` has **no GIF on any branch**. So `macd.mp4`
  is a 15 fps crossfade through the README's four dashboard PNGs, 11 s, 603 KB, cropped to 1300×812. The four PNGs are
  `dashboard-bull`, `dashboard-sectors`, `dashboard-tech` and `dashboard-bear`.
- The ₹3 lakh line and the not-investment-advice fine print are kept.

**5. Bombay Decoded, reframed as a content pipeline** (`37a4fe3`).
- Heading: "I'm also building an automated content pipeline". Bombay Decoded is the example inside it.
- Height went from about 2,060 px to 1,072 px at 1440.
- "How a reel gets made" is now a horizontal five-step flowchart. It sits on one line on desktop and is a scroll-snap
  row on phones. The steps are Research, Script, Style, Build and Post; the last one is outlined as "me".
- Reel Studio is one sentence.
- The top reels are a **fan**: 514K in the middle, biggest and in front; 104K and 99.1K tilted ±9° behind it (±6° on
  phones). Each card links to its reel. On phones the side badges show only the number.
- **Removed:** the bead `flow` drawing, the studio frame image (`decoded/studio-frame.webp`) and the third figure tile
  ("500K+ views", now redundant).
- **Covers he thought were missing:** they had been lazy-loaded and small. In the artifact copy, `scripts/artifact.mjs`
  now strips `loading="lazy"` from inlined images. All three covers were verified to load.

**Check fixes** (`770c811`). These were tests that didn't fit the new layout, not page bugs:
- The thread-vs-text test counts a flowchart card only where its scroller shows it.
- The media check measures the tilted fan frames by `offsetWidth`/`offsetHeight`.
- CLAUDE.md got a v3.1 note.

**Rejected options, and why.**
- **Keeping the plane loop:** it could not stay under 25° per step in the tightened gap.
- **Keeping the five-bead rail flow on phones:** Shubham asked for a horizontal flowchart.
- **The "no scrollers on phones" rule (PLAN-v3 §18):** overridden for the flowchart only, because he explicitly allowed
  "wrap or scroll-snap".
- **Upscaling the reel covers:** rejected by the parent and by the bar for crispness.

## 4. Shubham's preferences and feedback

- **"Decide, don't ask."** He does not want to be asked about folders, names, tooling or defaults, or to approve steps.
  Pick the better option, carry on, and mention it in the report. Stop only before something irreversible, or something
  that publishes or sends outside the machine.
- **The bar is how it feels:** "smooth, seamless, crisp, minimal". Judge it in a real browser by scrolling it at 1440 and
  375, day and night. Never judge from the code alone. v3 must feel at least as good as v2.
- **"Cut rather than cheapen."** If a fancy piece can't be made flawless, take the plainer fallback and say so.
- **Never invent a fact.** `[OWED]` items stay off the page until the real thing arrives. Nothing fake ships: no grey
  placeholder box, and no "OWED" text in the page.
- **Keep the live version untouched until he says ship.** He asked this for v2 and again for v3: "Leave whatever current
  version we have, don't change that. Make a copy of it, and then change that."
- **Experience copy:** "short, quick, crisp, and easy to understand". Round 2 added: pick points that make a reader think
  "wow, this is a great developer"; concrete scope, numbers and outcomes beat duties.
- **The middle:** the gap after "Scroll more to see what I'm working on" was "too big". Tighten it a lot.
- **Bombay Decoded:** "takes far too much space". Keep it compact, framed as an automated content pipeline.
- **Top reels:** a fan, 514K biggest in front; it "must look great at 375".
- **MACD Monitor:** keep the ₹3 lakh story (his father, one week) and the not-investment-advice line.
- **Privacy:**
  - No phone number anywhere in the site or the repository.
  - The résumé PDF in `reference/resume/` must never be shipped, linked or committed.
  - Don't put his name, email or résumé details into requests to outside services.
- **Copy style in this project:** plain, short sentences in his voice, using curly apostrophes (’) in `site.ts`.
  `CONTENT-v3.md` must contain every word that is on the page; the content check enforces it.
- **Removed in v2 at his request; don't bring back:** pluck, pull-the-thread and sound.

## 5. Current state (2026-12-17, about 05:00 IST)

- **Live:** v2.0 on the `gh-pages` branch (published from `main` = `70344e7`, tag `v2.0`). Unchanged by this session.
- **Branch `v3`:** head `770c811`, holding v3 plus v3.1. The working tree is clean (`isogit status .`: 0 new, 0 changed,
  0 deleted). Not pushed or published.
- **Local refs:**
  - `main` = `v2` = `70344e75442192bb602f6022d81c3cc6b9418fcd`
  - `v3` = `770c8112ec73d664ce1c2fc65770f501bf786998`
  - tags `v1.0` and `v2.0`
  - The remote is still the old URL `https://github.com/shubhampotdar/shubhampotdar.github.io.git`; GitHub redirects it
    after the rename.
- **v3 commits, oldest first:**
  - `d662628`: the plan
  - `3b32441` A, `e1a1a79` B, `70294a6` C, `70912de` D, `593caab` E, `85bdeb5` F, `3ccfc95` G
  - `bef1143`: the reel covers
  - `566727c`, `f4b8eac`, `37a4fe3`, `770c811`: v3.1

**Check results on the current build.**
- The full `node scripts/check.mjs` passed every key except three: the 375 `viewports`, the 375 `stress`, and `media`
  (`shiftFrames`). All three were check mismatches with the new layout. After fixing the check, the run
  `--only=viewports,stress,media` passed: `threadVsText` 0 at 375 (day and dark), stress 375 ok, `shiftFrames` true at
  both sizes.
- The site was not rebuilt after the full run.

| Check | Result |
| --- | --- |
| viewports | thread-vs-text 0 and CLS 0, at 4 sizes × day/night |
| washes, rows | 0 hits |
| words | 315 words (limit 340); height ratio 0.53–0.557 |
| flight | max turn 19.2 / 21.4 / 17.4 / 21.9° (limit 25°) |
| pipeline | section 1,072 / 1,112 / 1,140 / 1,348 px; spill ≤ 0 |
| media | pictures 455 KB of 1 MB (loops excluded; each loop has its own limit) |
| perf | frame life max 3.3 / 3.0 ms (bar 4 ms); JS 18,786 B gzipped (budget 19,456); HTML 60,301 B gzipped (limit 61,440; **little room left**) |
| others (content, split, sign, final, video, rest, reactions, valve, theme, play, frozen, reduced, no-js) | all pass |

- **Running on the old laptop when written:** the preview server on port 4331 (a node process, PID 3947, serving
  `dist/`). The dev server on 4321 was stopped.
- **Artifact (phone copy):** `artifact/portfolio.html` (1,349 KB) was rebuilt for v3.1 but **not published**. The v3
  Claude artifact still shows the `bef1143` build (pre-v3.1). Publishing was outside this session's brief.
- **Half-done or broken:** nothing broken.
  - The By night section still shows two placeholder posters with a disabled "Video coming soon" button. This is by
    design until the videos arrive, but it blocks shipping.
  - README.md still says "Experience at most 320 words" in its checks paragraph; the limit is now 340. A cosmetic
    doc nit.

## 6. Files and assets

The root is `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`).

**Docs.**

| Path | What |
| --- | --- |
| `CLAUDE.md` | Working notes for Claude: versions, ship steps, privacy, environment. Read first. |
| `PLAN.md`, `PLAN-v2.md`, `PLAN-v3.md` | Specs; v3 wins where they differ. `PLAN-v3.md` has a v3.1 note at the top, §11 for assets, §14 budgets, §15 checks, §16 stages, §17 owed, §18 decisions. |
| `CONTENT.md`, `CONTENT-v3.md` | Every word on the page. `[CONFIRM]` and `[OWED]` markers live here and in `site.ts` comments. |
| `README.md` | Run, publish, edit copy, how the thread works, pictures and videos, dev tools, privacy. |

**Source.**

| Path | What |
| --- | --- |
| `src/data/site.ts` | All page strings and data: companies (standout, points, figures), projects (Countersign shots, MACD), `decoded` (flow, studio, reels with `show`), `night` (`show`, tracks). |
| `src/components/` | `Role.astro`, `Project.astro`, `Media.astro`, `Building.astro` (thumbnail script), `Decoded.astro` (pipeline and fan), `Station.astro`, and others. |
| `src/styles/base.css` | All CSS, including the v3.1 `.standout`, `.shots`, `.pipe`, `.fan` and `.kicker` rules. |
| `src/thread/engine.ts`, `route.ts`, `drawings.ts` | The thread engine, the plane's flight route and the line drawings (fifteen in v3: v2's plus doc, chart, reel, mic, end). |
| `src/pages/index.astro`, `src/pages/drawings.astro` | The page, and a contact sheet of drawings (dev server only). |

**Scripts.**

| Path | What |
| --- | --- |
| `check.mjs` | All acceptance checks; writes `checks/report.json`. |
| `media.mjs` | Swaps media into a slot; takes the slot table from `slots.mjs`. |
| `placeholders.mjs` | Writes grey panels for missing slots. |
| `publish.mjs` | Ships to `gh-pages`. |
| `artifact.mjs` | Builds the single-file artifact copy. |
| `film.mjs` | Shoots film strips. |
| `serve-static.mjs` | Serves the v1/v2 copies. |
| Others | `shoot.mjs`, `soak.mjs` and similar dev tools. |

**Assets and generated files.**

| Path | What |
| --- | --- |
| `public/v3/` | The committed, processed media; see the list below. |
| `public/v3/media.json` | The one record of which slots are real. |
| `reference/` | **Git-ignored, private, must be copied to the new laptop by hand.** See below. |
| `versions/v1/site`, `versions/v2/site` | Frozen built copies, hidden via `.git/info/exclude`. **Never edit or rebuild.** Copy them as they are. |
| `checks/` | Git-ignored check output. The v3.1 screenshots are in `checks/v3.1/` (`{1440,375}-{day,night}-{middle,building,fan}.png` plus `-day-{macd,pipeline,toku}`). Stage films and contact sheets are in `checks/v3/`. |
| `artifact/portfolio.html` | Git-ignored, generated phone copy. |
| `dist/` | Git-ignored build output. |
| `spike/`, `tools/` | The early thread spike and the portrait-tracing Python scripts (run through `uv`). |

The files in `public/v3/`:
- `building/`:
  - `countersign.webp` and `countersign.mp4` (the 12 s tour);
  - `cs-formula.webp`, `cs-diff.webp`, `cs-request.webp`;
  - `macd.webp` and `macd.mp4` (11 s, 603 KB).
- `decoded/`: `reel-1.webp`, `reel-2.webp`, `reel-3.webp`, each 360×640.
- `night/`: `rap-1.webp`, `rap-2.webp`. **These are placeholders**, and there are no videos yet.

What `reference/` holds:
- `resume/resume.pdf`: **it contains a phone number. Never commit, ship, link or quote it.**
- `portrait/portrait-source.jpg`
- `v3-request.md`: his 12 v3 points, in his words.
- `v3-assets/building/`:
  - the Countersign README images: `diff-tour.gif`, `trace-output.gif`, `formula-run.png`, `workbook-diff.png`, `change-request.png`;
  - the MACD PNGs;
  - `macd-repo/`: the four README dashboards.
- `v3-assets/decoded/top-reels/`: covers for 514K, 104K, 99K, 82K and 77K, plus a `README.md` with links and captions.
  Also `decoded/aunty-1.jpg`.
- `v3-assets/night/`: empty. The rap videos go here when they arrive.

**Outside the working folder.**
- **isogit**, a pure-JS git: `~/.local/bin/isogit` is a wrapper for `node ~/.local/opt/isogit/isogit.mjs`. It supports
  only `init|identity|status|ls|commit|remote|push|log`: **no checkout, merge or tag**. Use the isomorphic-git library
  at `~/.local/opt/isogit/node_modules/isomorphic-git` directly for those.
- **Other tools in `~/.local/bin/`:** `gh` (signed in as `shubhampotdar`), `uv`/`uvx`, and a `python3.12` shim from uv.
- **ffmpeg:** none on the PATH. A working ffmpeg 6.0 is at `~/.claude/skills/reel-studio/node_modules/ffmpeg-static/ffmpeg`.
  `media.mjs` also reads `process.env.FFMPEG`.
- **Skills in `~/.claude/skills/`:** reel-studio, decoded-house-style, bombay-decoded-growth and others. The
  Bombay Decoded pipeline described on the page is these skills.
- **Memory notes:** `~/.claude/projects/-Users-shubham-Desktop-Portfolio/memory/`:
  - `MEMORY.md`
  - `v1-frozen-v2-branch.md` (versions and ship steps)
  - `portfolio-artifact-link.md` (artifact links)
  - `hosting-and-git-setup.md`
  - `ffmpeg-location.md`
  - `astro7-servers-detach.md`

## 7. How to run, build, check and ship

**Tools needed.**
- Node 22 and npm. Run `npm install` in the folder.
- Google Chrome. The checks use `playwright-core` with `channel: 'chrome'`.
- The GitHub CLI `gh`, signed in, for publishing.
- isogit, or real git if Xcode Command Line Tools are installed on the new laptop.
- ffmpeg, only for media swaps.
- uv, only for the Python tools.

**On the old laptop:** never run `git` or `python3` unless `xcode-select -p` succeeds; the system stubs pop an install
dialog. On a new laptop with Xcode CLT, real git works on this repository as it is.

```bash
cd ~/Desktop/Portfolio
npm install
npm run build            # astro check + astro build into dist/
npm run preview          # serves dist/ at http://localhost:4331 (Astro 7 detaches; stop with: npx astro preview stop)
npm run dev              # http://localhost:4321 ; /drawings shows the drawing contact sheet
node scripts/check.mjs   # full check against http://localhost:4331/, about 20 minutes; run it in the background
node scripts/check.mjs --only=viewports,stress,media,pipeline   # a subset
node scripts/artifact.mjs "Shubham Potdar Portfolio v3"          # after a build: writes artifact/portfolio.html
isogit status .
isogit commit . "message"   # commits the whole tree; end messages with a Co-Authored-By line
```

**Launch configs** in `.claude/launch.json`:
- `site-dev` (4321)
- `site-preview` (4331)
- `site-v1` (4330, `versions/v1/site`)
- `site-v2` (4332, `versions/v2/site`)
- `thread-spike` (4174)

**Swapping media in** (no code changes):

```bash
node scripts/media.mjs reference/v3-assets/night/<video>.mp4 rap-1
```

- Images become WebP at quality 80 to 60. Videos go through ffmpeg at CRF 26/28/30, are scaled to the slot, and get
  metadata stripped.
- For `rap-N`, the poster is taken from the frame at 1.0 s.
- The script marks the slot real in `public/v3/media.json`.
- Then put the track title in `site.ts`: `night.tracks[i].title`. Optionally set the artist name in `night.line`.
- Add matching lines to `CONTENT-v3.md`, rebuild and re-check.

**Gotchas hit in this session.**
- **Never run `npm run build` while a check is running.** It rewrites `dist/` under the check.
- In zsh, `set -- $var` does not word-split.
- JS `String.replace` treats `$$` in the replacement as `$`. This broke a `$$eval` once.
- The content check reads `- **Label:** value` lines in `CONTENT-v3.md` as wanted text, except labels matching
  `alt|Media|Card|Titles|Play button|…`.
- The flight check fails if the plane turns more than 25° per 16 px of scroll. Changing the gap above Building
  changes this.
- The HTML gzip size is close to its limit (60,301 of 61,440 B).
- Astro 7 `dev`/`preview` daemonize without a TTY; check ports with `lsof -nP -iTCP:<port> -sTCP:LISTEN`.

**Shipping v3: only when Shubham says "ship".** This is outward-facing.
1. Make sure nothing fake shows. Either:
   - the two rap videos are in (`media.json` `rap-1` and `rap-2` have `placeholder: false` and a `video`), or
   - Shubham agrees to ship without them, and `night.show` is set to `false` in `src/data/site.ts`.

   Then clear or accept the `[CONFIRM]` lines.
2. `npm run build`, then `npm run preview`, then the full `node scripts/check.mjs`. Every key must pass.
3. Fast-forward `main` to `v3`. `v3` descends from `main` = `70344e7`, so this is a pure fast-forward.
   - With real git: `git checkout main && git merge --ff-only v3`.
   - With isogit (it has no merge), write the ref and HEAD directly:
     ```bash
     cd ~/Desktop/Portfolio
     cp .git/refs/heads/v3 .git/refs/heads/main
     printf 'ref: refs/heads/main\n' > .git/HEAD
     ```
     The working tree is identical, so nothing else changes.
4. Run `node scripts/publish.mjs`, with the preview on 4331 running. In order, it:
   - refuses unless HEAD is `main`;
   - builds;
   - runs `check.mjs --only=media --ship`, refusing on any placeholder, missing video or "OWED";
   - scans for phone numbers and PDFs;
   - force-pushes `dist/` to `gh-pages` with the `gh auth token`.
5. Push `main` (`isogit push .`, or `git push origin main`) and add a tag `v3.0`.
   - isogit has no tag command. Use isomorphic-git's `git.tag` / `git.annotatedTag` from
     `~/.local/opt/isogit/node_modules/isomorphic-git`, then push the tag ref, or use real git.
6. Put HEAD back on `v3`: `printf 'ref: refs/heads/v3\n' > .git/HEAD`.
7. Snapshot v3 into `versions/v3/site` (copy `dist/`) for parity with v1 and v2, with a `site-v3` launch config. This is
   optional and follows the earlier pattern.
8. Update `CLAUDE.md`, `README.md` and the memory notes: v3 live, its date and tag.

**Caveat on the repository rename** (see section 8): publishing to a repository named `ShubhamPortfolio` makes it a
*project* site at `/ShubhamPortfolio/`, not the root address. Whether the site's absolute paths (`/v3/…`) work there
is **unverified**. Do not rename the repository or change Pages settings without his word.

## 8. External accounts and links

- **GitHub account:** `shubhampotdar`, signed in through `gh`. Commits use the noreply address
  `22751544+shubhampotdar@users.noreply.github.com`. GitHub Actions jobs don't run (a billing lock), so the site is built
  locally.
- **Portfolio repository:** it was `shubhampotdar/shubhampotdar.github.io` (public). **It was renamed on 2026-12-16 to
  `shubhampotdar/ShubhamPortfolio`**, which moved Pages off the root address (the root showed "Site not found"). This
  session did not do the rename. Restoring it is Shubham's call. `.git/config` and `publish.mjs` still use the old URL
  (GitHub redirects).
- **Live site:** https://shubhampotdar.github.io. Its current state after the rename is **unverified**.
- **Related public repositories:** `shubhampotdar/countersign` (live demo https://countersign-poc.vercel.app) and
  `shubhampotdar/fno-macd-monitor`.
- **Claude artifacts** (phone copies):
  - v1: https://claude.ai/artifact/Vbn4HP7FJStnHpfppn42pz. Public and frozen; never republish.
  - v2: https://claude.ai/artifact/3mfS2uHxfuaJWqYfKABgK6, slug `166eb000-f901-4f19-897f-8870113ec5f5`. Never republish.
  - v3: https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58, slug `d0b98930-d1b6-4d5e-bbb7-aca1d8ae5cbb`. Private. First
    version `1797481052-151d` (build `bef1143`). Not yet updated for v3.1.
  - The v3 artifact is the right place for v3 updates, by republishing to that slug. Only Shubham changes its sharing.
- **Instagram:** @bombaydecoded_, https://www.instagram.com/bombaydecoded_/ (8,551 followers on 17 Dec 2026). The reel
  links are in section 3.

## 9. Open items and next steps (priority order)

1. **Preserve the work.** Get `~/Desktop/Portfolio` onto the new laptop, with `.git`, `reference/` and `versions/`.
   Branch `v3` is not on GitHub. Pushing the `v3` branch would back it up, but that is outward-facing: only with
   Shubham's word.
2. **Owed by Shubham, blocking shipping:**
   - the two rap videos (9:16, reel format), and the title of each track;
   - optionally, his artist name for "Two of my tracks as {name}. Sound on.";
   - the slots are `rap-1` and `rap-2`. Raw files go in `reference/v3-assets/night/`; swap with `media.mjs`.
   - To ship without them: `night.show: false` in `site.ts`, and only with his word.
3. **`[CONFIRM]` lines awaiting his glance.** They ship as written unless he changes them:
   - Countersign's headline figure **"120 → 1"**, from the README: "120 formulas … one entry in the list, not 120";
   - the name **"MACD Monitor"**. He calls it "the MACD crossover report"; the app and its repository say MACD Monitor;
   - **"started Nov 2026"** for Bombay Decoded. These are his words, but the page's notes show about 6.3K followers on
     11 Nov 2026, so the first reels may be a little older.
4. **Unanswered:** corrections to the five pipeline steps and the Reel Studio line. The Bombay Decoded master session
   never replied, so the page ships the current wording.
5. **Optional:**
   - He may send a better Countersign video. Swap it into slot `countersign` with `media.mjs`.
   - Refresh the v3 artifact with v3.1 (needs a publish to its slug: confirm first).
   - Fix the README's "320 words" to 340.
6. **Shipping and the root address:** when he says ship, follow section 7. Ask him whether the repository goes back to
   `shubhampotdar.github.io`, so the root address works.

## 10. Resume prompt

Paste this into Claude Code, opened in the Portfolio folder on the new laptop:

```
You are continuing Shubham Potdar's portfolio v3 (one-page Astro 7 site, Notion look, one SVG thread). Read, in order:
1. The handover file "378cd294-build-portfolio-v3-opus-5-5.md" in the Claude backup folder (handovers/dec-rock-btm/).
2. CLAUDE.md, then PLAN-v3.md (v3.1 note at the top, §11 assets, §15 checks, §17 owed, §18 decisions) and CONTENT-v3.md.
3. reference/v3-request.md (his 12 points, in his words).
Then:
- Check that the repository is intact: the branch v3 head should be 770c811, the working tree clean, and reference/ and
  versions/ present. If v3 is missing, stop and tell Shubham the work must be copied from the old laptop.
- npm install; npm run build; npm run preview (port 4331); run node scripts/check.mjs in the background and confirm
  everything passes on this machine.
- Scroll the page in a real browser at 1440 and 375, day and night.
Rules: decide, don't ask, except before anything that publishes or pushes. Work on branch v3, nothing pushed or
published until Shubham says "ship" (ship steps in the handover §7). Never edit versions/, never republish the v1/v2
artifacts, never commit or quote reference/resume/ (it has a phone number), no phone number anywhere, and don't put his
name, email or résumé details into outside requests.
Still owed by Shubham: two rap videos and their titles (slots rap-1/rap-2 via node scripts/media.mjs), and his word on
three [CONFIRM] lines: "120 → 1", "MACD Monitor", "started Nov 2026". Ask him for those now in one short message.
```
