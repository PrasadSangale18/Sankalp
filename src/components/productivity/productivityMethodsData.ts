export type UtilityCategory = 
  | 'Tasks & Planning' 
  | 'Goals & Habits' 
  | 'Focus & Time' 
  | 'Notes & Journal' 
  | 'More Tools';

export const REGISTERED_UTILITY_IDS = [
  'daily-journal',
  'daily-planner',
  'deadline-buffer-planner',
  'eisenhower-matrix',
  'focus-timer',
  'goal-tracker',
  'habit-tracker',
  'impact-effort',
  'infinite-whiteboard',
  'kanban-board',
  'note-taking-template',
  'pomodoro',
  'rice-scorer',
  'signature-pad',
  'sticky-notes',
  'time-tracker',
  'todo-list',
  'cogniguide-maker',
  'procrastination-breaker',
] as const;

export type UtilityId = (typeof REGISTERED_UTILITY_IDS)[number];

export const CATEGORIES: (UtilityCategory | 'All')[] = [
  'All',
  'Tasks & Planning',
  'Goals & Habits',
  'Focus & Time',
  'Notes & Journal',
  'More Tools'
];

export type MethodCategory =
  | 'All'
  | 'Time Mastery'
  | 'Accelerated Learning'
  | 'Stress & Energy'
  | 'Anti-Patterns (Wasters)'
  | 'Execution Flow';

export const METHOD_CATEGORIES: MethodCategory[] = [
  'All',
  'Time Mastery',
  'Accelerated Learning',
  'Stress & Energy',
  'Anti-Patterns (Wasters)',
  'Execution Flow'
];

export interface ProductivityMethod {
  id: string;
  name: string;
  tagline: string;
  origin: string;
  rule: string;
  steps?: string[];
  icon: string;
  targetUtilId: UtilityId;
  targetUtilName: string;
  badgeColor: string;
  is15Mastery?: boolean;
  category?: MethodCategory;
}

export const PRODUCTIVITY_METHODS: ProductivityMethod[] = [
  {
    id: 'seinfeld-strategy-mastery',
    name: "#3 The Seinfeld Strategy",
    tagline: "Manage your time by turning goals into daily measurable habits. Never take 2 days off.",
    origin: "Jerry Seinfeld (Don't Break The Chain)",
    rule: "Keep up the daily streak for as long as you can and never take 2 days off. One day is okay, two days are not.",
    steps: [
      "Manage your time by turning goals into daily measurable habits.",
      "Keep up the daily streak for as long as you can and never take 2 days off.",
      "One day is okay, two days are not.",
      "Track daily consistency on your calendar or habit board without interruption."
    ],
    icon: 'flame',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },
  {
    id: 'pomodoro-technique-mastery',
    name: "#4 The Pomodoro Technique",
    tagline: "Work in 25-minute sprints, then take a 5-minute rest without screens.",
    origin: "Francesco Cirillo",
    rule: "Pair this with task batching to power through your to-do list and complete more than you thought possible.",
    steps: [
      "Choose a task",
      "Set a timer for 25 minutes",
      "Work without distractions until the timer rings",
      "Take a short 5-minute break without screens",
      "Repeat for 4 cycles, then take a longer restorative rest"
    ],
    icon: 'clock',
    targetUtilId: 'pomodoro',
    targetUtilName: 'Pomodoro Timer',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },
  {
    id: 'digital-detox-mastery',
    name: "#8 Digital Detox",
    tagline: "Schedule regular periods of time away from digital devices for superior mental clarity.",
    origin: "Cognitive Neurobiology & Attention Recovery",
    rule: "Return to your work with superior mental clarity and productivity by scheduling screen-free reset windows.",
    steps: [
      "Aim to do this a few times per day.",
      "Go for a walk, get a coffee, chat to a colleague, all without any screens.",
      "It gives you time to reset and attack your next work block.",
      "Clear attentional residue and recharge prefrontal cognitive endurance."
    ],
    icon: 'sparkles',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Timer & Deep Rest',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Stress & Energy',
    is15Mastery: true
  },
  {
    id: 'time-blocking-mastery',
    name: "#9 Time Blocking",
    tagline: "Set aside certain chunks of time to focus on a given task or activity.",
    origin: "Cal Newport (Deep Work) & Elon Musk",
    rule: "Plan your day in blocks, allocate time to each task, and commit to it without context switching.",
    steps: [
      "Define dedicated blocks: e.g. 'I will work on a first draft of my blog post from 9 am to 11 am tomorrow.'",
      "Plan your day in blocks, allocate time to each task and commit to it.",
      "Protect Deep Work blocks (e.g. 9-11 AM, 3-5 PM) from unplanned meetings.",
      "Cluster administrative tasks, meetings, and calls into separate operational blocks."
    ],
    icon: 'calendar',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner & Time Blocking',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },
  {
    id: 'eight-eight-eight-rule',
    name: "#10 The 8/8/8 Rule",
    tagline: "When choosing tasks to spend time on, ask how you will feel in 8 Mins, 8 Months, 8 Years.",
    origin: "Perspective Architecture & Decision Theory",
    rule: "When choosing tasks to spend time on, ask yourself how you will feel in 8 Mins, 8 Months, 8 Years. This will help you decide what is really worth your time.",
    steps: [
      "When choosing tasks to spend time on, ask yourself how you will feel in...",
      "• 8 Mins",
      "• 8 Months",
      "• 8 Years",
      "This will help you decide what is really worth your time and eliminate impulse busywork."
    ],
    icon: 'eye',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    category: 'Accelerated Learning',
    is15Mastery: true
  },

  {
    id: 'two-pizza-rule',
    name: "The Two-Pizza Rule",
    tagline: "If two pizzas can't feed the team, it's too big. Keep units to 5-8 people to maximize velocity.",
    origin: "Jeff Bezos (Amazon)",
    rule: "More people create more conversations, slower decisions, and diluted accountability. Small 5-8 person cells move 10x faster.",
    steps: ["Audit Group or Project Headcount","Identify Communication Overhead","Split Work into Autonomous 2-Pizza Cells","Decouple Dependencies"],
    icon: 'users',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board',
    badgeColor: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },

  {
    id: 'ten-minute-meeting-rule',
    name: "The 10-Minute Meeting Rule",
    tagline: "One topic. One decision. 10 minutes. Short meetings force clearer thinking and quicker decisions.",
    origin: "Richard Branson (Virgin)",
    rule: "Work expands to fill meeting duration. Cap meetings at 10 minutes with exactly one agenda item and one mandatory decision.",
    steps: ["Define 1 Specific Topic","Enforce Strict 10-Minute Timer","Force 1 Clear Operational Decision","Adjourn Immediately"],
    icon: 'clock',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Timer',
    badgeColor: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },

  {
    id: 'four-buckets-rule',
    name: "The Four Buckets Rule (Attention Residue)",
    tagline: "Constantly switching between unrelated tasks drains focus. Group similar work into 4 dedicated blocks.",
    origin: "Bill Gates (Microsoft)",
    rule: "Attention residue happens when part of your mind stays stuck on previous tasks. Divide your day into 4 dedicated blocks for 4 work types.",
    steps: ["Categorize Day into 4 Work Buckets","Assign Deep Work, Meetings, Admin, Strategic","Eliminate Switching Within Any Bucket","Reap Zero Attention Residue"],
    icon: 'layers',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner & Time Blocking',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },

  {
    id: 'keep-it-simple-rule',
    name: "Keep It Simple Rule (Subtractive Design)",
    tagline: 'Complexity increases cognitive load. Ask: "What can I remove instead of adding more?"',
    origin: "Steve Jobs (Apple)",
    rule: "The best systems aren't those with the most features—they're the easiest to use. Simplicity removes distractions and makes execution effortless.",
    steps: ["Audit Task & System Complexity","Ask: What can I remove instead of adding?","Eliminate Low-Value Friction & Chores","Execute with Pure Clarity"],
    icon: 'sliders',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Impact vs Effort Matrix',
    badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },

  {
    id: 'two-questions-technique',
    name: "The Two Questions Technique",
    tagline: 'Morning: "What good shall I do today?" Evening: "What good have I done today?"',
    origin: "Benjamin Franklin",
    rule: "Regular self-reflection improves self-awareness. Bookend your day with these two questions to recognize mistakes and reinforce compound habits.",
    steps: ["Morning Intention: What good shall I do today?","Focus Daily Action on Stated Intent","Evening Review: What good have I done today?","Calibrate Habits for Tomorrow"],
    icon: 'book-open',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Chronicle',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Accelerated Learning',
    is15Mastery: true
  },

  {
    id: 'bruce-lee-10000-attempts',
    name: "The 10,000 Attempts Rule (Deliberate Practice)",
    tagline: "Don't fear failure; fear not practicing enough. Mastery comes from deliberate repetition with active feedback.",
    origin: "Bruce Lee",
    rule: "Mastery doesn't come from talent alone. It comes from deliberate practice: repeating a skill, receiving feedback, correcting mistakes, and improving each attempt. Every repetition teaches your brain what to keep and what to change.",
    steps: ["Deconstruct Complex Skill into Single Mechanics", "Execute High-Repetition Deliberate Practice", "Gather Immediate Feedback on Errors", "Refine & Repeat 10,000 Times"],
    icon: 'target',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker & Rituals',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    category: 'Accelerated Learning',
    is15Mastery: true
  },

  {
    id: 'biological-scheduling',
    name: "Biological Scheduling (Chronobiology)",
    tagline: "Align task difficulty with circadian energy: 10 AM Hardest Tasks, 12 PM Creative, 2 PM Admin, 4 PM Meetings.",
    origin: "Chronobiology Science & Elevated Path",
    rule: "Identify peak productivity hours based on natural energy cycles. Schedule your most important tasks in your high-energy periods, not when depleted.",
    steps: ["10 AM: Hardest Tasks (Peak Willpower)", "12 PM: Creative Problem Solving", "2 PM: Administrative & Email Batching", "4 PM: Meetings & Team Collaboration"],
    icon: 'clock',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner & Chronobiology',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },

  {
    id: 'digital-detox-protocol',
    name: "Digital Detox (Screen-Free Micro Resets)",
    tagline: "Schedule regular screen-free periods throughout the day to return with superior mental clarity.",
    origin: "Cognitive Ergonomics & Elevated Path",
    rule: "Aim to step away from screens a few times per day: go for a walk, grab a coffee, or chat screen-free. It gives your nervous system time to reset and attack your next work block.",
    steps: ["Schedule Screen-Free Breaks Every 90-120 Min", "Go For A Walk Without Devices", "Rehydrate & Rest Optical Nerves", "Re-enter Work With Restored Prefrontal Focus"],
    icon: 'shield',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Timer & Deep Rest',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    category: 'Stress & Energy',
    is15Mastery: true
  },

  {
    id: 'be-selfish-daily',
    name: "Be Selfish Daily (The Attention Fortress)",
    tagline: "You don't need 8 hours of uninterrupted productivity; you need periods where nothing else gets your attention.",
    origin: "Chris Bailey",
    rule: "Carve out a sacred daily 90-120 minute window. Shut out the world, put all distractions away, and work deeply on what matters most.",
    steps: ["Pick 1 Biological Prime Time Window","Silence All Notifications & Tabs","Lock Out External Distractions","Work Deeply on Vital #1 Priority"],
    icon: 'shield',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Timer & Flow Cockpit',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },

  {
    id: 'four-quarter-comeback',
    name: "The 4-Quarter Comeback",
    tagline: "Bad morning? Divide your day into 4 quarters and reset immediately at the next.",
    origin: "Chris Bailey (Hyperfocus)",
    rule: "Never write off an entire day because of an unproductive morning. Treat each day as 4 quarters: Q1 Morning, Q2 Midday, Q3 Afternoon, Q4 Evening. Missed one? Reset at the next.",
    steps: ["Divide Day Into 4 Quarters","Assess Morning Performance Without Guilt","Execute Clean Mental Reset At Next Quarter","Attack Next Block With Fresh Momentum"],
    icon: 'refresh-cw',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },

  {
    id: 'batch-and-conquer',
    name: "Batch & Conquer (Chris Bailey)",
    tagline: "Constant switching feels productive. It isn't. Group similar tasks together in one block.",
    origin: "Chris Bailey (12 Hacks for Extreme Productivity)",
    rule: "Group similar tasks together in one block: Emails, Calls, Admin. Fewer switches mean more attention stays on the work.",
    steps: ["Group Similar Cognitive Tasks", "Block 1: Batch All Emails", "Block 2: Batch All Calls", "Block 3: Batch All Admin & Invoicing"],
    icon: 'boxes',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner & Time Blocking',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },

  // =========================================================================
  // --- 1. TIME MASTERY SERIES (Infographic 2: 12 Techniques to Master Time) ---
  // =========================================================================
  {
    id: 'pomodoro-technique',
    name: 'Pomodoro Technique',
    tagline: 'Structured 25-minute sprints separated by short recovery intervals.',
    origin: 'Francesco Cirillo',
    rule: 'Protect the 25-minute boundary with zero context switches. Rest deeply on the 5-minute break.',
    steps: ['Work 25 Min', 'Break 5 Min', 'After 4 Cycles', 'Rest 15–30 Min'],
    icon: 'timer',
    targetUtilId: 'pomodoro',
    targetUtilName: 'Pomodoro Timer',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    tagline: 'Separate urgent fires from high-leverage proactive investments across 4 quadrants.',
    origin: 'Dwight D. Eisenhower',
    rule: 'Spend 60%+ of attention on Q2 (Important, Not Urgent) to prevent perpetual crisis firefighting.',
    steps: ['Urgent & Important = Do', 'Important, Not Urgent = Decide', 'Urgent, Not Important = Delegate', 'Neither = Delete'],
    icon: 'grid',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'smart-goals',
    name: 'S.M.A.R.T Goals Framework',
    tagline: 'Specific, Measurable, Attainable, Relevant, and Time-bound goal architecture.',
    origin: 'George T. Doran',
    rule: 'A vague goal generates vague effort. Crystal clarity on target numbers and calendar deadlines produces crisp execution.',
    steps: ['Specific: Precise outcome defined', 'Measurable: Exact metric tracked', 'Attainable: Realistic scope verified', 'Relevant: Aligned with core mission', 'Time-bound: Firm calendar deadline'],
    icon: 'target',
    targetUtilId: 'goal-tracker',
    targetUtilName: 'Goal Tracker & Milestones',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'time-blocking',
    name: 'Timeboxing & Time Blocking',
    tagline: 'Allocate dedicated calendar containers for specific deep work and admin themes.',
    origin: 'Cal Newport & Nir Eyal',
    rule: 'A 40-hour time-blocked work week produces the same high-quality output as a 60+ hour unstructured week.',
    steps: ['Group Similar Objectives', 'Assign Exact Time Windows', 'Treat Blocks As Unbreakable Meetings', 'Protect Buffer Time Between Blocks'],
    icon: 'calendar',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'abcde-method',
    name: 'ABCDE Method',
    tagline: 'Hierarchical daily ranking based on severity of consequences.',
    origin: 'Brian Tracy (Eat That Frog)',
    rule: 'Never do a B task when an A task is left undone. Only move down when the higher tier is cleared.',
    steps: ['A = Must Do (Severe consequences)', 'B = Should Do (Mild consequences)', 'C = Nice To Do (No consequences)', 'D = Delegate (Free up your focus)', 'E = Eliminate (Obsolete or wasteful)'],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'kanban-flow',
    name: 'Kanban Workflow & WIP Limits',
    tagline: 'Visualize workflow stages and enforce strict Work-In-Progress limits.',
    origin: 'Taiichi Ohno (Toyota Production System)',
    rule: 'Stop starting, start finishing. Limit In-Progress column to maximum 3 items to preserve velocity.',
    steps: ['Visualize Tasks On Board', 'Set Strict WIP Limit (Max 3 Active)', 'Pull Next Task Only When Active Is Done', 'Eliminate Bottlenecks Fast'],
    icon: 'workflow',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'start-with-sweat',
    name: 'Start With Sweat (Physical Priming)',
    tagline: 'Before demanding more from your brain, move your body.',
    origin: 'Chris Bailey (Hack #4)',
    rule: 'Morning exercise can help boost energy, clarity, and momentum. Do not underestimate what changing your physical state can do for your mental state.',
    steps: ['Move Your Body Before Mental Work', 'Trigger Neurochemical Clarity', 'Sustain Physical Momentum', 'Enter Deep Work Sharp & Alert'],
    icon: 'flame',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    category: 'Stress & Energy',
    is15Mastery: true
  },
  {
    id: 'ditch-perfectionism',
    name: 'Ditch Perfectionism (Good Enough -> Done -> Improve)',
    tagline: 'Perfectionism feels productive, but waiting until everything is perfect keeps you stuck.',
    origin: 'Chris Bailey (Hack #5)',
    rule: 'Aim for: Good enough -> Done -> Improve. Progress creates momentum; perfection often delays it.',
    steps: ['Acknowledge Perfectionist Resistance', 'Define "Good Enough" First Pass', 'Cross The Finish Line (Done)', 'Iterate and Polish (Improve)'],
    icon: 'sliders',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Action Priority Matrix',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },
  {
    id: 'say-no-because',
    name: 'Say "No Because..." (Attention Guard)',
    tagline: 'Every yes takes your time, your attention, your energy. Protect your time before others spend it for you.',
    origin: 'Chris Bailey (Hack #7)',
    rule: 'If something does not align with your priorities, it is okay to decline. Deliver a clean, respectful "No because..." to defend your focus fortress.',
    steps: ['Audit Incoming Request Alignment', 'Calculate True Cost (Time + Attention)', 'Deliver Crisp "No Because..." Refusal', 'Protect Uninterrupted Deep Work Blocks'],
    icon: 'shield',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix (Q3/Q4 Cockpit)',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },
  {
    id: 'eat-that-frog',
    name: 'Eat That Frog',
    tagline: 'Do the one task you really do not want to do first. Once finished, everything else feels lighter.',
    origin: 'Brian Tracy & Chris Bailey (Hack #6)',
    rule: 'There is usually one task you really do not want to do. Start with the hardest task. Do not spend your best hours avoiding what matters most.',
    steps: ['Identify Hardest Single Task (MIT)', 'Queue As First Circadian Window', 'Zero Digital Interruptions', 'Eat The Frog To Win The Day'],
    icon: 'flame',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'rule-1-3-5',
    name: '1-3-5 Daily Rule',
    tagline: 'Structure your daily queue into 1 Big Task, 3 Medium Tasks, and 5 Little Tasks.',
    origin: 'Alex Cavoulacos & Dr. Miro Bada',
    rule: 'You cannot accomplish 20 things in one day. Focus on 1 needle-mover, 3 operational deliverables, and 5 housekeeping tasks.',
    steps: ['1 Big Task (Highest Leverage)', '3 Medium Tasks (Key Deliverables)', '5 Little Tasks (Admin / Quick Wins)', 'Complete 1 Big Before Anything Else'],
    icon: 'list',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'moscow-prioritization',
    name: 'MoSCoW Prioritization',
    tagline: "Classify deliverables: Must have, Should have, Could have, Won't have.",
    origin: 'Dai Clegg (Dynamic Systems Development)',
    rule: 'Must-haves should never exceed 60% of total sprint capacity to avoid catastrophic crunch.',
    steps: ['Must Have = Non-Negotiable Core', 'Should Have = Important But Workaround Exists', 'Could Have = Delight Features', "Won't Have = Explicitly Deferred"],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'time-tracking-168',
    name: '168 Hours Time Tracking',
    tagline: 'Audit your complete weekly 168-hour budget across work, rest, relationships, and health.',
    origin: 'Laura Vanderkam (168 Hours)',
    rule: 'You have 168 hours every week. Subtract 56 for sleep, 45 for work—you have 67 discretionary hours to design intentionally.',
    steps: ['Log Every Hour For 7 Days', 'Calculate Category Totals', 'Uncover Hidden 15+ Lost Hours', 'Re-Architect Weekly Schedule'],
    icon: 'hourglass',
    targetUtilId: 'time-tracker',
    targetUtilName: 'Time Tracker',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'warren-buffett-5-25',
    name: "Warren Buffett's 5/25 Rule (Rule #1)",
    tagline: 'Ruthlessly avoid good goals to protect your absolute best goals from fragmentation.',
    origin: 'Warren Buffett (Elevated Path)',
    rule: 'Write down 25 goals you want to achieve. Choose your 5 most important ones. Focus on those 5. Everything else becomes a distraction until you have made meaningful progress. More goals ≠ more progress.',
    steps: ['List 25 Goals', 'Prioritize By Importance', 'Only Focus On The Top 5 Tasks', 'Ignore The Remaining 20 Tasks'],
    icon: 'target',
    targetUtilId: 'goal-tracker',
    targetUtilName: 'Goal Tracker & Milestones',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'warren-buffett-keep-it-small',
    name: "Warren Buffett's Rule #2: Keep It Small",
    tagline: 'Complexity slows you down. Ask: "Can I make this simpler?" Less complexity = faster decisions.',
    origin: 'Warren Buffett (Elevated Path)',
    rule: "Large systems can become slow to think, resistant to change, and hard to manage. Don't automatically make things bigger. Less complexity means faster decisions and greater effectiveness.",
    steps: ['Audit System for Creeping Bloat', 'Ask: Can I make this simpler?', 'Eliminate Superfluous Steps & Tools', 'Maximize Execution Velocity'],
    icon: 'minimize-2',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Impact vs Effort Matrix',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    is15Mastery: true,
    category: 'Execution Flow'
  },
  {
    id: 'warren-buffett-be-different',
    name: "Warren Buffett's Rule #3: Be Different",
    tagline: "Don't automatically copy what everyone else is doing. The obvious path is simply the crowded path.",
    origin: 'Warren Buffett (Elevated Path)',
    rule: 'The obvious path is simply the crowded path. Cultivate non-consensus insights and avoid following herd consensus where edge is zero.',
    steps: ['Identify Where The Herd Is Crowded', 'Think Back To First Principles', 'Choose Uncrowded High-Conviction Path', 'Sustain Independent Patience'],
    icon: 'compass',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Impact vs Effort Matrix',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: true,
    category: 'Accelerated Learning'
  },
  {
    id: 'warren-buffett-never-suck-thumb',
    name: "Warren Buffett's Rule #4: Never Suck Your Thumb",
    tagline: 'Any unnecessary sitting and thinking is "thumb sucking". Evaluate → Decide → Then act.',
    origin: 'Warren Buffett (Elevated Path)',
    rule: 'Inaction disguised as contemplation is procrastination. Evaluate key facts, make the clean decision, then execute with zero latency.',
    steps: ['Gather Core Facts Promptly', 'Evaluate Decisively', 'Make The Call With Conviction', 'Act Immediately Without Thumb-Sucking'],
    icon: 'zap',
    targetUtilId: 'todo-list',
    targetUtilName: 'Action List',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: true,
    category: 'Execution Flow'
  },
  {
    id: 'warren-buffett-know-when-to-quit',
    name: "Warren Buffett's Rule #5: Know When to Quit",
    tagline: 'Not every loss deserves another attempt. Quitting the wrong path protects future progress.',
    origin: 'Warren Buffett (Elevated Path)',
    rule: 'Repeating the same mistake makes the loss bigger. When you find yourself in a hole, stop digging. Quitting dead ends preserves compounding energy.',
    steps: ['Recognize Sunk-Cost Fallacies', 'Evaluate Honest Trajectory', 'Stop Digging If The Path Is Broken', 'Reallocate Focus To Compounding Wins'],
    icon: 'slash',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix (Delete Quadrant)',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'warren-buffett-real-productivity-lesson',
    name: "Warren Buffett: The Real Productivity Lesson",
    tagline: "High productivity isn't about squeezing more tasks into your day. It's about better decisions about where your limited attention goes.",
    origin: 'Warren Buffett (Elevated Path)',
    rule: 'Output is governed by where you allocate your scarce attention, not the sheer volume of low-leverage tasks completed.',
    steps: ['Treat Attention As Scarce Capital', 'Say No To Almost Everything', 'Invest Deeply In Top 5 Priorities', 'Protect Time For Compounding Thinking'],
    icon: 'star',
    targetUtilId: 'goal-tracker',
    targetUtilName: 'Goal Tracker & Milestones',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'getting-things-done',
    name: 'Getting Things Done (GTD)',
    tagline: 'The 5-stage workflow to achieve stress-free productivity and mental clarity.',
    origin: 'David Allen',
    rule: 'Your mind is for having ideas, not holding them. Externalize everything into a trusted system.',
    steps: ['1. Capture (Collect everything raw)', '2. Clarify (Process into actionable items)', '3. Organize (Place in context containers)', '4. Reflect (Weekly review & sync)', '5. Engage (Execute with clean clarity)'],
    icon: 'workflow',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },

  // =========================================================================
  // --- 2. ACCELERATED LEARNING (Infographic 3: How to Learn 10x Faster) ---
  // =========================================================================
  {
    id: 'feynman-technique',
    name: 'The Feynman Technique (Learn Anything Faster)',
    tagline: 'True understanding comes from being able to break down ideas into their simplest form—no jargon, no fluff.',
    origin: 'Richard Feynman (Nobel Laureate in Physics) • Elevated Path 4-Step Framework',
    rule: 'This forces deep understanding rather than simple memorization. If you struggle to make it clear, you have found a gap.',
    steps: [
      '1. Choose a Concept: Write topic & quickly brain dump existing knowledge',
      '2. Teach It Simply: Explain to a 10-year-old child; spot clarity gaps',
      '3. Identify Gaps & Go Back to the Source: Review until mastered',
      '4. Simplify & Create Analogies: Formulate vivid mental models'
    ],
    icon: 'brain',
    targetUtilId: 'note-taking-template',
    targetUtilName: 'Note Taking Template',
    badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
    is15Mastery: false,
    category: 'Accelerated Learning'
  },
  {
    id: 'active-recall',
    name: 'Active Recall Retrieval',
    tagline: 'Strengthen neural synapses by forcing your brain to retrieve knowledge without notes.',
    origin: 'Cognitive Science & Natan Mohart',
    rule: 'Passive re-reading creates an illusion of competence. Only effortful retrieval builds permanent mental pathways.',
    steps: ['Read Material Intently Once', 'Close Material Completely', 'Force Brain To Retrieve & Write Summary', 'Check Gaps & Re-test Weak Points'],
    icon: 'zap',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: false,
    category: 'Accelerated Learning'
  },
  {
    id: 'spaced-repetition',
    name: 'Spaced Repetition System (SRS)',
    tagline: 'Review knowledge at expanding temporal intervals (Day 1, 3, 7, 21) to halt Ebbinghaus decay.',
    origin: 'Hermann Ebbinghaus & SuperMemo',
    rule: 'Memory decays exponentially unless retrieved right before the forgetting cliff. Expand spacing to cement retention.',
    steps: ['Day 1: Initial Deep Encoding', 'Day 3: Rapid 5-Min Memory Retrieval', 'Day 7: Application & Problem Solving', 'Day 21: Final Consolidation Review'],
    icon: 'clock',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: false,
    category: 'Accelerated Learning'
  },
  {
    id: 'harvard-learning-5',
    name: '5 Harvard Learning Techniques',
    tagline: 'Spaced Repetition, Practice Testing, Teaching Others, Active Note-Taking, and Feedback Loops.',
    origin: 'Harvard Graduate School of Education',
    rule: 'Synthesize outlines and concept maps; test yourself constantly; teach peers; seek rapid critical feedback.',
    steps: ['1. Spaced Repetition Intervals', '2. High-Frequency Practice Testing', '3. Teaching Concepts To Peers', '4. Visual Concept Mapping', '5. Rapid Iterative Feedback Loops'],
    icon: 'workflow',
    targetUtilId: 'cogniguide-maker',
    targetUtilName: 'CogniGuide Mind Map Studio',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    is15Mastery: false,
    category: 'Accelerated Learning'
  },
  {
    id: 'pareto-learning',
    name: 'Pareto Principle in Accelerated Learning',
    tagline: 'Identify the 20% core foundational concepts that solve 80% of real-world problems.',
    origin: 'Vilfredo Pareto & Natan Mohart',
    rule: 'In coding: arrays, strings, hash maps solve 80% of interview problems. Master fundamentals before obscure edge cases.',
    steps: ['Analyze Problem Domain Distribution', 'Isolate Core 20% Foundational Mechanics', 'Drill Foundations To 95% Mastery', 'Ignore Peripheral Edge Cases Early'],
    icon: 'trending',
    targetUtilId: 'rice-scorer',
    targetUtilName: 'RICE Priority Scorer',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: false,
    category: 'Accelerated Learning'
  },

  // =========================================================================
  // --- 3. STRESS & RESILIENCE (Infographic 5: Strategic Cheat Sheet for CEOs) ---
  // =========================================================================
  {
    id: 'yerkes-dodson-law',
    name: 'Yerkes-Dodson Law: The Stress Sweet Spot',
    tagline: 'The Inverted-U Performance Curve: Modulate arousal to stay in optimal flow and prevent burnout.',
    origin: 'Robert Yerkes & John Dodson (Harvard, 1908)',
    rule: 'Stress is not the enemy—overload is. Too little stress triggers boredom; optimum stress triggers peak flow; excess triggers exhaustion.',
    steps: ['Too Little Stress: Bored / Distracted', 'Optimum Stress: Peak Cognitive Performance', 'Too Much Stress: Mental Fatigue & Whacking', 'Excess Stress: Exhaustion & Severe Burnout'],
    icon: 'brain',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: false,
    category: 'Stress & Energy'
  },
  {
    id: 'four-as-stress-model',
    name: 'The 4 A’s Stress Management Model',
    tagline: 'Choose your stress response strategically: Avoid, Alter, Adapt, or Accept.',
    origin: 'American Psychological Association & Eric Partaker',
    rule: 'It is not about working harder; it is about responding strategically. Match the right A to every stress trigger.',
    steps: ['Avoid: Cut unnecessary meetings & drop low-impact tasks', 'Alter: Delegate smarter & improve broken workflows', 'Adapt: Reframe stress as fuel ("why me" to "what now?")', 'Accept: Recognize what you cannot change today'],
    icon: 'compass',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    is15Mastery: false,
    category: 'Stress & Energy'
  },
  {
    id: 'tactical-micro-recovery',
    name: 'Tactical Stress & Micro-Recovery Protocol',
    tagline: '90-minute ultradian timeboxes paired with 5-10 minute nervous system resets (walk, breathe, think).',
    origin: 'Eric Partaker (CEO Coach)',
    rule: 'Executive function is directly proportional to micro-recovery frequency. 5 minutes of stillness clears cortisol.',
    steps: ['Timeboxing: Block 90-min focus zones (no alerts)', 'Micro-Recovery Breaks: 5-10 min to reset between tasks', 'Exercise = Executive Function: 20 min non-negotiable', 'Guard Evening Circadian Boundaries'],
    icon: 'timer',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: false,
    category: 'Stress & Energy'
  },
  {
    id: 'executive-weekly-debrief',
    name: 'Executive Weekly Debrief (3 Questions)',
    tagline: 'End each week with 3 strategic questions: What worked? What drained me? What needs to change?',
    origin: 'Eric Partaker (The Strategic Cheat Sheet for CEOs)',
    rule: 'Without structured retrospection, you repeat the same structural stress patterns week after week.',
    steps: ['Q1: What worked exceptionally well this week?', 'Q2: What drained my cognitive & emotional energy?', 'Q3: What 1 systemic change will I make next week?', 'Archive Insights in Journal & Reset Capacity'],
    icon: 'list',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    is15Mastery: false,
    category: 'Stress & Energy'
  },
  {
    id: 'strategic-no',
    name: 'The Strategic "No" & Guarded Focus',
    tagline: 'Every "yes" steals executive energy. Guard your focus capital like corporate treasury.',
    origin: 'Eric Partaker & Warren Buffett',
    rule: 'The difference between successful and elite performers is that elite performers say no to almost everything.',
    steps: ['Pause Before Committing To Any New Request', 'Calculate Hidden Hours & Energy Cost', 'Deliver Clean, Respectful Boundary', 'Channel Reclaimed Time Into #1 Priority'],
    icon: 'target',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: false,
    category: 'Stress & Energy'
  },

  // =========================================================================
  // --- 4. ANTI-PATTERNS & TIME WASTERS (Infographic 1: 12 Time Wasters) ---
  // =========================================================================
  {
    id: 'tw-perfectionism',
    name: 'Anti-Pattern: Perfectionism Paralysis',
    tagline: 'Perfection is an illusion that hinders progress and creativity.',
    origin: 'Véronique Barrot',
    rule: 'Ship the messy v1. A good plan executed violently today is far better than a perfect plan next week.',
    steps: ['Notice Perfectionist Hesitation', 'Lower Scope to "Ugly V1"', 'Timebox 15-Minute Draft', 'Ship & Iterate From Real Feedback'],
    icon: 'boxes',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-lack-of-priorities',
    name: 'Anti-Pattern: Lack of Priorities',
    tagline: 'Without clear priorities, everything seems important and urgent.',
    origin: 'Véronique Barrot',
    rule: 'If you have more than 3 priorities, you have none. Anchor to your #1 Most Important Task (MIT).',
    steps: ['Audit Flooded Queue', 'Force Rank by Strategic Leverage', 'Isolate Top 1 MIT', 'Fence Calendar For MIT Execution'],
    icon: 'grid',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-waiting-for-inspiration',
    name: 'Anti-Pattern: Waiting for Inspiration',
    tagline: 'Inspiration is cultivated through physical action, never idle waiting.',
    origin: 'Véronique Barrot',
    rule: 'Amateurs sit and wait for inspiration; professionals just sit down and go to work.',
    steps: ['Acknowledge Mental Inertia', 'Engage 5-Second Countdown (5-4-3-2-1)', 'Type First Incomplete Sentence', 'Momentum Ignites Neural Flow'],
    icon: 'zap',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-amber-500/10 text-amber-500 dark:text-amber-300 border-amber-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-doing-everything-yourself',
    name: 'Anti-Pattern: Doing Everything Yourself',
    tagline: 'Delegation is not a sign of weakness but of high-leverage smart leadership.',
    origin: 'Véronique Barrot',
    rule: 'Focus strictly on your zone of genius. Delegate or automate tasks where someone else or AI is 80% as capable.',
    steps: ['Identify Low-ROI Repetitive Tasks', 'Document Quick 3-Step SOP', 'Delegate or Automate via AI Scripts', 'Inspect Outputs Weekly'],
    icon: 'sliders',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Impact vs. Effort Matrix',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-unfinished-tasks',
    name: 'Anti-Pattern: Clutter of Unfinished Tasks',
    tagline: 'Each open loop and unfinished task clutters your cognitive working memory.',
    origin: 'Véronique Barrot & Bluma Zeigarnik',
    rule: 'Close open loops ruthlessly. Either finish the task, defer it with an explicit calendar date, or formally kill it.',
    steps: ['List All Dangling Half-Finished Loops', 'Kill 50% Obsolete Items Immediately', 'Sprint Finish <15m Items Today', 'Schedule Remaining 20% on Calendar'],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-pleasing-everybody',
    name: 'Anti-Pattern: Trying to Please Everybody',
    tagline: 'It is an impossible task that diverts you from your true path.',
    origin: 'Véronique Barrot',
    rule: 'Saying yes to someone else’s minor request is saying no to your life’s major objective.',
    steps: ['Pause Before Agreeing Automatically', 'Evaluate Request Against Quarterly Goals', 'Deliver Firm, Polite Boundary', 'Re-anchor Focus on Personal Mission'],
    icon: 'compass',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-complaining-energy-drain',
    name: 'Anti-Pattern: Complaining & Rumination',
    tagline: 'It drains mental energy and solves nothing. Action does.',
    origin: 'Véronique Barrot & Marcus Aurelius',
    rule: 'Separate what is in your control from what is not. Pivot immediately from "Why me?" to "What is my next action?"',
    steps: ['Catch First Complaint Thought', 'Ask: Is This In My Direct Control?', 'Discard Uncontrollables Instantly', 'Execute Next Practical Step'],
    icon: 'check',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },
  {
    id: 'tw-repeating-same-mistakes',
    name: 'Anti-Pattern: Repeating the Same Mistakes',
    tagline: 'Repeating the same mistakes keeps you stuck in place without compounding.',
    origin: 'Véronique Barrot & Ray Dalio',
    rule: 'Pain + Reflection = Progress. Run a 5-minute post-mortem on every breakdown to build a permanent defensive heuristic.',
    steps: ['Log Point of Failure Honestly', 'Identify Root Cause Structural Trigger', 'Write 1 System Rule To Prevent Recurrence', 'Add To Daily Execution Checklist'],
    icon: 'workflow',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    is15Mastery: false,
    category: 'Anti-Patterns (Wasters)'
  },

  // =========================================================================
  // --- 5. EXECUTION & DAILY FLOW (Infographic 4: Time Management Cheatsheet) ---
  // =========================================================================
  {
    id: 'domino-effect',
    name: 'The Domino Effect (The ONE Thing)',
    tagline: 'Order tasks so that knocking down the lead domino automatically topples subsequent obstacles.',
    origin: 'Gary Keller & Jay Papasan',
    rule: 'Ask: "What is the ONE thing I can do such that by doing it, everything else will be easier or unnecessary?"',
    steps: ['Identify All Pending Deliverables', 'Ask The Keystone Question', 'Isolate Lead Keystone Domino', 'Execute With 100% Focus'],
    icon: 'workflow',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'not-to-do-list',
    name: 'The Not-To-Do List',
    tagline: 'Explicitly ban low-leverage, non-essential tasks: Automate, Delegate, or Eliminate.',
    origin: 'Tim Ferriss & Dr. Miro Bada',
    rule: 'What you don’t do determines what you can do. A Not-To-Do list protects you from productive procrastination.',
    steps: ['List Recurring Time Drains', 'Classify: Automate / Delegate / Kill', 'Post List In Visual Sight', 'Refuse Entry Into Daily Queue'],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'airplane-mode',
    name: 'Airplane Mode Focus Protocol',
    tagline: 'Total digital quarantine: sever all alerts, chimes, and notifications during focus sprints.',
    origin: 'Cal Newport (Deep Work) & Dr. Miro Bada',
    rule: 'A single notification ping breaks working memory and takes 23 minutes to fully recover.',
    steps: ['Toggle Phone to Airplane Mode', 'Close Slack, Email, and Social Tabs', 'Engage Full-Screen Single Window', 'Sprint With Zero Distractions'],
    icon: 'zap',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'power-hour',
    name: 'The Power Hour',
    tagline: 'Block 60 uninterrupted minutes focused exclusively on a major needle-moving deliverable.',
    origin: 'Dr. Miro Bada (Peak Protocol)',
    rule: '60 minutes of unbroken immersion achieves more than 5 hours of distracted multitasking.',
    steps: ['Define Single Deliverable Scope', 'Lock Door & Disable Notifications', 'Set 60-Minute Countdown Timer', 'Execute Relentlessly Until Chime'],
    icon: 'flame',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'closing-the-day',
    name: 'Closing The Day (Shutdown Ritual)',
    tagline: 'Dedicated evening shutdown: wrap pending tasks, review wins, and stage tomorrow’s top 3.',
    origin: 'Cal Newport & Peak Protocol',
    rule: 'Never end the day with open cognitive loops. Formally shut down work to allow deep neurological recovery.',
    steps: ['Review Completed Daily Tasks', 'Update In-Progress Items & Notes', 'Select Tomorrow’s Top 3 Priorities', 'Say "Shutdown Complete" & Disconnect'],
    icon: 'clock',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'unfinished-symphony',
    name: 'The Unfinished Symphony (Zeigarnik Starter)',
    tagline: 'Intentionally start intimidating tasks to harness psychological tension that drives completion.',
    origin: 'Dr. Bluma Zeigarnik & Peak Protocol',
    rule: 'The human mind hates unfinished tasks. Starting for just 5 minutes creates cognitive pull to see it through.',
    steps: ['Pick Most Intimidating Task', 'Commit to Working Only 5 Minutes', 'Create Imperfect Open Loop', 'Let Zeigarnik Drive Momentum'],
    icon: 'hourglass',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'seesaw-system',
    name: 'The Seesaw System',
    tagline: 'Rhythmically balance high-intensity cognitive sprints with low-stress restorative recovery.',
    origin: 'Dr. Miro Bada (Peak Protocol)',
    rule: 'You cannot sprint all day. Alternate intense problem solving with physical movement, hydration, or walk breaks.',
    steps: ['Sprint 90 Mins Deep Work', 'Seesaw to 15 Mins Physical Motion', 'Batch Low-Cognitive Housekeeping', 'Protect Evening Cognitive Downtime'],
    icon: 'sliders',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: false,
    category: 'Execution Flow'
  },
  {
    id: 'wiseman-method',
    name: 'The 5-Second Rule',
    tagline: 'Bypass hesitation and amygdala paralysis with an immediate 5-4-3-2-1 countdown to action.',
    origin: 'Mel Robbins & Dr. Miro Bada',
    rule: 'The moment you have an instinct to act on a goal, count 5-4-3-2-1 and physically move before your brain invents an excuse.',
    steps: ['Feel Hesitation Or Resistance', 'Count Down: 5 - 4 - 3 - 2 - 1', 'Physically Move & Initiate Action', 'Bypass Prefrontal Rationalization'],
    icon: 'zap',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-amber-500/10 text-amber-500 dark:text-amber-300 border-amber-500/30',
    is15Mastery: true,
    category: 'Execution Flow'
  },
  {
    id: '3-3-3-method',
    name: '3-3-3 Method',
    tagline: 'A balanced daily container: 3 hours of deep work, 3 medium tasks, 3 micro tasks.',
    origin: 'Oliver Burkeman (Four Thousand Weeks)',
    rule: 'Protect 3 uninterrupted morning hours for your primary project before touching administrative overhead.',
    steps: ['3 Hrs Deep Work (Main Project)', '3 Medium Tasks (Urgent/Operational)', '3 Small Tasks (Admin/Maintenance)'],
    icon: 'clock',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
    is15Mastery: true,
    category: 'Execution Flow'
  },
  {
    id: '2-minute-rule',
    name: '2-Minute Rule',
    tagline: 'If an actionable item takes less than 2 minutes, execute it immediately.',
    origin: 'David Allen (Getting Things Done)',
    rule: 'Never store, log, or categorize an action that takes less time to finish than it takes to write down.',
    steps: ['Receive Incoming Item', 'Evaluate: Takes < 2 Minutes?', 'If Yes: Do It Immediately', 'If No: Delegate Or Defer To Matrix'],
    icon: 'check',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: true,
    category: 'Execution Flow'
  },
  {
    id: '5-5-rule',
    name: 'The 5x5 Rule (Perspective & Emotional Control)',
    tagline: 'If it won’t matter in 5 years, don’t spend more than 5 minutes being upset about it.',
    origin: 'Elevated Path Master Series #7 & Cognitive Behavioral Reframing',
    rule: 'Conserve prefrontal bandwidth and eliminate overthinking. Pause before reacting, ask if this will matter in 5 years, and reframe instantly.',
    steps: [
      '1. Pause before reacting to stress or friction',
      '2. Ask the 5x5 question: "Will this matter in 5 years?"',
      '3. If No: Move on immediately with zero mental residue',
      "4. Act, do not overthink; reframe instantly and repeat daily"
    ],
    icon: 'compass',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Perspective Filter',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    is15Mastery: true,
    category: 'Stress & Energy'
  },
  {
    id: 'williams-method',
    name: 'Williams Method',
    tagline: 'Categorize incoming work into Major, Medium, and Minor streams.',
    origin: 'Williams Operational Work Classification',
    rule: 'Never let Minor tasks masquerade as progress while Major deliverables stall.',
    steps: ['Major = High Strategic Leverage', 'Medium = Standard Operational Deadlines', 'Minor = Micro Chores & Housekeeping'],
    icon: 'sliders',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Impact vs. Effort Matrix',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: true,
    category: 'Execution Flow'
  },
  {
    id: 'task-batching',
    name: 'Task Batching',
    tagline: 'Group similar cognitive tasks together to drastically cut context switching.',
    origin: 'Cognitive Ergonomics & Flow Science',
    rule: 'Every context switch incurs a 23-minute cognitive penalty. Batch all emails, phone calls, or reviews into single sessions.',
    steps: ['Group Similar Tasks Together', 'Batch All Communications At Once', 'Batch All Invoicing & Admin In One Window', 'Reduce Distractions & Increase Efficiency'],
    icon: 'boxes',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: '80-20-rule',
    name: 'The 80/20 Principle (Vilfredo Pareto)',
    tagline: 'Identify the small number of inputs that create the majority of your results.',
    origin: 'Vilfredo Pareto (Elevated Path Master Series #4)',
    rule: '20% of effort generates 80% of results. Measure outcomes rigorously, double down on the vital 20% drivers, and eliminate, automate, or delegate the rest.',
    steps: [
      '1. List all your activities or tasks in queue',
      '2. Measure outcomes: revenue, engagement, output, or speed',
      '3. Identify the vital 20% driving most of the results',
      '4. Double down on those highest-leverage activities',
      '5. Eliminate, automate, or delegate the remaining 80%'
    ],
    icon: 'trending',
    targetUtilId: 'rice-scorer',
    targetUtilName: 'RICE Priority Scorer',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'parkinsons-law',
    name: "Parkinson's Law",
    tagline: 'Work expands to fill the time available for its completion.',
    origin: 'Cyril Northcote Parkinson',
    rule: 'Setting tighter deadlines gets tasks done more quickly and efficiently. If you allocate 8 hours, it will take 8 hours; allocate 2 hours, and you will compress effort and finish in 2.',
    steps: ['Define Task Deliverable Scope', 'Artificially Cut Allocated Time In Half', 'Trigger Peak Concentrated Effort', 'Ship On Tight Deadline To Prevent Drag'],
    icon: 'clock',
    targetUtilId: 'deadline-buffer-planner',
    targetUtilName: 'Deadline Buffer Planner',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'map-of-productivity',
    name: 'The Map of Productivity',
    tagline: 'Productive Work = Efficiency (Time Worked × Speed) × Effectiveness (Output ÷ Input).',
    origin: 'Comprehensive Cognitive Architecture',
    rule: 'Balance how fast you work (Efficiency: Discipline, Systems, Tools, AI) with how high the long-term payoff is (Effectiveness: Feedback, Leverage, Compounding).',
    steps: ['Efficiency: Build Discipline & Automated Systems', 'Tools: Leverage AI & Proven Templates', 'Effectiveness: Measure Output over Input Ratio', 'Leverage: Pursue Scalable Opportunities With Mentors'],
    icon: 'workflow',
    targetUtilId: 'cogniguide-maker',
    targetUtilName: 'CogniGuide Mind Map Studio',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },
  {
    id: 'time-audit',
    name: 'Time Audit',
    tagline: 'Track your actual time expenditure in 30-min intervals to uncover invisible leaks.',
    origin: 'Peter Drucker & Laura Vanderkam',
    rule: 'What gets measured gets managed. You cannot master what you do not objectively track.',
    steps: ['Log Every 30-Minute Interval For 7 Days', 'Label Time: Deep Focus, Admin, Distraction', 'Identify Invisible Time Leaks', 'Reclaim 10+ Lost Hours Every Week'],
    icon: 'hourglass',
    targetUtilId: 'time-tracker',
    targetUtilName: 'Time Tracker',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    is15Mastery: true,
    category: 'Time Mastery'
  },

  // =========================================================================
  // --- 6. ADVANCED COGNITIVE & ARCHITECTURAL FRAMEWORKS ---
  // =========================================================================
  {
    id: 'the-ivy-lee-method',
    name: 'The Ivy Lee Method',
    tagline: 'Before tomorrow begins, decide what matters. Write down 6 priorities: #1 -> #2 -> #3 -> #4 -> #5 -> #6.',
    origin: 'Ivy Lee & Chris Bailey (Hack #8)',
    rule: 'Do not jump around. Finish one before starting another. Anything unfinished moves to tomorrow.',
    steps: ['Write Down 6 Priorities At Night', 'Rank In Strict Numerical Order', 'Work On Task #1 Until Complete', 'Move Unfinished Tasks To Tomorrow'],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30',
    category: 'Execution Flow'
  },
  {
    id: 'pickle-jar-theory',
    name: 'The Pickle Jar Theory & RPM',
    tagline: 'Fill your day with Rocks first, then Pebbles, then Sand.',
    origin: 'Stephen Covey / Tony Robbins RPM',
    rule: 'If you put Sand in first, the Rocks will not fit. Schedule primary MIT deliverables before micro-tasks.',
    steps: ['Rocks = Life-Changing MITs', 'Pebbles = Work Deliverables', 'Sand = Social Media & Micro Errands', 'Water = Fluid Relaxation'],
    icon: 'boxes',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    category: 'Execution Flow'
  },
  {
    id: 'habit-stacking',
    name: '66-Day Habit Stacking',
    tagline: 'Anchor new atomic micro-routines onto existing automatic neurological triggers.',
    origin: 'Dr. Phillippa Lally / James Clear (Atomic Habits)',
    rule: 'Formula: "After [CURRENT HABIT], I will [NEW HABIT]." Never miss twice.',
    steps: ['Identify Established Daily Anchor', 'Stack 2-Minute Micro Habit', 'Repeat Daily For 66 Days To Automate', 'Engage Emergency Streak Shields'],
    icon: 'compass',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Execution Flow'
  },
  {
    id: 'rice-scoring',
    name: 'RICE Scoring Model',
    tagline: 'Objective prioritization: (Reach × Impact × Confidence) ÷ Effort.',
    origin: 'Intercom Product Engineering',
    rule: 'Eliminate subjective bias and pet projects by enforcing cold mathematical ROI scoring.',
    steps: ['Score Reach (Users Impacted)', 'Score Impact (0.25 to 3.0)', 'Score Confidence (50% to 100%)', 'Divide By Effort (Person-Weeks)'],
    icon: 'sliders',
    targetUtilId: 'rice-scorer',
    targetUtilName: 'RICE Priority Scorer',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    category: 'Time Mastery'
  },
  {
    id: 'impact-effort-matrix',
    name: 'Action Priority Matrix (Impact vs. Effort)',
    tagline: 'Map tasks across 4 quadrants to uncover Quick Wins and discard Thankless Tasks.',
    origin: 'Six Sigma & Lean Decision Theory',
    rule: 'Attack Quick Wins first to build neurochemical dopamine momentum, then schedule Major Projects.',
    steps: ['Quick Wins (High Impact, Low Effort)', 'Major Projects (High Impact, High Effort)', 'Fill-Ins (Low Impact, Low Effort)', 'Money Pits (Low Impact, High Effort = Avoid)'],
    icon: 'grid',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Impact vs. Effort Matrix',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Time Mastery'
  },
  {
    id: 'dependency-unblocking',
    name: 'Dependency-Driven Unblocking',
    tagline: 'Identify and resolve critical bottlenecks holding back downstream execution.',
    origin: 'Critical Path Method & Theory of Constraints',
    rule: 'Always execute the task that unlocks the highest number of dependent downstream items.',
    steps: ['Map Upstream Dependencies', 'Identify The Critical Path', 'Eliminate Bottlenecks Immediately', 'Unlock Downstream Velocity'],
    icon: 'workflow',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    category: 'Execution Flow'
  },
  {
    id: 'deadline-buffer-planning',
    name: 'Deadline Backward Planning & Buffer Time',
    tagline: 'Plan milestones backward from target date with a 20% buffer factor.',
    origin: 'Agile Critical Chain Project Management',
    rule: 'Never commit 100% of calendar capacity. Always allocate a 20% Parkinson buffer for unknown friction.',
    steps: ['Anchor Target Deadline Date', 'Work Backward Milestone By Milestone', 'Insert 20% Unscheduled Buffer Window', 'Protect Focus Blocks From Slippage'],
    icon: 'calendar',
    targetUtilId: 'deadline-buffer-planner',
    targetUtilName: 'Deadline & Buffer Planner',
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30',
    category: 'Time Mastery'
  },
  {
    id: 'systems-thinking',
    name: 'Systems Thinking: See the Whole. Solve the Real.',
    tagline: 'Look at the big picture, understand how parts connect, and solve problems at the root not just the surface.',
    origin: 'Systems Dynamics & Theory of Constraints (Donella Meadows & Eliyahu Goldratt)',
    rule: "Don't just fix the problem; improve the system. Address the iceberg root cause, eliminate the bottleneck, and limit WIP to protect flow.",
    steps: ['Events (What just happened?)', 'Patterns (What trends exist?)', 'Structures (What systems drive this?)', 'Mental Models (What assumptions allow this?)'],
    icon: 'brain',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    category: 'Accelerated Learning'
  },
  {
    id: 'ooda-loop',
    name: 'The OODA Loop: Rapid Learning & Decision Cycle',
    tagline: 'Observe → Orient → Decide → Act in continuous high-tempo feedback loops.',
    origin: 'Col. John Boyd (USAF Fighter Pilot & Strategic Theorist)',
    rule: 'Operating inside the cycle time of confusion and friction guarantees mastery. Observe unfiltered reality, orient with multidimensional mental models, decide hypotheses, and act decisively.',
    steps: [
      'Observe: Gather active sensor telemetry, unfiltered signals, and empirical ground truth',
      'Orient: Break mental models, synthesize previous experience, genetics, cultural bias, and new data',
      'Decide: Select action hypothesis quickly without over-analysis paralysis',
      'Act: Execute test action rapidly and feed resulting state changes back into Observe'
    ],
    icon: 'target',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix & Execution Loop',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Execution Flow'
  },
  {
    id: 'tesla-mental-prototyping',
    name: "Nikola Tesla's First-Principles Mental Prototyping",
    tagline: 'Simulate, stress-test, and run systems entirely in imagination before touching physical/digital materials.',
    origin: 'Nikola Tesla (My Inventions / First Principles Engineering)',
    rule: '"When I get a new idea, I start at once building it up in my imagination, and make improvements and operate the device entirely in my mind. When I see no fault anywhere, I put into concrete form the final product."',
    steps: [
      'Conception: Define essential physical or mathematical principles without assumptions',
      'Mental Construction: Build full 3D assembly and components purely in imagination',
      'Dynamic Simulation: Mentally run the device over time, observing wear, friction, and thermal edge cases',
      'Fault Elimination: Iterate in thought until zero flaws remain, then construct in reality flawlessly'
    ],
    icon: 'sparkles',
    targetUtilId: 'cogniguide-maker',
    targetUtilName: 'CogniGuide & Mental Prototyping Maker',
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    category: 'Accelerated Learning'
  },
  {
    id: 'working-styles-matrix',
    name: '4 Working Styles Anti-Procrastination Matrix',
    tagline: 'Calibrate your daily execution routine to your cognitive archetype: Planner, Prioritizer, Arranger, or Visualizer.',
    origin: 'Cognitive Ergonomics & Working Style Dynamics',
    rule: 'Procrastination occurs when execution routines mismatch cognitive styles. Match daily cadences (hour-by-hour planning, hardest tasks first, movement breaks, or visual journaling) to cognitive profiles.',
    steps: [
      'Planner Routine: Plan day hour-by-hour → 2h Deep Work Sprint → Stretching Break → Lighter Tasks',
      'Prioritizer Routine: Write To-Do List → Organize Calendar → Start Hardest First → 2h Deep Work',
      'Arranger Routine: Plan day hour-by-hour → 2h Deep Work Sprint → Stretching Break → Lighter Tasks',
      'Visualizer Routine: Decide Day Priority → Write in Journal → Pomodoro 25/5 Cycles → End with Light Tasks'
    ],
    icon: 'compass',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner & Procrastination Lab',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    category: 'Time Mastery'
  },
  {
    id: 'habit-loop-architecture',
    name: '3-Pillar Habit Transformation Flowchart',
    tagline: 'Ground lasting behavioral change across Routine Development, Specific Goals, and Support Systems.',
    origin: 'Behavioral Psychology (@hustling.shark, Charles Duhigg & James Clear)',
    rule: 'Habits survive when Cue kicks the brain into automatic mode, Routine satisfies the itch, Reward rewards the cycle, and Environmental Support removes friction.',
    steps: [
      'Routine Development: Clear Cue (e.g., shoes next to bed) → Automatic Routine → Tangible Reward (prize)',
      'Specific Goals: Research best practices, identify deep motivations (career / regret), and monitor progress',
      'Support Systems: Adjust physical environment (remove junk food / distractions) and inform allies',
      'Accountability & If-Then: Implement pre-committed "If-Then" contingency plans and accountability partners'
    ],
    icon: 'flame',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Atomic Habit Tracker',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Execution Flow'
  },
  {
    id: 'ai-learning-prompts-10x',
    name: '10 AI Prompts to Learn Anything Faster',
    tagline: 'Master any technical or theoretical domain in 1/10th the time with Moritz Kremb’s cognitive prompts.',
    origin: 'Moritz Kremb (The Prompt Warrior - AI Accelerated Learning Framework)',
    rule: 'Never passively consume textbooks. Force active learning through ELI5 simplification, cross-domain analogies, Socratic quizzes, expert roundtables, and critique iteration loops.',
    steps: [
      'Foundation: ELI5 distillation + 3 real-world analogies to make abstract concepts click',
      'Action: Structured milestones study plan + interactive scenario role-playing',
      'Retention: 10-question mixed quiz + mnemonic mental associations',
      'Mastery: Expert roundtable multi-perspective debate + iterative work improvement critique'
    ],
    icon: 'book-open',
    targetUtilId: 'note-taking-template',
    targetUtilName: 'Feynman Note-Taking & AI Prompts',
    badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
    category: 'Accelerated Learning'
  },
  {
    id: 'first-principles-thinking',
    name: 'First Principles Thinking: Deconstruct to Core Truths',
    tagline: 'Question everything until only foundational, indubitable truth remains.',
    origin: 'Elevated Path Master Series #2 (Aristotle & First Principles Physics)',
    rule: '"Boiling problems down to their most fundamental truths." Strip away analogy, hearsay, and convention. Deconstruct from Molecule → Atom → Nucleus → Proton → Quark, then engineer upward.',
    steps: [
      '1. Identify the problem you want to solve',
      '2. Break it down into the fundamental pieces (Molecule → Quark)',
      '3. Question and challenge all implicit assumptions',
      '4. Create a new solution from the ground up'
    ],
    icon: 'sparkles',
    targetUtilId: 'cogniguide-maker',
    targetUtilName: 'CogniGuide & Mental Prototyping Maker',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    category: 'Accelerated Learning'
  },
  {
    id: 'six-thinking-hats',
    name: 'Six Thinking Hats: Parallel Cognitive Mode Switching',
    tagline: 'Switch between distinct modes of thinking instead of mixing them all at once as a team.',
    origin: 'Edward De Bono (Elevated Path Master Series #3)',
    rule: 'Never argue from opposing cognitive states simultaneously. Separate ego from idea by wearing one colored hat at a time (Yellow, Green, Red, White, Black, Blue) in coordinated sequence.',
    steps: [
      'Define the problem or decision clearly',
      'Assign or rotate hats: White (Data/Rationality), Red (Emotions), Black (Negativity/Caution), Yellow (Positivity), Green (Creativity)',
      'Cycle through all six, then summarize findings under the Blue Hat (Process/Control)',
      'End with a concrete decision and actionable plan'
    ],
    icon: 'compass',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Thinking Hats',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Execution Flow'
  },
  {
    id: 'root-cause-toyoda',
    name: 'Root Cause Analysis: Better Diagnosis > More Effort',
    tagline: 'Uncover why something happened, not just what happened, using 10 clinical RCA methods.',
    origin: 'Sakichi Toyoda (Elevated Path Master Series #5 & Lean Engineering)',
    rule: '"Most problems do not need more effort. They need better diagnosis." Deploy the 5 Whys, Fishbone Diagram, FMEA, Barrier Analysis, and Fault-Trees to eradicate systemic failure modes.',
    steps: [
      '1. Define The Problem with empirical precision',
      '2. Identify Possible Causes (Fishbone Diagram & Barrier Analysis)',
      '3. Validate The Root Cause (The 5 Whys & Fault-Tree verification)',
      '4. Design The Solution to permanently prevent recurrence',
      '5. Gather The Telemetry Data to confirm resolution'
    ],
    icon: 'target',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Action Priority Matrix & RCA',
    badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
    category: 'Accelerated Learning'
  },
  {
    id: 'occams-razor',
    name: "Occam's Razor: The Simplest Viable Answer",
    tagline: 'When multiple explanations or solutions exist, the simplest one is usually correct.',
    origin: 'William of Ockham (Elevated Path Master Series #6)',
    rule: '"When faced with two equally good hypotheses, always choose the simpler." Shave away convoluted assumptions, imaginary conspiracies, and over-engineered architectures.',
    steps: [
      '1. Define the problem clearly',
      '2. List all possible explanations or solution pathways',
      '3. Apply the Razor: Which explanation requires the fewest assumptions?',
      '4. Act decisively on the Simplest Viable Answer'
    ],
    icon: 'zap',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix & Simple Execution',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Time Mastery'
  },
  {
    id: 'elastic-habits',
    name: 'Elastic Habits: Mini • Plus • Elite',
    tagline: 'Win the day by participating at any level. Consistency wires the brain; intensity is optional.',
    origin: 'Stephen Guise & Andrew Huberman (Neuroscience of Habit)',
    rule: 'Habits are automated brain shortcuts to conserve metabolic calories (brain consumes 21% of resting energy). Rigid all-or-nothing goals collapse under stress. Give yourself three tiers: Mini, Plus, and Elite.',
    steps: [
      '1. Mini Level: Low-energy baseline (e.g. 20 pushups, 2 pages) — impossible to fail',
      '2. Plus Level: Moderate target (e.g. 20-min workout, 1 full chapter)',
      '3. Elite Level: High-energy peak (e.g. 60-min session, deep sprint)',
      '4. Win the day at ANY level; repetition cuts the neural trail in the forest'
    ],
    icon: 'flame',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker & Elastic Tiers',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },
  {
    id: 'to-start-list',
    name: 'The "To-Start" List',
    tagline: 'Break overwhelming tasks down into their simplest, lowest-friction first step.',
    origin: 'Elevated Path Procrastination Framework #1',
    rule: 'The amygdala perceives massive tasks as a threat. Replace daunting outcome verbs with immediate physical starts (e.g., "Write article" → "Write first sentence").',
    steps: [
      '1. Identify the task you are avoiding on your to-do list',
      '2. Ask: What is the very first physical action that takes <60 seconds?',
      '3. Write ONLY the physical start (e.g. Put on running shoes, Open camera)',
      '4. Execute the start; momentum dissolves the remaining resistance'
    ],
    icon: 'check',
    targetUtilId: 'procrastination-breaker',
    targetUtilName: 'Anti-Procrastination Engine (Elevated Path)',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },
  {
    id: 'temptation-bundling',
    name: 'Temptation Bundling',
    tagline: 'Pair the thing you HAVE to do with the thing you WANT to do.',
    origin: 'Dr. Katy Milkman (Wharton) & Elevated Path Framework #2',
    rule: 'Teach your brain to crave tough tasks by tying them inextricably to high-dopamine rewards (e.g. Watch favorite show only on treadmill; listen to mystery podcast only while doing laundry).',
    steps: [
      '1. List your avoided high-friction obligations (Exercise, Chores, Data entry)',
      '2. List your guilt-inducing indulgences (Podcasts, Shows, Specialty coffees)',
      '3. Create an inviolable bundle: Indulgence is strictly forbidden outside the task',
      '4. Experience the dopamine reward during or immediately after the routine'
    ],
    icon: 'workflow',
    targetUtilId: 'procrastination-breaker',
    targetUtilName: 'Anti-Procrastination Engine (Elevated Path)',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    category: 'Stress & Energy'
  },
  {
    id: 'do-nothing-principle',
    name: 'The "Do Nothing" Principle',
    tagline: 'Give yourself two options: 1. Do the task, or 2. Do NOTHING (literally sit with boredom).',
    origin: 'Raymond Chandler & Elevated Path Framework #4',
    rule: 'Novel writers and deep thinkers use this: You do not have to write, but you are not allowed to do anything else. When the only alternative is staring at a wall, the task suddenly becomes appealing.',
    steps: [
      '1. Clear away phone, browsers, tabs, snacks, and background music',
      '2. Frame the binary rule: Either work on the designated task, or sit in silence',
      '3. Allow healthy boredom to build executive dopamine pressure',
      '4. Watch natural creative motivation ignite out of deep quiet'
    ],
    icon: 'compass',
    targetUtilId: 'procrastination-breaker',
    targetUtilName: 'Anti-Procrastination Engine (Elevated Path)',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    category: 'Time Mastery'
  },
  {
    id: 'the-5-minute-rule',
    name: 'The 5-Minute Rule',
    tagline: 'Starting is the hardest part. Commit to 5 minutes of low-pressure effort; stop if you want.',
    origin: 'Elevated Path Procrastination Framework #3',
    rule: 'The amygdala inflates starting friction. By committing to only 300 seconds with full permission to quit, you overcome inertia. 95% of the time, once started, momentum carries you forward.',
    steps: [
      '1. Pick the task you have been putting off',
      '2. Set a strict timer for exactly 5 minutes (300 seconds)',
      '3. Work with focus, knowing you have explicit permission to stop at the buzzer',
      '4. At 5 minutes, evaluate: 95% of the time, the dopamine engine has ignited and you continue'
    ],
    icon: 'timer',
    targetUtilId: 'procrastination-breaker',
    targetUtilName: 'Anti-Procrastination Engine (Elevated Path)',
    badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
    category: 'Time Mastery',
    is15Mastery: true
  },
  {
    id: 'smarter-neural-design',
    name: 'Smarter Neural Design',
    tagline: 'Control the cue, reduce friction, lower the threat level. Make desired actions effortless to start.',
    origin: 'Elevated Path Master Neurobiology',
    rule: 'When you work with the nervous system instead of against it, behavior change becomes sustainable, and performance improves naturally.',
    steps: [
      '1. Control the Cue: Purge visual triggers of distraction; prime the active objective',
      '2. Reduce Friction: Make the starting step zero-latency with pre-opened tools',
      '3. Lower Threat Level: Deconstruct intimidating boulders into 60-second micro-starts',
      '4. Sustainable Momentum: Build neural pathways through repeated small wins'
    ],
    icon: 'brain',
    targetUtilId: 'procrastination-breaker',
    targetUtilName: 'Anti-Procrastination Engine (Elevated Path)',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    category: 'Execution Flow',
    is15Mastery: true
  },
  {
    id: '12-time-wasters',
    name: '12 Time Wasters Diagnostic Wheel',
    tagline: 'Identify and neutralize the 12 psychological leakages that drain time and energy.',
    origin: 'Véronique Barrot (Linked & Lift)',
    rule: 'Time waste is rarely lack of hours; it is cognitive traps: perfectionism, lack of priorities, waiting for inspiration, doing everything yourself, worrying about opinions, fearing failure, and complaining.',
    steps: [
      '1. Perfectionism: Recognize perfection is an illusion that hinders progress',
      '2. Lack of Priorities: Without clear priorities, everything seems urgent',
      '3. Waiting for Inspiration: Understand inspiration is cultivated through action',
      '4. Doing Everything Yourself: Delegation is smart leadership, not weakness',
      '5. Eliminate complaining and comparing; honour your unique trajectory'
    ],
    icon: 'sliders',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix & Time Diagnostics',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    category: 'Anti-Patterns (Wasters)',
    is15Mastery: true
  }
];

export const HUB_TOOL_COUNT = REGISTERED_UTILITY_IDS.length;
