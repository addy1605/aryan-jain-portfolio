import { SHOW_CLIENT_NAMES } from './config.js';

// Pick the real client name or a neutral description.
// Names already public on Aryan's resume (Card24.ai, Kanyini, OttoEvents) are written directly.
const C = (real, anon) => (SHOW_CLIENT_NAMES ? real : anon);

// match: how the project is billed as a fixture. The opponent is the problem, never a person or company.
// say: the commentary line for the thinking card, then for the building card.
export const PROJECTS = [
  {
    id: 'command-center',
    match: { opponent: 'Spreadsheet Sprawl', icon: 'grid', say: ['Data in every corner. Aryan wants one pitch.', 'One platform now, and everyone can see the ball.'] },
    short: 'Command Center',
    category: 'Product · 2026',
    title: 'Digital Operations Command Center',
    subtitle: 'From spreadsheets to one platform',
    client: 'Internal product · GrowthJockey',
    think: {
      problem:
        'Project data, performance dashboards, content workflows, technical monitoring and tasks were spread across spreadsheets and separate tools. Every new client meant copying tabs and chasing numbers by hand.',
      insight:
        "The work wasn't the problem — the plumbing was. One platform where each project lives in one place, with roles on everything, removes most of the repeat work.",
      decisions: [
        'Merged a separate audit tool into the Command Center so there is one product, not two.',
        'Cut scope hard to keep it focused and bug-free: no paid-tool integrations, no auto-generated fixes in the first version.',
        'Viewer, Editor and Admin checks on every action, and a single Search Console sync.',
        'Audited my own code before scaling: 21 bugs (5 high-severity), then a 10-step fix plan.',
        'Ported the logic instead of rewriting it, then moved to Next.js + Supabase with a patch-based architecture.',
      ],
    },
    build: {
      items: [
        'Reporting views with configurable date ranges, weekly summaries, individual page dashboards and historical comparisons.',
        'Modules for project management, calendar planning, task tracking, technical audits, issue management, change history and reporting.',
        "Audit engine built from my own spec — 50,000-URL cap, 50 checks, one health score.",
        'Data integrations (Search Console, GA4, PageSpeed) and automated reporting workflows to cut manual effort.',
        'Started in Apps Script, ported to Node.js + MongoDB on Vercel, now rebuilding on Next.js + Supabase.',
      ],
      stack: ['Next.js', 'Supabase', 'Node.js', 'MongoDB Atlas', 'Apps Script', 'Vercel', 'Search Console API', 'GA4 API'],
      outcome: `Piloted on ${C('tuffex.store', 'a live B2B store')} first, then rolled out to more client projects. Next: an invite-only beta for agencies and in-house teams (target).`,
    },
  },
  {
    id: 'card24',
    match: { opponent: 'Zero-Click Pages', icon: 'cursor', say: ['358 pages on the pitch, most not touching it.', 'New shape: categories, reviews, banks.'] },
    short: 'Card24.ai',
    category: 'Product + growth · 2026',
    title: 'Card24.ai: from one card to a multi-bank platform',
    subtitle: 'Credit-card comparison, India',
    client: 'Card24.ai — credit card comparison',
    think: {
      problem:
        'Card24.ai started focused on a single card. To grow, it had to compare cards across banks — and its 358 blog pages were growing fast, then started losing clicks.',
      insight:
        '60% of pages had zero clicks and the top 10 drove about 48%. More pages was not the answer; the right page types for how people actually compare cards were.',
      decisions: [
        'Proposed and structured Category, Review and Bank pages across 10+ banks, including HDFC, SBI, Axis, ICICI, IDFC FIRST, BOBCARD and IndusInd.',
        'A URL-level action plan with traffic scenarios, and guardrails against over-building comparison pages.',
        'Honest maths, said out loud: reaching 50,000 clicks is about 14–15 months at 30% a month.',
        'A content revamp from a new keyword universe — one parent keyword per page.',
      ],
    },
    build: {
      items: [
        'Information architecture for the multi-bank expansion: Category, Review and Bank page templates.',
        'A Python + OAuth pipeline pulling Search Console data per page into Sheets, weekly and monthly.',
        'Audit corrections: health score 75.3% across 332 pages, 15 agreed issues; sitemap clean-up.',
      ],
      stack: ['Information architecture', 'Python', 'Search Console API', 'GA4', 'Google Sheets'],
      outcome: 'Card24.ai moved from a single-card focus toward a multi-bank comparison platform.',
    },
  },
  {
    id: 'mapinshed',
    match: { opponent: 'Scattered Profiles', icon: 'pin', say: ['Profiles everywhere, nobody marking them.', 'One view, and every client kept apart.'] },
    short: 'MapInShed',
    category: 'Product · 2026',
    title: 'MapInShed',
    subtitle: 'A Google Business Profile control tower',
    client: 'Internal product · GrowthJockey',
    think: {
      problem:
        'Teams were managing many Google Business Profiles across clients with no single view — and most people touching them did not know GMB.',
      insight:
        "Design for the person who doesn't know GMB, and never let one client's profiles appear in another's view.",
      decisions: [
        'Strict client-wise separation: profiles are never mixed across clients.',
        'Real GBP data only — no mock dashboards.',
        'Free tiers only.',
        'One Git branch per feature, and every decision written down in a markdown log.',
      ],
    },
    build: {
      items: [
        'Started as an Apps Script tool.',
        'Rebuilt on Next.js + MongoDB in Nov 2026.',
        'Moved the database to Supabase in Dec 2026.',
      ],
      stack: ['Next.js', 'Supabase', 'MongoDB', 'Apps Script', 'Git'],
      outcome: 'Running on real GBP data across client accounts.',
    },
  },
  {
    id: 'kanyini-os',
    match: { opponent: 'Two-Trust Tangle', icon: 'rings', say: ['Two trusts to play for, one dashboard.', 'A CMS made to measure. Tidy finish.'] },
    short: 'Kanyini OS',
    category: 'Product · 2026',
    title: 'Kanyini OS: a custom CMS for kanyiniearth.com',
    subtitle: 'CMS and admin dashboard',
    client: 'KanyiniEarth.com — LMS and donation platform',
    think: {
      problem:
        'KanyiniEarth.com — an LMS and donation platform focused on mental health, wellbeing and charitable giving — needed one place to run its content.',
      insight:
        'The site serves two trusts (Education and Environment), so content workflows had to keep them distinct while running from one dashboard.',
      decisions: [
        'A custom CMS and admin dashboard instead of an off-the-shelf one, shaped around the site’s content operations.',
        'Separate landing pages for the two trusts.',
        'Built with AI-assisted development to move fast.',
      ],
    },
    build: {
      items: [
        'Authentication for the admin side.',
        'Content management workflows and dashboard functionality.',
        'A site-wide audit with owner and status for every issue.',
      ],
      stack: ['CMS', 'Authentication', 'Dashboard', 'AI-assisted development'],
      outcome: 'Kanyini OS powers content operations for KanyiniEarth.com.',
    },
  },
  {
    id: 'ottoevents',
    match: { opponent: 'The Four-Part Pitch', icon: 'blocks', say: ['Four features to explain in one move.', 'End to end on his own: plan, design, build.'] },
    short: 'OttoEvents',
    category: 'Website · 2026',
    title: 'OttoEvents marketing website',
    subtitle: 'Lead generation for an event platform',
    client: 'OttoEvents — event management platform',
    think: {
      problem:
        'OttoEvents centralises registrations, KYC, QR-based ticketing and travel management. It needed a marketing website that explains all of that and brings in leads.',
      insight: 'One site had to explain four connected features clearly enough to turn a visitor into a lead.',
      decisions: [
        'Owned it end to end: website architecture, UI design and implementation.',
        'Next.js and TypeScript for the build, Tailwind CSS for styling, Framer Motion for movement.',
      ],
    },
    build: {
      items: [
        'Website architecture and page structure for marketing and lead generation.',
        'UI design and end-to-end implementation.',
      ],
      stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
      outcome: 'Marketing and lead-generation website for the OttoEvents platform.',
    },
  },
];

export const PRINCIPLES = [
  { title: 'Batch first', text: 'Every task is split into batches before anything is executed.' },
  { title: 'Scope down', text: 'Cut what isn’t essential so the first version is focused and bug-free.' },
  { title: 'Honest projections', text: 'Conservative, recovery and growth scenarios — with the assumptions written down.' },
  { title: 'Build → audit → migrate', text: 'Ship something real, audit it, then move it to a stack that scales.' },
];

export const SKILLS = [
  { group: 'Product', items: ['Product development', 'Product requirements', 'Feature prioritisation', 'Information architecture', 'UI/UX', 'Workflow design'] },
  { group: 'Build', items: ['Python', 'JavaScript', 'SQL', 'React.js', 'Next.js', 'Node.js', 'Angular', 'Spring Boot'] },
  { group: 'Data and analytics', items: ['Search Console', 'GA4', 'Dashboard development', 'Excel', 'Tableau', 'Power BI'] },
  { group: 'Platforms and automation', items: ['Google Cloud', 'REST APIs', 'n8n', 'Gallabox', 'Workflow automation', 'AI-assisted development'] },
];

// The starting eleven, laid out 3-2-2-3 with the attack first. `skill` must match a name in SKILLS;
// everything in SKILLS that isn't picked here sits on the bench. `in` lists the projects it was used on.
export const LINEUP = [
  [
    { n: 11, skill: 'Python', in: ['card24'] },
    { n: 9, skill: 'Next.js', in: ['command-center', 'mapinshed', 'ottoevents'] },
    { n: 7, skill: 'Node.js', in: ['command-center'] },
  ],
  [
    { n: 10, skill: 'UI/UX', in: ['ottoevents'] },
    { n: 8, skill: 'Information architecture', label: 'Info architecture', in: ['card24', 'ottoevents'] },
  ],
  [
    { n: 6, skill: 'Product requirements', label: 'Requirements', in: ['command-center'] },
    { n: 4, skill: 'Feature prioritisation', label: 'Prioritisation', in: ['command-center'] },
  ],
  [
    { n: 3, skill: 'GA4', in: ['command-center', 'card24'] },
    { n: 5, skill: 'Search Console', in: ['command-center', 'card24'] },
    { n: 2, skill: 'Dashboard development', label: 'Dashboards', in: ['command-center', 'kanyini-os'] },
  ],
  [{ n: 1, skill: 'Workflow automation', label: 'Automation', in: ['command-center'] }],
];

export const EXPERIENCE = [
  { spell: 'Current club', role: 'Associate Product Manager – Digital', org: 'GrowthJockey', when: 'Jan 2026 – present' },
  { spell: 'Loan spell', role: 'Software Developer Intern', org: 'Tata Consultancy Services', when: 'May – Jul 2025' },
  { spell: 'Academy', role: 'B.Tech, Computer Science Engineering', org: 'Vellore Institute of Technology', when: 'Graduated Aug 2026' },
];

export const CERTS = [
  { name: 'Azure AI-900', by: 'Microsoft' },
  { name: 'Cloud Digital Leader', by: 'Google Cloud' },
  { name: 'Data Analytics', by: 'Deloitte (Forage)' },
];
