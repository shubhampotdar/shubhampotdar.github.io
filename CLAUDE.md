# Portfolio: working notes for Claude

Shubham Potdar's one-page portfolio. Notion's look, and one thread that starts as his line-drawn portrait and, as you scroll, unwinds down the side of the page and knits itself into a small drawing for each chapter of his career. `PLAN.md` is the build spec. `CONTENT.md` is every word on the page.

## How to work here

- **Decide, don't ask.** Shubham has said plainly that he does not want to be asked about folders, names, tooling, defaults or similar choices, and does not want to approve steps along the way. Pick the option that makes the site better, carry on, and mention the choice in your report. Stop for him only before something that cannot be undone or that publishes or sends anything outside this machine.
- **The bar is how it feels.** Smooth, seamless, crisp, minimal. Judge it in a real browser by scrolling it at desktop and phone widths, not from the code.
- The site is public at https://shubhampotdar.github.io, from the public repository `shubhampotdar/shubhampotdar.github.io`. `main` is the source; the live site is the `gh-pages` branch, written by `node scripts/publish.mjs` (builds here: GitHub Actions jobs are blocked on his account by a billing lock). Publishing is outward-facing: run it only for finished, checked work.

## Versions: v3 is live, v1 and v2 are kept

- **v3.0 is the live site** (shipped 2026-12-18 at Shubham's word, as is, no full check). On 2026-12-18 the two rap videos went in (slots rap-1, rap-2, no titles yet), the Countersign explainer, autoplaying loops, the Instagram embed, and the thread now ends by writing "ciao" over his LinkedIn and GitHub handles (`ciao` in `src/thread/drawings.ts`): `main` = `v3` = tag `v3.0`, published to `gh-pages` with `node scripts/publish.mjs --as-is`. v2.0 was live from 2026-12-09.
- **Kept copies:** v1 is tag `v1.0` plus `versions/v1/site` (http://localhost:4330, launch config `site-v1`); v2 is tag `v2.0` plus `versions/v2/site` (http://localhost:4332, launch config `site-v2`). Never edit or rebuild `versions/`, and never republish the v1 or v2 Claude artifacts.
- **Work happens on branch `v3`** (cut from `v2` at `70344e7`), the branch this folder is checked out on, so the live site never changes by accident. Branch `v2` stays where it is. Commit with `isogit commit . "message"`; the preview is http://localhost:4331 (`npm run preview`), and `node scripts/check.mjs` defaults to it. Nothing is published (and `main` does not move) until he says to ship; branch `v3` itself is pushed as a backup. Shipping: run the full check, move `main` forward to `v3` (a fast-forward), point `.git/HEAD` at `main`, run `node scripts/publish.mjs` (it refuses off `main`), push `main` and a new tag, then point `.git/HEAD` back at `v3`.
- `PLAN-v3.md` is the spec for v3, `CONTENT-v3.md` its words. `PLAN-v2.md` and `PLAN.md` are the specs it builds on.
- **v3 status (2026-12-17):** stages A to G are built and committed on `v3`; the full check passes. Not shipped. The three reel covers, titles and links went in on 2026-12-17 (pulled from his Instagram page, 360×640 grid covers, never enlarged). Still owed by Shubham: the two rap videos with their titles (and optionally his artist name), and his word on the `[CONFIRM]` lines in `CONTENT-v3.md` (also marked `CONFIRM` in `site.ts`). Pictures and videos go in with `node scripts/media.mjs <file> <slot>` (no code changes; `public/v3/media.json` records what is real). `publish.mjs` now runs `check.mjs --only=media --ship` first and refuses while a shown slot is a placeholder, a video is owed or the page says OWED, so the preview must be running when publishing; to ship early, switch `night.show` off in `site.ts`.
- **v3.1 (2026-12-17):** on top of v3, at Shubham's word: Experience re-picked for impact with a Toku standout line; "What I'm working on right now" follows the hint closely (the plane no longer loops); Countersign screenshot strip; MACD Monitor NSE copy and a dashboard tour loop; the Bombay Decoded section is now a compact content-pipeline row with a flowchart and a fan of the top reels. Committed on `v3`, not shipped.
- The full `node scripts/check.mjs` takes about 20 minutes. Never rebuild `dist/` while a check is running.
- Repository name: briefly renamed to `ShubhamPortfolio` on 2026-12-16, it was back to `shubhampotdar/shubhampotdar.github.io` by 2026-12-17 and the root address serves v2 again. Do not rename the repository or change Pages settings without his word.
- Branch `v3` is also on GitHub (`origin/v3`) as a backup, pushed 2026-12-18 at his word; it does not change the live site. Keep pushing it after commits (`isogit push . v3`).
- `docs/context/` holds the session handovers, a copy of Claude's memory notes and his v3 request in his own words: read `docs/context/README.md` when picking this work up on a new machine. `source-assets/v3/` holds the raw screenshots, GIFs and reel covers the v3 media came from.

## Privacy

- No phone number anywhere in the site or the repository. The résumé PDF in `reference/resume/` carries one: it is git-ignored and must never be shipped, linked or committed.
- Do not put his name, email or résumé details into requests to outside services.

## Environment

- Node 22 and npm are installed. There is no Homebrew.
- Do not run `python3` or `git` unless `xcode-select -p` succeeds. Without Xcode Command Line Tools both are system stubs that pop an install dialog on his screen. Python is available through `uv` (see `PLAN.md` section 14).
- Until the Command Line Tools are installed, use `isogit` (in `~/.local/bin`, a pure-JavaScript git): `isogit status .`, `isogit commit . "message"`, `isogit push .`. It pushes with the GitHub CLI's login (`gh`, signed in as shubhampotdar). The repository is an ordinary git repository, so real git takes over once installed.
