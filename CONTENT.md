# Site copy

Every fact here comes from `reference/resume/resume.pdf` (the GitHub address is from Shubham himself). Trim for fit if a layout needs it; never add a claim, number or technology that is not on this page. Keep all copy in one data file in the build (`src/data/site.ts`) so Shubham can edit it without touching markup.

Date ranges use an en dash with spaces (`Apr 2025 – Present`). No em dashes in body copy.

## Meta

| Field | Value |
| --- | --- |
| Page title | Shubham Potdar · Senior Software Engineer |
| Description | Senior full-stack engineer. Six-plus years building product and platform systems, from device management at Rippling to payroll, tax and stablecoin infrastructure at Toku. |
| Email | `potdarsm14@gmail.com` (shown, as a `mailto:` link) |
| LinkedIn | `https://www.linkedin.com/in/shubhampotdar` |
| GitHub | `https://github.com/shubhampotdar` |
| Phone | On the résumé. **Not on the site.** |
| Résumé PDF | Not linked (the PDF carries the phone number). Add only if Shubham supplies a public copy. |

Left out on purpose, per Shubham: Skills and Education sections. (His student roles at university are in, under Other experience; the degree is not.)

## Nav

`Shubham Potdar` (left) · `Experience` · `Contact` · pill button `Get in touch` (mailto) · night toggle, an icon button named `Dark mode` (a moon by day, a sun by night; shown only with JavaScript)

## 1. Hero

- **H1:** Hi, I’m Shubham.
- **Sub:** Senior full-stack engineer. Six-plus years building product and platform systems, from device management at Rippling to payroll, tax and stablecoin infrastructure at Toku.
- **Primary button:** Get in touch (mailto)
- **Secondary buttons:** LinkedIn · GitHub
- **Portrait alt text:** Line drawing of Shubham sitting at a table, smiling, hands clasped under his chin.

## 2. About

- **Lead:** I work AI-native. I direct coding agents through large, well-gated changes, build the agent tooling my team ships with, and put LLM features into products, with parity gates, audit logs and revertible tooling so speed never costs correctness.

(The figures that used to sit under the lead are now with the company each one belongs to.)

## 3. Experience

Section label: `Experience`

Each company has a row of figures under its summary line, on tiles in the pale colour of its drawing. Once the company's heading has scrolled away, a bar under the nav keeps its name in view: its initial on a chip of its drawing's colour, the name, and the role being read (for Rippling, whichever of its roles has reached the top of the screen).

### Toku

- **Role:** Senior Software Engineer (Full Stack)
- **Meta:** Apr 2025 – Present · Remote
- **Line:** Global payroll, HRIS, token compensation and stablecoin payroll.
- **Thread drawing:** stablecoin
- **Figures:**

| Figure | Caption |
| --- | --- |
| ~1,100 | PRs shipped in 19 months |
| 150+ | teammate PRs reviewed |
| 250 ms | global documents page load, down from 20 s |

| Heading | Body |
| --- | --- |
| About 1,100 PRs in 19 months | Shipped in a TypeScript, React, Prisma and PostgreSQL monorepo by directing coding agents (Claude Code, Codex) with AI review. Large programmes went out as ordered PR series with parity gates, runbooks and handoff docs. |
| The team’s AI engineering tooling | Claude Code in the devcontainer, pipeline agents and skills, automated review and fixer agents, a nightly review agent, dead-code detection, and a /linear command that turns PR comments into tickets. |
| LLM features in the product | Smart Payroll Extractor turns arbitrary payroll files into structured payroll runs with Claude tool use. Admin SQL Chat answers internal ops questions in SQL, with a second LLM reviewing every query before it runs. |
| Led the Tax Engine migration | Moved payroll-tax calculation into the core platform in seven phases, behind native-vs-legacy parity gates and a per-org flag. Promoted live client orgs one at a time; fail-loud checks caught a silent 0% tax bug. |
| Architecting the unified Toku product | A seat-based rights model with an eight-layer row fence on seat-owned data, per-operation module gates enforced by codemods and CI ratchets, and org merge tooling with snapshot, dry-run, apply and revert. |
| Correctness and security by construction | Single guarded writers with audit logs for compensation, employment and identity fields. Account merging, mandatory MFA, no credential secrets in API responses, payout configs isolated across orgs. |
| Contractor stablecoin payroll, end to end | Wallets, settlements over Mesh, Anchorage, Ripple, Safe and Fireblocks, multi-currency invoicing and an FX framework. |
| HRIS integrations and speed | Workday, UKG and ADP sync with integration-health monitoring, DocuSign and Google Docs generation, contractor auto-invoicing. Cut the global documents page load from 20 s to about 250 ms. |

- **Footnote:** Made an owner of the company GitHub organization within eight months. Reviewer on 150+ teammate PRs.

### Firstwork

- **Tag beside the name:** YC 24
- **Role:** Founding Engineer (Frontend)
- **Meta:** Oct 2024 – Mar 2025 · Bengaluru
- **Line:** Built the web app from the ground up as its founding frontend engineer.
- **Thread drawing:** a woven table
- **Figures:**

| Figure | Caption |
| --- | --- |
| 8th | engineer, CTO included |
| 1M+ | rows in a client-side grid table that stays smooth |

| Heading | Body |
| --- | --- |
| The web app’s foundations | Built the core infrastructure, shared components and foundational architecture from the ground up. |
| A grid table smooth past 1 million rows | Client-side, with column grouping and aggregation. Also built the hiring-stages and email-templates frameworks. |
| Frontend practices for the early team | Code quality, scalability and fast iteration. |

### Rippling

- **Meta:** Device Management · Bengaluru · Dec 2019 – Oct 2024
- **Line:** One of the first two interns on the Bengaluru team, then the first frontend engineer on Device Management, then full stack across web, backend and the on-device agent.
- **Thread drawing:** laptop
- **Figures:**

| Figure | Caption |
| --- | --- |
| 100K+ | macOS and Windows devices running the agent I worked on |
| 5,000+ | Macs kept from being bricked by Activation Lock syncing |
| 2× | company-wide Hackweek winner |

#### Software Engineer 2 (Full Stack, Frontend)

- **Meta:** Apr 2023 – Oct 2024
- **Thread drawing:** padlock (Activation Lock)

| Heading | Body |
| --- | --- |
| Led projects across the whole stack | Frontend (TypeScript, React), backend (Django, MongoDB) and client side: a Rust and Python agent on Windows and macOS devices, and an Electron desktop app with tray notifications. Owned planning, technical design, scoping and execution. |
| Kept 5,000+ Macs from being bricked | Activation Lock syncing for enrolled macOS devices. |
| Caught large incidents early | High-availability critical metrics for MDM connectivity and profile installation caught several large incidents before they happened. |
| Device Onboarding V2 | Faster self-serve onboarding. Also led the Least Default Privilege migration and cross-team work on device role super groups and multi-tier billing. |

- **Footnote:** Ran backend coding and algorithms interviews. Mentored new engineers and interns and led onboarding.

#### Software Engineer (Full Stack)

- **Meta:** Oct 2022 – Apr 2023
- **Thread drawing:** globe (globalization)

| Heading | Body |
| --- | --- |
| Moved to full stack | Frontend, backend and the device agent on 100K+ macOS and Windows devices, while staying the team’s frontend DRI. |
| Incident Commander | For multiple critical incidents. Ran high-volume on-call and worked with trial customers to drive revenue. |
| Globalization with zero downtime | Led language globalization: 4,000+ strings externalized. |
| Wider platform reach | iOS support, global payroll integration, OS update policies and password policy groups. |

- **Footnote:** Mentored the winning intern Hackweek team.

#### Software Engineer (UI, Frontend)

- **Meta:** Jun 2020 – Oct 2022
- **Thread drawing:** trophy (Hackweek, twice)

| Heading | Body |
| --- | --- |
| First frontend engineer on Device Management | Sole DRI for the web app: every frontend PR went through me. Built reusable modular components and led refactors that paid down technical debt. |
| Page loads cut by about 90% | Across the web app. |
| Frontend lead across the product | Inventory management and device ordering, device admin metrics and bulk actions, device and mobile billing, the Apple-integrated device store, and Apple Business Manager integration. |
| Hackweek winner, two years running | Won the company-wide Hackweek two years in a row. |

- **Footnote:** Ran frontend fundamentals and problem-solving interviews.

#### Front End Engineering Intern

- **Meta:** Dec 2019 – May 2020
- **Thread drawing:** building blocks

| Heading | Body |
| --- | --- |
| One of the first two interns in Bengaluru | Built core components for Rippling’s component library, and the new App Shop UI. |
| A new admin action in 15 lines, not 400 | An admin-actions framework that cut the code for each new action from about 400 lines to 15. |

## 4. Other experience

Section label: `Other experience`

| Organisation | Role and meta | Body | Thread drawing |
| --- | --- | --- | --- |
| NEC Technologies India | Intern · May 2018 – Jun 2018 · Noida | Built the Java/J2EE feedback application and fixed critical bugs in internal IT tools. | coffee cup (Java) |
| FusionEra Edutech | Lead Web Development Executive · Aug 2017 – Sep 2018 · Chennai | Led web projects, managed a team of student developers and ran frontend bootcamps. | graduation cap |

Then the student roles, in one row with no drawing:

- **Heading:** SRM Institute of Science and Technology
- **Meta:** Student roles · Chennai · 2016 – 2020

| Role | Organisation |
| --- | --- |
| Tech Team Head | Software Engineering Association |
| Webmaster | IEEE SRM Student Branch |
| Co-Founder | Extreme Digital Networks |
| Web Development Associate | Camber Racing |

## 5. Closer

- **H2:** Let’s talk.
- **Sub:** Email is the quickest way to reach me.
- **Primary button:** Email me (mailto)
- **Secondary buttons:** LinkedIn · GitHub
- **Address line** (under the buttons, quiet and selectable, because `mailto:` does nothing for many people): potdarsm14@gmail.com
- **After a click on the address copies it** (shown in its place for a moment): Copied
- **Thread drawing** (under the address line): the thread sweeps in as an underline and signs `Shubham` in a joined hand (a drawn wordmark, not his legal signature), then its last stroke loops once and folds into a paper plane, where the thread ends

## Footer

`© 2026 Shubham Potdar` · `Drawn with a single thread, 7.4 m long.`

The length is not typed: the thread engine measures the thread actually drawn on the reader's screen (portrait strokes plus every line, at 96px to the inch) and writes it in, one decimal, so it differs a little by screen size. Without JavaScript the sentence ends at `Drawn with a single thread.`

## Outside the page (v2)

- **Link preview image** (`public/og.png`, 1200x630): `Shubham Potdar` / `Senior full-stack engineer` / `Toku · Firstwork (YC 24) · Rippling` / `shubhampotdar.github.io`, beside the portrait on its disc.
- **Link preview alt text:** Shubham Potdar, senior full-stack engineer, next to a line drawing of him at a table.
- **Favicon:** one loop of thread on a small yellow disc (no words).
