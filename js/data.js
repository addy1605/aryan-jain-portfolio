import { SHOW_CLIENT_NAMES } from './config.js';

// Pick the real client name or a neutral description.
const C = (real, anon) => (SHOW_CLIENT_NAMES ? real : anon);

// Metric tags: 'actual' | 'projection' | 'target' | 'scope'
// Never show a projection or target as an achieved result.
export const TAG_LABELS = {
  actual: 'Actual',
  projection: 'Projection',
  target: 'Target',
  scope: 'Scope',
};

export const HEADLINE_METRICS = [
  { value: '63 → 539', label: `monthly blog clicks for ${C('card24.ai', 'a credit-card comparison site')}, first month to Aug 2026`, tag: 'actual' },
  { value: '292,507', label: 'users traced through a booking funnel to find which channel really converts', tag: 'actual' },
  { value: '5,630', label: 'URLs in one full-site technical audit', tag: 'scope' },
];

export const PROJECTS = [
  {
    id: 'command-centre',
    short: 'Command Centre',
    category: 'Product',
    title: 'SEO Command Centre',
    subtitle: 'From spreadsheet to SaaS',
    client: 'Internal product · GrowthJockey',
    think: {
      problem:
        'Client SEO lived in a spreadsheet. Every new client meant copying tabs, API keys sat in cells, and audits ran in a separate tool.',
      insight:
        "The work wasn't the problem — the plumbing was. One platform where each project is one audit, with roles on everything, removes most of the repeat work.",
      decisions: [
        'Made the Command Centre the base and merged my separate audit tool into it.',
        'Cut scope hard: no Semrush, no AI features, no local listings, no auto-fixes, no disavow tooling. Focus over features.',
        'Viewer, Editor and Admin checks on every action, and a single Search Console sync.',
        'Audited my own code before scaling: 21 bugs (5 high-severity), then a 10-step fix plan.',
        'Ported the logic instead of rewriting it, then chose Next.js + Supabase with a patch-based architecture.',
      ],
    },
    build: {
      items: [
        'v1 in Apps Script: an Admin app for keys and data fetching, and a display-only Client app.',
        "Audit engine rebuilt from my own \"SEO Fetcher\" spec — 50,000-URL cap, 50 checks, one health score.",
        'Modules: organic traffic, weekly keyword metrics, blog dashboards, backlink tracker, Kanban, rank tracking by keyword × city, Core Web Vitals, alerts, PDF and CSV exports.',
        'Nov 2026: Node.js port on MongoDB Atlas + Vercel, email sign-up, one workspace per user, service-account connection to Search Console and GA4.',
        'Dec 2026: rebuilding on Next.js + Supabase, features added as small patches coordinated by a central manager file.',
      ],
      stack: ['Apps Script', 'Node.js', 'Next.js', 'Supabase', 'MongoDB Atlas', 'Vercel', 'Search Console API', 'GA4 API', 'PageSpeed API'],
      metrics: [
        { value: '50,000', label: 'URL cap per audit', tag: 'scope' },
        { value: '50', label: 'checks rolled into one health score', tag: 'scope' },
        { value: '21', label: 'bugs found in my own code audit (5 high)', tag: 'actual' },
      ],
      outcome: `Piloted on ${C('tuffex.store', 'a live B2B store')} first; a locked copy runs for ${C('Amaron', 'a flagship client')}. Next: an invite-only beta for SEO agencies in about 3–4 months (target).`,
    },
  },
  {
    id: 'mapinshed',
    short: 'MapInShed',
    category: 'Product',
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
        'Renamed MapInShed on 12 Dec 2026.',
      ],
      stack: ['Next.js', 'Supabase', 'MongoDB', 'Apps Script', 'Git'],
      metrics: [{ value: '3', label: 'versions: Apps Script → Next.js + Mongo → Supabase', tag: 'actual' }],
      outcome: 'Running on real GBP data across client accounts.',
    },
  },
  {
    id: 'ai-visibility',
    short: 'AI Visibility',
    category: 'Product · in progress',
    title: 'AI Search Visibility Tracker',
    subtitle: 'Where does a brand show up in AI answers?',
    client: 'Internal product · early build',
    think: {
      problem: 'Search is moving into AI answers, and tracking a brand’s visibility there usually means another paid tool.',
      insight: 'After analysing an existing AI-visibility tool, an in-house version looked worth building.',
      decisions: [
        'A standalone app, not a module of the Command Centre.',
        'Its own repo and its own Supabase project.',
        'Free only: uses only AI engines that offer free API options.',
      ],
    },
    build: {
      items: ['Early build and planning (Dec 2026).'],
      stack: ['Supabase', 'LLM APIs'],
      metrics: [],
      outcome: 'In progress.',
    },
  },
  {
    id: 'local-seo',
    short: 'Local SEO',
    category: 'SEO',
    title: 'Full-funnel local SEO',
    subtitle: C('Amaron Assist, Hyderabad', 'Doorstep car care, Hyderabad'),
    client: C('Amaron Assist — doorstep car care', "A national battery brand's doorstep car-care service"),
    think: {
      problem:
        'Three services — car service, battery replacement, car wash — in one city, and impressions dropped in August.',
      insight:
        "The drop had three causes, not one: duplicate blog URLs cannibalising each other, mobile LCP at 3.9s against Google's 2.5s bar, and a publishing cadence that had slipped.",
      decisions: [
        'Hub-and-spoke URL structure, with category pages per vertical planned on volume vs value keywords.',
        'Lead-gen blogs written to drive bookings, with at most 3 interlinks each.',
        'Paused city and locality pages in the October plan to stay focused.',
        'Off-page: a Reddit and Quora programme, branded hubs on Medium, Substack and Quora Spaces, and 30+ citations with consistent NAP.',
      ],
    },
    build: {
      items: [
        'Full-site technical audit of the parent site: 5,630 URLs, delivered as issue / impact / resolution tables.',
        'A 94-topic blog tree and a 74-keyword tracked list across the three services.',
        'Backlink tracker benchmarked against the category leader.',
        'Organic share-of-voice report, branded vs competitor month-on-month trackers, and a weekly SEO scorecard.',
        'A competitor map of the city’s car-care players.',
      ],
      stack: ['Search Console', 'Screaming Frog', 'Semrush', 'PageSpeed Insights', 'Google Sheets'],
      metrics: [
        { value: '5,630', label: 'URLs in the full-site audit', tag: 'scope' },
        { value: '74', label: 'tracked keywords across 3 services', tag: 'scope' },
        { value: '1,695 → 3,514', label: 'monthly organic clicks, June → October', tag: 'projection' },
      ],
      outcome: 'October plan: 10 lead-gen blogs and 25 backlinks (target).',
    },
  },
  {
    id: 'funnel-truth',
    short: 'Funnel Truth',
    category: 'Analytics',
    title: 'Where bookings really come from',
    subtitle: 'A GA4 user-journey analysis',
    client: C('Amaron Assist', "A national battery brand's doorstep car-care service"),
    think: {
      problem: 'Traffic by channel was visible. Which channel actually got people to a booking was not.',
      insight:
        'Organic search had the best cart-reach of any channel (9.7%). Performance Max brought 58% of traffic at just 1.5%. Display brought 15,645 users and zero bookings.',
      decisions: [
        "Cleaned the data before trusting it: another site's traffic was inflating organic (about 9,967 real vs about 28,000 reported), staff pages inflated counts, and funnel steps were out of order.",
        'Followed up with an audit of 835 platform bookings: 0 were tagged organic, so organic visits lose attribution before booking. Flagged as a tracking fix.',
      ],
    },
    build: {
      items: [
        '90 days of GA4 data pulled through Supermetrics.',
        'A 6-tab Excel workbook: 423 estimated journeys and 86 routes to cart.',
        'BigQuery link set up for per-user data going forward.',
      ],
      stack: ['GA4', 'Supermetrics', 'BigQuery', 'Excel', 'Python (pandas)'],
      metrics: [
        { value: '292,507', label: 'users analysed over 90 days', tag: 'actual' },
        { value: '2.34%', label: 'reached cart (6,848 users)', tag: 'actual' },
        { value: '9.7%', label: 'organic cart-reach — the best channel', tag: 'actual' },
      ],
      outcome: 'Changed the conversation from “which channel has traffic” to “which channel books”.',
    },
  },
  {
    id: 'comparison-seo',
    short: 'Comparison SEO',
    category: 'SEO',
    title: 'Growth and diagnosis for a comparison site',
    subtitle: C('card24.ai', 'Credit-card comparison, India'),
    client: C('card24.ai — credit card comparison', 'A credit-card comparison site, India'),
    think: {
      problem: '358 blog pages, traffic growing fast — then clicks started to drop.',
      insight:
        '60% of pages had zero clicks and the top 10 drove about 48%. The drops came from worsening positions, bot site: queries inflating impressions, cannibalisation and SERP features.',
      decisions: [
        'A URL-level action plan with traffic scenarios.',
        'Honest maths, said out loud: reaching 50,000 clicks is about 14–15 months at 30% a month.',
        'Guardrails against over-building comparison pages.',
        'A full content revamp from a new keyword universe — one parent keyword per page.',
      ],
    },
    build: {
      items: [
        'A Python + OAuth pipeline pulling Search Console data per blog into Sheets, weekly and monthly — later grown into a multi-client dashboard.',
        'Audit corrections: health score 75.3% across 332 pages, 15 agreed issues.',
        'Sitemap clean-up, a Reddit and Quora programme, and a plan for 15 listicles.',
      ],
      stack: ['Python', 'Search Console API', 'OAuth', 'Google Sheets'],
      metrics: [
        { value: '63 → 539', label: 'monthly blog clicks, first month → Aug 2026', tag: 'actual' },
        { value: '8,374 → 87,857', label: 'monthly blog impressions, same windows', tag: 'actual' },
        { value: '75.3%', label: 'site health across 332 audited pages', tag: 'actual' },
      ],
      outcome: 'Projection modelled at 25% month-on-month from the July baseline — shown as a scenario, not a result.',
    },
  },
  {
    id: 'b2b-demand',
    short: 'B2B Demand',
    category: 'SEO',
    title: 'Creating demand where nobody searches',
    subtitle: C('Tuffex', 'Heavy-machinery parts, B2B e-commerce'),
    client: C('Tuffex — undercarriage parts & off-road tyres', 'A heavy-machinery parts e-commerce venture'),
    think: {
      problem: 'Undercarriage parts and off-road tyres for mining and construction: almost nobody searches for them directly.',
      insight:
        "When there's no demand to capture, create it: problem keywords, spec and model pages, comparisons, regional and industry pages, and B2B marketplaces.",
      decisions: [
        '7 existing content pillars mapped to Awareness → Consideration → Decision, plus 8 new ones (installation, wear life, TCO / ROI, case studies…).',
        'Templatised pages: fitment, part-number, brand and location.',
        "House rules: no prices anywhere, and no 'directory' framing in blogs.",
      ],
    },
    build: {
      items: [
        'SEO audit plus a 6-day hygiene sprint (On-page → Technical → Off-page), run from an Excel sprint tracker.',
        'Blog pipeline tracked from approval → drafting → publishing → indexation, published through the CMS with interlinks and product widgets.',
        'URL normalisation and duplicate product-title checks.',
        'Pilot site for the SEO Command Centre.',
      ],
      stack: ['Intellsys CMS', 'Excel', 'Search Console', 'Screaming Frog'],
      metrics: [
        { value: '6-day', label: 'hygiene sprint', tag: 'scope' },
        { value: '93', label: 'blogs planned for October (3 a day)', tag: 'target' },
      ],
      outcome: 'Shifted the strategy from demand capture to demand creation.',
    },
  },
  {
    id: 'dealer-network',
    short: 'Dealer Network',
    category: 'SEO architecture',
    title: 'SEO for hundreds of dealer microsites',
    subtitle: C('Dulux Blue Store', "A paint brand's dealer network"),
    client: C('Dulux Blue Store', "A paint brand's dealer microsite network"),
    think: {
      problem: 'Hundreds of independently owned dealer microsites under one brand: a recipe for duplicate content and thin local pages.',
      insight: C(
        'Research flipped the plan. "Dulux dealer in Noida"-style phrases had zero volume; "Dulux paint dealer near me" had about 480 a month. So: a two-tier keyword system.',
        'Research flipped the plan. City-suffixed "[brand] dealer in [city]" phrases had zero volume; "[brand] paint dealer near me" had about 480 a month. So: a two-tier keyword system.'
      ),
      decisions: [
        'Slug pattern {dealer}-{city}-{locality}.',
        'Dealer product pages set to noindex,follow with a canonical to the master catalogue.',
        'Dealer pages stay indexable with unique local content — a hybrid hub.',
      ],
    },
    build: {
      items: [
        'A 7-document SEO suite: URL structure, on-page, technical, a sample dealer package, schema (Organization for the hub, Store + memberOf for dealers) and keyword clusters.',
        'Landing-page content benchmarked against a competitor’s content hub.',
      ],
      stack: ['Schema.org', 'Keyword Planner', 'Excel', 'PDF'],
      metrics: [
        { value: '~480', label: 'monthly searches for the “near me” phrase', tag: 'actual' },
        { value: '0', label: 'volume for city-suffixed phrases', tag: 'actual' },
        { value: '7', label: 'documents in the SEO suite', tag: 'scope' },
      ],
      outcome: 'One architecture that scales to every dealer without duplicate content.',
    },
  },
  {
    id: 'own-a-category',
    short: 'Own a Category',
    category: 'Brand strategy',
    title: 'Owning a category, not fighting the leader',
    subtitle: C('Lupin · Lupi Aqua', 'OTC skincare launch'),
    client: C('Lupin — Lupi Aqua cream & lotion', "A pharma brand's OTC skincare launch"),
    think: {
      problem: 'A new cream and lotion entering a crowded moisturiser shelf.',
      insight:
        'Win by naming a searchable new category. Studied category-creation cases like Epigamia, Raw Pressery, Neutrogena Hydro Boost, Minimalist and Be Bodywise.',
      decisions: [
        'Learned the research framework from two existing OTC decks before building a new one.',
        "Scored 12 category lanes on a whitespace matrix and recommended 'Calming Hydration'.",
        'Tested 4 proposed category names against Google India search data, then repositioned each as a badge, claim line or tagline.',
      ],
    },
    build: {
      items: [
        'A 27-slide research deck: problem, product, USP, ideal customer, market sizing, search-demand radars, competitor benchmarks.',
        "A condensed 17-slide 'Owning a Category' deck for leadership.",
      ],
      stack: ['Keyword Planner', 'Market sizing', 'Positioning quadrants', 'Slides'],
      metrics: [
        { value: '12', label: 'category lanes scored', tag: 'scope' },
        { value: '27', label: 'slides of research', tag: 'scope' },
      ],
      outcome: "Recommendation: 'Calming Hydration'.",
    },
  },
  {
    id: 'motion',
    short: 'Motion & Video',
    category: 'Creative',
    title: 'Motion ads and video edits',
    subtitle: '9:16 ads, colour grades, product films',
    client: C('ICMHS (Kenya) · SunHalt Gold · Luna by Intellsys', 'A Kenyan college · a sunscreen brand · an AI assistant'),
    think: {
      problem: 'A college needed short vertical ads for very different audiences: students, parents and people who had already visited.',
      insight: "One audience per ad, one message per ad — and templates, so text can change without reopening the edit.",
      decisions: [
        '5 ads by audience: Potential Audience (24s), Career Paths (24s), Remarketing (15s), Parent Assurance (35s), Campus Life (30s).',
        'Built as scripted After Effects templates with live text, precomps, track mattes and a 3D camera, in brand colours and type.',
      ],
    },
    build: {
      items: [
        'Rendered 9:16 MP4s plus reusable After Effects templates.',
        'A sunscreen social video: per-shot colour grading across 24 shots, matched skin tones, brand-styled captions.',
        'A 13.8-second product video recreated shot-for-shot in Remotion.',
        'A 15-second AI promo for an AI work-assistant character.',
      ],
      stack: ['After Effects', 'Remotion', 'Colour grading', 'Kling'],
      metrics: [
        { value: '5', label: 'vertical ads + templates', tag: 'scope' },
        { value: '24', label: 'shots colour-graded in one edit', tag: 'scope' },
      ],
      outcome: 'Creative that the team can keep editing without me.',
    },
  },
];

export const PRINCIPLES = [
  { title: 'Batch first', text: 'Every task is split into batches before anything is executed.' },
  { title: 'Check before you write', text: 'Look for cannibalisation in what exists before creating anything new.' },
  { title: 'Two-tier keywords', text: 'Validated search queries for targeting; on-page relevance terms for depth.' },
  { title: 'Off-site first', text: 'No site yet, or no demand yet? Build visibility on the platforms people already use.' },
  { title: 'Honest projections', text: 'Conservative, recovery and growth scenarios — with the assumptions written down.' },
  { title: 'Build → scope down → audit → migrate', text: 'Ship something real, cut what isn’t essential, audit it, then move it to a stack that scales.' },
];

export const SKILLS = [
  { group: 'SEO', items: ['Technical audits', 'Core Web Vitals', 'Schema', 'Keyword universes', 'Content gap banks', 'Local SEO & GBP', 'Backlink strategy', 'Share of voice', 'ASO'] },
  { group: 'Building', items: ['Next.js', 'Node.js', 'Supabase', 'MongoDB Atlas', 'Apps Script', 'Python', 'Google APIs', 'OAuth & RBAC', 'Vercel', 'Git'] },
  { group: 'Data', items: ['GA4', 'Search Console', 'BigQuery', 'GTM', 'Supermetrics', 'pandas', 'Sheets'] },
  { group: 'Strategy', items: ['Market sizing', 'Category creation', 'Positioning', 'Channel strategy', 'Leadership decks'] },
  { group: 'Creative', items: ['After Effects', 'Remotion', 'Colour grading', 'Carousels', 'Ad concepts'] },
];

export const ALSO = [
  { title: C('ICMHS content engine', 'A college content engine (Kenya)'), text: 'A strict blog brief and ~12 full blogs in one sprint; a quick-win strategy for pages ranking 4–15.' },
  { title: C('KanYini Earth audit', 'Non-profit site audit (Australia)'), text: 'Site-wide audit with owners and status; target: 159 errors to zero, health 85+.' },
  { title: C('Duroniix pre-launch SEO', 'Pre-launch premium mattress brand'), text: 'SEO with no website yet: off-site first, plus a full content-guidelines rulebook.' },
  { title: C('Sleepy Hug', 'Sleep-products brand'), text: '430-item, 24-module audit and 500+ keyword universes by page type.' },
  { title: C('Novegrow · Softovac', 'Haircare and wellness OTC brands'), text: 'Positioning quadrants, price benchmarks and video-led channel strategy.' },
  { title: C('Emotorad · BOBCARD', 'E-bike and credit-card brands'), text: 'Product-line positioning, ad themes, UGC briefs and a Pinterest organic plan.' },
];
