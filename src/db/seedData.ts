import type { Item } from '../types';

export const INITIAL_SEED_ITEMS: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // --- PHYSICAL PILLAR ---
  {
    type: 'task',
    title: 'Daily 2.5L hydration & athletic nutrition protocol',
    pillar: 'physical',
    quadrant: 'do',
    status: 'todo',
    tags: ['health', 'routine'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Schedule annual preventive health & biometric checkup',
    pillar: 'physical',
    quadrant: 'do',
    status: 'todo',
    tags: ['health'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Ergonomic monitor setup & blue-light eye protection check',
    pillar: 'physical',
    quadrant: 'do',
    status: 'todo',
    tags: ['health', 'ergonomics'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Sleep 7+ hours tonight - zero compromise',
    pillar: 'physical',
    quadrant: 'do',
    status: 'todo',
    tags: ['sleep', 'routine'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Build daily workout: 20min run + chest + forearms',
    pillar: 'physical',
    quadrant: 'decide',
    status: 'todo',
    tags: ['fitness'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Plan protein-rich meal every day (eggs, dal, paneer)',
    pillar: 'physical',
    quadrant: 'decide',
    status: 'todo',
    tags: ['nutrition'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Fix posture while coding - get laptop stand',
    pillar: 'physical',
    quadrant: 'decide',
    status: 'todo',
    tags: ['ergonomics'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Executive grooming and professional wardrobe standard',
    pillar: 'physical',
    quadrant: 'decide',
    status: 'todo',
    tags: ['grooming'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Restock daily wellness supplements (Omega-3 & Vitamin D3)',
    pillar: 'physical',
    quadrant: 'delegate',
    status: 'todo',
    tags: ['errand', 'health'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Procrastinating physical conditioning - execute 20m workout first',
    pillar: 'physical',
    quadrant: 'delete',
    status: 'todo',
    tags: ['mindset'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Skipping sleep to scroll Instagram at midnight',
    pillar: 'physical',
    quadrant: 'delete',
    status: 'todo',
    tags: ['bad-habits'],
    isPrivate: false,
  },

  // --- MENTAL PILLAR ---
  {
    type: 'task',
    title: 'Write M2 Unit Test 1 short notes (remad) - before test',
    pillar: 'mental',
    quadrant: 'do',
    status: 'todo',
    tags: ['academics', 'exam'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Complete PHY + BXE + Math + PPS + EM assignments',
    pillar: 'mental',
    quadrant: 'do',
    status: 'todo',
    tags: ['college', 'assignments'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Solve 1 LeetCode problem daily (C++ priority)',
    pillar: 'mental',
    quadrant: 'do',
    status: 'todo',
    tags: ['dsa', 'leetcode', 'c++'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Printouts: Math QB, PPS unit 3/4/5, BXE all, PHY all',
    pillar: 'mental',
    quadrant: 'do',
    status: 'todo',
    tags: ['printouts'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Create 2 desktop folders: 1_ACADEMICS + 2_AI_TOOLS',
    pillar: 'mental',
    quadrant: 'decide',
    status: 'todo',
    tags: ['organization'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'IITM BS DS - PYQ short notes (1 subject/week)',
    pillar: 'mental',
    quadrant: 'decide',
    status: 'todo',
    tags: ['iitm', 'data-science'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Life mind map: ideal day at 27, work backwards',
    pillar: 'mental',
    quadrant: 'decide',
    status: 'todo',
    tags: ['vision', 'planning'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'English - read 1 article/day (BBC, The Hindu)',
    pillar: 'mental',
    quadrant: 'decide',
    status: 'todo',
    tags: ['reading', 'vocabulary'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Send printout list to campus print shop',
    pillar: 'mental',
    quadrant: 'delegate',
    status: 'todo',
    tags: ['errand'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: "YouTube 'study with me' videos = procrastination",
    pillar: 'mental',
    quadrant: 'delete',
    status: 'todo',
    tags: ['elimination'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Multitasking while studying - kills retention',
    pillar: 'mental',
    quadrant: 'delete',
    status: 'todo',
    tags: ['elimination'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Self-critical rumination during hard engineering sprints',
    pillar: 'mental',
    quadrant: 'delete',
    status: 'todo',
    tags: ['mindset'],
    isPrivate: false,
  },

  // --- RELATIONAL PILLAR ---
  {
    type: 'task',
    title: 'Update LinkedIn: photo, headline, DYPIT + IITM, skills',
    pillar: 'relational',
    quadrant: 'do',
    status: 'todo',
    tags: ['networking', 'linkedin'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Stop isolating - share ONE win today with a friend',
    pillar: 'relational',
    quadrant: 'do',
    status: 'todo',
    tags: ['friendship'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Build HFT/quant community on LinkedIn (connect weekly)',
    pillar: 'relational',
    quadrant: 'decide',
    status: 'todo',
    tags: ['hft', 'quant', 'network'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Practice remembering names - repeat name 3x when you meet',
    pillar: 'relational',
    quadrant: 'decide',
    status: 'todo',
    tags: ['social-skills'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Join hackathon team or coding club for brotherhood',
    pillar: 'relational',
    quadrant: 'decide',
    status: 'todo',
    tags: ['hackathon', 'community'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Attend at least 1 tech event/meetup per semester',
    pillar: 'relational',
    quadrant: 'decide',
    status: 'todo',
    tags: ['meetup'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Mindless Instagram scrolling - zero ROI, pure dopamine drain',
    pillar: 'relational',
    quadrant: 'delete',
    status: 'todo',
    tags: ['elimination'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Comparing yourself to others without action - pointless spiral',
    pillar: 'relational',
    quadrant: 'delete',
    status: 'todo',
    tags: ['mindset'],
    isPrivate: false,
  },

  // --- SPIRITUAL PILLAR ---
  {
    type: 'task',
    title: 'Start 10-min morning meditation - breath counting, no apps',
    pillar: 'spiritual',
    quadrant: 'do',
    status: 'todo',
    tags: ['meditation', 'clarity'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Write your WHY: why HFT? What does ideal life look like?',
    pillar: 'spiritual',
    quadrant: 'do',
    status: 'todo',
    tags: ['purpose', 'journal'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Read Atomic Habits (1st mental toughness book)',
    pillar: 'spiritual',
    quadrant: 'decide',
    status: 'todo',
    tags: ['books', 'habits'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Study consciousness + philosophy of mind (intro level)',
    pillar: 'spiritual',
    quadrant: 'decide',
    status: 'todo',
    tags: ['philosophy'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: '2-hour life planning: direction, goals, 5-year vision',
    pillar: 'spiritual',
    quadrant: 'decide',
    status: 'todo',
    tags: ['vision'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Study Stoicism - Marcus Aurelius (free on Project Gutenberg)',
    pillar: 'spiritual',
    quadrant: 'decide',
    status: 'todo',
    tags: ['stoicism'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Overthinking without execution - action kills anxiety',
    pillar: 'spiritual',
    quadrant: 'delete',
    status: 'todo',
    tags: ['action'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: "Waiting to feel 'motivated' - discipline > motivation always",
    pillar: 'spiritual',
    quadrant: 'delete',
    status: 'todo',
    tags: ['discipline'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Planning 100 things, executing 0 - pick 3 tasks max/day',
    pillar: 'spiritual',
    quadrant: 'delete',
    status: 'todo',
    tags: ['focus'],
    isPrivate: false,
  },

  // --- FINANCIAL PILLAR ---
  {
    type: 'task',
    title: 'LeetCode daily: arrays, hashmaps, heaps, binary search (C++)',
    pillar: 'financial',
    quadrant: 'do',
    status: 'todo',
    tags: ['hft', 'leetcode', 'c++'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Study HFT firms: Graviton, iRage, Quadeye, Tower India',
    pillar: 'financial',
    quadrant: 'do',
    status: 'todo',
    tags: ['hft', 'careers'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Push ALL code to GitHub - this IS your HFT resume',
    pillar: 'financial',
    quadrant: 'do',
    status: 'todo',
    tags: ['github', 'portfolio'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Learn algo trading Python: backtrader / zipline (1hr/week)',
    pillar: 'financial',
    quadrant: 'decide',
    status: 'todo',
    tags: ['algo-trading', 'python'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Build 1 original TradingView Pine Script indicator',
    pillar: 'financial',
    quadrant: 'decide',
    status: 'todo',
    tags: ['tradingview', 'pinescript'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'IITM priority: Statistics → Python → ML (in order)',
    pillar: 'financial',
    quadrant: 'decide',
    status: 'todo',
    tags: ['iitm', 'ml'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Pick 1 research paper topic (chess+quant signal idea)',
    pillar: 'financial',
    quadrant: 'decide',
    status: 'todo',
    tags: ['research', 'quant'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Plan GSoC application for Year 3 (start repo now)',
    pillar: 'financial',
    quadrant: 'decide',
    status: 'todo',
    tags: ['gsoc', 'opensource'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'GRE backup: CMU MSCF / Columbia MFE / NYU Tandon',
    pillar: 'financial',
    quadrant: 'decide',
    status: 'todo',
    tags: ['gre', 'masters'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Delegate non-core retail & administrative errands',
    pillar: 'financial',
    quadrant: 'delegate',
    status: 'todo',
    tags: ['delegation', 'operations'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Course hoarding without execution - complete current curriculum first',
    pillar: 'financial',
    quadrant: 'delete',
    status: 'todo',
    tags: ['focus'],
    isPrivate: false,
  },
  {
    type: 'task',
    title: 'Speculative side ventures without clear mathematical edge',
    pillar: 'financial',
    quadrant: 'delete',
    status: 'todo',
    tags: ['career-focus'],
    isPrivate: false,
  },

  // --- MY NOTES (AUTHENTIC USER KNOWLEDGE BASE FROM IMAGES 2, 4, 5) ---
  {
    type: 'note',
    title: '📲 Instagram Albums — 7 Pillars of Life',
    pillar: 'relational',
    pinned: true,
    color: 'purple',
    category: '7 Pillars',
    body: `Every saved post belongs to one of these 7 pillars. Name your Instagram collections exactly as shown below:

▶ 💪 BODY
- Athletic workouts, progressive overload & physical stamina
- Food & athletic nutrition (high protein, hydration 2.5L+)
- Lookmaxxing · handsome face · skincare · hair grooming
- Restorative sleep hygiene & posture mechanics

▶ 🧠 MIND
- Mental models & first-principles cognitive engineering
- Deep focus sprints & dopamine regulation
- DSA problem solving (LeetCode & C++ algorithmic thinking)
- Academics, active recall & lifelong reading

▶ 💰 MONEY
- Wealth creation principles & financial runway
- Quantitative finance & algorithmic trading Python
- Passive income engines (make money while sleeping)
- Asymmetric compounding equity & asset allocation

▶ 🌍 WORLD
- Geopolitical shifts, macro history & global trade
- Technological revolutions & AI agent automation
- Market structure dynamics & global incentives

▶ 🎯 SKILLS
- DSA Projects (LeetCode, HackerRank, GitHub repos)
- Quantitative Python (Pandas, PyTorch, Q-Fin, Backtrader)
- C++ Systems programming & latency engineering
- High-performance web architectures

▶ 👥 SOCIAL
- Communication & articulate charisma
- Family & wedding / partner goals
- Long-term high-integrity friendships & peer mastermind
- Personal brand, GitHub authority & sovereign reputation

▶ 💫 LIFESTYLE
- Minimalist executive aesthetics & clean living spaces
- Wardrobe color theory & tailored presentation
- Intentional time freedom & daily serenity

💡 **How to use:** Open Instagram → Saved → Create a collection for each Pillar. Inside each, save posts accordingly. Review weekly.`,
    isPrivate: false,
    tags: ['7-pillars', 'instagram-album', 'life-os', 'notion']
  },
  {
    type: 'note',
    title: 'ALL RTT PDF',
    pillar: 'mental',
    pinned: true,
    color: 'blue',
    category: 'Personal',
    body: `{Now make a best website so I can visit daily basis
Now look first divide those tasks into 5 parts:
1. Physical Energy Engine (20m workout + nutrition)
2. Cognitive Deep Work (LeetCode DSA + Academics)
3. Financial Roadmap (Algo Trading + Quant Prep)
4. Second Brain Knowledge (PARA + Mind Maps)
5. Sovereign Daily Execution (Eisenhower Q1/Q2 priority)}`,
    isPrivate: false,
    tags: ['brain-dump', 'rtt', 'website-plan']
  },
  {
    type: 'note',
    title: 'All random thoughts & tasks 📝 (brain dump 🧠)',
    pillar: 'mental',
    pinned: true,
    color: 'yellow',
    category: 'Personal',
    body: `All random thoughts & tasks 📝 (brain dump 🧠)
1) {1} write assignments & unit test notes
2) {2} LeetCode daily problem in C++
3) {3} IITM Python & Statistics modules
4) {4} Research paper outline on quant trading signals

Relevant References & Previews:
- Online Shopping: https://thesouledstore.com (Executive Wardrobe)
- O'Reilly Media: https://amazon.com (Algorithmic Trading & High Frequency Finance)`,
    isPrivate: false,
    tags: ['brain-dump', 'tasks', 'shopping']
  },
  {
    type: 'note',
    title: '📚 Which Path To Choice 🎓',
    pillar: 'financial',
    pinned: true,
    color: 'blue',
    category: 'Career',
    body: `Topic what to do after engineering but starting from 2nd year:

PRIMARY TARGET: HFT Quantitative Developer / Researcher
- Graviton, iRage, Quadeye, Tower Research
- Core stack: Modern C++, Advanced DSA, Python (PyTorch, Pandas, NumPy)

ACADEMIC EXCELLENCE:
- IITM BS Degree: Statistics → Python → Machine Learning
- CGPA target: > 8.5 consistent

BACKUP TARGET: MS Abroad (Quantitative Finance / Computational Science)
- Target programs: CMU MSCF, Columbia MFE, NYU Tandon
- Standardized: GRE + TOEFL preparation starting Year 3

OPEN SOURCE & RESEARCH:
- GSoC Year 3 application (build repository portfolio now)
- Independent research paper: Chess positional evaluation translated to market microstructure signals`,
    isPrivate: false,
    tags: ['career', 'hft', 'engineering', 'iitm']
  },
  {
    type: 'note',
    title: '1) DSA Projects - leetcode',
    pillar: 'mental',
    pinned: false,
    color: 'green',
    category: 'DSA',
    body: `1) DSA Projects - leetcode hackerrank github - python (q-fin, pandas, pytorch, etc) c++ - html php...

Core Modules to Complete:
- Dynamic Programming & Bit Manipulation (C++)
- Graph Algorithms: BFS, DFS, Dijkstra, Topo Sort
- High-Performance Backtesting Engine in Python
- PyTorch Custom Neural Network for Time Series Forecasting
- Memory-Safe Low Latency Order Book Simulator in C++`,
    isPrivate: false,
    tags: ['dsa', 'leetcode', 'c++', 'python', 'pytorch']
  },
  {
    type: 'note',
    title: 'Instyout',
    pillar: 'physical',
    pinned: false,
    color: 'red',
    category: 'Personal',
    body: `Instagram
Food
Physical - 1] bodybuilding - 1) gym routines, 2) progressive overload, 3) recovery.

Reference: Data Science & AI Curriculum: https://sites.google.com`,
    isPrivate: false,
    tags: ['instagram', 'bodybuilding', 'fitness']
  },
  {
    type: 'note',
    title: 'ONLY CORRECT ANSWER ARE ALLOWED',
    pillar: 'mental',
    pinned: false,
    color: 'purple',
    category: 'Personal',
    body: `(Give me a NO-BULLSHIT, step-by-step, ultra-detailed, and actionable breakdown)

First-Principles Operating Philosophy:
1. Ruthless elimination of low-leverage distractions.
2. Prioritize Q2 Strategic Compounding over passive entertainment.
3. Every hour invested must leave behind a reusable asset, code repo, or physical improvement.
4. Measure 7-day velocity with verifiable telemetry, zero fake dopamine.`,
    isPrivate: false,
    tags: ['philosophy', 'first-principles', 'mindset']
  },
  {
    type: 'note',
    title: 'What is life / lifemaxxing / the game that we play',
    pillar: 'spiritual',
    pinned: false,
    color: 'yellow',
    category: 'Bing',
    body: `Money / wealth / career / work / skill / building sovereign assets.

Life is an iterated game of leverage, energy, and compounding.
- Biological fuel gives the baseline stamina to work without burning out.
- High-income technical skills provide uncapped asymmetric financial leverage.
- Stoic equanimity guarantees that external volatility cannot break internal peace.`,
    isPrivate: false,
    tags: ['lifemaxxing', 'bing', 'philosophy']
  },
  {
    type: 'note',
    title: 'I will achieve all goals that man or human can achieve',
    pillar: 'financial',
    pinned: false,
    color: 'green',
    category: 'Chat gpt 1',
    body: `💵 (make money while sleeping)

Compounding flywheel:
1. Build scalable software products that solve real pain.
2. Publish verifiable open-source code and engineering write-ups.
3. Automate repetitive business workflows via AI agent pipelines.
4. Reinvest surplus capital into high-yield compounding assets.`,
    isPrivate: false,
    tags: ['goals', 'wealth', 'chatgpt']
  },
  {
    type: 'note',
    title: 'Books Roadmap',
    pillar: 'mental',
    pinned: false,
    color: 'yellow',
    category: 'Chat GPT 2',
    body: `1. Atomic Habits - James Clear
2. The Intelligent Investor - Graham
3. Algorithmic Trading - Ernest Chan
4. Python for Finance - Yves Hilpisch
5. Thinking in Bets - Annie Duke
6. Meditations - Marcus Aurelius (free)

Rule: finish ONE before starting next.`,
    isPrivate: false,
    tags: ['books', 'study']
  },
  {
    type: 'note',
    title: 'Shopping List (Priority Order)',
    pillar: 'physical',
    pinned: false,
    color: 'green',
    category: 'Personal',
    body: `⚡ URGENT:
- Daily Multivitamins & Omega-3
- Executive archival notebook & gel pens
- Ergonomic wrist support

📅 MEDIUM:
- Premium aluminum laptop stand
- High-capacity fast-charging power bank
- Noise-cancelling productivity headphones

✨ LATER:
- Ergonomic mechanical keyboard
- Ultra-wide 4K productivity monitor
- Executive desk ergonomics`,
    isPrivate: false,
    tags: ['shopping', 'errands']
  }
];
