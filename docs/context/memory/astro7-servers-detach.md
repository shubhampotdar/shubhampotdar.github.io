---
name: astro7-servers-detach
description: "In the Portfolio project, Astro 7's `astro dev` and `astro preview` detach into background daemons when run without a TTY"
metadata:
  node_type: memory
  type: reference
  originSessionId: ac04294a-7701-4825-95ce-a107e65b8afd
  modified: 2026-11-25T22:43:45.452Z
---

Astro 7 (used by the portfolio in /Users/shubham/Desktop/Portfolio) starts `astro dev` and `astro preview` as detached
background servers when they are launched from a non-interactive shell: the command prints
"Dev server running at http://localhost:4321 (pid N) … Stop: astro dev stop" and exits, leaving the server running
with PPID 1 (it shows up in `ps` with a `--json` flag). Consequences:

- A launch.json / preview_start entry that runs `npm run dev` or `npm run preview` sees its process exit, but the
  server keeps serving on its port (4321 dev, 4330 preview). Check with `lsof -nP -iTCP:<port> -sTCP:LISTEN`.
- Stop them with `npx astro dev stop` / `npx astro preview stop`; read logs with `npx astro dev logs`.
- Headless screenshot scripts against the dev server occasionally hang when the machine is loaded; the production
  preview on 4330 is the reliable target for checks (`node scripts/check.mjs`).

Related: [[portfolio-thread-build]]
