# Site copy, v3

Every word on the v3 page. Where this file is silent, `CONTENT.md` (v2) still holds: meta, nav brand, hero, about, footer length sentence, link preview. Where they disagree, this file wins.

Rules (unchanged from v2): no phone number, anywhere; date ranges use an en dash with spaces; no em dashes in body copy; all copy lives in `src/data/site.ts`. New for v3: **one idea per line, about 12 words at most per bullet, no headings-with-paragraphs inside a role.** Facts about jobs still come only from `CONTENT.md`; v3 shortens them and adds nothing. Facts about the new sections come from Shubham's request (`reference/v3-request.md`) and the sessions that built those projects (marked below).

`[OWED: …]` marks a word Shubham or another session still has to supply. The build uses the placeholder shown, and `site.ts` keeps the same `OWED` marker in a comment, so a search finds every one.

---

## Nav

`Shubham Potdar` (left) · `Experience` (#experience) · `Building` (#building) · `Contact` (#contact) · pill `Get in touch` (mailto) · `Dark mode` toggle.

On phones the text links are hidden, as in v2.

## 1. Hero and 2. About

Unchanged from v2.

## 3. Experience: full-time

- **Section label:** `Experience`
- **Sub-label** (muted, beside the label on desktop, under it on phones): `Full-time`

### Toku

- **Role:** Senior Software Engineer (Full Stack)
- **Meta:** Apr 2025 – Present · Remote
- **Line:** Global payroll, HRIS and stablecoin payroll.
- **Figures:**

| Figure | Caption |
| --- | --- |
| ~1,100 | PRs shipped in 19 months |
| 150+ | teammate PRs reviewed |
| 250 ms | documents page, down from 20 s |

- **Points:**
  - Ship through coding agents (Claude Code, Codex), behind parity gates and AI review.
  - Built the team’s agent tooling: review, fixer and nightly agents.
  - Put Claude into the product: a payroll-file extractor and an SQL chat for ops.
  - Led the Tax Engine migration, seven phases, one client org at a time.

### Firstwork

- **Tag:** YC 24
- **Role:** Founding Engineer (Frontend)
- **Meta:** Oct 2024 – Mar 2025 · Bengaluru
- **Line:** Built the web app from the ground up.
- **Figures:**

| Figure | Caption |
| --- | --- |
| 8th | engineer, CTO included |
| 1M+ | rows in a grid that stays smooth |

- **Points:**
  - Core architecture and shared components, from day one.
  - A client-side grid table, smooth past a million rows.
  - Hiring-stages and email-template frameworks.

### Rippling

- **Meta:** Device Management · Bengaluru · Jun 2020 – Oct 2024
- **Line:** First frontend engineer on Device Management, then full stack.
- **Figures:**

| Figure | Caption |
| --- | --- |
| 100K+ | devices running the agent I worked on |
| 5,000+ | Macs kept from being bricked |
| 2× | Hackweek winner |

(The internship moves to section 4. Rippling’s meta now starts at Jun 2020, its first full-time month.)

#### Software Engineer 2 (Full Stack, Frontend)

- **Meta:** Apr 2023 – Oct 2024
- **Points:**
  - Led projects across React, Django and a Rust and Python device agent.
  - Activation Lock syncing kept 5,000+ Macs from being bricked.
  - Mentored engineers and interns; ran coding interviews.

#### Software Engineer (Full Stack)

- **Meta:** Oct 2022 – Apr 2023
- **Points:**
  - Incident Commander for critical incidents.
  - Led globalization: 4,000+ strings, zero downtime.

#### Software Engineer (UI, Frontend)

- **Meta:** Jun 2020 – Oct 2022
- **Points:**
  - Sole frontend DRI: every frontend PR went through me.
  - Cut page loads by about 90%.
  - Won company-wide Hackweek two years running.

## 4. Internships and student roles

- **Section label:** `Internships and student roles`
- Each card carries a small grey tag in the top-right corner: `Internship` or `Student role`.

| Organisation | Role | Meta | Line | Tag |
| --- | --- | --- | --- | --- |
| Rippling | Front End Engineering Intern | Dec 2019 – May 2020 · Bengaluru | One of the first two interns in Bengaluru. Cut each new admin action from 400 lines to 15. | Internship |
| NEC Technologies India | Intern | May 2018 – Jun 2018 · Noida | Built a Java/J2EE feedback app; fixed bugs in internal IT tools. | Internship |
| FusionEra Edutech | Lead Web Development Executive | Aug 2017 – Sep 2018 · Chennai | Led student web projects and ran frontend bootcamps. | Student role |

Then one quiet row, no tag, no card:

- **Heading:** SRM Institute of Science and Technology · 2016 – 2020
- **Line:** Tech Team Head, Software Engineering Association · Webmaster, IEEE SRM · Co-Founder, Extreme Digital Networks · Camber Racing

## 5. The middle: Let’s talk

Same words as v2’s closer, plus one line under the signature.

- **H2:** Let’s talk.
- **Sub:** Email is the quickest way to reach me.
- **Primary button:** Email me (mailto)
- **Secondary:** LinkedIn · GitHub
- **Address line:** potdarsm14@gmail.com (click copies; shows `Copied`)
- **Thread drawing:** the thread signs `Shubham`, loops, and folds into the paper plane (as v2)
- **Under it, muted, 15px, with a small down arrow drawn in CSS:** Scroll more to see what I’m working on

## 6. Things I’m building right now

- **Section label:** `Things I’m building right now`

### Countersign

- **Name:** Countersign
- **One-liner:** Pull requests for documents. Propose a change, review it, countersign it. `[OWED: Countersign session may correct this line]`
- **Headline** (the big number slot): `[OWED: one honest number from the Countersign session]`. Until it arrives the slot shows no number and the one-liner sits in its place. Do not invent one.
- **Points:**
  - Every edit is a proposal with a diff, like code review.
  - Reviewers comment line by line, then countersign.
  - A full history of who changed what, and who approved it.
  `[OWED: Countersign session to confirm or correct all three]`
- **Link:** `[OWED: repo or demo link, or none]`. No link renders when this is empty.
- **Media alt:** Countersign showing a proposed edit to a document, with a reviewer’s comments beside it. `[adjust to match the real screenshot]`

### MACD crossover report

- **Name:** MACD crossover report
- **One-liner:** Scans every NSE stock for MACD crossovers every few minutes, and alerts me. (from the MACD session, 2026-12-16)
- **Headline:** `₹3 lakh`
- **Headline caption:** My father made this in a single week using it.
- **Points:**
  - Checks four timeframes (1H, 4H, 2D, weekly) before it calls a signal.
  - Covers 2,400+ NSE stocks, with sector strength beside each signal.
  - Desktop alerts, so nobody stares at charts all day.
  (from the repository description and the dashboard screenshot, 2026-12-16)
- **Fine print** (12px, muted, under the points): Not investment advice. Past results don’t promise future ones.
- **Link:** `View on GitHub →` → https://github.com/shubhampotdar/fno-macd-monitor (public, checked 2026-12-16)
- **Media alt:** The MACD Monitor dashboard: sector strength, then cards for stocks with a fresh bullish crossover.

## 7. Bombay Decoded

- **Section label:** `Bombay Decoded`
- **Lead:** I also run an Instagram page that explains Mumbai’s stories, one short reel at a time.
- **Stats** (figure tiles, the v2 style):

| Figure | Caption |
| --- | --- |
| Nov 2026 | started |
| 8K+ | followers in the first month |
| 500K+ | views on the top reel |

- **Link:** `@bombaydecoded_ on Instagram` → https://www.instagram.com/bombaydecoded_/

### How a reel gets made

- **Sub-heading:** How a reel gets made
- **Line under it:** Claude agents do the work. I pick the story and press post.
- **The flow** (an ordered list; one short name and one short line each):

| # | Step | Line |
| --- | --- | --- |
| 1 | Research | An agent digs up a Mumbai story and checks every fact. |
| 2 | Script | A 60-second script with a hook in the first second. |
| 3 | Style | Picks the look: torn paper, stamps, evidence cards. |
| 4 | Build | Reel Studio animates and renders it, frame by frame. |
| 5 | Post | I review it and post it to Instagram. |

`[OWED: the Bombay Decoded session may correct or add steps; keep five if at all possible]`

(Claude never posts to Instagram itself: that is the page’s own rule, so step 5 says “I”.)

### The Reel Studio kit

- **Sub-heading:** Reel Studio
- **Line:** My kit for making reels with code. A reel is a web page; it renders frame by frame to MP4. `[OWED: Bombay Decoded session to confirm]`
- **Points:**
  - Paper-cut sets, stamps, captions and 3D blocks, ready to mix.
  - Same look every time, so the page reads as one show.
- **Media alt:** A frame from a Bombay Decoded reel: “Bombay went dry.” on a red banner over a 1940s living room.

### Top reels

- **Sub-heading:** Top reels
- **Cards** (each a 9:16 cover image with a big view count on it):

| Slot | Views badge | Title (under the card, 14px) | Link |
| --- | --- | --- | --- |
| 1 | 500K+ views | `[OWED: reel 1 title]` | `[OWED: reel 1 URL]` |
| 2 | 100K views | `[OWED: reel 2 title]` | `[OWED: reel 2 URL]` |
| 3 | 99.1K views | `[OWED: reel 3 title]` | `[OWED: reel 3 URL]` |

Until a title arrives, the title line is left out (not “Reel 1”). Until a URL arrives, the card is not a link.

- **Card alt:** Cover of the Bombay Decoded reel “{title}”, {views} views. Before the title arrives: Cover of a Bombay Decoded reel, {views} views.

## 8. By night

- **Section label:** `By night`
- **H2 (display size):** Software engineer by day, rapper by night.
- **Line:** Two of my tracks. Sound on. `[OWED: Shubham may want his artist name here]`
- **Video titles** (under each, 14px): `[OWED: track 1 title]`, `[OWED: track 2 title]`. Left out until they arrive.
- **Play button label** (accessible name): Play {title}, or Play track 1 / Play track 2 until titles arrive.

## Footer

The contact block has moved up the page, so the footer carries the links.

- **Line 1:** `Email` (mailto) · `LinkedIn` · `GitHub` · `Instagram`
- **Line 2:** `© 2026 Shubham Potdar` · `Drawn with a single thread, 9.1 m long.` (the number is measured, as in v2)

## Meta (v3 changes only)

- **Description:** Senior full-stack engineer. Six-plus years building product and platform systems at Rippling, Firstwork and Toku. Also building with Claude, and rapping by night.
- Page title and link preview: unchanged from v2.
