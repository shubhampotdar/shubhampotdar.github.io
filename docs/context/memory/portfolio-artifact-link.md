---
name: portfolio-artifact-link
description: The portfolio's Claude artifact copies for phone viewing (v1 is frozen and public; v2 gets its own), and how to refresh one
metadata:
  node_type: memory
  type: reference
  originSessionId: 6b90407d-3bcd-45ec-9543-2626d57bf22c
  modified: 2026-12-08T08:01:41.739Z
---

**v1 artifact, frozen:** https://claude.ai/artifact/Vbn4HP7FJStnHpfppn42pz. First published 2026-11-26 so Shubham can open the site on his phone; he set it to "Anyone with the link" the same day. On 2026-12-08 he asked for v1 to be left exactly as it is while a v2 is made, so **do not republish to this URL**: it must keep showing v1.

**v2 artifact:** https://claude.ai/artifact/3mfS2uHxfuaJWqYfKABgK6 (slug `166eb000-f901-4f19-897f-8870113ec5f5`), created 2026-12-08, private to Shubham when made. Publish v2 only there (republish with that slug and its current version as `base_version`), never over the v1 link, and check [[v1-frozen-v2-branch]] before touching anything.

To make a copy for an artifact: `npm run build`, then `node scripts/artifact.mjs` (writes `artifact/portfolio.html`, one file with the font and scripts inlined), then publish that file. To update an existing artifact, publish to its own slug so the link stays the same.

Only Shubham can change who can open an artifact (the page's Share menu). Read its sharing state before saying who can open it, since a republish to a shared one goes live for every viewer at once. `mailto:` buttons may do nothing inside the artifact viewer; they work on the real site.

- **v3 artifact** (created 2026-12-17, private): https://claude.ai/artifact/SmuUzJZJLBGieMnqNJYA58, slug `d0b98930-d1b6-4d5e-bbb7-aca1d8ae5cbb`, first version `1797481052-151d` (build `bef1143`). Refresh it for v3 updates; leave the v1 and v2 links alone.
