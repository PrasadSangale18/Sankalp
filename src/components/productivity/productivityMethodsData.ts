export type UtilityCategory = 
  | 'Tasks & Planning' 
  | 'Goals & Habits' 
  | 'Focus & Time' 
  | 'Notes & Journal' 
  | 'More Tools';

export type UtilityId =
  | 'daily-journal'
  | 'daily-planner'
  | 'deadline-buffer-planner'
  | 'eisenhower-matrix'
  | 'focus-timer'
  | 'goal-tracker'
  | 'habit-tracker'
  | 'impact-effort'
  | 'infinite-whiteboard'
  | 'kanban-board'
  | 'note-taking-template'
  | 'pomodoro'
  | 'rice-scorer'
  | 'signature-pad'
  | 'sticky-notes'
  | 'time-tracker'
  | 'todo-list'
  | 'cogniguide-maker';

export const CATEGORIES: (UtilityCategory | 'All')[] = [
  'All',
  'Tasks & Planning',
  'Goals & Habits',
  'Focus & Time',
  'Notes & Journal',
  'More Tools'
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
}

export const PRODUCTIVITY_METHODS: ProductivityMethod[] = [
  // --- 15 METHODS TO MASTER YOUR TIME (Pinterest Time Mastery Series) ---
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
    is15Mastery: true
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
    is15Mastery: true
  },
  {
    id: 'warren-buffett-5-25',
    name: "Warren Buffett's 5/25 Rule",
    tagline: 'Ruthlessly avoid good goals to protect your absolute best goals from fragmentation.',
    origin: 'Warren Buffett',
    rule: 'Items 6 through 25 are your "Avoid at All Costs List" until the top 5 are fully accomplished.',
    steps: ['List 25 Goals', 'Prioritize By Importance', 'Only Focus On The Top 5 Tasks', 'Ignore The Remaining 20 Tasks'],
    icon: 'target',
    targetUtilId: 'goal-tracker',
    targetUtilName: 'Goal Tracker & Milestones',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: true
  },
  {
    id: 'wiseman-method',
    name: 'Wiseman Method (5-Second Rule)',
    tagline: 'Bypass hesitation and amygdala paralysis with an immediate countdown to action.',
    origin: 'Mel Robbins & Dr. Richard Wiseman',
    rule: 'The moment you have an instinct to act on a goal, count 5-4-3-2-1 and physically move before your brain invents an excuse.',
    steps: ['Feel Hesitation Or Resistance', 'Count Down: 5 - 4 - 3 - 2 - 1', 'Physically Move & Initiate Action', 'Bypass Prefrontal Rationalization'],
    icon: 'zap',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-amber-500/10 text-amber-500 dark:text-amber-300 border-amber-500/30',
    is15Mastery: true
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
    is15Mastery: true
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
    is15Mastery: true
  },
  {
    id: 'time-blocking',
    name: 'Time Blocking',
    tagline: 'Allocate dedicated calendar containers for specific focus themes.',
    origin: 'Cal Newport & Elon Musk',
    rule: 'A 40-hour time-blocked work week produces the same high-quality output as a 60+ hour unstructured week.',
    steps: ['Group Similar Objectives', 'Assign Exact Time Windows', 'Treat Blocks As Unbreakable Meetings', 'Protect Buffer Time Between Blocks'],
    icon: 'calendar',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    is15Mastery: true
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
    is15Mastery: true
  },
  {
    id: '5-5-rule',
    name: '5/5 Rule',
    tagline: 'Emotional cognitive filter: if it won’t matter in 5 years, don’t spend 5 minutes upset.',
    origin: 'Cognitive Behavioral Reframing',
    rule: 'Conserve prefrontal bandwidth by discarding low-stakes friction and micro-annoyances instantly.',
    steps: ['Notice Stress Or Rumination', 'Ask: Will This Matter In 5 Years?', 'If No: Grant Maximum 5 Minutes Attention', 'Release Attention & Return To MIT'],
    icon: 'compass',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal & Reflections',
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
    is15Mastery: true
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
    is15Mastery: true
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
    is15Mastery: true
  },
  {
    id: 'eat-that-frog',
    name: 'Eat That Frog',
    tagline: 'Tackle the single hardest, most intimidating task first thing in the morning.',
    origin: 'Brian Tracy / Mark Twain',
    rule: 'Never check email or chat before eating your morning frog. Win the hardest battle before noon.',
    steps: ['Identify Hardest Single Task (MIT)', 'Queue As First Circadian Window', 'Zero Digital Interruptions', 'Eat The Frog To Win The Day'],
    icon: 'flame',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    is15Mastery: true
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
    is15Mastery: true
  },
  {
    id: '80-20-rule',
    name: '80/20 Rule (Pareto Principle)',
    tagline: 'Focus on what matters: 20% of inputs produce 80% of meaningful results.',
    origin: 'Vilfredo Pareto & Richard Koch',
    rule: 'Identify the vital 20% of tasks that produce 80% of your progress. The remaining 80% of tasks yield only 20% of output.',
    steps: ['Audit All Tasks In Queue', 'Isolate Vital 20% Tasks (High-Yield Results)', 'Timebox Deep Focus On Vital 20%', 'Automate, Trim, or Defer Remaining 80%'],
    icon: 'trending',
    targetUtilId: 'rice-scorer',
    targetUtilName: 'RICE Priority Scorer',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    is15Mastery: true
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
    is15Mastery: true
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
    is15Mastery: true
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
    is15Mastery: true
  },

  // --- ADVANCED COGNITIVE & ARCHITECTURAL FRAMEWORKS ---
  {
    id: 'the-ivy-lee-method',
    name: 'The Ivy Lee Method',
    tagline: 'Commit to exactly 6 high-value tasks each evening for the next day.',
    origin: 'Charles M. Schwab / Ivy Lee (1918)',
    rule: 'Never carry more than 6 priorities into tomorrow. Work on #1 until finished before starting #2.',
    steps: ['Write Down 6 Priorities At Night', 'Rank In Strict Numerical Order', 'Work On Task #1 Until Complete', 'Move Unfinished Tasks To Tomorrow'],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
  },
  {
    id: 'kanban-flow',
    name: 'Kanban Flow & WIP Limits',
    tagline: 'Visualize workflow stages and enforce strict Work-In-Progress limits.',
    origin: 'Taiichi Ohno (Toyota Production System)',
    rule: 'Stop starting, start finishing. Limit In-Progress column to maximum 3 items to preserve velocity.',
    steps: ['Visualize Tasks On Board', 'Set Strict WIP Limit (Max 3 Active)', 'Pull Next Task Only When Active Is Done', 'Eliminate Bottlenecks Fast'],
    icon: 'workflow',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30'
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
    badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30'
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
    badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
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
    badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'moscow-prioritization',
    name: 'MoSCoW Prioritization',
    tagline: 'Classify deliverables: Must have, Should have, Could have, Won’t have.',
    origin: 'Dai Clegg (Dynamic Systems Development)',
    rule: 'Must-haves should never exceed 60% of total sprint capacity to avoid catastrophic crunch.',
    steps: ['Must Have = Non-Negotiable Core', 'Should Have = Important But Workaround Exists', 'Could Have = Delight Features', 'Won’t Have = Explicitly Deferred'],
    icon: 'list',
    targetUtilId: 'todo-list',
    targetUtilName: 'To-Do List',
    badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'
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
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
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
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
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
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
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
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
  }
];

export const HUB_TOOL_COUNT = 18;
