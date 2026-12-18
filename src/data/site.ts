// Every word on the page lives here. Edit this file to change the copy; the markup reads from it.
// Source of truth: CONTENT-v3.md (where it is silent, CONTENT.md). Add nothing that is not there.
// Date ranges use an en dash with spaces. No phone number, ever.
// Markers, repeated from CONTENT-v3.md so a search finds every one:
//   CONFIRM: true as far as the sources go, ships as written, Shubham should glance at it.
//   OWED:    only Shubham can supply it; the page leaves it out until it arrives (the value here is null).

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
  | 'plane'
  | 'doc'
  | 'chart'
  | 'reel'
  | 'mic'
  | 'end'
  | 'ciao';

export interface Phase {
  id: string;
  title: string;
  meta: string;
  drawing: DrawingName;
  points: string[];
}

/** A colour from the drawings' palette: a company's figures and its pinned mark take the colour of its drawing's wash. */
export type Tint = 'yellow' | 'blue' | 'purple' | 'orange';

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
  /** one line that stands out, set larger, with its middle part marked: [before, marked, after] */
  standout?: [string, string, string];
  points?: string[];
  phases?: Phase[];
}

export interface EarlyRole {
  org: string;
  role: string;
  meta: string;
  body: string;
  tag: 'Internship' | 'Student role';
  drawing: DrawingName;
}

/** A picture (or loop, or video) slot in public/v3/; its file, size and whether it is real are in public/v3/media.json. */
export interface Slot {
  slot: string;
  alt: string;
  /** phones: which part of a wide screenshot the 4:3 crop keeps (object-position), default '0% 0%' */
  focus?: string;
  /** a slot with a loop: the chip's word and its accessible name */
  play?: { label: string; name: string };
}

export interface Project {
  id: string;
  name: string;
  oneLiner: string;
  figure: string;
  caption: string;
  points: string[];
  finePrint?: string;
  links: { label: string; href: string }[];
  media: Slot;
  /** more pictures, shown in the same frame from a strip of thumbnails under it (the first thumbnail is media's) */
  shots?: { label: string; media: Slot }[];
  /** the first thumbnail's name */
  mediaLabel?: string;
  /** a long video with sound, after the screenshots: played with the browser's own controls, fetched only when pressed */
  explainer?: { title: string; length: string; src: string; poster: string; w: number; h: number };
  drawing: DrawingName;
}

export interface Reel {
  slot: string;
  badge: string;
  /** the reel's title (null: no title line shows) */
  title: string | null;
  /** the reel's link (null: the card is not a link) */
  href: string | null;
}

export interface Track {
  slot: string;
  /** OWED: the track's title, null until Shubham sends it */
  title: string | null;
}

const email = 'potdarsm14@gmail.com';

export const site = {
  meta: {
    title: 'Shubham Potdar · Senior Software Engineer',
    description:
      'Senior full-stack engineer. Six-plus years at Rippling, Firstwork and Toku. Building with Claude, running Bombay Decoded, rapping by night.',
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
  instagram: 'https://www.instagram.com/bombaydecoded_/',

  nav: {
    links: [
      { label: 'Experience', href: '#experience' },
      { label: 'Building', href: '#building' },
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
    lead: 'I work AI-native. I direct coding agents through large, well-gated changes, and I build the tooling my team ships with.',
  },

  experience: {
    label: 'Experience',
    sub: 'Full-time',
    companies: [
      {
        id: 'toku',
        name: 'Toku',
        role: 'Senior Software Engineer (Full Stack)',
        meta: 'Apr 2025 – Present · Remote',
        line: 'Global payroll, HRIS and stablecoin payroll.',
        drawing: 'coin',
        tint: 'yellow',
        figures: [
          { figure: '~1,100', caption: 'PRs shipped in 19 months' },
          { figure: '150+', caption: 'teammate PRs reviewed' },
          { figure: '250 ms', caption: 'documents page, down from 20 s' },
        ],
        standout: ["I led the product unification and ","finished it in one month",", after senior engineers with about twice my experience had tried and couldn’t."],
        points: [
          'Led the live Tax Engine migration; caught a silent 0% tax bug.',
          'Shipped Claude into the product: a payroll-file extractor and SQL chat.',
          'Built the team’s agent tooling: review, fixer and nightly agents.',
          'Built stablecoin payroll end to end, over Fireblocks, Anchorage and Ripple.',
          'Made an owner of the company GitHub org within eight months.',
        ],
      },
      {
        id: 'firstwork',
        name: 'Firstwork',
        tag: 'YC 24',
        role: 'Founding Engineer (Frontend)',
        meta: 'Oct 2024 – Mar 2025 · Bengaluru',
        line: 'Built the web app from zero.',
        drawing: 'table',
        tint: 'blue',
        figures: [
          { figure: '8th', caption: 'engineer, CTO included' },
          { figure: '1M+', caption: 'rows in a grid that stays smooth' },
        ],
        points: [
          'A grid that stays smooth past a million rows, in the browser.',
          'Core architecture and shared components the whole app runs on.',
          'Set the frontend engineering practices for the early team.',
        ],
      },
      {
        id: 'rippling',
        name: 'Rippling',
        meta: 'Device Management · Bengaluru · Jun 2020 – Oct 2024',
        line: 'Joined as an intern. Became the first frontend engineer on Device Management, then went full stack.',
        drawing: 'laptop',
        tint: 'purple',
        figures: [
          { figure: '100K+', caption: 'devices running the agent I worked on' },
          { figure: '5,000+', caption: 'Macs kept from being bricked' },
          { figure: '2×', caption: 'Hackweek winner' },
        ],
        phases: [
          {
            id: 'rippling-swe2',
            title: 'Software Engineer 2 (Full Stack, Frontend)',
            meta: 'Apr 2023 – Oct 2024',
            drawing: 'padlock',
            points: [
              'Led projects across React, Django and a Rust and Python device agent.',
              'Led Device Onboarding V2 and the Least Default Privilege migration.',
              'Built metrics that caught large incidents before they happened.',
            ],
          },
          {
            id: 'rippling-swe',
            title: 'Software Engineer (Full Stack)',
            meta: 'Oct 2022 – Apr 2023',
            drawing: 'globe',
            points: [
              'Incident Commander for critical incidents; ran high-volume on-call.',
              'Led globalization: 4,000+ strings externalized, zero downtime.',
              'Shipped iOS support, global payroll integration and OS update policies.',
            ],
          },
          {
            id: 'rippling-ui',
            title: 'Software Engineer (UI, Frontend)',
            meta: 'Jun 2020 – Oct 2022',
            drawing: 'trophy',
            points: [
              'Sole frontend DRI: every frontend PR went through me.',
              'Cut web app page loads by about 90%.',
              'Frontend lead for the Apple-integrated device store and inventory.',
              'Won company-wide Hackweek, two years running.',
            ],
          },
        ],
      },
    ] satisfies Company[],
  },

  early: {
    label: 'Internships and student roles',
    roles: [
      {
        org: 'Rippling',
        role: 'Front End Engineering Intern',
        meta: 'Dec 2019 – May 2020 · Bengaluru',
        body: 'One of the first two interns in Bengaluru. Cut a new admin action from 400 lines to 15.',
        tag: 'Internship',
        drawing: 'blocks',
      },
      {
        org: 'NEC Technologies India',
        role: 'Intern',
        meta: 'May 2018 – Jun 2018 · Noida',
        body: 'Built a Java feedback app and fixed bugs in internal IT tools.',
        tag: 'Internship',
        drawing: 'cup',
      },
      {
        org: 'FusionEra Edutech',
        role: 'Lead Web Development Executive',
        meta: 'Aug 2017 – Sep 2018 · Chennai',
        body: 'Led student web projects and ran frontend bootcamps.',
        tag: 'Student role',
        drawing: 'cap',
      },
    ] satisfies EarlyRole[],
    // the student roles at university: one quiet row, no card and no tag (the degree itself stays off the page)
    campus: {
      heading: 'SRM Institute of Science and Technology · 2016 – 2020',
      line: 'Tech Team Head, Software Engineering Association · Webmaster, IEEE SRM · Co-Founder, Extreme Digital Networks · Web Development Associate, Camber Racing',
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
    // under the signature, mid-page
    hint: 'Scroll more to see what I’m working on',
  },

  building: {
    title: 'What I’m working on right now',
    projects: [
      {
        id: 'countersign',
        name: 'Countersign',
        oneLiner: 'Pull requests for spreadsheets and documents.',
        // CONFIRM: the headline figure, from the README ("120 formulas … one entry in the list, not 120")
        figure: '120 → 1',
        caption: 'A formula rewritten across 120 columns shows up as one change.',
        points: [
          'Reads Excel and Word like a reviewer: inputs, formulas, moved rows.',
          'Shows what a change does to the numbers that matter.',
          'Ties every approval to the exact file that was approved.',
        ],
        links: [
          { label: 'Live demo', href: 'https://countersign-poc.vercel.app' },
          { label: 'Check out the GitHub repo for more', href: 'https://github.com/shubhampotdar/countersign' },
        ],
        media: {
          slot: 'countersign',
          alt: 'A Countersign change request on a 12-sheet financial model: the list of changes, the sheet, and a formula before and after.',
          focus: '0% 0%',
          play: { label: 'Play', name: 'Play the Countersign tour, 12 seconds' },
        },
        mediaLabel: 'The tour',
        shots: [
          { label: "120 formulas, one change", media: { slot: 'cs-formula', alt: "A Countersign change request: a formula rewritten across 120 cells of a monthly cash flow, listed as one change, with the cell before and after.", focus: '0% 0%' } },
          { label: "Every kind of change", media: { slot: 'cs-diff', alt: "Countersign’s list of every change in a workbook: formulas and inputs changed, rows and sheets added and removed, and a removed sheet shown in red.", focus: '0% 0%' } },
          { label: "The change request", media: { slot: 'cs-request', alt: "A Countersign change request: what it does to the key outputs, its reviewers, its checks and the conversation.", focus: '0% 0%' } },
        ],
        explainer: {
          title: 'The explainer',
          length: '7 min, sound on',
          src: '/v3/building/countersign-explainer.mp4',
          poster: '/v3/building/countersign-explainer.webp',
          w: 1280,
          h: 720,
        },
        drawing: 'doc',
      },
      {
        id: 'macd',
        // CONFIRM: the name. Shubham calls it "the MACD crossover report"; the app and its repository say MACD Monitor
        name: 'MACD Monitor',
        oneLiner: 'A live NSE scanner: every few minutes it checks F&O stocks, the Nifty 500 and the rest of NSE for fresh MACD crossovers.',
        figure: '₹3 lakh',
        caption: 'My father made this in a single week using it.',
        points: [
          'A 1-hour crossover counts only if the 4-hour, 2-day and weekly agree.',
          'About 2,450 stocks, with each one’s sector strength beside it.',
          'A desktop alert with a trade plan the moment one lands.',
        ],
        finePrint: 'Not investment advice. One good week isn’t a promise.',
        links: [{ label: 'Check out the GitHub repo for more', href: 'https://github.com/shubhampotdar/fno-macd-monitor' }],
        media: {
          slot: 'macd',
          alt: "The MACD Monitor dashboard on its NSE view: the F&O, Nifty 500 and NSE switch, the sector pulse, and cards for stocks with a fresh bullish crossover.",
          focus: '0% 0%',
          play: { label: 'Play', name: "Play a tour of the MACD Monitor dashboard, 11 seconds" },
        },
        drawing: 'chart',
      },
    ] satisfies Project[],
  },

  decoded: {
    title: 'I’m also building an automated content pipeline',
    lead: 'Its first show is Bombay Decoded, an Instagram page about Mumbai’s hidden stories. Claude agents research, write and build every reel.',
    tint: 'orange' as Tint,
    // "8K+ in the first month": the page showed 8,551 followers on 17 Dec 2026. CONFIRM: "started Nov 2026" (Shubham's words; the page's notes show ~6.3K on 11 Nov 2026)
    figures: [
      { figure: 'Nov 2026', caption: 'started' },
      { figure: '8K+', caption: 'followers in the first month' },
    ] satisfies Figure[],
    link: { label: '@bombaydecoded_ on Instagram', href: 'https://www.instagram.com/bombaydecoded_/' },
    cta: { pre: 'Check out', name: 'Bombay Decoded', href: 'https://www.instagram.com/bombaydecoded_/' },
    // The page's profile card, built here rather than embedded: Instagram's own embed is often blank on phones
    // (Safari, the Instagram app's browser). Avatar, figures and the six latest covers were taken from the public
    // page on 18 Dec 2026; refresh them by hand now and then.
    card: {
      handle: 'bombaydecoded_',
      name: 'Shubham Potdar',
      followers: '8,614',
      posts: '46',
      href: 'https://www.instagram.com/bombaydecoded_/',
      cta: 'View on Instagram',
      grid: [
        { file: '/v3/decoded/ig/g1.webp', alt: 'Reel cover: Sion means “border”.' },
        { file: '/v3/decoded/ig/g2.webp', alt: 'Reel cover: One park, 20+ Test cricketers.' },
        { file: '/v3/decoded/ig/g3.webp', alt: 'Reel cover: Banned in bars, not in hotels.' },
        { file: '/v3/decoded/ig/g4.webp', alt: 'Reel cover: Cotton Green was in Colaba.' },
        { file: '/v3/decoded/ig/g5.webp', alt: 'Reel cover: The Taj was once its front.' },
        { file: '/v3/decoded/ig/g6.webp', alt: 'Reel cover: Marine Drive is a leftover.' },
      ],
    },
    flow: {
      title: 'How a reel gets made',
      note: 'Claude runs the first four. I press post.',
      steps: [
        { name: 'Research', line: 'finds a Mumbai story, sources every claim' },
        { name: 'Script', line: 'sixty seconds, the hook first' },
        { name: 'Style', line: 'paper sets, stamps, evidence cards' },
        { name: 'Build', line: 'Reel Studio animates and renders it' },
        { name: 'Post', line: 'I watch it once, then post it' },
      ],
    },
    studio: {
      title: 'Reel Studio',
      line: 'is the kit behind the build. A reel is a web page, rendered frame by frame into video, from one shared set of paper sets, stamps, captions and narration, so every reel looks like the same show.',
    },
    reels: {
      // switch the whole block off to ship before the covers arrive (scripts/check.mjs --ship skips a hidden block)
      show: true,
      title: 'Top reels',
      views: 'views',
      items: [
        { slot: 'reel-1', badge: '514K', title: 'Why Churchgate?', href: 'https://www.instagram.com/bombaydecoded_/reel/DfSBhWnSFqN/' },
        { slot: 'reel-2', badge: '104K', title: 'Bombay went dry. Aunty didn’t.', href: 'https://www.instagram.com/bombaydecoded_/reel/Dfjvlo1yf3s/' },
        { slot: 'reel-3', badge: '99.1K', title: 'Nala Sopara, Vasai Road', href: 'https://www.instagram.com/bombaydecoded_/reel/DfTlXw4IrCz/' },
      ] as Reel[],
    },
  },

  night: {
    // switch the whole block off to ship before the videos arrive
    show: true,
    title: 'Software engineer by day, rapper by night.',
    // OWED (optional): his artist name, for "Two of my tracks as {name}. Sound on."
    line: 'Two of my tracks. Sound on.',
    tracks: [
      { slot: 'rap-1', title: null }, // OWED: video and title
      { slot: 'rap-2', title: null }, // OWED: video and title
    ] as Track[],
    play: 'Play',
    soon: 'Video coming soon',
  },

  footer: {
    links: [
      { label: 'Email', href: `mailto:${email}` },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/shubhampotdar' },
      { label: 'GitHub', href: 'https://github.com/shubhampotdar' },
      { label: 'Instagram', href: 'https://www.instagram.com/bombaydecoded_/' },
    ],
    // v3.2: the thread ends by writing "ciao", with these two under it
    ciao: [
      { label: 'LinkedIn', handle: 'linkedin.com/in/shubhampotdar', href: 'https://www.linkedin.com/in/shubhampotdar' },
      { label: 'GitHub', handle: 'github.com/shubhampotdar', href: 'https://github.com/shubhampotdar' },
    ],
    copyright: '© 2026 Shubham Potdar',
    // the engine appends ", 7.4 m long" (the thread's real length on this screen); without JavaScript it ends here
    note: 'Drawn with a single thread',
  },
} as const;
