// Every word on the page lives here. Edit this file to change the copy; the markup reads from it.
// Source of truth for facts: CONTENT.md (which was written from the résumé). Add nothing that is not there.
// Date ranges use an en dash with spaces. No phone number, ever.

export type DrawingName =
  | 'coin'
  | 'table'
  | 'laptop'
  | 'padlock'
  | 'globe'
  | 'trophy'
  | 'blocks'
  | 'cup'
  | 'cap'
  | 'plane';

export interface Item {
  heading: string;
  body: string;
}

export interface Phase {
  id: string;
  title: string;
  meta: string;
  drawing: DrawingName;
  items: Item[];
  footnote?: string;
}

/** A colour from the drawings' palette: a company's figures and its pinned mark take the colour of its drawing's wash. */
export type Tint = 'yellow' | 'blue' | 'purple';

export interface Figure {
  figure: string;
  caption: string;
}

export interface Company {
  id: string;
  name: string;
  tag?: string;
  role?: string;
  meta: string;
  line: string;
  drawing: DrawingName;
  tint: Tint;
  figures: Figure[];
  items?: Item[];
  footnote?: string;
  phases?: Phase[];
}

export interface EarlyRole {
  org: string;
  role: string;
  meta: string;
  body: string;
  drawing: DrawingName;
}

export interface CampusRole {
  role: string;
  org: string;
}

const email = 'potdarsm14@gmail.com';

export const site = {
  meta: {
    title: 'Shubham Potdar · Senior Software Engineer',
    description:
      'Senior full-stack engineer. Six-plus years building product and platform systems, from device management at Rippling to payroll, tax and stablecoin infrastructure at Toku.',
  },
  name: 'Shubham Potdar',
  // the link preview (public/og.png, drawn from src/pages/og.astro by scripts/og.mjs)
  og: {
    role: 'Senior full-stack engineer',
    where: 'Toku · Firstwork (YC 24) · Rippling',
    url: 'shubhampotdar.github.io',
    image: 'https://shubhampotdar.github.io/og.png',
    alt: 'Shubham Potdar, senior full-stack engineer, next to a line drawing of him at a table.',
  },
  email,
  mailto: `mailto:${email}`,
  linkedin: 'https://www.linkedin.com/in/shubhampotdar',
  github: 'https://github.com/shubhampotdar',

  nav: {
    links: [
      { label: 'Experience', href: '#experience' },
      { label: 'Contact', href: '#contact' },
    ],
    cta: 'Get in touch',
    // the night toggle's name (an icon button: a moon by day, a sun by night; pressed when night is on)
    night: 'Dark mode',
  },

  hero: {
    title: 'Hi, I’m Shubham.',
    sub: 'Senior full-stack engineer. Six-plus years building product and platform systems, from device management at Rippling to payroll, tax and stablecoin infrastructure at Toku.',
    primary: 'Get in touch',
    secondary: 'LinkedIn',
    tertiary: 'GitHub',
    portraitAlt: 'Line drawing of Shubham sitting at a table, smiling, hands clasped under his chin.',
  },

  about: {
    lead: 'I work AI-native. I direct coding agents through large, well-gated changes, build the agent tooling my team ships with, and put LLM features into products, with parity gates, audit logs and revertible tooling so speed never costs correctness.',
  },

  experience: {
    label: 'Experience',
    companies: [
      {
        id: 'toku',
        name: 'Toku',
        role: 'Senior Software Engineer (Full Stack)',
        meta: 'Apr 2025 – Present · Remote',
        line: 'Global payroll, HRIS, token compensation and stablecoin payroll.',
        drawing: 'coin',
        tint: 'yellow',
        figures: [
          { figure: '~1,100', caption: 'PRs shipped in 19 months' },
          { figure: '150+', caption: 'teammate PRs reviewed' },
          { figure: '250 ms', caption: 'global documents page load, down from 20 s' },
        ],
        items: [
          {
            heading: 'About 1,100 PRs in 19 months',
            body: 'Shipped in a TypeScript, React, Prisma and PostgreSQL monorepo by directing coding agents (Claude Code, Codex) with AI review. Large programmes went out as ordered PR series with parity gates, runbooks and handoff docs.',
          },
          {
            heading: 'The team’s AI engineering tooling',
            body: 'Claude Code in the devcontainer, pipeline agents and skills, automated review and fixer agents, a nightly review agent, dead-code detection, and a /linear command that turns PR comments into tickets.',
          },
          {
            heading: 'LLM features in the product',
            body: 'Smart Payroll Extractor turns arbitrary payroll files into structured payroll runs with Claude tool use. Admin SQL Chat answers internal ops questions in SQL, with a second LLM reviewing every query before it runs.',
          },
          {
            heading: 'Led the Tax Engine migration',
            body: 'Moved payroll-tax calculation into the core platform in seven phases, behind native-vs-legacy parity gates and a per-org flag. Promoted live client orgs one at a time; fail-loud checks caught a silent 0% tax bug.',
          },
          {
            heading: 'Architecting the unified Toku product',
            body: 'A seat-based rights model with an eight-layer row fence on seat-owned data, per-operation module gates enforced by codemods and CI ratchets, and org merge tooling with snapshot, dry-run, apply and revert.',
          },
          {
            heading: 'Correctness and security by construction',
            body: 'Single guarded writers with audit logs for compensation, employment and identity fields. Account merging, mandatory MFA, no credential secrets in API responses, payout configs isolated across orgs.',
          },
          {
            heading: 'Contractor stablecoin payroll, end to end',
            body: 'Wallets, settlements over Mesh, Anchorage, Ripple, Safe and Fireblocks, multi-currency invoicing and an FX framework.',
          },
          {
            heading: 'HRIS integrations and speed',
            body: 'Workday, UKG and ADP sync with integration-health monitoring, DocuSign and Google Docs generation, contractor auto-invoicing. Cut the global documents page load from 20 s to about 250 ms.',
          },
        ],
        footnote: 'Made an owner of the company GitHub organization within eight months. Reviewer on 150+ teammate PRs.',
      },
      {
        id: 'firstwork',
        name: 'Firstwork',
        tag: 'YC 24',
        role: 'Founding Engineer (Frontend)',
        meta: 'Oct 2024 – Mar 2025 · Bengaluru',
        line: 'Built the web app from the ground up as its founding frontend engineer.',
        drawing: 'table',
        tint: 'blue',
        figures: [
          { figure: '8th', caption: 'engineer, CTO included' },
          { figure: '1M+', caption: 'rows in a client-side grid table that stays smooth' },
        ],
        items: [
          {
            heading: 'The web app’s foundations',
            body: 'Built the core infrastructure, shared components and foundational architecture from the ground up.',
          },
          {
            heading: 'A grid table smooth past 1 million rows',
            body: 'Client-side, with column grouping and aggregation. Also built the hiring-stages and email-templates frameworks.',
          },
          {
            heading: 'Frontend practices for the early team',
            body: 'Code quality, scalability and fast iteration.',
          },
        ],
      },
      {
        id: 'rippling',
        name: 'Rippling',
        meta: 'Device Management · Bengaluru · Dec 2019 – Oct 2024',
        line: 'One of the first two interns on the Bengaluru team, then the first frontend engineer on Device Management, then full stack across web, backend and the on-device agent.',
        drawing: 'laptop',
        tint: 'purple',
        figures: [
          { figure: '100K+', caption: 'macOS and Windows devices running the agent I worked on' },
          { figure: '5,000+', caption: 'Macs kept from being bricked by Activation Lock syncing' },
          { figure: '2×', caption: 'company-wide Hackweek winner' },
        ],
        phases: [
          {
            id: 'rippling-swe2',
            title: 'Software Engineer 2 (Full Stack, Frontend)',
            meta: 'Apr 2023 – Oct 2024',
            drawing: 'padlock',
            items: [
              {
                heading: 'Led projects across the whole stack',
                body: 'Frontend (TypeScript, React), backend (Django, MongoDB) and client side: a Rust and Python agent on Windows and macOS devices, and an Electron desktop app with tray notifications. Owned planning, technical design, scoping and execution.',
              },
              {
                heading: 'Kept 5,000+ Macs from being bricked',
                body: 'Activation Lock syncing for enrolled macOS devices.',
              },
              {
                heading: 'Caught large incidents early',
                body: 'High-availability critical metrics for MDM connectivity and profile installation caught several large incidents before they happened.',
              },
              {
                heading: 'Device Onboarding V2',
                body: 'Faster self-serve onboarding. Also led the Least Default Privilege migration and cross-team work on device role super groups and multi-tier billing.',
              },
            ],
            footnote: 'Ran backend coding and algorithms interviews. Mentored new engineers and interns and led onboarding.',
          },
          {
            id: 'rippling-swe',
            title: 'Software Engineer (Full Stack)',
            meta: 'Oct 2022 – Apr 2023',
            drawing: 'globe',
            items: [
              {
                heading: 'Moved to full stack',
                body: 'Frontend, backend and the device agent on 100K+ macOS and Windows devices, while staying the team’s frontend DRI.',
              },
              {
                heading: 'Incident Commander',
                body: 'For multiple critical incidents. Ran high-volume on-call and worked with trial customers to drive revenue.',
              },
              {
                heading: 'Globalization with zero downtime',
                body: 'Led language globalization: 4,000+ strings externalized.',
              },
              {
                heading: 'Wider platform reach',
                body: 'iOS support, global payroll integration, OS update policies and password policy groups.',
              },
            ],
            footnote: 'Mentored the winning intern Hackweek team.',
          },
          {
            id: 'rippling-ui',
            title: 'Software Engineer (UI, Frontend)',
            meta: 'Jun 2020 – Oct 2022',
            drawing: 'trophy',
            items: [
              {
                heading: 'First frontend engineer on Device Management',
                body: 'Sole DRI for the web app: every frontend PR went through me. Built reusable modular components and led refactors that paid down technical debt.',
              },
              {
                heading: 'Page loads cut by about 90%',
                body: 'Across the web app.',
              },
              {
                heading: 'Frontend lead across the product',
                body: 'Inventory management and device ordering, device admin metrics and bulk actions, device and mobile billing, the Apple-integrated device store, and Apple Business Manager integration.',
              },
              {
                heading: 'Hackweek winner, two years running',
                body: 'Won the company-wide Hackweek two years in a row.',
              },
            ],
            footnote: 'Ran frontend fundamentals and problem-solving interviews.',
          },
          {
            id: 'rippling-intern',
            title: 'Front End Engineering Intern',
            meta: 'Dec 2019 – May 2020',
            drawing: 'blocks',
            items: [
              {
                heading: 'One of the first two interns in Bengaluru',
                body: 'Built core components for Rippling’s component library, and the new App Shop UI.',
              },
              {
                heading: 'A new admin action in 15 lines, not 400',
                body: 'An admin-actions framework that cut the code for each new action from about 400 lines to 15.',
              },
            ],
          },
        ],
      },
    ] satisfies Company[],
  },

  early: {
    label: 'Other experience',
    roles: [
      {
        org: 'NEC Technologies India',
        role: 'Intern',
        meta: 'May 2018 – Jun 2018 · Noida',
        body: 'Built the Java/J2EE feedback application and fixed critical bugs in internal IT tools.',
        drawing: 'cup',
      },
      {
        org: 'FusionEra Edutech',
        role: 'Lead Web Development Executive',
        meta: 'Aug 2017 – Sep 2018 · Chennai',
        body: 'Led web projects, managed a team of student developers and ran frontend bootcamps.',
        drawing: 'cap',
      },
    ] satisfies EarlyRole[],
    // student roles, from the résumé's education section (the degree itself stays off the page)
    campus: {
      org: 'SRM Institute of Science and Technology',
      meta: 'Student roles · Chennai · 2016 – 2020',
      roles: [
        { role: 'Tech Team Head', org: 'Software Engineering Association' },
        { role: 'Webmaster', org: 'IEEE SRM Student Branch' },
        { role: 'Co-Founder', org: 'Extreme Digital Networks' },
        { role: 'Web Development Associate', org: 'Camber Racing' },
      ] satisfies CampusRole[],
    },
  },

  closer: {
    title: 'Let’s talk.',
    sub: 'Email is the quickest way to reach me.',
    primary: 'Email me',
    secondary: 'LinkedIn',
    tertiary: 'GitHub',
    // the address as text under the buttons: mailto: does nothing for many people (no mail app, or inside a viewer)
    copied: 'Copied',
  },

  footer: {
    copyright: '© 2026 Shubham Potdar',
    // the engine appends ", 7.4 m long" (the thread's real length on this screen); without JavaScript it ends here
    note: 'Drawn with a single thread',
  },
} as const;
