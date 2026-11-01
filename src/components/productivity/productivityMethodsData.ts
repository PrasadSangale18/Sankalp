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
  targetUtilId: UtilityId;
  targetUtilName: string;
  badgeColor: string;
}

export const PRODUCTIVITY_METHODS: ProductivityMethod[] = [
  {
    id: 'eat-the-frog',
    name: 'Eat That Frog',
    tagline: 'Tackle the single hardest, most intimidating task first thing in the morning.',
    origin: 'Brian Tracy / Mark Twain',
    rule: 'Never check email or chat before eating your morning frog.',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    tagline: 'Separate urgent from important across 4 action quadrants.',
    origin: 'Dwight D. Eisenhower / Stephen Covey',
    rule: 'Cap Q1 (Do First) at 5–7 tasks. Protect Q2 (Schedule) as non-negotiable.',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  },
  {
    id: 'timeboxing',
    name: 'Timeboxing & Time-Blocking',
    tagline: 'Assign fixed, unmovable time windows to beat Parkinson\'s Law.',
    origin: 'Agile DSDM / Cal Newport',
    rule: 'Work stops when the countdown timer rings. Constrain work duration.',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
  },
  {
    id: '1-3-5-rule',
    name: 'The 1-3-5 Rule & ABCDE',
    tagline: '1 Big Thing + 3 Medium Things + 5 Small Things daily ceiling.',
    origin: 'Betty Liu / Brian Tracy',
    rule: 'Never work on a B or C task while an A task remains unfinished.',
    targetUtilId: 'todo-list',
    targetUtilName: 'TODO List',
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
  },
  {
    id: 'ivy-lee',
    name: 'The Ivy Lee Method',
    tagline: 'Select strictly 6 tasks every evening; execute in single-task order.',
    origin: 'Ivy Lee (1918) / Bethlehem Steel',
    rule: 'Complete Task #1 fully before even looking at Task #2.',
    targetUtilId: 'todo-list',
    targetUtilName: 'TODO List',
    badgeColor: 'bg-violet-500/10 text-violet-400 border-violet-500/30'
  },
  {
    id: 'kanban-flow',
    name: 'Kanban Flow & WIP Limits',
    tagline: 'Visual 3-column pipeline governed by Little\'s Law.',
    origin: 'Taiichi Ohno (Toyota) / David Anderson',
    rule: 'Strict WIP limit: Max 1–2 items in \'In Progress\' at any time.',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro & 52/17 Cycles',
    tagline: 'Structured 25/5 or 52/17 work/rest cycles boosting output by 34%.',
    origin: 'Francesco Cirillo / Draugiem Group',
    rule: 'Mandatory physical movement or stretch during every 5-minute break.',
    targetUtilId: 'pomodoro',
    targetUtilName: 'Pomodoro Timer',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  },
  {
    id: 'flowtime-pareto',
    name: 'Flowtime & Pareto 80/20',
    tagline: 'Organic stopwatch tracking & auditing 20% high-leverage outputs.',
    origin: 'Dionne Lew / Vilfredo Pareto',
    rule: 'Work until natural fatigue; audit time logs to prune the bottom 80% busywork.',
    targetUtilId: 'time-tracker',
    targetUtilName: 'Time Tracker',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
  },
  {
    id: 'pickle-jar-rpm',
    name: 'The Pickle Jar Theory & RPM',
    tagline: 'Fit Big Rocks into your jar before sand and pebbles consume capacity.',
    origin: 'Jeremy Wright / Tony Robbins',
    rule: 'Anchor work to Result & Purpose before scheduling daily actions.',
    targetUtilId: 'goal-tracker',
    targetUtilName: 'Goal Tracker',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'habit-stacking',
    name: '66-Day Habit Stacking',
    tagline: 'Build unbroken momentum through visual consistency grids.',
    origin: 'Dr. Phillippa Lally / James Clear',
    rule: 'Takes 66 days to form automatic habits; never break the streak twice.',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/30'
  },
  {
    id: 'ohio-2min',
    name: 'OHIO & The 2-Minute Rule',
    tagline: 'Only Handle It Once. If under 120 seconds, execute immediately.',
    origin: 'David Allen (GTD)',
    rule: 'Never re-read an email or ticket 5 times. Act, slot, delegate, or discard.',
    targetUtilId: 'sticky-notes',
    targetUtilName: 'Sticky Notes',
    badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30'
  },
  {
    id: 'double-loop-journal',
    name: 'Double-Loop Learning & Retro',
    tagline: 'Experience -> Reflection -> Insight -> Systemic Process Improvement.',
    origin: 'Prof. Joseph Fuller (Harvard Business School)',
    rule: 'Conduct 5-minute end-of-day shutdown: What worked? What didn\'t? What needs to change?',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal',
    badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30'
  },
  {
    id: 'rice-scoring',
    name: 'RICE Scoring Model',
    tagline: 'Prioritize competing ideas by calculated ROI (Reach × Impact × Confidence ÷ Effort).',
    origin: 'Franchesca Tan / Intercom',
    rule: 'Never greenlight a major task or feature without calculating its RICE score against existing backlog.',
    targetUtilId: 'rice-scorer',
    targetUtilName: 'RICE Prioritizer',
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
  },
  {
    id: 'moscow-method',
    name: 'MoSCoW Prioritization',
    tagline: 'Divide sprint scope into Must have, Should have, Could have, Won\'t have.',
    origin: 'Dai Clegg / Agile DSDM Consortium',
    rule: 'Must-Haves cannot exceed 60% of capacity; explicitly prune Won\'t-Haves to protect focus.',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'impact-effort-matrix',
    name: 'Action Priority Matrix (Impact vs. Effort)',
    tagline: 'Plot tasks on a 2x2 grid of Impact vs. Effort to instantly separate Quick Wins from Time Wasters.',
    origin: 'ProofHub Manager Guide (2026) / HBS',
    rule: 'Prioritize Quick Wins (High Impact, Low Effort) first for high ROI momentum; schedule Major Projects; decline Time Wasters.',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Action Priority Matrix',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'dependency-unblocking',
    name: 'Dependency-Driven Unblocking',
    tagline: 'Treat tasks that unblock others as critical team multipliers over isolated individual tasks.',
    origin: 'ProofHub Manager Guide (2026)',
    rule: 'Never rank tasks by urgency alone. A 10-minute task unblocking 3 teammates takes immediate precedence.',
    targetUtilId: 'todo-list',
    targetUtilName: 'TODO List',
    badgeColor: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
  },
  {
    id: 'deadline-buffer-planning',
    name: 'Deadline Backward Planning & Buffer Time',
    tagline: 'Calculate backward start dates from final deadlines with a mandatory 20–30% delay buffer.',
    origin: 'Abdul Majid (Desklog 2026)',
    rule: 'Never plan work up to the deadline. Schedule backward with 20–30% buffer and lock strictly 3 daily priorities.',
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
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board & Flow Limiting',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
  }
];

/** Keep in sync with UTILITIES_REGISTRY in ProductivityUtilsView.tsx */
export const HUB_TOOL_COUNT = 18;
export const PRODUCTIVITY_METHOD_COUNT = PRODUCTIVITY_METHODS.length;
