---
name: hosting-and-git-setup
description: "Where Shubham's three projects are hosted (GitHub Pages, Vercel) and how to commit/push/deploy on this Mac without Xcode git"
metadata:
  node_type: memory
  type: reference
  originSessionId: e168ddb9-9ce0-4da2-b670-2447cfa76e77
  modified: 2026-11-26T08:38:55.975Z
---

Set up 2026-11-26.

- **GitHub:** account `shubhampotdar`, signed in through the GitHub CLI (`gh`, in `~/.local/bin`). No Xcode Command Line Tools, so no real git: use `isogit` (`~/.local/bin`, isomorphic-git) — `isogit status|commit|push <dir>`. Commits use the noreply address `22751544+shubhampotdar@users.noreply.github.com`. Running `xcode-select --install` from Claude was blocked by the permission check; he can run it himself.
- **GitHub Actions jobs do not start**: his account has a billing lock (seen 2026-11-26). GitHub's own Pages publisher still works, so the portfolio is built locally and pushed to `gh-pages` by `node scripts/publish.mjs`.
- **Portfolio:** https://shubhampotdar.github.io, repo `shubhampotdar/shubhampotdar.github.io` (public). Old site at `/me` (repo `me`) left alone.
- **Countersign POC:** https://countersign-poc.vercel.app (project `countersign-demo`; demo resets when cold), private repo `countersign`; `poc/vercel/build.mjs` then `vercel deploy --prebuilt --prod`.

Related: [[portfolio-artifact-link]]
