# Site copy, v3

Every word on the v3 page. Where this file is silent, `CONTENT.md` (v2) still holds: page title, nav brand, hero, link preview, favicon. Where they disagree, this file wins.

**Rules.** No phone number, anywhere. Date ranges use an en dash with spaces. No em dashes in body copy. All copy lives in `src/data/site.ts`. New in v3: one idea per line, twelve words at most per point, three or four points per job, and no paragraph anywhere in a role.

**Where the facts come from.** Jobs: `CONTENT.md` only; v3 shortens and adds nothing. Countersign: its public README (github.com/shubhampotdar/countersign). MACD Monitor: its session's reply and its public repository. Bombay Decoded: Shubham's request, plus the page's own skill files for the pipeline. The rap section: Shubham's request.

**`[CONFIRM]`** marks a line that is true as far as the sources go but that Shubham should glance at. It ships as written unless he changes it. **`[OWED]`** marks something only he can supply; the page leaves it out until it arrives (each entry says how). `site.ts` repeats both markers in comments, so a search finds every one.

---

## Meta

- **Description:** Senior full-stack engineer. Six-plus years at Rippling, Firstwork and Toku. Building with Claude, running Bombay Decoded, rapping by night.
- Page title and link preview: unchanged from v2.

## Nav

`Shubham Potdar` (left) · `Experience` (#experience) · `Building` (#building) · `Contact` (#contact) · pill `Get in touch` (mailto) · `Dark mode` toggle.

On phones the three text links are hidden, as in v2.

## 1. Hero

Unchanged from v2.

## 2. About

- **Lead:** I work AI-native. I direct coding agents through large, well-gated changes, and I build the tooling my team ships with.

(v2’s lead ran to 38 words; this is 22, and says the same thing.)

## 3. Experience (full-time)

- **Section label:** `Experience`
- **Sub-label** (muted, after the label): `Full-time`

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

- **Standout** (larger, after the line; “finished it in one month” marked): I led the product unification and finished it in one month, after senior engineers with about twice my experience had tried and couldn’t.
- **Points:**
  - Led the live Tax Engine migration; caught a silent 0% tax bug.
  - Shipped Claude into the product: a payroll-file extractor and SQL chat.
  - Built the team’s agent tooling: review, fixer and nightly agents.
  - Built stablecoin payroll end to end, over Fireblocks, Anchorage and Ripple.
  - Made an owner of the company GitHub org within eight months.

### Firstwork

- **Tag:** YC 24
- **Role:** Founding Engineer (Frontend)
- **Meta:** Oct 2024 – Mar 2025 · Bengaluru
- **Line:** Built the web app from zero.
- **Figures:**

| Figure | Caption |
| --- | --- |
| 8th | engineer, CTO included |
| 1M+ | rows in a grid that stays smooth |

- **Points:**
  - A grid that stays smooth past a million rows, in the browser.
  - Core architecture and shared components the whole app runs on.
  - Set the frontend engineering practices for the early team.

### Rippling

- **Meta:** Device Management · Bengaluru · Jun 2020 – Oct 2024
- **Line:** Joined as an intern. Became the first frontend engineer on Device Management, then went full stack.
- **Figures:**

| Figure | Caption |
| --- | --- |
| 100K+ | devices running the agent I worked on |
| 5,000+ | Macs kept from being bricked |
| 2× | Hackweek winner |

(The internship itself is in section 4. The meta here starts at Jun 2020, his first full-time month.)

#### Software Engineer 2 (Full Stack, Frontend)

- **Meta:** Apr 2023 – Oct 2024
- **Points:**
  - Led projects across React, Django and a Rust and Python device agent.
  - Led Device Onboarding V2 and the Least Default Privilege migration.
  - Built metrics that caught large incidents before they happened.

#### Software Engineer (Full Stack)

- **Meta:** Oct 2022 – Apr 2023
- **Points:**
  - Incident Commander for critical incidents; ran high-volume on-call.
  - Led globalization: 4,000+ strings externalized, zero downtime.
  - Shipped iOS support, global payroll integration and OS update policies.

#### Software Engineer (UI, Frontend)

- **Meta:** Jun 2020 – Oct 2022
- **Points:**
  - Sole frontend DRI: every frontend PR went through me.
  - Cut web app page loads by about 90%.
  - Frontend lead for the Apple-integrated device store and inventory.
  - Won company-wide Hackweek, two years running.

## 4. Internships and student roles

- **Section label:** `Internships and student roles`
- Each card has a small grey tag in its top-right corner: `Internship` or `Student role`.

| Organisation | Role | Meta | Line | Tag |
| --- | --- | --- | --- | --- |
| Rippling | Front End Engineering Intern | Dec 2019 – May 2020 · Bengaluru | One of the first two interns in Bengaluru. Cut a new admin action from 400 lines to 15. | Internship |
| NEC Technologies India | Intern | May 2018 – Jun 2018 · Noida | Built a Java feedback app and fixed bugs in internal IT tools. | Internship |
| FusionEra Edutech | Lead Web Development Executive | Aug 2017 – Sep 2018 · Chennai | Led student web projects and ran frontend bootcamps. | Student role |

Then one quiet row with no card and no tag:

- **Heading:** SRM Institute of Science and Technology · 2016 – 2020
- **Line:** Tech Team Head, Software Engineering Association · Webmaster, IEEE SRM · Co-Founder, Extreme Digital Networks · Web Development Associate, Camber Racing

## 5. Let’s talk (mid-page)

v2’s closer, word for word, plus one line.

- **H2:** Let’s talk.
- **Sub:** Email is the quickest way to reach me.
- **Primary button:** Email me (mailto)
- **Secondary buttons:** LinkedIn · GitHub
- **Address line:** potdarsm14@gmail.com (a click copies it and shows `Copied`)
- **Thread drawing:** the thread underlines, signs `Shubham`, loops and folds into the paper plane (as v2)
- **Hint, under the signature:** Scroll more to see what I’m working on

## 6. What I’m working on right now

- **H2:** What I’m working on right now

### Countersign

- **Name:** Countersign
- **One-liner:** Pull requests for spreadsheets and documents.
- **Headline figure:** `120 → 1`
- **Headline caption:** A formula rewritten across 120 columns shows up as one change.
- **Points:**
  - Reads Excel and Word like a reviewer: inputs, formulas, moved rows.
  - Shows what a change does to the numbers that matter.
  - Ties every approval to the exact file that was approved.
- **Links:** `Live demo` → https://countersign-poc.vercel.app · `GitHub` → https://github.com/shubhampotdar/countersign
- **Media alt:** A Countersign change request on a 12-sheet financial model: the list of changes, the sheet, and a formula before and after.
- **Play chip on the media:** `Play` (accessible name: Play the Countersign tour, 12 seconds)
- **Media strip** (thumbnails under the frame, a group named Screenshots; pressing one shows it in the frame): The tour · 120 formulas, one change · Every kind of change · The change request
- **Media alt, screenshot 1:** A Countersign change request: a formula rewritten across 120 cells of a monthly cash flow, listed as one change, with the cell before and after.
- **Media alt, screenshot 2:** Countersign’s list of every change in a workbook: formulas and inputs changed, rows and sheets added and removed, and a removed sheet shown in red.
- **Media alt, screenshot 3:** A Countersign change request: what it does to the key outputs, its reviewers, its checks and the conversation.

`[CONFIRM]` the headline figure. It is from the README (“120 formulas … one entry in the list, not 120”).

### MACD Monitor

- **Name:** MACD Monitor
- **One-liner:** A live NSE scanner: every few minutes it checks F&O stocks, the Nifty 500 and the rest of NSE for fresh MACD crossovers.
- **Headline figure:** `₹3 lakh`
- **Headline caption:** My father made this in a single week using it.
- **Points:**
  - A 1-hour crossover counts only if the 4-hour, 2-day and weekly agree.
  - About 2,450 stocks, with each one’s sector strength beside it.
  - A desktop alert with a trade plan the moment one lands.
- **Fine print** (12px, muted): Not investment advice. One good week isn’t a promise.
- **Link:** `GitHub` → https://github.com/shubhampotdar/fno-macd-monitor
- **Media alt:** The MACD Monitor dashboard on its NSE view: the F&O, Nifty 500 and NSE switch, the sector pulse, and cards for stocks with a fresh bullish crossover.
- **Play chip on the media:** `Play` (accessible name: Play a tour of the MACD Monitor dashboard, 11 seconds); the loop fades through the README’s four dashboard views (the repository has no GIF)

`[CONFIRM]` the name. Shubham calls it “the MACD crossover report”; the app and its repository call it MACD Monitor, and the screenshot under the heading says so too.

## 7. The content pipeline (Bombay Decoded)

One compact row, opened like section 6, with the `reel` drawing beside it.

- **H2:** I’m also building an automated content pipeline
- **Lead:** Its first show is Bombay Decoded, an Instagram page about Mumbai’s hidden stories. Claude agents research, write and build every reel.
- **Figures** (tiles):

| Figure | Caption |
| --- | --- |
| Nov 2026 | started |
| 8K+ | followers in the first month |

“8K+ in the first month” holds: the page showed 8,551 followers on 17 Dec 2026. `[CONFIRM]` “started Nov 2026”, Shubham’s words; the page’s own notes show about 6.3K followers on 11 Nov 2026, so the first reels may be a little older than November.

- **Kicker** (small, muted): How a reel gets made
- **Flowchart** (five cards in one line, a chevron between each two; the first four tinted, the last outlined; on phones the line scrolls sideways):

| # | Step | Line |
| --- | --- | --- |
| 1 | Research | finds a Mumbai story, sources every claim |
| 2 | Script | sixty seconds, the hook first |
| 3 | Style | paper sets, stamps, evidence cards |
| 4 | Build | Reel Studio animates and renders it |
| 5 | Post | I watch it once, then post it |

- **Under the flowchart** (13px, muted): Claude runs the first four. I press post.
- **Reel Studio** (one sentence, its name in bold): Reel Studio is the kit behind the build. A reel is a web page, rendered frame by frame into video, from one shared set of paper sets, stamps, captions and narration, so every reel looks like the same show.

(The steps are the page’s real ones, shortened from its master prompt: pitch and research, script and beat table, style pick, build and check, render and hand over. Claude never posts to Instagram; that is the page’s own rule, so step 5 says “I”.)

- **Kicker:** Top reels
- **Fan of three** (the biggest in the middle, in front; the other two lean out behind it, ±9°, ±6° on phones; each card links to its reel):

| Slot | Badge | Title (the card’s name and tooltip) | Link |
| --- | --- | --- | --- |
| `reel-1` (middle, front) | `514K` `views` | Why Churchgate? | https://www.instagram.com/bombaydecoded_/reel/DfSBhWnSFqN/ |
| `reel-2` (left) | `104K` `views` | Bombay went dry. Aunty didn’t. | https://www.instagram.com/bombaydecoded_/reel/Dfjvlo1yf3s/ |
| `reel-3` (right) | `99.1K` `views` | Nala Sopara, Vasai Road | https://www.instagram.com/bombaydecoded_/reel/DfTlXw4IrCz/ |

- On phones the leaning cards’ badges show the number alone.
- **Card alt:** Cover of the Bombay Decoded reel “{title}”, {badge} views. Without a title: Cover of a Bombay Decoded reel, {badge} views.
- Covers, views, titles and links are from the page itself (instagram.com/bombaydecoded_, 17 Dec 2026).
- **Link** (last): `@bombaydecoded_ on Instagram` → https://www.instagram.com/bombaydecoded_/

## 8. By night

- **H2:** Software engineer by day, rapper by night.
- **Line:** Two of my tracks. Sound on.
- **Titles under each video:** `[OWED]` track 1, `[OWED]` track 2. No title line until they arrive.
- **Play button name:** Play {title}. Without a title: Play track 1, Play track 2.
- **Before a video file arrives**, its slot’s button is disabled and named: Video coming soon.
- **Poster alt:** Poster of “{title}”. Without a title: Poster of track 1, Poster of track 2.
- `[OWED]` optional: his artist name, for the line (“Two of my tracks as {name}. Sound on.”).

## Footer

- **Line 1** (quiet links): `Email` (mailto) · `LinkedIn` · `GitHub` · `Instagram`
- **Line 2:** `© 2026 Shubham Potdar` · `Drawn with a single thread, 9.1 m long.` (the length is measured on the reader’s screen, as in v2; without JavaScript the sentence ends at “thread.”)
