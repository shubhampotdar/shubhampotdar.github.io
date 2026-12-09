# Portfolio: working notes for Claude

Shubham Potdar's one-page portfolio. Notion's look, and one thread that starts as his line-drawn portrait and, as you scroll, unwinds down the side of the page and knits itself into a small drawing for each chapter of his career. `PLAN.md` is the build spec. `CONTENT.md` is every word on the page.

## How to work here

- **Decide, don't ask.** Shubham has said plainly that he does not want to be asked about folders, names, tooling, defaults or similar choices, and does not want to approve steps along the way. Pick the option that makes the site better, carry on, and mention the choice in your report. Stop for him only before something that cannot be undone or that publishes or sends anything outside this machine.
- **The bar is how it feels.** Smooth, seamless, crisp, minimal. Judge it in a real browser by scrolling it at desktop and phone widths, not from the code.
- The site is public at https://shubhampotdar.github.io, from the public repository `shubhampotdar/shubhampotdar.github.io`. `main` is the source; the live site is the `gh-pages` branch, written by `node scripts/publish.mjs` (builds here: GitHub Actions jobs are blocked on his account by a billing lock). Publishing is outward-facing: run it only for finished, checked work.

## Versions: v2 is live, v1 is kept

- **v2.0 is the live site** (shipped 2026-12-09 at Shubham's word): `main` (same as `origin/main`), tag `v2.0`, and the `gh-pages` branch on GitHub.
- **v1.0 is kept, not live:** tag `v1.0` and a frozen built copy in `versions/v1/site`, served at http://localhost:4330 (`node scripts/serve-static.mjs versions/v1/site 4330`). Never edit or rebuild `versions/`, and never republish the v1 Claude artifact.
- **Work happens on branch `v2`**, the branch this folder is checked out on, so the live site never changes by accident. Commit there with `isogit commit . "message"`; its preview is http://localhost:4331 (`npm run preview`), and `node scripts/check.mjs` defaults to it. Nothing is pushed or published until he says to ship. Shipping: run the full check, move `main` forward to `v2` (a fast-forward), point `.git/HEAD` at `main`, run `node scripts/publish.mjs` (it refuses off `main`), push `main` and a new tag, then point `.git/HEAD` back at `v2`.
- `PLAN-v2.md` is the spec for v2. `PLAN.md` is the v1 spec it builds on.

## Privacy

- No phone number anywhere in the site or the repository. The résumé PDF in `reference/resume/` carries one: it is git-ignored and must never be shipped, linked or committed.
- Do not put his name, email or résumé details into requests to outside services.

## Environment

- Node 22 and npm are installed. There is no Homebrew.
- Do not run `python3` or `git` unless `xcode-select -p` succeeds. Without Xcode Command Line Tools both are system stubs that pop an install dialog on his screen. Python is available through `uv` (see `PLAN.md` section 14).
- Until the Command Line Tools are installed, use `isogit` (in `~/.local/bin`, a pure-JavaScript git): `isogit status .`, `isogit commit . "message"`, `isogit push .`. It pushes with the GitHub CLI's login (`gh`, signed in as shubhampotdar). The repository is an ordinary git repository, so real git takes over once installed.
