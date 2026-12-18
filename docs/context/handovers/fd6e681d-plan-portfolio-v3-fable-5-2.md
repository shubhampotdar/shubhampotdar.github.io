# Handover: Plan portfolio v3 (Fable 5.2)

Written 2026-12-17 by the planning session, from its own conversation and from looking at the files as they stand now. Where I say "from the repository", I am reporting what the files and commit log show, not work I did or watched. "Unverified" means exactly that.

Path note: `/Users/shubham/...` is the old laptop. On the new one, read every such path as `~/...` (for example `/Users/shubham/Desktop/Portfolio` is `~/Desktop/Portfolio`).

---

## 1. Identity

| | |
| --- | --- |
| Session title | Plan portfolio v3 (Fable 5.2) |
| Session id | `local_fd6e681d-c0d3-40bc-9da2-ffe379a2de0a` |
| Sidebar section | dec rock btm |
| Parent session | `local_47a5f9c5-1ec5-4af9-b141-817a326543e4`, "Portfolio website planning". It froze v2, cut the `v3` branch, started me, and coordinates the whole project. Its handover covers the overall project. |
| Sibling session | `local_20e9e2de-989b-4c6f-ac2c-5ee8bbe95741`, "portfolio-build" (Opus 5.5). It built v3 from my plan. |
| Child sessions | None. I started no sessions. |
| Sessions I messaged for assets | `local_bc9e1d2f-37ce-4edd-860c-bcaedf24931d` "GitHub-style PR workflow for knowledge work" (Countersign); `local_50422ed1-96fe-472d-87fd-6edcd191fbe7` "MACD crossover report"; `local_4a18d553-0d53-49c9-b4a0-080fc74b23ff` "[master] Bombay Decoded master (content)" |
| Working folder | `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`) |
| Git branch | `v3` (`.git/HEAD` is `ref: refs/heads/v3`) |
| Model | First planning pass ran on Opus 5.5. The parent then switched the session to Fable 5.2 at high effort (what Shubham asked for), and the second pass, the plan of record, was written on Fable 5.2. |
| Permission mode | auto |

My job was planning only. I wrote no site code.

---

## 2. What this is about

Shubham Potdar's one-page portfolio: an Astro 7 static site in Notion's look. One thread starts as his line-drawn portrait and, as you scroll, unwinds down the side of the page and knits a small drawing for each chapter of his career. v2 is the live site. He asked for a v3 "which basically is the same" base with twelve changes on top.

My task: plan v3 so that a separate Opus 5.5 session could build it without asking anything. Deliverables were:

1. `PLAN-v3.md`, the build spec.
2. `CONTENT-v3.md`, every new and rewritten word.
3. Assets gathered from three other sessions (Countersign, MACD Monitor, Bombay Decoded), copied into the project.
4. All of it committed on branch `v3`.

Why it matters to him: this is the page a recruiter or a client sees. v3 adds what he is doing now (two products he built with Claude, an Instagram page that passed 8K followers in a month, and his rap), so the page shows more of him than a list of jobs. His bar is how it feels: "smooth, seamless, crisp, minimal", and he wants it "nice and amazing".

---

## 3. Full history

### 3.1 The request (2026-12-16)

His words are saved verbatim in `/Users/shubham/Desktop/Portfolio/reference/v3-request.md` (git-ignored, so it exists only on the old laptop unless the backup copies it; see section 6). The twelve points, in short:

1. Too much text in each experience: make it short, quick, crisp.
2. Internships and real jobs should be clearly differentiated.
3. Talk to the Countersign and MACD sessions; add a section after experience, "Things I'm working on right now" / "Things I'm building right now", with images or GIFs from those sessions.
4. A Bombay Decoded section: he runs an automated Claude channel; show a short flow diagram (research agent, script, style pick, Reel Studio build, post to Instagram). "Make things up if you want."
5. Three top reels with view counts highlighted: 500,000+, 100,000, 99.1k. Placeholders until he sends images.
6. 8,000+ followers within one month.
7. A section with two rap videos in reel format: "software engineer by day, rapper by night".
8. The "Let's Talk" section and the thread turning into his name: "That was really nice, and we want that in between." Below it: "Scroll more to see what I'm working on."
9. The paper plane at the end of the signature "actually flies down" into the things he is building, "nicely exaggerated".
10. MACD: "I gave it to my father, and he made like ₹3 lakh in a single week using this monitor."
11. The Instagram page: started November 2026, 8K followers in a month, the top reels, the Reel Studio kit, the flowchart.
12. Then the rapper section with the two videos.

He also said: plan with Fable 5.2 at high effort, build with Opus 5.5 at high effort, and "Leave whatever current version we have, don't change that. Make a copy of it, and then change that."

### 3.2 First pass (Opus 5.5), commit `dd7262e`

What I did, in order:

1. Read `reference/v3-request.md`, `CLAUDE.md`, `PLAN-v2.md`, `PLAN.md`, `CONTENT.md`, `src/data/site.ts`, the components, and the relevant parts of `src/thread/engine.ts` and `route.ts`.
2. Sent asset requests to the three sessions (text of what I asked is summarised in 3.5).
3. Scrolled the live preview (http://localhost:4331) at 1440 and 375 wide.
4. Wrote `PLAN-v3.md` and `CONTENT-v3.md`.
5. Found that `reference/` is git-ignored as a whole, so I changed the plan: raw assets stay in `reference/v3-assets/` (local only) and only processed files in `public/v3/` are committed.
6. The MACD session replied with three screenshots. I copied them in and made `public/v3/building/macd.webp`.
7. Made `public/v3/decoded/studio-frame.webp` from a reference frame of a posted reel.
8. Committed as `dd7262e`.

First-pass ideas that the second pass replaced (so do not go back to them):

- The pipeline drawn as five text chips outlined by the thread on desktop, plain CSS chips on phones. Rejected: it put text inside thread-drawn boxes (against the spirit of "the thread never touches text"), needed a different design per width, and was the riskiest new engine idea.
- Reel cards and rap videos in horizontal scroll-snap rows on phones. Rejected: a sideways scroller inside a vertical page feels fiddly under a thumb.
- The thread ending at the microphone. Replaced by the thread ending in the footer.
- "Loops" of product video autoplaying when in view. Rejected: v2's rule 6 is "still at rest", so nothing may loop or autoplay.
- Video handled by validation only ("no ffmpeg here"). Wrong: a working ffmpeg exists inside the reel-studio skill (section 7).
- The plane's nose riding the head of the thread. Wrong geometry; see 3.4.

### 3.3 The parent's second request

The parent session wrote that the session now ran on Fable 5.2 at high effort and asked for one more pass as "planner of record": check all twelve points, raise the craft, cut anything that would not feel smooth on a phone, make stages and checks concrete enough for an unattended Opus 5.5 builder, nudge the two silent sessions once, do not wait on them ("Shubham said to keep moving without waiting"), commit, and summarise.

### 3.4 Second pass (Fable 5.2), commit `d662628`: the plan of record

Decisions, each with its reason:

**The flight (PLAN-v3 section 6).**
- I read `src/thread/signature.ts`. The plane's strokes are `[fold, wing, nose, keel, fold, nose]`, and the thread reaches the plane at `fold`. So the flight connector starts at `fold`, not at the nose, and the plane rides ahead of the thread's head as a separate `<path class="rider">` placed with one `transform` per frame. This reuses the mechanism the v2 "dart" already has (cut the path, redraw the end on a second path).
- Geometry problem I found: the signature's underline comes in from the right and sweeps under the name, so the parked plane is boxed in by the thread on the right and below. Any route down the page must cross the incoming thread once. Decision: cross on purpose, high and near a right angle, so it reads as flying over the thread. Then descend on a rail offset outside the incoming one (56px on wide screens, 14px in the phone lane), and merge back below the underline.
- I sketched this route as an SVG overlay on the live v2 page at 1440 and 375 (debug only, nothing saved) and wrote the working numbers into section 6.3: arch control points, `off`, a loop of up to 84px on wide screens only, merge lengths, rider scale 0.8 in the lane.
- Measured on v2: at 1440 the fold is near x 839, incoming rail 1096; at 1024 the rail is 829; at 768 it is 622; at 375 it is 333.
- The signature's timing moved from "end of page" to its own slot: `S = min(300, 0.34 * vh)`, `drawEnd = box.y + box.h + 0.08 * vh`, `bandEnd = max(from[1] + 40, drawEnd - S)`.
- Fallbacks written in: drop the loop first, then the rider.

**The pipeline diagram (section 8.2).** Five small pictures strung down the rail like beads, one beside each step of a real ordered list. Reason: the rail already runs top to bottom, so it becomes the flow line; this needs no width, so it works the same on a phone.

**The end of the thread (section 9.2).** A last station, `end`, in the footer: a short curl and the same small knot as the loose end under the portrait, beside "Drawn with a single thread, … m long." It is the `final` drawing in place of the plane.

**Top reels (section 8.4).** A fixed 2:1 mosaic: the 500K+ reel large, the other two stacked beside it. No scroller.

**Rap videos (section 9.1).** Two posters side by side. Inline with sound on wide screens; full screen on phones. Nothing autoplays because they need sound.

**Experience (section 4).** `points: string[]`, three or four per role, twelve words at most each. Figures tiles stay. Footnotes go. Rippling's internship moves into "Internships and student roles", shown as small grey cards with a tag (`Internship` or `Student role`). Rippling's full-time meta starts at Jun 2020. FusionEra goes with the internships as a `Student role` because it was part-time during university. The About lead was shortened too.

**Headings.** Career sections keep small muted labels; the three new sections open with a statement `h2`, to mark the change from "what I've done" to "what I'm doing".

**Media rules.** One `Media.astro`. Everything in `public/v3/` with fixed slot names. `scripts/media.mjs <file> <slot>` swaps a placeholder for a real file with no code change. `public/v3/media.json` is the one record of what is real. `publish.mjs` refuses to publish while a shown slot is a placeholder. On phones, dashboard screenshots are cropped in instead of shrunk.

**Copy decisions.**
- MACD card: big `₹3 lakh` with "My father made this in a single week using it.", plus fine print "Not investment advice. One good week isn't a promise." Reason: a returns claim on a public page reads as a pitch without it. The MACD session suggested the same independently.
- Card name "MACD Monitor", not "MACD crossover report". Reason: the app and its repository call it that, and the screenshot under the heading says so. Marked `[CONFIRM]`.
- Countersign headline figure `120 → 1` ("A formula rewritten across 120 columns shows up as one change"), from its README. Marked `[CONFIRM]`.
- Pipeline step 5 says "I watch it once, then post it to Instagram." Reason: the Bombay Decoded page's own rule (in the `bombay-decoded-growth` skill) is that Claude never posts to Instagram.
- The five steps and the Reel Studio line were taken from the page's real master prompt and the `reel-studio` skill, not invented, although he allowed inventing.
- "Started Nov 2026" is his claim. The page's notes show about 6.3K followers on 11 Nov 2026, so the first reels may be a little older. Marked `[CONFIRM]`.

**Assets found in the second pass.**
- Countersign never replied, but its own public README has media. I converted `docs/media/diff-tour.gif` (12 s) to `public/v3/building/countersign.mp4` with ffmpeg, and its first frame to `countersign.webp`. I then told that session no work was needed.
- I nudged the Bombay Decoded session once more. No reply by the time I finished.

Committed as `d662628` with a hand-over note in the shared notes folder.

### 3.5 What I sent the other sessions

- **Countersign** (twice). First: asked for a 1600×1000 screenshot with made-up data, an optional 4 to 8 s silent loop, a one-line description, an honest headline number, and a link. Second: withdrew the ask, said I had used its README media, the README line "Pull requests for spreadsheets and documents", the demo link and the `120 → 1` figure, and asked it to reply only to correct something. It never replied to either (it was waiting on Shubham for its own question, which I did not touch).
- **MACD** (once). Same kind of ask. It replied in full: three 1600×1000 light-mode screenshots in `/Users/shubham/Desktop/MACD Monitor/portfolio-assets/`, no loop, a one-liner ("Scans every NSE stock for multi-timeframe MACD crossovers every few minutes; sends desktop alerts."), the public repository link, and a note that nothing in its folders confirms or contradicts the ₹3 lakh line because the monitor records no trades.
- **Bombay Decoded master** (twice). Asked for the real pipeline steps, what the Reel Studio kit is, a frame or clip, and the numbers. Never replied to me. (It was running live reel batches.)

### 3.6 After my work (from the repository, not my doing)

The commit log on `v3` shows the build session then built everything, and Shubham asked for changes on top:

- Stages A to G built and committed, 2026-12-16 (`70294a6` stage C the flight, `70912de` D, `593caab` E, `85bdeb5` F, `3ccfc95` G).
- `bef1143`: the real Bombay Decoded reel covers went in, pulled from his Instagram page.
- **v3.1**, 2026-12-17, "at Shubham's word" (`566727c`, `f4b8eac`, `37a4fe3`, `770c811`). A banner at the top of `PLAN-v3.md` summarises it:
  - Experience points re-picked for impact, with a standout line for Toku.
  - The section after the hint is now titled "What I'm working on right now" and follows the hint closely. **The plane no longer loops.**
  - Countersign gets a strip of screenshots.
  - MACD Monitor gets NSE / F&O / Nifty 500 copy and a dashboard tour loop.
  - **The Bombay Decoded section was cut down** to one compact row, "I'm also building an automated content pipeline", with a one-line sideways flowchart instead of my beads (the `flow` drawing is gone), Reel Studio in one sentence with no frame (`studio-frame` removed), and the top reels as a fan of leaning cards instead of my mosaic.

So three of my second-pass designs did not survive his review: the loop in the flight, the beads on the rail, and the mosaic. Take that as taste feedback (section 4). I was not part of those conversations, so the reasons are unverified; the parent's and the build session's handovers should have them.

### 3.7 This handover

On 2026-12-17 the "Session backup for laptop migration" session asked every session for a handover file. I wrote this and did nothing else.

---

## 4. Shubham's preferences and feedback

From `CLAUDE.md`, the request, and what happened to my plan:

- **"Decide, don't ask."** He "does not want to be asked about folders, names, tooling, defaults or similar choices, and does not want to approve steps along the way." Pick the better option, carry on, and mention the choice in the report. Stop only before something that cannot be undone or that publishes or sends anything outside the machine.
- **"The bar is how it feels."** "Smooth, seamless, crisp, minimal." Judge it in a real browser, scrolling at desktop and phone widths, not from the code.
- **Less text.** His first complaint about v2: "There's too much text in each of the experiences... make it short, quick, crisp, and easy to understand." In v3.1 he then had the points "re-picked for impact", so short is not enough: each line has to hit.
- **Smaller and tighter beat elaborate.** v3.1 made the Bombay Decoded section "much smaller" and the middle "tight", and dropped the plane's loop. When in doubt, cut. `PLAN-v2.md` already said it: "Cut rather than cheapen."
- **He likes the signature moment.** "The thread turn into my name, right? That was really nice."
- **"Nicely exaggerated"** for the things he is building: show off, with big numbers.
- **Keep versions.** "Leave whatever current version we have, don't change that." v1 and v2 are frozen in `versions/` and by tags; never edit or rebuild them, and never republish the v1 or v2 artifacts.
- **Nothing ships without his word.** No push, no `publish.mjs`, no artifact publish until he says to ship.
- **Keep moving.** He told the parent not to wait on other sessions.
- **Privacy.** No phone number anywhere in the site or the repository. The résumé PDF in `reference/resume/` carries one: never ship, link or commit it. Do not put his name, email or résumé details into requests to outside services.
- **Models.** He chose Fable 5.2 high effort for planning and Opus 5.5 high effort for building.
- **Writing style in the project's docs** (observed in `PLAN.md`, `PLAN-v2.md`, `CLAUDE.md`): plain words, short sentences, no em dashes in copy, date ranges with an en dash and spaces (`Apr 2025 – Present`).
- **Facts.** Job facts come only from `CONTENT.md` (written from the résumé); never add a claim, number or technology that is not there. The Bombay Decoded skills forbid invented facts and say Claude never posts, comments or acts on Instagram.

---

## 5. Current state

Verified 2026-12-17 by reading the repository:

- **Live site:** v2.0. `main` and `v2` both at `70344e7`. Tag `v2.0`. Published from the `gh-pages` branch. Unchanged by v3 work.
- **Branch `v3`:** head `770c811` ("v3.1: checks for the sideways flowchart and the leaning reel cards"). Working tree clean (`isogit status .` reports 0 new, 0 changed, 0 deleted). **Not pushed, not shipped.**
- **My commits on `v3`:** `dd7262e` (first plan) and `d662628` (plan of record). Both are plan, copy and assets only.
- **`PLAN-v3.md` and `CONTENT-v3.md` have been edited since** by the build session for v3.1. The files on disk are the current truth; my section numbers below refer to my version, and the v3.1 banner at the top of `PLAN-v3.md` lists what changed.
- **Built** (per `CLAUDE.md`, 2026-12-17): stages A to G done, "the full check passes", then v3.1 on top. I did not run the check myself: unverified by me.
- **Media now in `public/v3/`:** `building/countersign.webp`, `countersign.mp4`, `cs-diff.webp`, `cs-formula.webp`, `cs-request.webp`, `macd.webp`, `macd.mp4`; `decoded/reel-1.webp`, `reel-2.webp`, `reel-3.webp` (real covers, 360×640); `night/rap-1.webp`, `rap-2.webp` (still placeholders, as far as `CLAUDE.md` says); `media.json`.
- **Half-done / waiting:** the two rap videos and their titles; his word on the `[CONFIRM]` lines; his word to ship.
- **Broken:** nothing known to me.
- **Other sessions:** the Bombay Decoded and Countersign sessions never answered my messages. Nothing depends on them any more: the reel covers and counts were pulled from the public page (514K, 104K, 99.1K; 8,551 followers on 17 Dec 2026), and Countersign's media came from its README.

---

## 6. Files and assets

### In the project, `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`)

| Path | What it is |
| --- | --- |
| `CLAUDE.md` | Working notes for Claude: rules, versions, shipping steps, environment. Read first. |
| `PLAN.md`, `PLAN-v2.md` | v1 and v2 build specs. |
| `PLAN-v3.md` | **My main deliverable**, the v3 spec, since amended for v3.1 by the build session. Sections: 0 ground rules; 1 the twelve points mapped to the spec; 2 what stays; 3 the page top to bottom; 4 experience; 5 the middle; 6 the flight; 7 building; 8 Bombay Decoded; 9 by night and the end of the thread; 10 drawings; 11 assets; 12 what phones do not get; 13 accessibility; 14 budgets; 15 acceptance checks; 16 stages; 17 still owed; 18 decided, and why. |
| `CONTENT-v3.md` | **My second deliverable**, every word of v3, with `[CONFIRM]` and `[OWED]` markers. Also amended for v3.1. |
| `CONTENT.md` | v2's words; the source of truth for job facts. |
| `src/data/site.ts` | All copy as data. `src/components/`, `src/thread/` (engine, route, drawings, signature), `src/styles/`. Sources. |
| `scripts/` | `check.mjs` (acceptance checks), `media.mjs`, `placeholders.mjs`, `publish.mjs`, `artifact.mjs`, `film.mjs`, `slices.mjs` and others. |
| `public/v3/` | Processed media that ships, plus `media.json`. Committed. |
| `versions/v1/site`, `versions/v2/site` | Frozen built copies. Never edit. |
| `dist/`, `checks/`, `artifact/` | Generated outputs, git-ignored. |
| `.claude/launch.json` | Preview configs: `site-dev` 4321, `site-preview` 4331, `site-v1` 4330, `site-v2` 4332, `thread-spike` 4174. |

### Git-ignored, so only on the old laptop unless the backup copies it

`/Users/shubham/Desktop/Portfolio/reference/` (`~/Desktop/Portfolio/reference/`) is ignored as a whole:

| Path | What it is |
| --- | --- |
| `reference/v3-request.md` | His v3 request, verbatim. **The brief. Worth copying.** |
| `reference/resume/` | The résumé PDF. Private: it carries a phone number. Never ship or commit. |
| `reference/v3-assets/building/` | Raw: `diff-tour.gif`, `trace-output.gif`, `workbook-diff.png`, `formula-run.png`, `change-request.png` (from Countersign's README); `macd-monitor-nse-bull-pct5.png`, `macd-monitor-sectors.png`, `macd-monitor-bull-pct5.png` (from the MACD session); `macd-repo/` (four dashboard PNGs, added by the build session). |
| `reference/v3-assets/decoded/` | `aunty-1.jpg` (reel reference frame); `top-reels/` (five covers and a `README.md` with views and links, added by the build session). |
| `reference/v3-assets/night/` | Empty: waiting for the rap videos. |

### Outside the project

| Path | What it is |
| --- | --- |
| `/Users/shubham/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-1ec5-4af9-b141-817a326543e4/` | Shared notes for this family of sessions: `v3-plan-notes.md` (mine), `build-session-notes.md`, `v2-shipped.md`. |
| `/Users/shubham/.claude/projects/-Users-shubham-Desktop-Portfolio/memory/` (`~/.claude/projects/.../memory/`) | Project memory: `MEMORY.md` index, `ffmpeg-location.md` (I wrote this one), `v1-frozen-v2-branch.md`, `portfolio-artifact-link.md`, `hosting-and-git-setup.md`, `astro7-servers-detach.md`. The folder name encodes the old path; on a new laptop with a different path the memory will not load by itself. |
| `/Users/shubham/.claude/skills/` (`~/.claude/skills/`) | `reel-studio` (holds the ffmpeg binary and the real build pipeline), `decoded-house-style` (reference frames and `prompts/bombay-decoded-master-prompt.md`), `bombay-decoded-growth` (page data, rules). I read these for the pipeline copy. |
| `/Users/shubham/Desktop/MACD Monitor/portfolio-assets/` | The three screenshots the MACD session made for the portfolio. |
| Countersign's project folder | `/Users/shubham/Library/Application Support/Claude/scratch-workspaces/69ccd1ec-8bc9-4b60-8745-519b05985772/1f8918b1-cedd-4159-ad96-8bb81c55c69d/scratch-2026-11-25-7fbdae`. Its `README.md`, `docs/media/` and `docs/images/` are where the Countersign media came from. The same content is in its public GitHub repository. |
| `/private/tmp/claude-501/s/970126117124/scratchpad/` | My scratch files (contact sheets of the GIFs). Disposable. |

Final deliverables of my part: `PLAN-v3.md`, `CONTENT-v3.md`, and the processed files I added to `public/v3/` (`building/countersign.webp`, `building/countersign.mp4`, `building/macd.webp`; my `decoded/studio-frame.webp` was removed in v3.1).

---

## 7. How to run, build, check, ship

Tools: Node 22 and npm. `isogit` (a pure-JavaScript git) and `uv` in `~/.local/bin`. `gh` signed in as `shubhampotdar` (the login lives in the gh CLI's own store). Google Chrome, used through the project's `playwright-core`. `sharp` (comes with Astro).

On the old laptop there were no Xcode Command Line Tools, so `git` and `python3` were stubs that pop an install dialog: **check `xcode-select -p` before running either**. If the new laptop has real git, it can take over; the repository is an ordinary one.

```bash
cd ~/Desktop/Portfolio
npm install
npm run build        # astro check + astro build
npm run preview      # http://localhost:4331
node scripts/check.mjs                 # full acceptance check, about 20 minutes
node scripts/check.mjs --only=media    # one section
isogit status .
isogit log .
isogit commit . "message"
```

- Astro 7 detaches `dev` and `preview` into the background when there is no TTY. Stop them with `npx astro preview stop` / `npx astro dev stop`. In the Claude desktop app, use the preview tool with the `site-preview` config instead of Bash.
- Never rebuild `dist/` while a check is running (from `CLAUDE.md`).
- Add or replace media: `node scripts/media.mjs <file> <slot>` (slots: `rap-1`, `rap-2`, `reel-1`…; see `public/v3/media.json`).
- **ffmpeg:** none on the PATH. A working ffmpeg 6.0 is at `~/.claude/skills/reel-studio/node_modules/ffmpeg-static/ffmpeg`. On a new laptop it exists only after the reel-studio skill is installed and `npm ci` has run in its folder. The command I used for the Countersign loop: `ffmpeg -i diff-tour.gif -vf "fps=20,scale=1200:720:flags=lanczos" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 26 -preset slow -an -movflags +faststart countersign.mp4`.
- `isogit` usage: `isogit <init|identity|status|ls|commit|remote|push|log> <dir>`. It has no diff, no stash, no branch switch; branches are moved by editing `.git/HEAD` and `.git/refs/heads/*`.
- **Shipping** (only on Shubham's word; steps from `CLAUDE.md`): run the full check; fast-forward `main` to `v3`; point `.git/HEAD` at `main`; run `node scripts/publish.mjs` (it refuses off `main`, and now first runs `check.mjs --only=media --ship`, so the preview must be running); push `main` and a new tag; point `.git/HEAD` back at `v3`. GitHub Actions are blocked on his account by a billing lock, which is why publishing is done locally.

Gotchas I hit:

- The Write tool refuses a file that a script changed since it was last read: read it again first.
- `reference/` is ignored, so "commit the raw assets" silently does nothing.
- Cross-session messages can sit "queued" or "unconfirmed" for hours when the other session is busy or waiting on Shubham. Read its transcript (`list_events`) or its folder instead of waiting.
- The thread engine catches up after a far jump at 1500px/s, so a screenshot taken right after a long `scrollTo` can miss the thread. Scroll in steps, or wait for `window.__thread.introDone()` and `!window.__thread.active()`.
- Test hooks on the page: `window.__thread.segments()`, `.state()`, `.active()`, `.introDone()`.

---

## 8. External accounts and links

- Live site: https://shubhampotdar.github.io (v2). `CLAUDE.md` notes the GitHub repository was renamed on 2026-12-16 to `shubhampotdar/ShubhamPortfolio`, which moves the Pages address off the root; `.git/config` still has `https://github.com/shubhampotdar/shubhampotdar.github.io.git` (GitHub redirects). Whether the site returns to the root address is Shubham's call. Do not rename the repository or change Pages settings without his word.
- GitHub user: https://github.com/shubhampotdar
- Countersign: https://github.com/shubhampotdar/countersign (public), live demo https://countersign-poc.vercel.app
- MACD Monitor: https://github.com/shubhampotdar/fno-macd-monitor (public, release v6.0.0 at the time)
- Bombay Decoded: https://www.instagram.com/bombaydecoded_/ . Top reels and their links are in `reference/v3-assets/decoded/top-reels/README.md`.
- LinkedIn: https://www.linkedin.com/in/shubhampotdar
- Claude artifacts (from the memory note `portfolio-artifact-link.md`; I did not touch any): v1 https://claude.ai/artifact/Vbn4HP7FJStnHpfppn42pz (public, frozen, never republish); v2 https://claude.ai/artifact/3mfS2uHxfuaJWqYfKABgK6; v3 https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58 (private, created 2026-12-17).
- I published nothing and pushed nothing.

---

## 9. Open items / next steps

My own task is complete. What remains for the v3 work as a whole, in priority order:

1. **Waiting on Shubham: two rap videos** (9:16) with their titles, and optionally his artist name. Put them in with `node scripts/media.mjs <file> rap-1` and `rap-2`, and add the titles in `src/data/site.ts` under `night`. Until then the section shows placeholders; to ship early, switch `night.show` off in `site.ts`.
2. **Waiting on Shubham: the `[CONFIRM]` lines** in `CONTENT-v3.md` (also marked `CONFIRM` in `site.ts`): the name "MACD Monitor" versus his "MACD crossover report"; the Countersign figure `120 → 1`; "started Nov 2026". Some may already have been settled in the v3.1 conversation: check the current file.
3. **Waiting on Shubham: his word to ship v3.** Then follow the shipping steps in section 7.
4. **His decision on the repository rename** and whether the site goes back to the root address.
5. Optional: the Bombay Decoded master session never corrected the pipeline wording. The wording came from its own master prompt, so this is low risk.
6. On the new laptop: bring `reference/` across (it is not in git), reinstall the skills under `~/.claude/skills/`, and move the project memory folder so it matches the new project path.

Questions I asked that were never answered: none to Shubham (I asked him nothing). To sessions: the Countersign and Bombay Decoded asks in 3.5.

---

## 10. Resume prompt

```
You are picking up Shubham Potdar's portfolio, version 3, after a laptop move.

Project: ~/Desktop/Portfolio (Astro 7 static site, branch v3). Read these first, in order:
1. CLAUDE.md (rules, versions, shipping steps, environment)
2. The handovers in the backup folder for the "Portfolio website planning" session (overall
   project), the "portfolio-build" session (how v3 was built), and this planning session
   (handovers/dec-rock-btm/fd6e681d-plan-portfolio-v3-fable-5-2.md)
3. PLAN-v3.md (start with the v3.1 banner at the top) and CONTENT-v3.md
4. reference/v3-request.md (his request in his own words), if reference/ was copied across

State when the backup was made (2026-12-17): v2 is live. v3 and v3.1 are built and committed
on branch v3 (head 770c811), not pushed and not shipped. Still owed by Shubham: two rap
videos with titles, his word on the [CONFIRM] lines, and his word to ship.

Rules: decide, don't ask about names, folders or defaults. Judge by how it feels in a real
browser at 1440 and 375 wide. Never push, publish or run scripts/publish.mjs until he says
"ship". Never edit versions/. No phone number anywhere; never commit reference/.
Before running git or python3, check `xcode-select -p`; otherwise use isogit and uv.

First steps: run `npm install`, `npm run build`, start the `site-preview` preview (port 4331),
scroll the whole page at desktop and phone widths, and run `isogit status .` and
`isogit log .` to confirm the state above. Then ask nothing: tell Shubham in two lines what
is ready and what he still owes, and wait for the rap videos or his word to ship.
```
