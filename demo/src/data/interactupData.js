// Single source of truth for InteractUp (interactup.in)
// Organized so all 3 developers read from one shared module without merge conflicts.

export const NAV_TABS = [
  { id: 'home', shortLabel: 'Home', label: 'Home' },
  { id: 'practice', shortLabel: 'Practice', label: 'Practice Arena' },
  { id: 'projects', shortLabel: 'Projects', label: 'Projects & Startups' },
  { id: 'community', shortLabel: 'Community', label: 'Community & Events' },
  { id: 'partners', shortLabel: 'Partners', label: 'Partners & Impact' },
];

export const HERO_STATS = [
  { value: '6,000+', label: 'Active Members', detail: 'Students, working professionals & founders', pillar: 'community' },
  { value: '45+', label: 'Partner Campuses', detail: 'Active college chapters nationwide', pillar: 'projects' },
  { value: '120+', label: 'Live Showcases', detail: 'Debates, mock presses & pitch rooms', pillar: 'speaking' },
  { value: '45+', label: 'Indian Cities', detail: 'Delhi NCR, Mumbai, Bengaluru, Pune & more', pillar: 'startups' },
];

// Next scheduled impromptu debate ISO timestamp (+05:30). Null hides the countdown pill until a confirmed date is supplied.
export const NEXT_DEBATE_EVENT = {
  title: 'Impromptu Debates (2-Min Challenge)',
  isoTimestamp: null,
};

export const HOME_QUICK_INTENTS = [
  {
    id: 'intent-speaking',
    label: 'Beat Stage Fear',
    subtitle: 'Open the 30s Speak Booth',
    pillar: 'speaking',
    targetTab: 'practice',
    subTab: 'booth',
    focusId: 'speak-booth-panel',
  },
  {
    id: 'intent-audit',
    label: 'Join a Live Audit',
    subtitle: 'Browse 6 verified city tracks',
    pillar: 'projects',
    targetTab: 'projects',
    subTab: 'live',
    focusId: 'live-projects-panel',
  },
  {
    id: 'intent-startup',
    label: 'Pitch My Startup',
    subtitle: 'Run the 60s Pitch Timer',
    pillar: 'startups',
    targetTab: 'projects',
    subTab: 'startup',
    focusId: 'pitch-timer-panel',
  },
  {
    id: 'intent-partner',
    label: 'Start a College Chapter',
    subtitle: 'Open campus partnership form',
    pillar: 'community',
    targetTab: 'partners',
    subTab: 'collabs',
    openModal: true,
    focusId: 'partners-hero-panel',
  },
];

export const IMPROMPTU_TOPICS = [
  {
    id: 'topic-01',
    category: 'Campus & Careers',
    pillar: 'projects',
    prompt: 'Should final-year college grades matter less than a verified portfolio of real-world audits and projects?',
    angle: 'Take a clear stance in 10 seconds, then support it with one concrete example.',
  },
  {
    id: 'topic-02',
    category: 'Business & Retail',
    pillar: 'projects',
    prompt: 'Why do local retail stores still win customer trust over 10-minute delivery apps in Tier-2 Indian cities?',
    angle: 'Compare convenience against personal accountability and neighborhood credit.',
  },
  {
    id: 'topic-03',
    category: 'AI & Workplaces',
    pillar: 'projects',
    prompt: 'When AI writes the first draft of every report, what becomes the hardest skill to fake in a meeting?',
    angle: 'Focus on live reasoning, listening under pressure, and clear verbal synthesis.',
  },
  {
    id: 'topic-04',
    category: 'Public Speaking',
    pillar: 'speaking',
    prompt: 'Is speaking fast mistaken for confidence in Indian classrooms and boardrooms?',
    angle: 'Contrast pace and pauses with clarity of thought.',
  },
  {
    id: 'topic-05',
    category: 'Startups & Execution',
    pillar: 'startups',
    prompt: 'If you had 48 hours and Rs 5,000 to validate a campus startup idea, what would you test first?',
    angle: 'Skip slide decks—walk through who you would talk to and what counts as proof.',
  },
  {
    id: 'topic-06',
    category: 'Leadership',
    pillar: 'community',
    prompt: 'Describe a moment you changed your mind after hearing a teammate disagree with you.',
    angle: 'State what you originally believed, what evidence shifted you, and the outcome.',
  },
  {
    id: 'topic-07',
    category: 'Policy & Society',
    pillar: 'community',
    prompt: 'Should engineering and medical colleges mandate one semester of field work outside the classroom?',
    angle: 'Weigh academic syllabus density against practical readiness.',
  },
  {
    id: 'topic-08',
    category: 'Communication',
    pillar: 'speaking',
    prompt: 'Explain a complex concept from your field to someone outside your stream in plain everyday language.',
    angle: 'Zero technical jargon allowed—use an everyday analogy.',
  },
];

export const AUDIENCE_PATHS = [
  {
    id: 'students',
    label: 'Students',
    pillar: 'speaking',
    subtitle: 'All Streams — Engineering, Medical, Law, Commerce & Arts',
    headline: 'Practice on a live mic and build verified field work before you graduate.',
    description:
      'Whether you are in first-year engineering, medical, law, commerce, or humanities, InteractUp gives you a structured weekend stage and paid/certified audit projects with zero membership fees.',
    benefits: [
      {
        title: '30s Speak Booth & JAM 2.0',
        subtitle: 'Weekly timed impromptu speaking drills',
        detail: 'Get instant feedback on filler words, pace, and clarity without stage pressure.',
      },
      {
        title: 'Live Campus & Retail Audits',
        subtitle: 'Verified field work for your resume',
        detail: 'Complete Mystery Audits, Stock Audits, and Youth Market Research in your city.',
      },
      {
        title: 'Theatre & Debate Circles',
        subtitle: 'Peer practice across 45+ campuses',
        detail: 'Join small-group speaking sessions every weekend with students outside your college.',
      },
    ],
    ctaLabel: 'Open 30s Speak Booth',
    targetTab: 'practice',
  },
  {
    id: 'professionals',
    label: 'Working Professionals',
    pillar: 'projects',
    subtitle: '0–8 Years Experience Across Industries',
    headline: 'Sharpen executive presence, learn finance and AI tools, and mentor peers.',
    description:
      'Step out of routine work silos. Join weekend debate rooms, invite-only Mind Nutrients hard-skill briefings, and calm Connect Circle discussions with peers across cities.',
    benefits: [
      {
        title: 'InteractUp Professionals',
        subtitle: 'Cross-industry weekend peer roundtables',
        detail: 'Discuss career pivots, stakeholder communication, and leadership trade-offs openly.',
      },
      {
        title: 'Mind Nutrients Briefings',
        subtitle: 'Hard Skills: Finance, AI & Strategy',
        detail: 'Focused practitioner sessions on valuation models, applied AI workflows, and strategy.',
      },
      {
        title: 'LinkedIn Personal Branding',
        subtitle: 'Clear writing & public positioning',
        detail: 'Turn real work lessons into structured posts and talks without sounding scripted.',
      },
    ],
    ctaLabel: 'Match With a Peer Circle',
    targetTab: 'practice',
  },
  {
    id: 'startups',
    label: 'Startups & Builders',
    pillar: 'startups',
    subtitle: 'Early-Stage Founders & Campus Ventures',
    headline: 'Stress-test your pitch, run ground research, and meet early-stage operators.',
    description:
      'Skip superficial startup hype. Test your product assumptions with pan-India student researchers, pitch inside Blueprint Syndicate, and practice crisp 60-second investor summaries.',
    benefits: [
      {
        title: 'Blueprint Syndicate',
        subtitle: 'Structured teardown & global idea testing',
        detail: 'Put your business model through candid peer and operator scrutiny before scaling.',
      },
      {
        title: 'Start-Up Group & Pitch Rooms',
        subtitle: 'Funding expos & live pitch arenas',
        detail: 'Refine your 60-second elevator pitch and present to active founders and mentors.',
      },
      {
        title: 'Youth Market Research',
        subtitle: 'Ground surveys across 45+ cities',
        detail: 'Tap trained student teams to test pricing, packaging, and campus adoption.',
      },
    ],
    ctaLabel: 'Open Pitch Timer & Tracks',
    targetTab: 'projects',
  },
  {
    id: 'partners',
    label: 'Colleges & Corporates',
    pillar: 'community',
    subtitle: 'Universities, Placement Cells & Brand Teams',
    headline: 'Bring structured speaking chapters and ground execution teams to your organization.',
    description:
      'Universities gain active national competitions, research integration, and curated internships. Corporate teams deploy trained youth squads for store checks, stock audits, and brand activations.',
    benefits: [
      {
        title: '7-Point Campus Chapter Model',
        subtitle: 'Competitions, R&D, internships & immersions',
        detail: 'Plug your college into national debate leagues, Delhi immersions, and global delegations.',
      },
      {
        title: 'Mystery & Fixed Asset Audits',
        subtitle: 'Real-world store & brand checks',
        detail: 'Standardized multi-city field verification delivered with photo and checklist rigor.',
      },
      {
        title: 'Campus Activation Squads',
        subtitle: 'Direct student engagement across 45+ campuses',
        detail: 'Run product trials, workshops, and hiring drives with verified campus coordinators.',
      },
    ],
    ctaLabel: 'Explore College & Brand Collabs',
    targetTab: 'partners',
  },
];

export const ACTIVE_COMPETITIONS = [
  {
    id: 'comp-debate',
    index: '01',
    pillar: 'speaking',
    title: 'Impromptu Debates (2-Min Challenge)',
    subtitle: 'Spontaneous reasoning under a live timer',
    format: 'Individual · 120s Speaking + 30s Rebuttal',
    schedule: 'Every Saturday · 19:00 IST',
    seatsLeft: '14 spots open this weekend',
    eligibility: 'Open to all college students & working professionals',
    description:
      'Participants receive a real-world policy, business, or campus topic 15 seconds before going live. Graded on structure, evidence, and composure—never volume.',
  },
  {
    id: 'comp-wellness',
    index: '02',
    pillar: 'community',
    title: 'Connect Circle Wellness Mixer',
    subtitle: 'Guided peer check-ins & honest conversation',
    format: 'Small Group · 8–10 Members per Room',
    schedule: 'Every Sunday · 11:00 IST',
    seatsLeft: '9 spots open this Sunday',
    eligibility: 'Open across all streams & career stages',
    description:
      'A structured, screen-light conversation space focused on handling academic pressure, early-career burnout, and relocation loneliness without judgment.',
  },
  {
    id: 'comp-casing',
    index: '03',
    pillar: 'speaking',
    title: 'Collaborative Soft Skills Casing Challenge',
    subtitle: 'Team problem-solving in groups of three',
    format: 'Groups of 3 · 20-Min Prep + 4-Min Pitch',
    schedule: 'Bi-weekly Sundays · 17:30 IST',
    seatsLeft: '6 team slots remaining',
    eligibility: 'Register solo (we match your trio) or as a team of 3',
    description:
      'Mixed-stream teams of three tackle a live workplace or retail crisis—splitting roles between data framing, customer empathy, and Q&A defense.',
  },
];

export const LIVE_PROJECTS = [
  {
    id: 'proj-mystery',
    code: 'PRJ-01',
    pillar: 'projects',
    title: 'Mystery Audits',
    subtitle: 'Real-World Store & Brand Checks',
    category: 'Audits',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune'],
    streams: 'All Streams (UG / PG / Working)',
    duration: '2–4 Weeks · Flexible Weekend Visits',
    deliverable: 'Standardized store scorecard, staff interaction log & timestamped verification',
    status: 'Accepting Applications',
  },
  {
    id: 'proj-fixed-asset',
    code: 'PRJ-02',
    pillar: 'projects',
    title: 'Fixed Asset Audits',
    subtitle: 'Physical Equipment & Tag Verification',
    category: 'Audits',
    cities: ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Kolkata'],
    streams: 'Commerce, Engineering & Management',
    duration: '3 Weeks · Supervised Field Sprints',
    deliverable: 'Asset reconciliation sheet, barcode verification & exception report',
    status: 'Accepting Applications',
  },
  {
    id: 'proj-stock',
    code: 'PRJ-03',
    pillar: 'projects',
    title: 'Stock Audits',
    subtitle: 'Warehouse & Retail Inventory Counts',
    category: 'Audits',
    cities: ['Delhi NCR', 'Pune', 'Kolkata', 'Mumbai'],
    streams: 'Commerce, Finance & Operations',
    duration: '1–3 Weeks · City Cohort Based',
    deliverable: 'SKU count variance summary & shelf-readiness audit sheet',
    status: 'Rolling Intake',
  },
  {
    id: 'proj-research',
    code: 'PRJ-04',
    pillar: 'projects',
    title: 'Pan-India Market & Youth Research',
    subtitle: 'Primary Consumer & Campus Surveys',
    category: 'Market Research',
    cities: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata'],
    streams: 'All Streams (Arts, Law, Medical, Tech, Commerce)',
    duration: '3–5 Weeks · Remote + Local Field Interviews',
    deliverable: 'Structured 40-respondent insight brief & pricing sensitivity chart',
    status: 'Accepting Applications',
  },
  {
    id: 'proj-campus',
    code: 'PRJ-05',
    pillar: 'projects',
    title: 'Campus Activation',
    subtitle: 'On-Ground College Events & Trials',
    category: 'Campus Drives',
    cities: ['Delhi NCR', 'Pune', 'Bengaluru', 'Kolkata'],
    streams: 'All College Students (Chapter Leads)',
    duration: '2 Weeks per Campaign Cycle',
    deliverable: 'Campus footfall log, product feedback capture & session summary',
    status: 'Active Across 45+ Campuses',
  },
  {
    id: 'proj-corporate',
    code: 'PRJ-06',
    pillar: 'projects',
    title: 'Corporate Collaborations',
    subtitle: 'Custom Brand & Ops Execution Sprints',
    category: 'Campus Drives',
    cities: ['Mumbai', 'Delhi NCR', 'Bengaluru'],
    streams: 'Senior Fellows & Top Streak Performers',
    duration: '4–6 Weeks · Direct Mentor Review',
    deliverable: 'Client-ready execution deck & operational bottleneck review',
    status: 'Invite + Application',
  },
];

export const MIND_NUTRIENTS_SESSIONS = [
  {
    id: 'mn-finance',
    index: '01',
    pillar: 'projects',
    title: 'Financial Valuations',
    subtitle: 'DCF, Unit Economics & Comps',
    mentor: 'Chartered Accountants & Equity Analysts',
    mentorSubtitle: 'Hard skills: valuation models & cash quality',
    cadence: 'Invite-Only · Alternate Thursdays',
    summary:
      'Break down real Indian listed and D2C company numbers—working through revenue quality, working capital traps, and realistic valuation multiples.',
  },
  {
    id: 'mn-ai',
    index: '02',
    pillar: 'projects',
    title: 'AI Tools & Updates',
    subtitle: 'Practical Workflows Beyond Basic Prompts',
    mentor: 'Product Engineers & Automation Leads',
    mentorSubtitle: 'Hard skills: applied AI & automation workflows',
    cadence: 'Invite-Only · Monthly Deep-Dive',
    summary:
      'Hands-on walkthroughs of document synthesis, spreadsheet automation, research verification, and where current models still fail silently.',
  },
  {
    id: 'mn-strategy',
    index: '03',
    pillar: 'projects',
    title: 'Business Strategy',
    subtitle: 'Distribution, Pricing & Competitive Moats',
    mentor: 'Operators & Strategy Consultants',
    mentorSubtitle: 'Hard skills: finance, AI and strategy',
    cadence: 'Invite-Only · Monthly Case Room',
    summary:
      'Dissect why real expansion plans succeed or stall in Indian retail, SaaS, and education markets using actual field data from InteractUp audits.',
  },
];

export const STARTUP_LAUNCH_TRACKS = [
  {
    id: 'sl-01',
    pillar: 'startups',
    title: 'Blueprint Syndicate',
    subtitle: 'Pre-Launch Model Stress Testing',
    detail: 'Structured peer and operator reviews of unit economics, customer discovery scripts, and first-100 user acquisition plans.',
  },
  {
    id: 'sl-02',
    pillar: 'startups',
    title: 'Pitching Arenas & Funding Expos',
    subtitle: 'Live 60s & 5-Min Founder Showcases',
    detail: 'Quarterly founder rooms connecting early-stage builders across colleges and cities with angel operators and ecosystem partners.',
  },
  {
    id: 'sl-03',
    pillar: 'startups',
    title: 'Global Idea Testing',
    subtitle: 'Cross-Border Feedback via International Wing',
    detail: 'Test positioning and usability with student and professional cohorts outside India before committing engineering cycles.',
  },
];

export const ECOSYSTEMS = [
  {
    id: 'eco-01',
    number: '01',
    name: 'Core Student Community',
    subtitle: 'All-Stream Campus Peer Network',
    category: 'Soft Skills & Stage',
    pillar: 'speaking',
    cadence: 'Daily Threads + Weekend Rooms',
    summary: 'Open peer network connecting Engineering, Medical, Law, Management, Commerce, and Arts students on equal footing.',
  },
  {
    id: 'eco-02',
    number: '02',
    name: 'InteractUp Professionals',
    subtitle: 'Cross-Industry Career Roundtables',
    category: 'Hard Skills & Careers',
    pillar: 'projects',
    cadence: 'Bi-Weekly Saturday Sessions',
    summary: 'Candid peer discussions for working professionals navigating team leadership, switching roles, and executive communication.',
  },
  {
    id: 'eco-03',
    number: '03',
    name: 'Fluency & Weekend Sessions',
    subtitle: 'Consistent Timed Speaking Practice',
    category: 'Soft Skills & Stage',
    pillar: 'speaking',
    cadence: 'Every Sat & Sun',
    summary: 'Low-friction speaking drills focused on eliminating hesitation, structuring 60-second thoughts, and active listening.',
  },
  {
    id: 'eco-04',
    number: '04',
    name: 'Mind Nutrients',
    subtitle: 'Hard Skills: Finance, AI & Strategy',
    category: 'Hard Skills & Careers',
    pillar: 'projects',
    cadence: 'Invite-Only Monthly Briefings',
    summary: 'Practitioner-led sessions on financial valuations, applied AI workflows, and real business strategy cases.',
  },
  {
    id: 'eco-05',
    number: '05',
    name: 'Live Projects',
    subtitle: 'Paid & Certified Field Audits',
    category: 'Execution & Startups',
    pillar: 'projects',
    cadence: 'Rolling Multi-City Cohorts',
    summary: 'Hands-on Mystery Audits, Fixed Asset Audits, Stock Audits, and Youth Market Research across 45+ Indian cities.',
  },
  {
    id: 'eco-06',
    number: '06',
    name: 'InspireTalk',
    subtitle: 'Unscripted Talks With Industry Leaders',
    category: 'Hard Skills & Careers',
    pillar: 'speaking',
    cadence: 'Monthly Flagship Broadcast',
    summary: 'Long-form Q&A conversations with founders, HR heads, finance specialists, and public voices—prioritizing honest trade-offs.',
  },
  {
    id: 'eco-07',
    number: '07',
    name: 'Theatre Group',
    subtitle: 'Voice Modulation, Presence & Improv',
    category: 'Soft Skills & Stage',
    pillar: 'speaking',
    cadence: 'Weekly Workshop Drills',
    summary: 'Practical theatre exercises for breath control, body posture, vocal projection, and thinking on your feet.',
  },
  {
    id: 'eco-08',
    number: '08',
    name: 'LinkedIn Personal Branding',
    subtitle: 'Clear Writing & Professional Visibility',
    category: 'Hard Skills & Careers',
    pillar: 'projects',
    cadence: 'Cohort Critiques Twice a Month',
    summary: 'Peer editing circles that help members document real projects and lessons cleanly without inflated corporate jargon.',
  },
  {
    id: 'eco-09',
    number: '09',
    name: 'Blueprint Syndicate',
    subtitle: 'Early Startup Validation & Teardowns',
    category: 'Execution & Startups',
    pillar: 'startups',
    cadence: 'Bi-Weekly Teardown Rooms',
    summary: 'Structured review board where student and professional builders stress-test assumptions before writing full code.',
  },
  {
    id: 'eco-10',
    number: '10',
    name: 'Start-Up Group',
    subtitle: 'Founder Pitch Rooms & Expos',
    category: 'Execution & Startups',
    pillar: 'startups',
    cadence: 'Monthly Pitch Nights',
    summary: 'Active builder collective hosting elevator pitch drills, co-founder matching, and national funding expos.',
  },
  {
    id: 'eco-11',
    number: '11',
    name: 'Connect Circle',
    subtitle: 'Mental Wellness & Peer Support',
    category: 'Wellness & Global',
    pillar: 'community',
    cadence: 'Weekly Sunday Mixers',
    summary: 'Safe, moderated small-group conversations around burnout, exam stress, career clarity, and honest friendship.',
  },
  {
    id: 'eco-12',
    number: '12',
    name: 'InteractUp Social',
    subtitle: 'Civic & Campus Social Initiatives',
    category: 'Wellness & Global',
    pillar: 'community',
    cadence: 'Quarterly City Drives',
    summary: 'Member-led local outreach—digital literacy clinics, career awareness workshops for schools, and campus drives.',
  },
  {
    id: 'eco-13',
    number: '13',
    name: 'InteractUp International',
    subtitle: 'Global Delegations & Idea Testing',
    category: 'Wellness & Global',
    pillar: 'community',
    cadence: 'Seasonal Delegations',
    summary: 'Cross-border student exchanges, international speaking showcases, and global validation rooms.',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-01',
    category: 'Debates & Battles',
    pillar: 'speaking',
    title: 'Mock Press: Samay Raina Simulation',
    subtitle: 'Rapid-Fire Media Defense Under Humour & Pressure',
    date: 'October 2026',
    city: 'New Delhi Chapter',
    format: 'Live Press Room · 180 Attendees',
    takeaways: [
      'Hold a 2-second pause before answering provocative framing questions instead of rushing defensively.',
      'Separate personal intent from public impact in one clean sentence before addressing jokes or memes.',
      'Use concrete timelines to anchor accountability when reporters press multiple angles at once.',
    ],
  },
  {
    id: 'gal-02',
    category: 'Debates & Battles',
    pillar: 'speaking',
    title: 'Mock Press: Rahul Gandhi Simulation',
    subtitle: 'Policy Cross-Examination & Composed Rebuttal',
    date: 'September 2026',
    city: 'National Online + Campus Hub',
    format: 'Simulated National Press Briefing',
    takeaways: [
      'Redirect loaded yes/no questions back to measurable ground data within the first 15 seconds.',
      'Maintain steady eye contact and even vocal pace when the press floor interrupts.',
      'Acknowledge counter-arguments explicitly—audiences trust speakers who name trade-offs directly.',
    ],
  },
  {
    id: 'gal-03',
    category: 'Reels & Clips',
    pillar: 'speaking',
    title: 'JAM 2.0 Speaking Clash',
    subtitle: '60-Second Zero-Hesitation Elimination Rounds',
    date: 'November 2026',
    city: '45+ Campuses Simultaneous',
    format: '1-Minute Knockout Format · 420 Speakers',
    takeaways: [
      'Open with your conclusion in the first 8 seconds; save backstory only if time remains.',
      'Eliminate filler resets ("basically", "you know") by replacing them with clean breath pauses.',
      'End cleanly on a full sentence before the buzzer rather than trailing off mid-clause.',
    ],
  },
  {
    id: 'gal-04',
    category: 'Leader Talks',
    pillar: 'startups',
    title: 'InspireTalk: Agam Agarwal',
    subtitle: 'Building Community-Led Distribution From Scratch',
    date: 'August 2026',
    city: 'Flagship Live Session',
    format: '45-Min Fireside + 30-Min Open Floor',
    takeaways: [
      'Early traction comes from 50 unscalable personal conversations, not automated outreach blasts.',
      'Document repeatable playbooks after your third event so campus leads can run chapters independently.',
      'Measure retention by who returns the second weekend, not first-day sign-up spikes.',
    ],
  },
  {
    id: 'gal-05',
    category: 'Leader Talks',
    pillar: 'projects',
    title: 'InspireTalk: Rajeev Tiwari',
    subtitle: 'Clarity in Leadership & Operational Rigor',
    date: 'July 2026',
    city: 'Delhi NCR + Livestream',
    format: 'Executive Q&A',
    takeaways: [
      'Write down the three decisions a meeting must produce before opening the floor to opinions.',
      'Strong operators communicate bad news early with two viable fixes attached.',
      'Credibility across teams is built on following through on small mundane commitments.',
    ],
  },
  {
    id: 'gal-06',
    category: 'Leader Talks',
    pillar: 'projects',
    title: 'CA & CFA Elite Panel',
    subtitle: 'Breaking Into Finance Beyond Textbook Ratios',
    date: 'October 2026',
    city: 'Mumbai & Bengaluru Hub',
    format: 'Practitioner Panel · Mind Nutrients Crossover',
    takeaways: [
      'Walk interviewers through how a business actually collects cash before citing valuation formulas.',
      'Audit and stock-check field work gives finance freshers rare intuition for inventory reality.',
      'Explain complex balance-sheet risk in two plain sentences a non-finance founder can act on.',
    ],
  },
  {
    id: 'gal-07',
    category: 'Leader Talks',
    pillar: 'community',
    title: 'HR Lead, Volvo India — Talent & Presence',
    subtitle: 'What Hiring Panels Notice in the First 90 Seconds',
    date: 'November 2026',
    city: 'Bengaluru + Pan-India Stream',
    format: 'Hiring Readiness Roundtable',
    takeaways: [
      'Structured storytelling (Context -> Action -> Measurable Result) outperforms rehearsed buzzwords every time.',
      'Cross-stream exposure signals adaptability faster than narrow academic perfection.',
      'Asking one sharp, well-researched question at the end of an interview changes how panels remember you.',
    ],
  },
];

export const IMMERSION_PARTS = [
  {
    code: 'Part 01',
    pillar: 'speaking',
    title: 'Pedagogy',
    subtitle: 'Applied Workshops & Peer Case Studios',
    detail:
      'Small-cohort faculty and operator workshops in New Delhi focusing on structured persuasion, negotiation, and cross-disciplinary problem framing.',
  },
  {
    code: 'Part 02',
    pillar: 'projects',
    title: 'Market Sprints',
    subtitle: 'Live Ground Audits Across Delhi Markets',
    detail:
      'Mixed teams hit Connaught Place, Karol Bagh, and NCR retail corridors to conduct real consumer interviews and store audits within a 4-hour clock.',
  },
  {
    code: 'Part 03',
    pillar: 'startups',
    title: 'Mind Games',
    subtitle: 'High-Tempo Debates & Crisis Simulations',
    detail:
      'Evening mock press rooms, rapid-fire JAM battles, and 3-person casing sprints designed to build composure under live scrutiny.',
  },
  {
    code: 'Part 04',
    pillar: 'community',
    title: 'Cultural Immersion',
    subtitle: 'Heritage Walks & Inter-Campus Exchange',
    detail:
      'Guided Old Delhi walks, regional food tables, and informal storytelling circles connecting delegates from 45+ Indian cities.',
  },
];

export const ANNOUNCEMENTS = [
  {
    id: 'ann-01',
    date: '12 Dec 2026',
    isoDate: '2026-12-12',
    pillar: 'startups',
    tag: 'National Hackathon',
    title: 'InteractUp Nexus National Hackathon — Builders & Chapter Sprint Open',
    summary:
      'Cross-campus engineering, design, and strategy teams are live this week building next-gen tools for student speaking practice and live project verification.',
  },
  {
    id: 'ann-02',
    date: '08 Dec 2026',
    isoDate: '2026-12-08',
    pillar: 'projects',
    tag: 'Live Projects',
    title: 'Winter Audit Cycle: 420 Field Slots Opened Across 5 Metro Hubs',
    summary:
      'Mystery Audits, Fixed Asset Audits, and Stock Audits are now open for Delhi NCR, Mumbai, Bengaluru, Pune, and Kolkata cohorts.',
  },
  {
    id: 'ann-03',
    date: '01 Dec 2026',
    isoDate: '2026-12-01',
    pillar: 'community',
    tag: 'University Immersion',
    title: 'New Delhi Flagship Immersion — Delegate Nominations Live for Partner Colleges',
    summary:
      'Partner campus chapters may nominate up to 6 multi-stream delegates for the upcoming 4-part New Delhi Immersion edition.',
  },
  {
    id: 'ann-04',
    date: '22 Nov 2026',
    isoDate: '2026-11-22',
    pillar: 'projects',
    tag: 'Mind Nutrients',
    title: 'Q4 Invite-Only Briefing: Applied Financial Valuations & AI Document Workflows',
    summary:
      'Members with 10+ speaking streak days or 1 completed live project receive priority invites to the December Mind Nutrients room.',
  },
];

export const COLLEGE_BENEFITS = [
  {
    number: '01',
    pillar: 'speaking',
    title: 'Campus Competitions',
    subtitle: 'National Debate, JAM & Casing Leagues',
    detail: 'Host turnkey JAM 2.0, Mock Press, and 3-person Casing Challenges on your campus with standardized scoring rubrics and national finals access.',
  },
  {
    number: '02',
    pillar: 'projects',
    title: 'R&D Integration',
    subtitle: 'Applied Field Data for Academic Departments',
    detail: 'Pair faculty-led research questions with InteractUp primary survey infrastructure across 45+ Indian cities.',
  },
  {
    number: '03',
    pillar: 'projects',
    title: 'Campus Live Projects',
    subtitle: 'Verified Audits & Market Research Sprints',
    detail: 'Students across Engineering, Commerce, Law, Medical, and Arts complete real brand checks and stock audits for certificates and stipends.',
  },
  {
    number: '04',
    pillar: 'startups',
    title: 'Curated Internships',
    subtitle: 'Direct Hiring Pipelines From Partner Teams',
    detail: 'Top performers in Streak Arena and Live Projects are fast-tracked to curated startup and corporate internship interviews.',
  },
  {
    number: '05',
    pillar: 'community',
    title: 'International Delegations',
    subtitle: 'Global Showcases via InteractUp International',
    detail: 'Outstanding student speakers and founders represent their college chapter in cross-border dialogue and global idea-testing cohorts.',
  },
  {
    number: '06',
    pillar: 'community',
    title: 'Flagship Immersions',
    subtitle: 'Priority Seats at New Delhi Edition',
    detail: 'Partner institutions receive guaranteed delegate allocations for the 4-part New Delhi Immersion (Pedagogy, Market Sprints, Mind Games, Culture).',
  },
  {
    number: '07',
    pillar: 'projects',
    title: 'Evolving Chapter Perks',
    subtitle: 'Mind Nutrients Access & Mentor Hours',
    detail: 'Active campus chapters unlock invite-only CA/CFA and HR leader roundtables, custom LinkedIn clinics, and chapter recognition.',
  },
];

export const IMPACT_STREAMS = [
  { stream: 'Engineering & Tech', share: '34%', focus: 'Product pitches, AI workflows, technical clarity & campus tech sprints' },
  { stream: 'Commerce & Finance', share: '24%', focus: 'Fixed asset audits, stock audits, valuation clinics & CA/CFA prep circles' },
  { stream: 'Management (BBA/MBA)', share: '18%', focus: 'Soft skills casing challenges, mystery audits & corporate collaborations' },
  { stream: 'Law & Policy', share: '10%', focus: 'Mock press cross-examination, 2-min structured debates & civic drives' },
  { stream: 'Arts & Humanities', share: '8%', focus: 'Theatre group, InspireTalk moderation, youth research & personal branding' },
  { stream: 'Medical & Allied Health', share: '6%', focus: 'Patient communication clarity, Connect Circle wellness & interdisciplinary speaking' },
];

export const CORE_COMMITTEE = [
  {
    name: 'Aarav Kulkarni',
    initials: 'AK',
    pillar: 'community',
    role: 'National Operations & Campus Chapters',
    city: 'Pune',
    background: 'Oversees 45+ campus chapter launches, competition rubrics, and annual Delhi Immersion logistics.',
  },
  {
    name: 'Meera Krishnan',
    initials: 'MK',
    pillar: 'projects',
    role: 'Live Projects & Audit Assurance',
    city: 'Bengaluru',
    background: 'Leads Mystery Audits, Stock Audits, and partner brand verification across 5 metro hubs.',
  },
  {
    name: 'Rohan Malhotra',
    initials: 'RM',
    pillar: 'speaking',
    role: 'Practice Arena & Debate Formats',
    city: 'New Delhi',
    background: 'Designs JAM 2.0, Mock Press simulations, and weekly peer speaking progression standards.',
  },
  {
    name: 'Ananya Sen',
    initials: 'AS',
    pillar: 'projects',
    role: 'Mind Nutrients & Industry Panels',
    city: 'Kolkata',
    background: 'Curates invite-only Finance, AI, and Strategy sessions alongside CA, CFA, and HR leaders.',
  },
  {
    name: 'Siddharth Deshmukh',
    initials: 'SD',
    pillar: 'startups',
    role: 'Start-Up Group & Blueprint Syndicate',
    city: 'Mumbai',
    background: 'Coordinates founder pitch rooms, global idea-testing sprints, and early-stage mentor reviews.',
  },
  {
    name: 'Kavya Nair',
    initials: 'KN',
    pillar: 'community',
    role: 'Connect Circle & InteractUp Social',
    city: 'Hyderabad',
    background: 'Moderates Sunday peer wellness mixers and coordinates city-level social outreach initiatives.',
  },
];

export const STREAK_TIERS = [
  {
    tier: 'Tier 01',
    name: 'First Mic',
    requirement: '3 consecutive weekend or booth sessions',
    unlock: 'Personal filler-word baseline & peer circle badge',
  },
  {
    tier: 'Tier 02',
    name: 'Stage Ready',
    requirement: '10 sessions + 1 Impromptu Debate round',
    unlock: 'Priority invite to Mind Nutrients briefings & Casing teams',
  },
  {
    tier: 'Tier 03',
    name: 'Debate Lead',
    requirement: '25 sessions + 1 completed Live Project',
    unlock: 'Eligible to moderate JAM 2.0 rooms & apply for Delhi Immersion',
  },
];

export const CHAPTER_LEADERBOARD = [
  { chapter: 'DU North Campus Chapter', city: 'New Delhi', activeSpeakers: 312, weeklyConsistency: '94%' },
  { chapter: 'Mumbai Commerce & Law Collective', city: 'Mumbai', activeSpeakers: 268, weeklyConsistency: '91%' },
  { chapter: 'Bengaluru Tech & Builder Hub', city: 'Bengaluru', activeSpeakers: 294, weeklyConsistency: '89%' },
  { chapter: 'Pune Multi-Stream Chapter', city: 'Pune', activeSpeakers: 215, weeklyConsistency: '87%' },
  { chapter: 'Kolkata Presidency & Engineering Wing', city: 'Kolkata', activeSpeakers: 184, weeklyConsistency: '85%' },
];

export const CIRCLE_MATCH_OPTIONS = {
  goals: [
    { id: 'fluency', label: 'Speak fluently without freezing or filler words' },
    { id: 'debates', label: 'Sharpen structured debate & interview answers' },
    { id: 'startup', label: 'Test a startup pitch with candid builders' },
    { id: 'wellness', label: 'Unwind in a calm, honest peer wellness circle' },
  ],
  comfort: [
    { id: 'beginner', label: 'First-timer — prefer small, supportive groups of 6–8' },
    { id: 'intermediate', label: 'Somewhat comfortable — ready for 60s timed turns' },
    { id: 'advanced', label: 'Stage-ready — want rapid rebuttals and Mock Press heat' },
  ],
  slots: [
    { id: 'sat-morning', label: 'Saturday Morning (10:30 – 12:00 IST)' },
    { id: 'sat-evening', label: 'Saturday Evening (19:00 – 20:30 IST)' },
    { id: 'sun-morning', label: 'Sunday Morning (11:00 – 12:30 IST)' },
    { id: 'sun-evening', label: 'Sunday Evening (17:30 – 19:00 IST)' },
  ],
};

export const FAQS = [
  {
    id: 'faq-01',
    question: 'Is InteractUp really 100% free for students and working professionals?',
    answer:
      'Yes. Core speaking circles, weekend JAM 2.0 rooms, Theatre Group drills, Connect Circle wellness mixers, and community debates are completely free. We never charge membership fees to practice speaking.',
  },
  {
    id: 'faq-02',
    question: 'I hesitate or freeze when speaking English in public. Can I still join?',
    answer:
      'Yes—most members join specifically because they hesitate. Start privately in the 30-Second Speak Booth on this site, then join a 6–8 person beginner circle where everyone takes calm, timed turns with zero mockery.',
  },
  {
    id: 'faq-03',
    question: 'Do Live Projects require prior experience or a specific degree stream?',
    answer:
      'No single stream owns Live Projects. Mystery Audits and Youth Market Research welcome Engineering, Medical, Law, Commerce, and Arts students alike. Fixed Asset and Stock Audits include a short pre-sprint checklist training.',
  },
  {
    id: 'faq-04',
    question: 'How can our college or corporate team partner with InteractUp?',
    answer:
      'Open the Partners & Impact tab and submit the Request Partner Chapter form (or corporate brief). Our national committee responds within 48 hours with a tailored campus competition calendar or city audit deployment plan.',
  },
];

// ===========================================================================
// STAGE PASS GATE & DYNAMIC HEADLINE MAPS
// ===========================================================================
export const HERO_HEADLINES = {
  students: {
    line1: 'Drop the script.',
    line2: 'Own every room.',
    accent: '#FF5A36',
  },
  colleges: {
    line1: 'Turn campus potential',
    line2: 'into pan-India proof.',
    accent: '#3B82F6',
  },
  companies: {
    line1: 'Vetted youth cohorts',
    line2: 'across 45+ Indian cities.',
    accent: '#10B981',
  },
  communities: {
    line1: 'Test raw ideas',
    line2: 'on a live national stage.',
    accent: '#F59E0B',
  },
  universal: {
    line1: 'One free stage.',
    line2: 'Four ways to build real momentum.',
    accent: '#FF5A36',
  },
};

export const STAGE_PASS_ROLES = [
  {
    id: 'students',
    label: 'Students & Young Pros',
    shortLabel: 'Students',
    quote: 'Speak better, build proof, find my circle',
    accent: '#FF5A36',
    inkLight: '#C2300E',
    rgb: '255, 90, 54',
    iconName: 'GraduationCap',
    goals: [
      {
        id: 'Conquer Stage Fear',
        label: 'Conquer Stage Fear',
        featureId: 'zap-fillers',
        featureName: 'Speak Booth / Zap the Filler Words',
        questId: 'dq_fillers',
        tab: 'practice',
        payload: { subTab: 'booth', focusId: 'speak-booth-panel' },
      },
      {
        id: 'Join a Pan-India Audit',
        label: 'Join a Pan-India Audit',
        featureId: 'mystery-audit',
        featureName: 'Mystery Audit Simulator',
        questId: 'dq_audit',
        tab: 'projects',
        payload: { subTab: 'live', focusId: 'live-projects-panel' },
      },
      {
        id: 'Prep for Placements & GD',
        label: 'Prep for Placements & GD',
        featureId: 'debate-poll',
        featureName: 'Pick a Side Debate Poll',
        questId: 'dq_fillers',
        tab: 'home',
        payload: { audience: 'students', focusId: 'beat-debate' },
      },
      {
        id: 'Explore 13+ Clubs',
        label: 'Explore 13+ Clubs',
        featureId: 'ecosystems-stack',
        featureName: 'Ecosystems Stack Builder',
        questId: 'dq_stack',
        tab: 'community',
        payload: { subTab: 'ecosystems' },
      },
    ],
  },
  {
    id: 'colleges',
    label: 'Colleges & Institutions',
    shortLabel: 'Colleges',
    quote: 'Bring chapters, audits & immersion to campus',
    accent: '#3B82F6',
    inkLight: '#2563EB',
    rgb: '59, 130, 246',
    iconName: 'Landmark',
    goals: [
      {
        id: 'Launch an Official Chapter',
        label: 'Launch an Official Chapter',
        featureId: 'chapter-builder',
        featureName: 'Campus Chapter Builder',
        questId: 'dq_campus',
        tab: 'home',
        payload: { audience: 'colleges', focusId: 'beat-workspaces' },
      },
      {
        id: 'Host On-Campus Audits',
        label: 'Host On-Campus Audits',
        featureId: 'mystery-audit',
        featureName: 'Mystery Audit Simulator',
        questId: 'dq_audit',
        tab: 'projects',
        payload: { subTab: 'live', focusId: 'live-projects-panel' },
      },
      {
        id: 'New Delhi Immersion Delegation',
        label: 'New Delhi Immersion Delegation',
        featureId: 'delhi-immersion',
        featureName: 'New Delhi Immersion',
        questId: 'dq_campus',
        tab: 'community',
        payload: { subTab: 'immersion' },
      },
      {
        id: 'View Impact Proof',
        label: 'View Impact Proof',
        featureId: 'campus-roi',
        featureName: 'Campus ROI Calculator',
        questId: 'dq_campus',
        tab: 'partners',
        payload: { subTab: 'chapters' },
      },
    ],
  },
  {
    id: 'companies',
    label: 'Companies & Brands',
    shortLabel: 'Companies',
    quote: 'Run pan-India audits & youth campaigns',
    accent: '#10B981',
    inkLight: '#047857',
    rgb: '16, 185, 129',
    iconName: 'Building2',
    goals: [
      {
        id: 'Run Mystery / Stock Audits',
        label: 'Run Mystery / Stock Audits',
        featureId: 'mystery-audit',
        featureName: 'Mystery Audit Simulator',
        questId: 'dq_audit',
        tab: 'projects',
        payload: { subTab: 'live', focusId: 'live-projects-panel' },
      },
      {
        id: 'Youth Market Research',
        label: 'Youth Market Research',
        featureId: 'city-pulse-map',
        featureName: 'City Pulse Map',
        questId: 'dq_audit',
        tab: 'home',
        payload: { audience: 'companies', focusId: 'beat-workspaces' },
      },
      {
        id: 'Campus Brand Activations',
        label: 'Campus Brand Activations',
        featureId: 'event-gallery',
        featureName: 'Event Gallery Breakdown',
        questId: 'dq_stack',
        tab: 'community',
        payload: { subTab: 'gallery' },
      },
      {
        id: 'Sponsor a National Clash',
        label: 'Sponsor a National Clash',
        featureId: 'brand-partners',
        featureName: 'Brand Collabs & Sponsorships',
        questId: 'dq_campus',
        tab: 'partners',
        payload: { subTab: 'brands' },
      },
    ],
  },
  {
    id: 'communities',
    label: 'Communities & Entrepreneurs',
    shortLabel: 'Communities',
    quote: 'Pitch raw ideas, compete & network',
    accent: '#F59E0B',
    inkLight: '#B45309',
    rgb: '245, 158, 11',
    iconName: 'Rocket',
    goals: [
      {
        id: 'Stress-Test My Startup Pitch',
        label: 'Stress-Test My Startup Pitch',
        featureId: 'pitch-pacer',
        featureName: '60s Pitch Pacer',
        questId: 'dq_pitch',
        tab: 'projects',
        payload: { subTab: 'startup', focusId: 'pitch-timer-panel' },
      },
      {
        id: "Join This Week's Debate",
        label: "Join This Week's Debate",
        featureId: 'debate-poll',
        featureName: 'Pick a Side Debate Poll',
        questId: 'dq_booth',
        tab: 'home',
        payload: { audience: 'communities', focusId: 'beat-debate' },
      },
      {
        id: 'Find a Wellness / Peer Circle',
        label: 'Find a Wellness / Peer Circle',
        featureId: 'circle-matches',
        featureName: 'Circle Matches',
        questId: 'dq_booth',
        tab: 'practice',
        payload: { subTab: 'matches' },
      },
      {
        id: 'Test an Early Prototype',
        label: 'Test an Early Prototype',
        featureId: 'projects-hub',
        featureName: 'Projects Hub',
        questId: 'dq_pitch',
        tab: 'projects',
        payload: { subTab: 'startup' },
      },
    ],
  },
];

export function findStagePassGoalMeta(roleId, goalId) {
  const role = STAGE_PASS_ROLES.find((r) => r.id === roleId);
  if (!role) return null;
  const goal = role.goals.find((g) => g.id === goalId);
  return goal ? { role, goal } : null;
}
