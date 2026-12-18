# Handover: Portfolio website planning (parent of the portfolio v1/v2/v3 sessions)

Written 2026-12-17 ~10:40 IST by the session itself, from its own conversation and from the files as they are now.

## 1. Identity

- **Session title:** "Portfolio website planning" (auto-generated title)
- **Session id:** `local_47a5f9c5-1ec5-4af9-b141-817a326543e4` (Claude Code session `6b90407d-3bcd-45ec-9543-2626d57bf22c`)
- **Sidebar section:** "dec rock btm"
- **Model:** Opus 5.5
- **Working folder:** `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`)
- **Git branch checked out:** `v3` (`.git/HEAD` = `ref: refs/heads/v3`)
- **Role:** coordinator/parent. It planned v1, froze each released version, wrote `PLAN-v2.md`, reviewed every stage, made the phone artifacts, and started and steered the child sessions. Most code was written by the children.
- **Child sessions (all started by this one):**
  - `local_20e9e2de-989b-4c6f-ac2c-5ee8bbe95741` "Build the one-thread portfolio site" (name `portfolio-build`): built v1 and v2 and shipped v2. Idle.
  - `local_fd6e681d-c0d3-40bc-9da2-ffe379a2de0a` "Plan portfolio v3 (Fable 5.2)" (name `v3-plan`): wrote `PLAN-v3.md` and `CONTENT-v3.md`. Idle.
  - `local_378cd294-8dd6-4975-b1d6-882667f56dd7` "Build portfolio v3 (Opus 5.5)" (name `v3-build`): built v3 and v3.1. Idle, and has the deepest code context for v3.
  - `local_1d49013e-4d2f-47bb-bc40-e6f899361aed` "Review and refine portfolio v3 (Fable 5.2)" (name `v3-review`): only replied "ready". Shubham then said "No, let's not do Fable 5.2 review right now", so it never got a brief.
- **Other sessions this one talked to (not children):**
  - `local_bc9e1d2f-…` "GitHub-style PR workflow for knowledge work" (Countersign). Never replied.
  - `local_50422ed1-…` "MACD crossover report", folder `/Users/shubham/Desktop/MACD Monitor`. Sent screenshots.
  - `local_4a18d553-…` "[master] Bombay Decoded master (content)". Never replied.
  - "Multi-project GitHub and Vercel deployment" (`local_5ec88d28-…`), same folder, an earlier hosting setup session.
- **Remote Control:** turned on 2026-12-16 for this session and `portfolio-build`, at Shubham's request.

## 2. What this is about

Shubham Potdar's personal one-page portfolio, public at https://shubhampotdar.github.io. It's for recruiters and peers.

- **The concept.** Notion's clean look, and one thread that starts as his single-line portrait drawing and, as you scroll, unwinds down the side of the page and knits a small drawing for each career chapter:
  - Toku: a stablecoin;
  - Firstwork: a woven table;
  - Rippling: a laptop;
  - internships;
  - from v3: Countersign, MACD, reels, a mic.
- **Why it matters to him.** He loved v1 ("the final website is great. I love it"). He keeps pushing it to be classier and more impressive, and v3 adds his side projects, his Instagram page and his rap.
- **His bar.** How it *feels* in a real browser: smooth, seamless, crisp, minimal.

## 3. Full history

1. **2026-11-25, v1 planning.** He gave a photo, his résumé and notion.com as a style reference, and asked for planning here with the build in a separate Opus 5.5 extra-effort session. He then said: "Stop asking me for permissions. Just build it out. Stop asking and make decisions on your own. Don't wait on me for these stupid decisions." The folder became `~/Desktop/Portfolio`, and the Astro static site was built by `portfolio-build` from `PLAN.md` and `CONTENT.md`.
2. **Hosting (2026-11-26).**
   - The site is on GitHub Pages from repo `shubhampotdar/shubhampotdar.github.io`, branch `gh-pages`.
   - GitHub Actions jobs don't start (billing lock on his account), so the site is built locally and pushed by `node scripts/publish.mjs`.
   - There are no Xcode Command Line Tools, so `git` and `python3` are stubs that pop an install dialog. `isogit` (pure-JS git) is used instead.
3. **Phone viewing.** He asked for a Claude artifact so he can open the site on his phone. `scripts/artifact.mjs` makes a single self-contained HTML file. The v1 artifact is https://claude.ai/artifact/Vbn4HP7FJStnHpfppn42pz, which he made public.
4. **2026-12-08, v2.** He said: "Let's keep that one copy somewhere unaffected. Now let's iterate and make that even classier, with many more fun elements… leave this version unaffected because this one is already deployed."
   - v1 was frozen as tag `v1.0` and as a byte copy in `versions/v1/site`.
   - Branch `v2` was created. This session wrote `PLAN-v2.md`, and `portfolio-build` built stages A/B/C:
     - colour washes and the portrait disc;
     - a motion stage with a single rAF clock that sleeps at rest;
     - reactions per drawing;
     - the "Shubham" signature that folds into a paper plane;
     - night mode;
     - opt-in sound.
   - Problems fixed along the way:
     - a stall (a 0 ms frame gave NaN velocity), fixed with a guard and a 4 s safety valve;
     - the artifact bundling two copies of the sound module, so the bundle became one entry;
     - the plane reaction taking 4.9 ms, cut to about 2 ms by caching the path.
   - The private v2 artifact is https://claude.ai/artifact/3mfS2uHxfuaJWqYfKABgK6.
   - Before shipping, at his request `portfolio-build` removed pluck, pull-the-thread and sound, and added per-company figure tiles and a pinned company bar.
5. **2026-12-09, v2 shipped** at his word ("Ship v2"): `main` fast-forwarded to `v2` (`70344e7`), tag `v2.0`, `gh-pages` commit `7238ad9`.
6. **2026-12-16, Remote Control.** He asked to turn it on for this session and the sub-sessions; done through the app's switch. There's no `claude rc` command to run.
7. **2026-12-16, v3 request.** It's saved word for word in `~/Desktop/Portfolio/reference/v3-request.md`, 12 points:
   - shorter experience copy;
   - full-time jobs and internships clearly split;
   - the "Let's talk" signature moved mid-page, with "Scroll more to see what I'm working on";
   - the plane flying down into "Things I'm building right now" (Countersign, and the MACD crossover report, with "my father made ₹3 lakh in a single week using this monitor");
   - a Bombay Decoded section: Instagram page started Nov 2026, 8K followers in a month, an automated Claude pipeline flow, Reel Studio, top 3 reels at 500K+/100K/99.1K;
   - "Software engineer by day, rapper by night" with two 9:16 videos.

   He wanted Fable 5.2 high to plan, Opus 5.5 high to build, and the current version left untouched.
   - This session froze v2 as `versions/v2/site`, byte-identical to `gh-pages` `7238ad9`, and cut branch `v3` from `70344e7`.
   - `v3-plan`'s first turn ran on Opus because model changes apply from the next turn. The session was switched to Fable 5.2 and did a second planning pass (`d662628`).
   - `v3-build`'s first turn was stopped and re-sent so it would run at high effort. It built stages A–G (`3b32441` … `3ccfc95`).
   - He said "Keep working… you have all the permissions… Don't wait for any permissions from me or any decisions from me."
   - He asked to stop by about 04:00 IST (his credit limit reset at 04:30). Wind-down crons were set, but the build had already finished at 01:20.
8. **2026-12-17, Instagram.** He gave https://www.instagram.com/bombaydecoded_/. This session browsed it logged out and found 8,551 followers.
   - Top reels:
     - 514K "Why Churchgate?" (`DfSBhWnSFqN`);
     - 104K "Bombay went dry. Aunty didn't." (`Dfjvlo1yf3s`);
     - 99.1K "Nala Sopara / Vasai Road" (`DfTlXw4IrCz`).
   - Spares: 82.4K "Churchgate was not the last stop" (`Df4o-RiBs-l`) and 77.1K "Why is it called Dadar TT?" (`DgAQ8aGpBEJ`).
   - It saved the covers (Instagram's 360×640 grid thumbnails) and they went in as `bef1143`.
9. **He asked to see it.** It runs locally at http://localhost:4331, and the private v3 artifact https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58 was created. **He declined the Fable 5.2 review "right now".**
10. **2026-12-17, v3.1 round** (his words, summarized):
    - Toku: "I led the product unification and finished it in one month, after senior engineers with about twice my experience had tried and couldn't."
    - Every role's points re-picked from the résumé for "wow" impact.
    - The heading after "Scroll more…" becomes "What I'm working on right now", with less space above it.
    - Countersign: video plus more screenshots.
    - MACD: talk about NSE, F&O and the Nifty 500, and use the README GIF. The repo actually has no GIF, only four PNGs, so a fade-through loop of the four was made.
    - Content pipeline: the section was "too large", so it now opens with "I'm also building an automated content pipeline", with Bombay Decoded inside, a horizontal flowchart, Reel Studio in a line, and the top reels as a fan: the middle one biggest and in front, the two sides slanted and tucked behind.
    - He thought the reels were missing; they were lazy-loaded and small.

    `v3-build` committed `566727c`, `f4b8eac`, `37a4fe3` and `770c811`, and every check passes. To fit the tight middle, the plane's loop-the-loop was dropped (a plan fallback): it now arcs off the signature and dives. This session checked it at 1440 and updated the v3 artifact to version `1797483719-b373`.
11. **The repository rename.** On 2026-12-16 the repo was found renamed to `ShubhamPortfolio` (not by this session), so the root showed "Site not found". This session didn't touch it. As of 2026-12-17 ~10:40 IST the repo is named `shubhampotdar.github.io` again and https://shubhampotdar.github.io returns 200 with the v2 page (sha256 `fb2de70b…`). Who restored it: unverified. `CLAUDE.md` still has a paragraph about the rename that is now out of date.

**Rejected or changed options:**
- the boxes-and-arrows pipeline chart in v3 (too wide for phones), replaced by beads on the rail, and then in v3.1 a horizontal flowchart at his request;
- the reel mosaic, replaced by the fan;
- the plane's loop (removed in v3.1 for smoothness in the shorter middle);
- pluck, pull-the-thread and sound (removed in v2 at his request);
- upscaling the 360 px reel covers (rejected; shown at native size);
- the Fable review (declined by him for now).

## 4. Shubham's preferences and feedback

- "Stop asking me for permissions. Just build it out. Stop asking and make decisions on your own. Don't wait on me for these stupid decisions." Decide names, folders, tooling and defaults yourself, and mention the choice afterwards.
- "Keep working… you have all the permissions to do whatever. Don't wait for any permissions from me or any decisions from me."
- Still stop before anything that can't be undone or that publishes outside the machine. **Ship to the live site only when he says** (he said "Ship v2" for v2).
- **Keep every released version untouched:** "leave this version unaffected", "Leave whatever current version we have, don't change that. Make a copy of it, and then change that."
- The bar is feel: "smooth, seamless", "classier", "nice and amazing", "short, quick, crisp, and easy to understand". Less text. He reacts to too much empty space and to oversized sections.
- He wants impact-heavy copy ("make the person reading it be like, 'Wow, this is such a great developer'").
- He likes the signature/thread-to-name moment ("That was really nice").
- Model choices: plan with Fable 5.2 high, build with Opus 5.5 high, when he asks for sessions.
- He has a credit limit that resets at 04:30 IST; when he gives a stop time, honour it.
- **Privacy:**
  - no phone number anywhere in the site or the repo;
  - the résumé PDF in `reference/resume/` contains one: never ship, link or commit it;
  - don't put his name, email or résumé details into requests to outside services.
- Copy style in this project: plain words, no em dashes overuse, Notion-like restraint.

## 5. Current state (2026-12-17 ~10:40 IST)

- **Live:** v2.0. `main` = `origin/main` = `70344e7`, tag `v2.0`, `gh-pages` = `7238ad9`, served at https://shubhampotdar.github.io (200, sha256 `fb2de70bd7d17236…`).
- **Kept copies:**
  - v1: tag `v1.0` (`939417d`) plus `~/Desktop/Portfolio/versions/v1/site` (port 4330);
  - v2: tag `v2.0` plus `~/Desktop/Portfolio/versions/v2/site` (port 4332).
  - `versions/` is in `.git/info/exclude` (never committed). Never edit it.
- **Work in progress, local only:** branch `v3` at `770c811` (v3 plus v3.1), clean working tree, not pushed. Branch `v2` = `70344e7`.
- **Checks:** the full `node scripts/check.mjs` passed every key after v3.1.
  - JS 18,786 B gzipped (budget 19,456).
  - HTML 60,301 B gzipped against a 61,440 limit, very little headroom.
  - Perf peaks at 3.3 ms against a 4 ms bar.
- **What v3.1 has, top to bottom:**
  1. hero;
  2. shorter experience with the Toku standout line;
  3. internships as tagged cards;
  4. "Let's talk" mid-page with the signature and "Scroll more to see what I'm working on";
  5. the plane's flight down into "What I'm working on right now": Countersign (tour video plus three screenshot thumbnails) and MACD Monitor (NSE/F&O/Nifty 500 line, ₹3 lakh line, not-investment-advice line, a play-on-press loop of four dashboard shots);
  6. "I'm also building an automated content pipeline": Bombay Decoded stats (Nov 2026, 8K+), a horizontal five-step flowchart, a Reel Studio sentence, the reel fan (514K front, 104K and 99.1K tilted), and a link to @bombaydecoded_;
  7. "By night", with two rap video slots that are **placeholders** ("Video coming soon");
  8. footer, where the thread ends in a knot.
- **Phone artifact v3:** https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58, slug `d0b98930-d1b6-4d5e-bbb7-aca1d8ae5cbb`, live version `1797483719-b373` (build `770c811`), private (owner only).
- **Nothing is broken that this session knows of.** The `--ship` media check will refuse to publish while the rap slots are placeholders, unless `night.show` is switched off in `src/data/site.ts`.

## 6. Files and assets

All under `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`) unless stated.

**Notes and specs (sources):**
- `CLAUDE.md`: project notes for Claude (versions, ship procedure, privacy, environment). Its rename paragraph is out of date.
- `PLAN.md` (v1 spec), `PLAN-v2.md` (v2 spec), `PLAN-v3.md` (v3 spec: section 15 checks, section 16 stages, section 17 still owed, section 18 decisions).
- `CONTENT.md` (v1/v2 words) and `CONTENT-v3.md` (v3 words, with `[OWED]`/`[CONFIRM]` markers).
- `README.md`.

**Code (sources):**
- `src/`: the Astro site.
  - `src/data/site.ts` holds every v3 string, with `CONFIRM` and `OWED` comments and the show switches.
  - `src/thread/` is the thread engine (`drawings.ts`, `route.ts`, …).
  - `src/components/` includes `Night.astro`, `Media.astro` and `Points.astro`.
  - `src/styles/base.css`.
  - `src/pages/drawings.astro` is a contact sheet of the drawings.
- `scripts/`:
  - `check.mjs` (all acceptance checks; `--only=<key>`, `--ship`);
  - `publish.mjs` (builds and pushes `dist` to `gh-pages`; refuses unless HEAD is `main`);
  - `artifact.mjs` (makes `artifact/portfolio.html`);
  - `media.mjs` (`node scripts/media.mjs <file> <slot>` swaps a real file into a slot);
  - `placeholders.mjs`, `slots.mjs`, `serve-static.mjs`, `film.mjs`, `slices.mjs`, `shoot.mjs`, `soak.mjs`, `og.mjs`, `favicon.mjs`, and others.
- `.claude/launch.json`: preview configs `site-dev` (4321), `site-preview` (4331), `site-v1` (4330), `site-v2` (4332), `thread-spike` (4174).

**Media:**
- `public/v3/`:
  - `media.json` is the record of which slots are real;
  - `building/`: `countersign.mp4/.webp`, `cs-diff.webp`, `cs-formula.webp`, `cs-request.webp`, `macd.mp4`, `macd.webp`;
  - `decoded/reel-1..3.webp`: the real covers;
  - `night/rap-1.webp`, `rap-2.webp`: placeholder posters.
- `reference/` is **git-ignored**:
  - `v3-request.md`: his v3 request word for word;
  - `resume/`: the résumé PDF. **It has a phone number: never ship or commit it.**
  - `portrait/`: the source photo and drawing;
  - `v3-assets/building/`: raw Countersign GIFs and PNGs, raw MACD PNGs, `macd-repo`;
  - `v3-assets/decoded/top-reels/`: five reel covers plus a `README.md` with views, links and captions;
  - `v3-assets/decoded/aunty-1.jpg`;
  - `v3-assets/night/`: empty, waiting for the rap videos.

**Generated outputs:**
- `dist/`: the build;
- `artifact/portfolio.html`: the phone copy, about 1.3 MB;
- `checks/`: screenshots, film strips and `report.json` (`checks/v3`, `checks/v3.1`, `checks/accept`, `d-*.png` contact images);
- `versions/v1/site` and `versions/v2/site`: frozen builds, each with a `README.md`.

**Outside the folder:**
- Claude memory: `/Users/shubham/.claude/projects/-Users-shubham-Desktop-Portfolio/memory/` (`MEMORY.md`, `v1-frozen-v2-branch.md` = "Portfolio versions", `portfolio-artifact-link.md`, `hosting-and-git-setup.md`, `astro7-servers-detach.md`).
- MACD project: `/Users/shubham/Desktop/MACD Monitor`.
- The skills `reel-studio`, `decoded-house-style` and `bombay-decoded-growth` (in `~/.claude/skills/`, unverified exact path) describe the Bombay Decoded pipeline.

## 7. How to run, build, check and ship

**Tools:**
- Node 22 at `~/.local/node/bin/node`, plus npm;
- `isogit` and `gh` in `~/.local/bin` (`gh` is signed in as `shubhampotdar`; the token lives in the gh CLI's login);
- `uv` in `~/.local/bin` for Python.

**Gotchas:**
- On the old Mac there was no Homebrew and `ffmpeg` was not on PATH (the build session found its own way to convert media; how is unverified).
- **Without Xcode Command Line Tools, never run `git` or `python3`**: they pop an install dialog. Check with `xcode-select -p`. On a new laptop with real git, the repo is an ordinary git repo and real git can take over.
- `isogit` has no checkout or merge, so move refs by writing `.git/HEAD` and `.git/refs/heads/*` directly, or with isomorphic-git from `~/.local/opt/isogit/node_modules/isomorphic-git`.
- Astro 7 `astro preview` and `astro dev` daemonize without a TTY. Stop them with `npx astro dev stop`, or by PID.
- Never use Bash to start servers in the desktop app: use the preview tool with the launch configs.

**Commands (in `~/Desktop/Portfolio`):**
- Install: `npm install`.
- Build: `npm run build` (runs `astro check` then `astro build`).
- Preview v3: `npm run preview` → http://localhost:4331.
- Frozen copies: `node scripts/serve-static.mjs versions/v1/site 4330` and `node scripts/serve-static.mjs versions/v2/site 4332`.
- Checks: `node scripts/check.mjs` (full run, about 15–20 minutes, uses `playwright-core`), `node scripts/check.mjs --only=content,words,media`, and `node scripts/check.mjs --only=media --ship` (refuses while placeholders remain).
- Commit: `isogit status .`, then `isogit commit . "message"`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Swap in a real asset: `node scripts/media.mjs <file> <slot>` (slots `rap-1`, `rap-2`, …), then fill the matching `OWED` fields in `src/data/site.ts`.
- Phone copy: `npm run build && node scripts/artifact.mjs`, then republish `artifact/portfolio.html` to the v3 artifact slug with its current version as `base_version`. **Never republish the v1 or v2 artifacts.**

**Ship v3, only when Shubham says so:**
1. Run the full check, including `--ship`.
2. Fast-forward `main` to `v3`: write `v3`'s sha into `.git/refs/heads/main`. It's a fast-forward because `v3` descends from `70344e7`.
3. Point `.git/HEAD` at `ref: refs/heads/main`.
4. Run `node scripts/publish.mjs`.
5. Push `main` and a new tag (e.g. `v3.0`) with `isogit push .` / isomorphic-git.
6. Point `.git/HEAD` back at `refs/heads/v3`.
7. Before shipping, freeze the current live version into `versions/` the same way v1 and v2 were done.
8. Update `CLAUDE.md` and the memory notes.

## 8. External accounts and links

- GitHub account `shubhampotdar`. Portfolio repo https://github.com/shubhampotdar/shubhampotdar.github.io (public; `main` = source, `gh-pages` = live build). It was briefly renamed to `ShubhamPortfolio` on 2026-12-16 and is back to the original name now.
- Live site: https://shubhampotdar.github.io
- Claude artifacts (phone copies):
  - v1 (public, frozen; never republish): https://claude.ai/artifact/Vbn4HP7FJStnHpfppn42pz
  - v2 (private; leave alone): https://claude.ai/artifact/3mfS2uHxfuaJWqYfKABgK6 (slug `166eb000-f901-4f19-897f-8870113ec5f5`)
  - v3 (private; refresh for v3 work): https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58 (slug `d0b98930-d1b6-4d5e-bbb7-aca1d8ae5cbb`, version `1797483719-b373`)
- Countersign: public repo `shubhampotdar/countersign`, live demo https://countersign-poc.vercel.app.
- MACD Monitor: public repo https://github.com/shubhampotdar/fno-macd-monitor (README images in `docs/images/`, no GIF).
- Instagram: https://www.instagram.com/bombaydecoded_/ (8,551 followers on 17 Dec 2026). Reel links are in `reference/v3-assets/decoded/top-reels/README.md`.
- LinkedIn https://www.linkedin.com/in/shubhampotdar, GitHub https://github.com/shubhampotdar (both linked on the site).

## 9. Open items and next steps (priority order)

1. **Rap videos (owed by Shubham):** two 9:16 videos, their titles, and optionally his artist name. Put the raw files in `reference/v3-assets/night/`, then convert them to web-friendly MP4 with posters and swap them in with `media.mjs` into `rap-1` and `rap-2`. Fill the `OWED` fields in `site.ts`. Until then the slots show "Video coming soon".
2. **Three `[CONFIRM]` lines for Shubham:**
   - the name "MACD Monitor" (he calls it "the MACD crossover report");
   - Countersign's headline figure "120 → 1";
   - "started Nov 2026" (the page notes showed about 6.3K followers on 11 Nov 2026, so it may have started earlier).
3. **A better Countersign video or a real MACD GIF:** he offered to send these separately. Swap them in if they arrive.
4. **Fable 5.2 review and refinement of v3:** he asked for it, then said "not right now". The `v3-review` session exists, idle, with no brief. Run it only when he asks again.
5. **Phone-width hand check of v3.1:** checks pass at 375 and this session looked at 1440. A manual scroll on a phone width is still worth doing.
6. **HTML budget:** 60.3 KB of 61.4 KB gzipped. Trim before adding more copy.
7. **Ship v3** when he says (section 7), after items 1–2 or with `night.show` off.
8. **`CLAUDE.md` tidy-up:** remove or update the now-stale repo-rename paragraph.

## 10. Resume prompt

```
You are continuing Shubham Potdar's portfolio site (Astro, one-thread concept) in ~/Desktop/Portfolio.
First read, in order:
  1. ~/Desktop/Claude Backup 2026-12-17/handovers/dec-rock-btm/47a5f9c5-portfolio-website-planning.md (this handover)
  2. ~/Desktop/Portfolio/CLAUDE.md
  3. ~/Desktop/Portfolio/PLAN-v3.md (sections 11, 15, 16, 17) and CONTENT-v3.md
  4. ~/Desktop/Portfolio/reference/v3-request.md (his own words)
State: v2 is live (main/tag v2.0/gh-pages); v3 + v3.1 are committed on branch v3 (770c811), local only, all checks passing.
v1 and v2 are frozen in versions/ and must never be edited.
Rules: decide, don't ask him about small things; never push, publish or ship unless he says "ship";
no phone number anywhere; never commit the résumé PDF; if Xcode CLT is missing, don't run git or python3 (use isogit, uv).
Next: check `isogit status .` and that `npm run build && npm run preview` serves v3 at http://localhost:4331.
Then ask nothing: wait for his rap videos / confirmations, or do whatever he asks next on branch v3,
keep `node scripts/check.mjs` passing, and refresh the private v3 phone artifact (slug d0b98930-d1b6-4d5e-bbb7-aca1d8ae5cbb) after changes.
```
