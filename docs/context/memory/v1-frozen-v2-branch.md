---
name: v1-frozen-v2-branch
description: "Portfolio v2 is live since 2026-12-09 (main, tag v2.0, gh-pages); v1 and v2 kept as tags + versions/; v3 built on branch v3 (stages A-G done 2026-12-17), waiting on owed media and his word to ship"
metadata:
  type: project
---

On 2026-12-08 Shubham asked for a second, "even classier" version of the portfolio, as long as the live v1 stayed untouched until he decided. On 2026-12-09 he said "let's replace the current version with this one", and v2 was shipped. On 2026-12-16 he asked for v3 the same way: keep the current version untouched, copy it, change the copy.

- **v2.0, live:** `main` (= `origin/main`, `70344e7`), tag `v2.0`, `gh-pages` commit `7238ad9`. Colour washes, a thread that sways and plays on its own, the "Shubham" signature and paper plane, night mode, per-company figure tiles and a pinned company bar. Pluck, pull-the-thread and sound were removed at his request.
- **Kept copies:** tag `v1.0` + `versions/v1/site` (port 4330); tag `v2.0` + `versions/v2/site` (port 4332, byte-identical to gh-pages `7238ad9`). `versions/` is hidden from git via `.git/info/exclude`. Never edit them.
- **v3 work is on branch `v3`**, which the folder is checked out on; preview on port 4331. Spec `PLAN-v3.md`. v3 adds short experience copy, a clear split between jobs and internships, a "what I'm building" section (Countersign PR workflow, MACD crossover report), a Bombay Decoded section (automated reel pipeline, top 3 reels, 8K followers in a month) and a rapper section with two reel-format videos.
- **2026-12-17:** v3 stages A to G built and committed on `v3` (not pushed, not published). Reel covers, titles and links went in the same day (from his Instagram page). Waiting on Shubham for: two rap videos + titles, and the `[CONFIRM]` lines (MACD Monitor name, `120 → 1`, "started Nov 2026"). Media goes in with `node scripts/media.mjs <file> <slot>`; `publish.mjs` refuses while placeholders show.
- **2026-12-16:** the GitHub repository was found renamed to `ShubhamPortfolio`, so the root address showed "Site not found". The rename wasn't done in this session. Restoring it is his call.

**Why:** he wants the live site to change only when he says so.

**How to apply:** commit on `v3`, never publish unasked. To ship when he says: run the full check, fast-forward `main` to `v3`, point `.git/HEAD` at `main`, run `node scripts/publish.mjs` (refuses off `main`), push `main` and a new tag, then point HEAD back at `v3`. isogit has no checkout or merge, so do the ref moves with isomorphic-git directly. Phone artifacts ([[portfolio-artifact-link]]) are separate copies. Related: [[hosting-and-git-setup]].

- **2026-12-18:** at his word, branch `v3` is pushed to GitHub as a backup (`origin/v3`; the live site is unchanged), and `docs/context/` in the repo holds the handovers, a copy of these memory notes and his v3 request. The repository name is back to `shubhampotdar.github.io`.
- **2026-12-18: v3.0 shipped** at his word, "publish as is": no full check, rapper section live with "Video coming soon" placeholders. `main` = `v3` = tag `v3.0`; published with the new `publish.mjs --as-is` (skips the placeholder check). Next: when the rap videos arrive, `node scripts/media.mjs <file> rap-1|rap-2`, add titles in `site.ts`, republish from `main`.
- **2026-12-18 later:** rap videos in (rap-1 = the 10:18 WhatsApp video, rap-2 = the 9:57 one); thread ends writing "ciao" (dots the i on the way in) above LinkedIn/GitHub handles; Countersign explainer + autoplay loops + Instagram embed. All published.
