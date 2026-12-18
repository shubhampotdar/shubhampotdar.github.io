# Handover: "Review and refine portfolio v3 (Fable 5.2)"

Written 2026-12-17 by the session itself, from its own conversation and from looking at the files at that moment.

**The one thing to know first: this session never did any work.** It was started by another session, told to say "ready" and wait for its real brief, and the brief never arrived. The only other message it received was the request to write this handover. Everything below about the project's state is what I read from the files while writing this, not something this session did or decided. The parent session's handover is the authority on the project as a whole.

## 1. Identity

- **Session title:** Review and refine portfolio v3 (Fable 5.2) (taken from the handover file name I was given; unverified beyond that).
- **Session id:** begins `1d49013e` (from the handover file name). Its full `local_…` id is unverified: I was never shown it.
- **Sidebar section:** "dec rock btm".
- **Parent session:** `local_47a5f9c5-1ec5-4af9-b141-817a326543e4` (it started this one; its title is unverified).
- **Sibling sessions in the same family** (all idle when I looked): `portfolio-build` = `local_20e9e2de-989b-4c6f-ac2c-5ee8bbe95741`, `v3-plan` = `local_fd6e681d-c0d3-40bc-9da2-ffe379a2de0a`, `v3-build` = `local_378cd294-8dd6-4975-b1d6-882667f56dd7`.
- **Child sessions:** none. This session started none.
- **The session that asked for this handover:** "Session backup for laptop migration", `local_2d09d914-360f-4cfe-b0e1-c111ce05621c`.
- **Working folder:** `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`).
- **Git branch:** `v3`.
- **Model:** started on Opus 5.5, then switched to Fable 5.2 (`claude-fable-5-2`) before the brief was due. The parent said it would also set effort to high; whether that happened is unverified.

## 2. What this is about

Shubham Potdar's one-page portfolio, an Astro site. It has Notion's look and one thread that starts as his line-drawn portrait and unwinds down the page as you scroll, knitting itself into a small drawing for each chapter of his career. v2 is the live site; v3 is being made on branch `v3` and is not shipped.

This session's intended job, in the parent's words: "review and refine v3 of Shubham's portfolio". That one sentence is all I was told. What to review, against what bar, and what to change were to come in the full brief, which never came.

Why it matters to him: it is his public face (https://shubhampotdar.github.io per the project notes), and the stated bar is how it feels in a real browser: "Smooth, seamless, crisp, minimal."

## 3. Full history

1. The parent session started this one with a setup-only task: reply "ready", read nothing, run nothing, and wait for the real brief, which would follow once the model was Fable 5.2 at high effort. I replied "ready".
2. The model was switched to `claude-fable-5-2`.
3. Instead of the brief, the backup session's request arrived. I read `HANDOVER-INSTRUCTIONS.md`, looked at the repository state without changing anything (branch refs, `isogit status`, `isogit log`, a folder listing, the shared notes folder listing, `.claude/launch.json`, `package.json` scripts), and wrote this file.

No decisions were made, no options were weighed or rejected, no files in the project were edited, nothing was committed, pushed or published by this session.

## 4. Shubham's preferences and feedback

He said nothing to this session directly. What I know comes from the project's `CLAUDE.md` (`/Users/shubham/Desktop/Portfolio/CLAUDE.md`), which the new Claude must read in full. The parts that govern a review-and-refine job:

- **"Decide, don't ask."** He does not want to be asked about folders, names, tooling, defaults or similar, and does not want to approve steps along the way. Pick what makes the site better, carry on, mention the choice in the report. Stop for him only before something that cannot be undone or that publishes or sends anything outside the machine.
- **"The bar is how it feels."** Smooth, seamless, crisp, minimal. Judge it in a real browser by scrolling at desktop and phone widths, not from the code.
- Publishing is outward-facing: only for finished, checked work, and only at his word ("Nothing is pushed or published until he says to ship").
- Never edit or rebuild `versions/`; never republish the v1 or v2 Claude artifacts.
- Privacy: no phone number anywhere in the site or repository. The résumé PDF in `reference/resume/` carries one; it is git-ignored and must never be shipped, linked or committed. Do not put his name, email or résumé details into requests to outside services.
- Pictures are never enlarged (the reel covers went in at their native 360×640).
- Do not rename the GitHub repository or change Pages settings without his word.

## 5. Current state

Read from the files on 2026-12-17; I did not open the site in a browser or run the check, so "works" is unverified by me.

- `.git/HEAD` points at `refs/heads/v3`.
- `v3` is at `770c8112ec73d664ce1c2fc65770f501bf786998`. Working tree clean (`isogit status .`: 0 new, 0 changed, 0 deleted).
- `main` and `v2` are both at `70344e75442192bb602f6022d81c3cc6b9418fcd`. Tags present: `v1.0`, `v2.0`.
- Live site: v2.0, per `CLAUDE.md`. v3 is local only.
- Latest commits on `v3`, newest first:
  - `770c811` 2026-12-17 05:01, v3.1: checks for the sideways flowchart and the leaning reel cards
  - `37a4fe3` 2026-12-17 04:44, v3.1: the content pipeline, much smaller, with the top reels as a fan
  - `f4b8eac` 2026-12-17 04:38, v3.1: Countersign's screenshots, MACD Monitor's NSE story and dashboard tour
  - `566727c` 2026-12-17 04:34, v3.1: Experience hits harder; a tight middle
  - `bef1143` 2026-12-16 19:52, v3: the real Bombay Decoded reel covers
  - `3ccfc95` 2026-12-16 19:37, v3 stage G: polish and full check
  - `85bdeb5`, `593caab`, `70912de`, `70294a6`: stages F, E, D, C
- **Note a gap:** `CLAUDE.md` describes v3 as stages A to G plus the reel covers. The four "v3.1" commits are newer than that description and were made by some other session. I do not know what feedback led to them or whether the full check has been run since; ask the parent's handover, not this one.
- Per `CLAUDE.md`, still owed by Shubham: the two rap videos with their titles (optionally his artist name), and his word on the `[CONFIRM]` lines in `CONTENT-v3.md` (also marked `CONFIRM` in `site.ts`).
- Half-done or broken by this session: nothing, because it did nothing.

## 6. Files and assets

All under `/Users/shubham/Desktop/Portfolio` (`~/Desktop/Portfolio`) unless said otherwise. Descriptions come from `CLAUDE.md` and the folder listing; I did not open most of these.

- `CLAUDE.md`: working notes and rules. Read first.
- `PLAN-v3.md` (about 44 KB): the v3 spec. `CONTENT-v3.md`: v3's words, including `[CONFIRM]` lines.
- `PLAN-v2.md`, `PLAN.md`, `CONTENT.md`: the earlier specs and words v3 builds on.
- `README.md`.
- `src/`: the Astro source (`site.ts` lives somewhere inside; exact path unverified).
- `public/`, including `public/v3/media.json`, which records which media slots hold real files.
- `scripts/`: `check.mjs`, `publish.mjs`, `media.mjs`, `artifact.mjs`, `serve-static.mjs`, `film.mjs`, `shoot.mjs`, `slots.mjs`, `placeholders.mjs`, `og.mjs`, `favicon.mjs`, `clips.mjs`, `sheet.mjs`, `slices.mjs`, `soak.mjs`, `stations.mjs`, `strip.mjs`, `wash-sheet.mjs`, `hero-compare.mjs`, `portrait-film.mjs`.
- `checks/`: output of the check script (generated; unverified).
- `dist/`: the build (generated).
- `versions/v1/site`, `versions/v2/site`: frozen copies. Never edit or rebuild.
- `reference/`: source material, including `reference/resume/` (git-ignored, has a phone number, never ship).
- `artifact/`, `spike/`, `tools/`: purpose not checked by me.
- `.claude/launch.json`: preview launch configs (see section 7).
- Shared notes folder for this family of sessions, outside the repository: `/Users/shubham/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-1ec5-4af9-b141-817a326543e4` (`~/Library/Application Support/Claude/side-session-notes/local_47a5f9c5-1ec5-4af9-b141-817a326543e4`). It holds `build-session-notes.md`, `v2-shipped.md` and `v3-plan-notes.md`. I listed them but did not read them. This session left no note there.
- Claude's memory for this project: `/Users/shubham/.claude/projects/-Users-shubham-Desktop-Portfolio/memory/` (`~/.claude/projects/-Users-shubham-Desktop-Portfolio/memory/`), index `MEMORY.md`, with notes on Astro 7 servers detaching, hosting and git setup, the artifact links, the versions, and where ffmpeg lives. The folder name encodes the old path, so it may need moving if the home folder name changes.
- This backup: `/Users/shubham/Desktop/Claude Backup 2026-12-17/` (`~/Desktop/Claude Backup 2026-12-17/`).

## 7. How to run / build / check / ship

From `CLAUDE.md`, `package.json` and `.claude/launch.json`; none of it was run by this session.

- Node 22 and npm. No Homebrew.
- **Do not run `git` or `python3` unless `xcode-select -p` succeeds**: without the Command Line Tools they are stubs that pop an install dialog. Use `isogit` (`~/.local/bin`, pure-JavaScript git): `isogit status .`, `isogit log .`, `isogit commit . "message"`, `isogit push .`. It pushes with the `gh` CLI's login. Python is through `uv`. On the new laptop, `isogit` and the `gh` login will need setting up again (unverified how `isogit` was installed).
- Build: `npm run build` (`astro check` then `astro build`). Never rebuild `dist/` while a check is running.
- Preview of v3: `npm run preview`, http://localhost:4331, launch config `site-preview`. Dev: `npm run dev`, port 4321, launch config `site-dev`.
- Kept copies: `site-v1` at http://localhost:4330, `site-v2` at http://localhost:4332 (both `node scripts/serve-static.mjs versions/<v>/site <port>`). `thread-spike` on 4174.
- Astro 7's `astro dev` / `astro preview` detach without a TTY; stop them with `npx astro dev stop` (from the memory index).
- Check: `node scripts/check.mjs` (defaults to the 4331 preview; full run about 20 minutes, so run it in the background). `--only=media --ship` is the media gate.
- Media: `node scripts/media.mjs <file> <slot>`.
- ffmpeg is not on PATH; one ships inside the reel-studio skill's `node_modules` (from the memory index; exact path in `ffmpeg-location.md` there).
- Ship, only at Shubham's word: run the full check; fast-forward `main` to `v3`; point `.git/HEAD` at `main`; run `node scripts/publish.mjs` (refuses off `main`, needs the preview running, refuses while a shown slot is a placeholder, a video is owed or the page says OWED; to ship early switch `night.show` off in `site.ts`); push `main` and a new tag; point `.git/HEAD` back at `v3`. GitHub Actions is blocked on his account by a billing lock, which is why the build is local.

## 8. External accounts and links

- GitHub: signed in through the `gh` CLI as `shubhampotdar`. Repository renamed on 2026-12-16 to `shubhampotdar/ShubhamPortfolio`; `.git/config` still uses the old name `shubhampotdar/shubhampotdar.github.io` (GitHub redirects pushes).
- Live site address in the notes: https://shubhampotdar.github.io. The rename moves the Pages address off the root; the current live address is unverified, and whether to go back to the root is Shubham's call.
- Claude artifact copies of v1 and v2 exist for phone viewing (links are in the memory note `portfolio-artifact-link.md`; I did not read it). Never republish them.
- Instagram: Bombay Decoded, `@bombaydecoded_`, the source of the three reel covers.
- This session published, pushed and sent nothing.

## 9. Open items / next steps

1. **The brief for this session was never delivered.** The review-and-refine pass on v3 has not started. The parent's handover should say what it meant to ask for; if it does not, the job as stated is: review v3 in a real browser at desktop and phone widths against "smooth, seamless, crisp, minimal", and refine.
2. Find out from the parent's handover what the "v3.1" commits answered and whether the full check has passed since `770c811`.
3. Waiting on Shubham: the two rap videos and their titles (optionally his artist name); his word on the `[CONFIRM]` lines in `CONTENT-v3.md`; his word to ship; his call on the repository name and Pages address.
4. Not asked of him by this session: nothing.

## 10. Resume prompt

```
You are picking up Shubham Potdar's portfolio on a new laptop. The project is at
~/Desktop/Portfolio (an Astro site), on branch v3, last commit 770c811. v2 is the live
site; v3 is local and not shipped.

Read, in this order:
1. ~/Desktop/Portfolio/CLAUDE.md (rules: decide, don't ask; judge by feel in a real
   browser; never run git or python3 without Xcode Command Line Tools, use isogit;
   nothing is pushed or published without his word).
2. In ~/Desktop/Claude Backup 2026-12-17/handovers/dec-rock-btm/, the parent session's
   handover for the portfolio, then 1d49013e-review-and-refine-portfolio-v3-fable-5-2.md.
3. ~/Desktop/Portfolio/PLAN-v3.md and CONTENT-v3.md.

The "review and refine v3" session was set up but never received its brief and did no
work. Take the brief from the parent's handover. If it gives none: start the preview
(launch config site-preview, http://localhost:4331), scroll the whole page at desktop
and phone widths, list what is not yet smooth, seamless, crisp and minimal, fix it on
branch v3, run node scripts/check.mjs in the background (about 20 minutes; do not
rebuild dist/ while it runs), and commit with isogit commit . "message". Do not push,
publish or ship. Report what you changed and what Shubham still owes (two rap videos
with titles, the [CONFIRM] lines in CONTENT-v3.md).
```
