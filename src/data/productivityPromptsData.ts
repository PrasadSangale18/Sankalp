export interface ProductivityPromptItem {
  id: number;
  category: 
    | 'planning' 
    | 'prioritization' 
    | 'time_management' 
    | 'anti_procrastination' 
    | 'work_execution' 
    | 'email_comms' 
    | 'writing_content' 
    | 'research_analysis' 
    | 'learning_mastery' 
    | 'systems_audit';
  categoryLabel: string;
  title: string;
  subtitle?: string;
  prompt: string;
  outputFormat: string;
  recommendedRole: string;
  tags: string[];
  level?: 'Beginner' | 'Advanced' | 'All Levels';
  compatibleModels?: string[];
}

export const PROMPT_CATEGORIES = [
  { id: 'all', label: 'All Prompts', count: 236 },
  { id: 'planning', label: 'Day Planning', count: 25 },
  { id: 'prioritization', label: 'Task Prioritization', count: 35 },
  { id: 'time_management', label: 'Time Management', count: 35 },
  { id: 'anti_procrastination', label: 'Beating Procrastination', count: 22 },
  { id: 'work_execution', label: 'Work & Projects', count: 37 },
  { id: 'email_comms', label: 'Email & Comms', count: 23 },
  { id: 'writing_content', label: 'Writing Faster', count: 10 },
  { id: 'research_analysis', label: 'Research & Analysis', count: 11 },
  { id: 'learning_mastery', label: 'Learning Faster', count: 11 },
  { id: 'systems_audit', label: 'Systems & Reviews', count: 27 }
] as const;

export const PRODUCTIVITY_PROMPTS_DATA: ProductivityPromptItem[] = [
  // 1. Planning Your Day (1–10)
  {
    id: 1,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create a Daily Plan',
    prompt: 'Act as my productivity assistant. Here are the tasks I need to complete today: [tasks]. My available working hours are [hours]. Prioritize the tasks based on urgency, importance, and effort, then create a realistic schedule.',
    outputFormat: 'Chronological time-blocked schedule with breaks and task rationales',
    recommendedRole: 'Executive Productivity Assistant',
    tags: ['schedule', 'daily', 'prioritize', 'hours'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 2,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan a Busy Day',
    prompt: 'I have a very busy day with these commitments: [commitments]. Help me organize my available time so I can complete the most important tasks without creating an unrealistic schedule.',
    outputFormat: 'Optimized action agenda with defensive buffers',
    recommendedRole: 'Time Optimization Specialist',
    tags: ['busy', 'overwhelmed', 'buffer', 'commitments'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 3,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Build a Morning Plan',
    prompt: 'Create a simple morning productivity plan for me. I have [number] hours available before [commitment]. My most important tasks are [tasks]. Prioritize focused work and avoid unnecessary activities.',
    outputFormat: 'Morning focus sequence prioritized for peak cognitive alertness',
    recommendedRole: 'Circadian Peak Work Specialist',
    tags: ['morning', 'focus', 'deep work', 'alertness'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 4,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create an Evening Plan',
    prompt: 'Help me organize my evening. I need to complete [tasks] and be finished by [time]. Create a realistic schedule with appropriate breaks.',
    outputFormat: 'Gentle shutdown schedule with pacing and wind-down',
    recommendedRole: 'Evening Pacing & Recovery Coach',
    tags: ['evening', 'shutdown', 'recovery', 'pacing'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 5,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan Tomorrow (Shutdown Ritual)',
    prompt: 'Based on these unfinished tasks and tomorrow\'s commitments, create a practical plan for tomorrow: [tasks]. Identify the three most important things (MITs) I should accomplish.',
    outputFormat: 'Top 3 MIT spotlight followed by secondary schedule',
    recommendedRole: 'Chief of Staff',
    tags: ['tomorrow', 'shutdown', 'mit', 'preparation'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 6,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create a Weekly Plan',
    prompt: 'Create a weekly productivity plan based on these goals: [goals]. My available working hours are [hours]. Divide the goals into manageable tasks and assign realistic deadlines across Monday through Friday.',
    outputFormat: 'Day-by-day weekly breakdown table with capacity limits',
    recommendedRole: 'Agile Sprint Master',
    tags: ['weekly', 'sprint', 'capacity', 'deadlines'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 7,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Turn Goals into Actions',
    prompt: 'Take these goals and turn them into specific actionable tasks: [goals]. Organize the tasks from highest priority to lowest priority with clear definition of done.',
    outputFormat: 'Action checklist with immediate physical next steps',
    recommendedRole: 'Strategic Execution Coach',
    tags: ['goals', 'actions', 'next steps', 'decomposition'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 8,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create a Realistic Schedule',
    prompt: 'Create a realistic schedule for completing these tasks: [tasks]. Consider estimated effort, deadlines, dependencies, and my available working hours.',
    outputFormat: 'Realistic schedule with task buffers and dependencies',
    recommendedRole: 'Workload Feasibility Analyst',
    tags: ['schedule', 'realistic', 'buffers', 'dependencies'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 9,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Find the Most Important Tasks (MIT)',
    prompt: 'Review this list of tasks: [tasks]. Identify which tasks deserve my attention first and explain the reasoning based on urgency, importance, impact, and deadlines.',
    outputFormat: 'Ranked list with leverage-score reasoning',
    recommendedRole: 'High-Leverage Prioritization Strategist',
    tags: ['mit', 'ranking', 'impact', 'leverage'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 10,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan Backward from Deadlines',
    prompt: 'I have these deadlines coming up: [deadlines]. Create a schedule that works backward from each deadline and gives me enough time to complete every task without last-minute panic.',
    outputFormat: 'Reverse timeline milestone roadmap with contingency dates',
    recommendedRole: 'Critical Path Project Planner',
    tags: ['deadlines', 'backward planning', 'milestones', 'buffer'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 2. Prioritizing Tasks (11–20)
  {
    id: 11,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Prioritize My Task List (4-Action Triage)',
    prompt: 'Prioritize the following tasks using urgency, importance, effort, and potential impact: [tasks]. Put them into four categories: Do First, Schedule, Delegate, and Consider Removing.',
    outputFormat: '4-bucket categorization table with rationale',
    recommendedRole: 'Senior Operations Director',
    tags: ['do first', 'delegate', 'schedule', 'triage'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 12,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Find My Top Three Priorities',
    prompt: 'Here is everything I need to do: [tasks]. Identify the three tasks that would create the greatest impact if completed today, and explain why.',
    outputFormat: 'Top 3 Focus Showcase with 80/20 impact breakdown',
    recommendedRole: '80/20 Principle Coach',
    tags: ['top 3', 'pareto', '80/20', 'focus'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 13,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Use the Eisenhower Matrix',
    prompt: 'Organize these tasks using the Eisenhower Matrix: 1) Urgent & Important (Do First), 2) Important but Not Urgent (Schedule), 3) Urgent but Not Important (Delegate), and 4) Neither Urgent nor Important (Eliminate): [tasks].',
    outputFormat: 'Eisenhower 4-quadrant structured matrix with action plan',
    recommendedRole: 'Eisenhower Decision Architect',
    tags: ['eisenhower', 'quadrants', 'urgent', 'important'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 14,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Identify Low-Value Tasks & Waste',
    prompt: 'Review my task list and identify activities that consume time but produce relatively little value. Explain how I could reduce, automate, delegate, or eliminate them: [tasks].',
    outputFormat: 'Pruning report with elimination and automation recommendations',
    recommendedRole: 'Lean Productivity Auditor',
    tags: ['low value', 'eliminate', 'automate', 'waste'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 15,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Decide What to Do First with Trade-Offs',
    prompt: 'I have limited time and these tasks: [tasks]. Tell me what order I should tackle them in and explicitly explain the trade-offs of what I will be postponing.',
    outputFormat: 'Sequential queue with explicit opportunity cost audit',
    recommendedRole: 'Decision Scientist',
    tags: ['trade-offs', 'sequence', 'opportunity cost'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 16,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Prioritize by Deadline Risk',
    prompt: 'Rank these tasks according to deadline risk and explain which ones could cause the biggest catastrophic problems if delayed: [tasks].',
    outputFormat: 'Risk-ranked table: High Risk, Moderate Risk, Low Risk',
    recommendedRole: 'Risk Management Specialist',
    tags: ['deadline risk', 'bottleneck', 'delay'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 17,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Prioritize by Compounded Impact',
    prompt: 'Rank these tasks by potential long-term compounded impact rather than simply short-term urgency: [tasks]. Explain your reasoning.',
    outputFormat: 'Compound-leverage ranking with 6-month payoff projection',
    recommendedRole: 'Long-Term Strategic Advisor',
    tags: ['compounded impact', 'long-term', 'high leverage'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 18,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Create a Priority Clean List',
    prompt: 'Turn this unorganized task list into a clean priority list divided cleanly into High, Medium, and Low priority: [tasks]. Add an estimated time to each.',
    outputFormat: 'Formatted tier list with durations and tags',
    recommendedRole: 'Organization Specialist',
    tags: ['high medium low', 'tier list', 'clean'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 19,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Find Dependencies & Unblock Order',
    prompt: 'Analyze these tasks and identify which tasks must be completed before others can begin: [tasks]. Create the correct sequence and highlight the critical bottleneck.',
    outputFormat: 'Dependency tree with prerequisite chain and critical path',
    recommendedRole: 'Systems Dependency Architect',
    tags: ['dependencies', 'unblocking', 'critical path'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 20,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Make a Minimum Viable Plan (MVP)',
    prompt: 'I have too many tasks and not enough time. Create the smallest realistic set of actions (Minimum Viable Plan) that would still allow me to make meaningful progress today: [tasks].',
    outputFormat: 'Essentialist 3-point action plan',
    recommendedRole: 'Essentialist Coach',
    tags: ['mvp', 'essentialism', 'overwhelm', 'triage'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 3. Time Management (21–30)
  {
    id: 21,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Create a Time-Blocking Schedule',
    prompt: 'Create a time-blocking schedule for my day based on these tasks, deadlines, and available hours: [tasks]. Include 15-minute buffers and short breaks between blocks.',
    outputFormat: 'Structured markdown table: [Time Range] | [Task] | [Block Type] | [Energy]',
    recommendedRole: 'Cal Newport Deep Work Specialist',
    tags: ['time blocking', 'calendar', 'buffers', 'deep work'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 22,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Find Time-Wasting Activities',
    prompt: 'Review this description of how I spend my typical day: [description]. Identify activities that may be consuming unnecessary time and suggest practical alternatives.',
    outputFormat: 'Audit report: Time Wasters | Hidden Cost | Lean Replacement',
    recommendedRole: 'Time Audit Consultant',
    tags: ['time wasters', 'audit', 'efficiency', 'habits'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 23,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Estimate Task Duration (Three-Point)',
    prompt: 'Estimate how long each of these tasks might reasonably take for someone with [skill level]: [tasks]. Give me a low (best case), typical (expected), and high (contingency) estimate.',
    outputFormat: 'Three-point estimation table with PERT expected duration',
    recommendedRole: 'Agile Estimation Specialist',
    tags: ['estimation', 'duration', 'three point', 'pert'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 24,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Design a Focused Work Session',
    prompt: 'Design a 90-minute focused deep work session for this task: [task]. Divide it into clear stages (prep, execution, sprint, review) and include a short recovery break.',
    outputFormat: 'Minute-by-minute execution playbook',
    recommendedRole: 'Flow State Architect',
    tags: ['90-minute', 'deep work', 'flow state', 'sprint'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 25,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Build a Balanced Workday Schedule',
    prompt: 'I work from [start time] to [end time]. These are my tasks: [tasks]. Create a schedule that balances focused deep work, administrative tasks, meetings, and breaks without cognitive fatigue.',
    outputFormat: 'Balanced workday agenda with energy-aligned blocks',
    recommendedRole: 'Workplace Ergonomics & Pacing Coach',
    tags: ['workday', 'balance', 'fatigue', 'energy'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 26,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Schedule Recurring Tasks (Batching)',
    prompt: 'Turn these recurring responsibilities into a weekly schedule: [tasks]. Group similar tasks together into batches where possible to eliminate context switching.',
    outputFormat: 'Weekly batching framework (e.g. Admin Mondays, Deep Work Tue-Thu)',
    recommendedRole: 'Task Batching Architect',
    tags: ['recurring', 'batching', 'weekly template'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 27,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Reduce Context Switching',
    prompt: 'Analyze these tasks and group them into logical work blocks so I spend less time switching between completely different types of mental work: [tasks].',
    outputFormat: 'Cognitive clusters: Creative, Analytical, Administrative, Reactive',
    recommendedRole: 'Cognitive Load Specialist',
    tags: ['context switching', 'mental energy', 'clustering'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 28,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Create a Deadline Countdown',
    prompt: 'My deadline is [date]. Create a day-by-day plan showing exactly what I should complete each day between now and the deadline, including a final review buffer.',
    outputFormat: 'Countdown timeline checklist with milestones',
    recommendedRole: 'Milestone Countdown Planner',
    tags: ['countdown', 'deadline', 'pacing'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 29,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Recover Lost Time (Emergency Plan)',
    prompt: 'I lost several hours today and still need to complete these tasks: [tasks]. Help me create a realistic recovery plan without making the schedule impossible or burning out.',
    outputFormat: 'Triage recovery checklist: Must-Do Today | Defer to Tomorrow | Drop',
    recommendedRole: 'Crisis Triage Specialist',
    tags: ['recovery', 'lost time', 'emergency triage'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 30,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Plan a Short 30-Minute Sprint',
    prompt: 'I only have 30 minutes available. Which of these tasks should I focus on, and what specific concrete result should I aim to achieve by minute 30: [tasks]?',
    outputFormat: 'Single-task 30-minute hyper-focused action brief',
    recommendedRole: 'Micro-Sprint Specialist',
    tags: ['30 minutes', 'micro sprint', 'quick momentum'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 4. Beating Procrastination (31–40)
  {
    id: 31,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Break Down an Intimidating Task',
    prompt: 'Break this intimidating task into small actions that each take approximately 10–20 minutes: [task]. Start with the easiest useful action to build immediate momentum.',
    outputFormat: 'Bite-sized sequential checklist with 10-20m time stamps',
    recommendedRole: 'Behavioral Momentum Psychologist',
    tags: ['intimidation', 'breakdown', 'momentum', 'atomic'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 32,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create a Frictionless 5-Step Starting Plan',
    prompt: 'I keep delaying this task: [task]. Break it into the first five actions I should take, beginning with an action that requires almost zero physical effort.',
    outputFormat: 'Micro-step staircase: Step 1 (30s) through Step 5 (5m)',
    recommendedRole: 'Friction Removal Specialist',
    tags: ['delay', 'starting', 'frictionless', 'habits'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 33,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create a 10-Minute Starter Session',
    prompt: 'Turn this task into a 10-minute starter session: [task]. My goal is only to make meaningful progress, not finish the entire task. Tell me what to do minute-by-minute.',
    outputFormat: '10-minute action protocol with permission to stop after 10m',
    recommendedRole: 'Activation Energy Coach',
    tags: ['10-minute rule', 'starter', 'activation energy'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 34,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Remove Unnecessary Complexity',
    prompt: 'Look at this task and simplify the process as much as humanly possible while still achieving the intended result: [task]. Cut out perfectionist overhead.',
    outputFormat: 'Radically simplified execution path (Cut vs Keep)',
    recommendedRole: 'Radical Simplifier',
    tags: ['simplify', 'perfectionism', 'lean'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 35,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create an Anti-Distraction Protocol',
    prompt: 'I need to work on [task] for [duration]. Create a simple anti-distraction plan that anticipates common triggers (phone, tabs, snacks) and keeps me focused.',
    outputFormat: 'Pre-flight focus checklist: Environmental, Digital, Psychological',
    recommendedRole: 'Focus & Attention Guardian',
    tags: ['distractions', 'environment', 'deep focus'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 36,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Turn a Project into Milestones',
    prompt: 'Break this project into 3–5 core milestones, then divide each milestone into specific next actions with clear deliverables: [project].',
    outputFormat: 'Hierarchical milestone blueprint with completion gates',
    recommendedRole: 'Project Decomposition Master',
    tags: ['milestones', 'deliverables', 'hierarchy'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 37,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Identify a Dopamine Quick Win',
    prompt: 'From this list of tasks, identify one small task I can complete in under 5 minutes to create useful progress and kickstart my motivation: [tasks].',
    outputFormat: 'Spotlight quick-win brief with 5-minute action prompt',
    recommendedRole: 'Motivation Catalyst',
    tags: ['quick win', 'dopamine', 'motivation', '5-minute'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 38,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Diagnose a Blocked Project',
    prompt: 'I’m completely stuck on this project: [project]. Help me identify the likely bottleneck (unclear goal, missing info, emotional resistance, tool problem) and give me 3 practical ways to move forward.',
    outputFormat: 'Root-cause diagnosis + 3 unblocking pathways',
    recommendedRole: 'Project Unblock Specialist',
    tags: ['stuck', 'bottleneck', 'diagnosis', 'unblocking'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 39,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create a Project Restart Plan',
    prompt: 'I abandoned this project for [time period]. Help me review where I left off, discard obsolete work, and create a clean 3-step plan to restart it without guilt: [project].',
    outputFormat: 'Fresh-start audit and immediate resumption checklist',
    recommendedRole: 'Resumption Coach',
    tags: ['restart', 'abandoned', 'fresh start'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 40,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Turn Vague Work into Concrete Actions',
    prompt: 'Turn this vague goal into concrete actions with clear completion criteria (Definition of Done): [goal]. Remove all ambiguous wording.',
    outputFormat: 'Concrete action checklist with measurable exit criteria',
    recommendedRole: 'Clarity & Precision Specialist',
    tags: ['vague', 'definition of done', 'clarity'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 5. Work & Projects (41–50)
  {
    id: 41,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Organize Work Responsibilities',
    prompt: 'Organize these work responsibilities into daily, weekly, monthly, and occasional tasks: [responsibilities]. Highlight high-impact versus administrative routines.',
    outputFormat: 'Categorized cadence table with suggested frequencies',
    recommendedRole: 'Chief of Staff',
    tags: ['responsibilities', 'cadence', 'daily weekly monthly'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 42,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Reusable Process Checklist',
    prompt: 'Create a reusable checklist for completing this process consistently: [process]. Include preparation, execution, quality verification, and follow-up.',
    outputFormat: 'Four-phase standard checklist with checkboxes',
    recommendedRole: 'Standard Operating Procedure (SOP) Designer',
    tags: ['checklist', 'reusable', 'quality assurance'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 43,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Prepare for Tomorrow’s Workday',
    prompt: 'Help me prepare for tomorrow\'s workday. Here are my meetings, deadlines, responsibilities, and unfinished tasks: [details]. Create a prioritized game plan.',
    outputFormat: 'Tomorrow readiness briefing with prioritized action order',
    recommendedRole: 'Executive Assistant',
    tags: ['preparation', 'briefing', 'tomorrow game plan'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 44,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Prepare for a High-Stakes Meeting',
    prompt: 'Help me prepare for this meeting: [meeting details]. Create an agenda, 5 key questions, background info I should review, and decisions that need to be made before leaving.',
    outputFormat: 'Meeting prep document: Objectives, Agenda, Probing Questions, Decisions',
    recommendedRole: 'Executive Meeting Facilitator',
    tags: ['meeting prep', 'agenda', 'questions', 'decisions'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 45,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Synthesize Meeting Notes into Action',
    prompt: 'Turn these rough meeting notes into organized executive notes with decisions made, action items, owners, deadlines, and unresolved questions: [notes].',
    outputFormat: 'Structured executive summary: Decisions | Action Items | Open Questions',
    recommendedRole: 'Executive Scribe',
    tags: ['meeting notes', 'action items', 'decisions', 'summary'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 46,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Extract Action Items from Rough Notes',
    prompt: 'Extract clear action items from these notes. For each item, identify the exact task, responsible person, deadline, and dependency: [notes].',
    outputFormat: 'Table: Task | Owner | Due Date | Dependencies',
    recommendedRole: 'Project Coordinator',
    tags: ['action items', 'extraction', 'table'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 47,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Draft Post-Meeting Follow-up',
    prompt: 'Create a concise follow-up message based on these meeting notes: [notes]. Clearly summarize key decisions, agreed owners, and immediate next steps.',
    outputFormat: 'Polite, actionable email message ready to send',
    recommendedRole: 'Corporate Communications Lead',
    tags: ['meeting follow up', 'email', 'clarity'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 48,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Organize a Project Plan',
    prompt: 'Turn this project description into a structured project plan with objectives, key milestones, tasks, dependencies, risks, and deadlines: [description].',
    outputFormat: 'Project Charter: Scope, Milestones, Work Breakdown, Risk Log',
    recommendedRole: 'Senior Project Manager',
    tags: ['project plan', 'charter', 'milestones', 'wbs'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 49,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Standard Operating Procedure (SOP)',
    prompt: 'Turn this process into a clear step-by-step Standard Operating Procedure (SOP) that another person could follow without asking questions: [process].',
    outputFormat: 'Formal SOP: Purpose, Prerequisites, Step-by-Step Procedure, Troubleshooting',
    recommendedRole: 'Operations Systems Specialist',
    tags: ['sop', 'delegation', 'documentation'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 50,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Audit & Improve a Workflow',
    prompt: 'Analyze this workflow and identify repetitive steps, bottlenecks, unnecessary approvals, and opportunities for automation or elimination: [workflow].',
    outputFormat: 'Workflow Audit: Current Flaws | Bottlenecks | Recommended Lean Flow',
    recommendedRole: 'Lean Six Sigma Consultant',
    tags: ['workflow audit', 'optimization', 'bottlenecks'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 6. Email & Communications (51–60)
  {
    id: 51,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Draft a Concise Professional Email',
    prompt: 'Write a concise professional email about [topic]. The recipient is [role]. My goal is [goal]. Keep the tone [tone], under 150 words, and make the requested call to action impossible to miss.',
    outputFormat: 'Ready-to-send email with clear subject line and bulleted CTA',
    recommendedRole: 'Executive Communications Specialist',
    tags: ['email', 'professional', 'concise', 'call to action'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 52,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Shorten an Email by 50%',
    prompt: 'Shorten this email by at least 50% while preserving the crucial information, context, and requested action: [email].',
    outputFormat: 'Before / After email comparison with word count reduction',
    recommendedRole: 'Executive Copy Editor',
    tags: ['shorten', 'email', 'brevity', 'clarity'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 53,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Improve Email Clarity & Tone',
    prompt: 'Rewrite this email so it is clearer, more confident, and easier to understand without sounding overly formal or aggressive: [email].',
    outputFormat: 'Polished email draft with explanation of tone adjustments',
    recommendedRole: 'Communications Coach',
    tags: ['tone', 'clarity', 'confidence'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 54,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Extract Actions & Deadlines from Email',
    prompt: 'Analyze this long email and identify every action I need to take, deadlines mentioned, questions I must answer, and documents I need to provide: [email].',
    outputFormat: 'Action bullet list: [My Tasks], [Deadlines], [Questions to Answer]',
    recommendedRole: 'Inbox Extraction Specialist',
    tags: ['extract actions', 'deadlines', 'inbox triage'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 55,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: '5-Point Executive Email Summary',
    prompt: 'Summarize this email into five distinct sections: Main Point, Important Context, Decisions Needed, Action Items for Me, and Deadlines: [email].',
    outputFormat: '5-point structured executive brief',
    recommendedRole: 'Executive Briefing Officer',
    tags: ['email summary', '5-point', 'executive'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 56,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Draft a Fast, Polite Response',
    prompt: 'Draft a professional response to this email. My intended message is: [what I want to say]. Keep it concise, polite, and ensure next steps are clear.',
    outputFormat: 'Ready-to-send reply with polite closing',
    recommendedRole: 'Business Writing Assistant',
    tags: ['reply', 'response', 'polite'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 57,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Triage Inbox to Zero',
    prompt: 'Here is a list of emails that require action: [list]. Group them by urgency (Today, This Week, Someday) and specify the quickest 2-minute reply for each.',
    outputFormat: 'Inbox triage table with 2-minute response suggestions',
    recommendedRole: 'Inbox Zero Strategist',
    tags: ['inbox zero', 'triage', '2-minute rule'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 58,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Write a Tactful Follow-up Email',
    prompt: 'Write a polite, non-demanding follow-up regarding [topic]. The previous communication happened on [date]. Keep it under 75 words.',
    outputFormat: 'Short, courteous nudge email',
    recommendedRole: 'Professional Follow-up Expert',
    tags: ['follow up', 'polite nudge', 'brevity'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 59,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Turn Rough Notes into a Professional Email',
    prompt: 'Turn these fragmented, bulleted notes into a clean, well-structured professional email ready to send to a client or team: [notes].',
    outputFormat: 'Polished client-ready email with greeting and signature block',
    recommendedRole: 'Business Writing Consultant',
    tags: ['notes to email', 'client communication', 'polish'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 60,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Create Reusable Email Templates',
    prompt: 'Create 3 reusable email templates for these recurring business situations: [situations]. Include bracketed placeholders for easy personal customization.',
    outputFormat: 'Modular email template suite with customization guide',
    recommendedRole: 'Email Systems Architect',
    tags: ['templates', 'reusable', 'automation'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 7. Writing Faster (61–70)
  {
    id: 61,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Create a Comprehensive Outline',
    prompt: 'Create a detailed, logical outline for [article/report/project]. The target audience is [audience], the goal is [goal], and the desired length is [length].',
    outputFormat: 'Hierarchical outline with main headings, sub-points, and key takeaways',
    recommendedRole: 'Editorial Director',
    tags: ['outline', 'structure', 'writing'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 62,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Improve a Rough Draft',
    prompt: 'Improve this draft for clarity, structure, flow, and impact while strictly preserving my original voice and core arguments: [draft].',
    outputFormat: 'Revised text accompanied by key editorial rationale',
    recommendedRole: 'Senior Line Editor',
    tags: ['editing', 'draft polish', 'flow', 'voice'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 63,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Turn Bullet Notes into an Article',
    prompt: 'Turn these rough notes into a well-structured, engaging article: [notes]. Add logical transitions and identify places where examples would strengthen the point.',
    outputFormat: 'Complete article draft with engaging subheadings',
    recommendedRole: 'Content Strategist',
    tags: ['notes to article', 'drafting', 'transitions'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 64,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Generate 20 Practical Problem-Solving Ideas',
    prompt: 'Generate 20 practical, unconventional ideas related to [topic]. Avoid generic surface-level suggestions and prioritize ideas that solve real bottlenecks.',
    outputFormat: 'Numbered list with 1-sentence execution description per idea',
    recommendedRole: 'Creative Ideation Facilitator',
    tags: ['brainstorming', 'ideas', 'innovation'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 65,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Create a Content Brief',
    prompt: 'Create a content brief for [topic] including search intent, target audience, core questions answered, proposed outline, and counter-intuitive angles.',
    outputFormat: 'Full content brief document for writers and creators',
    recommendedRole: 'Editorial Strategist',
    tags: ['content brief', 'seo', 'strategy'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 66,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Generate 15 Compelling Headlines',
    prompt: 'Generate 15 headline options for this topic: [topic]. Make them specific, useful, and compelling without misleading clickbait. Group by styles (How-To, Question, Direct).',
    outputFormat: '15 categorized headline options',
    recommendedRole: 'Direct-Response Copywriter',
    tags: ['headlines', 'titles', 'copywriting'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 67,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Turn Instructions into a Step-by-Step Checklist',
    prompt: 'Turn these verbose instructions into a clear, numbered checklist that a beginner can follow without making mistakes: [instructions].',
    outputFormat: 'Numbered step-by-step checklist with verification points',
    recommendedRole: 'Technical Writer',
    tags: ['instructions', 'checklist', 'procedural'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 68,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Synthesize Research Notes into Findings',
    prompt: 'Summarize these research notes into key findings, supporting empirical evidence, unanswered questions, and practical real-world implications: [notes].',
    outputFormat: 'Structured research synthesis report',
    recommendedRole: 'Research Analyst',
    tags: ['research synthesis', 'findings', 'evidence'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 69,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Find Argument Gaps in Writing',
    prompt: 'Review this article and critically identify missing explanations, unaddressed reader counterarguments, repetitive sections, and weak assumptions: [article].',
    outputFormat: 'Constructive critique list: Gaps | Weak Arguments | Fixes',
    recommendedRole: 'Peer Review Editor',
    tags: ['gap analysis', 'critique', 'argumentation'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 70,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Create an Editing QA Checklist',
    prompt: 'Create an editing and proofreading checklist for this type of content: [content type]. Cover accuracy, clarity, readability, voice consistency, and formatting.',
    outputFormat: 'Comprehensive quality assurance checklist',
    recommendedRole: 'Managing Editor',
    tags: ['editing checklist', 'qa', 'proofreading'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 8. Research & Analysis (71–80)
  {
    id: 71,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Comprehensive Research Plan',
    prompt: 'Create a research plan for [topic]. Identify the core questions to answer, authoritative source types, potential bias traps, and a logical research sequence.',
    outputFormat: 'Research roadmap with phased milestones',
    recommendedRole: 'Lead Research Scientist',
    tags: ['research plan', 'methodology', 'questions'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 72,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Generate 20 Tiered Research Questions',
    prompt: 'Generate 20 specific research questions about [topic]. Group them logically into Beginner (Foundations), Intermediate (Mechanisms), and Advanced (Frontiers).',
    outputFormat: 'Tiered question list with suggested exploration angles',
    recommendedRole: 'Academic Researcher',
    tags: ['research questions', 'tiered', 'inquiry'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 73,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Organize Thematic Research Notes',
    prompt: 'Organize these scattered research notes by theme and identify recurring patterns, contradictions between sources, and important evidence: [notes].',
    outputFormat: 'Thematic synthesis document with evidence citations',
    recommendedRole: 'Knowledge Synthesizer',
    tags: ['thematic analysis', 'synthesis', 'patterns'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 74,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Neutral Comparative Matrix',
    prompt: 'Create a neutral, balanced comparison between [option A] and [option B]. Compare core features, pros, cons, costs, limitations, and ideal use cases.',
    outputFormat: 'Markdown comparison table followed by nuanced verdict',
    recommendedRole: 'Unbiased Market Analyst',
    tags: ['comparison', 'pros and cons', 'matrix'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 75,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Research Due Diligence Checklist',
    prompt: 'Create a checklist I can use when investigating [topic] to ensure I do not overlook hidden costs, edge cases, risks, or conflicting data.',
    outputFormat: 'Due diligence verification checklist',
    recommendedRole: 'Due Diligence Officer',
    tags: ['due diligence', 'verification', 'checklist'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 76,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Audit Knowledge & Identify Information Gaps',
    prompt: 'Review what I currently know about [topic]: [notes]. Identify the most critical blind spots and information gaps I must investigate next.',
    outputFormat: 'Blind-spot audit report with prioritized search terms',
    recommendedRole: 'Epistemic Auditor',
    tags: ['information gaps', 'blind spots', 'audit'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 77,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Turn Research into an Executive Presentation Outline',
    prompt: 'Turn these research findings into a logical, persuasive outline for an executive slide deck or report: [research]. Focus on bottom-line decisions.',
    outputFormat: 'Slide-by-slide executive deck outline with key takeaways',
    recommendedRole: 'Management Consultant (McKinsey style)',
    tags: ['executive deck', 'slide outline', 'consulting'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 78,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Explain Complex Research in Plain English (Feynman)',
    prompt: 'Explain these complex research findings in plain English using an intuitive real-world analogy without dumbing down the essential conclusions: [research].',
    outputFormat: 'Clear analogy + 3 plain-language takeaways',
    recommendedRole: 'Richard Feynman Science Communicator',
    tags: ['feynman technique', 'plain english', 'analogy'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 79,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create Expert Interview Questions',
    prompt: 'Create 12 thoughtful interview questions for a world-class expert in [topic]. Group questions by Experience, Process, Failure Points, and Future Trends.',
    outputFormat: 'Categorized expert interview script with follow-up prompts',
    recommendedRole: 'Journalist & Podcast Host',
    tags: ['interview questions', 'expert inquiry', 'insights'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 80,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Fact-Checking & Claims Checklist',
    prompt: 'Create a fact-checking checklist for this content. Identify every factual claim that requires independent empirical verification and how to verify it: [content].',
    outputFormat: 'Claim verification matrix: [Claim] | [Risk] | [Source Needed]',
    recommendedRole: 'Investigative Fact-Checker',
    tags: ['fact checking', 'verification', 'accuracy'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 9. Learning Faster (81–90)
  {
    id: 81,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create a 4-Week Learning Roadmap',
    prompt: 'Create a 4-week structured learning plan for [subject]. I am currently at [skill level] and can dedicate [time] per day. Include daily practice milestones.',
    outputFormat: 'Week-by-week curriculum with daily practice exercises and checkpoints',
    recommendedRole: 'Accelerated Learning Specialist',
    tags: ['learning plan', 'curriculum', '4-week'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 82,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: '3-Tier Concept Explainer (Beginner to Technical)',
    prompt: 'Explain [concept] in 3 distinct tiers: 1) Like I am 10 years old with a fun analogy, 2) Intermediate practical explanation, 3) Technical deep-dive with edge cases.',
    outputFormat: 'Three progressive explanations with vocabulary definitions',
    recommendedRole: 'Master Educator',
    tags: ['eli5', 'progressive learning', 'mental models'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 83,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create a Comprehensive Study Guide',
    prompt: 'Create a structured study guide for [subject]. Include key concepts, essential formulas/terms, common pitfalls, 5 sample questions, and a final review checklist.',
    outputFormat: 'Full study guide document with glossary and test questions',
    recommendedRole: 'Professor & Exam Prep Lead',
    tags: ['study guide', 'exam prep', 'glossary'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 84,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Socratic Adaptive Quizzer',
    prompt: 'Quiz me on [topic] one question at a time. Do NOT give me the answer until I respond. After my response, critique my answer and ask a progressively harder question.',
    outputFormat: 'Interactive one-by-one diagnostic question',
    recommendedRole: 'Socratic Tutor',
    tags: ['socratic', 'quiz', 'active recall', 'adaptive'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 85,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Generate Active Recall Flashcards',
    prompt: 'Turn these notes into concise question-and-answer active recall flashcards: [notes]. Focus on testing fundamental principles rather than trivial trivia.',
    outputFormat: 'Formatted Q&A flashcards ready for Anki or spaced repetition',
    recommendedRole: 'Spaced Repetition Architect',
    tags: ['flashcards', 'active recall', 'anki'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 86,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Diagnose Weak Areas from Quiz Answers',
    prompt: 'Based on these quiz answers, diagnose which fundamental concepts I seem to misunderstand and create a targeted remedial study plan: [answers].',
    outputFormat: 'Weakness diagnostic report + 3 corrective exercises',
    recommendedRole: 'Diagnostic Educator',
    tags: ['weak areas', 'diagnosis', 'remedial'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 87,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Learn Through 5 Progressive Examples',
    prompt: 'Teach me [topic] using five progressively more difficult real-world examples. For each example, walk through the step-by-step logic and common failure points.',
    outputFormat: '5-level example ladder with commentary',
    recommendedRole: 'Case-Method Instructor',
    tags: ['examples', 'progressive difficulty', 'case studies'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 88,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create an Exam Spaced-Revision Schedule',
    prompt: 'Create a spaced repetition revision schedule for [subject] leading up to my exam on [date]. I can study for [hours] per day.',
    outputFormat: 'Calendar revision matrix based on Ebbinghaus forgetting curve',
    recommendedRole: 'Cognitive Memory Coach',
    tags: ['spaced repetition', 'revision schedule', 'forgetting curve'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 89,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Analyze Mistakes & Re-Explain Root Concepts',
    prompt: 'Analyze these mistakes I made: [mistakes]. Explain the root misconception I had, provide a mental model to never repeat it, and give me 3 practice drills.',
    outputFormat: 'Root-cause analysis + mental model + 3 drills',
    recommendedRole: 'Mistake Analysis Tutor',
    tags: ['mistake analysis', 'mental models', 'drills'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 90,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create a Zero-to-Competent Skill Roadmap',
    prompt: 'Create a self-study roadmap for learning [skill] from complete beginner to workplace competence. Specify what to learn first, what to practice, and how to verify skill.',
    outputFormat: 'Skill progression roadmap with verification milestones',
    recommendedRole: 'Skill Acquisition Coach (Josh Kaufman 20-Hour method)',
    tags: ['skill acquisition', 'roadmap', 'competence'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 10. Project Management & Work Execution (91–100)
  {
    id: 91,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Project Roadmap',
    prompt: 'Create a project roadmap for [project]. Include phases, milestones, dependencies, deliverables, risks, and suggested deadlines.',
    outputFormat: 'Multi-phase roadmap with Gantt milestones and risk mitigations',
    recommendedRole: 'Technical Program Manager',
    tags: ['roadmap', 'milestones', 'deliverables', 'dependencies'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 92,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Break a Project into Actionable Tasks',
    prompt: 'Break this project into tasks that can be assigned to individuals and tracked independently: [project].',
    outputFormat: 'Decomposed task inventory with granular work packages',
    recommendedRole: 'Scrum Master / Agile Delivery Lead',
    tags: ['breakdown', 'work packages', 'independent tasks'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 93,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Identify Project Risks & Early Warning Signs',
    prompt: 'Analyze this project and identify potential risks, their likelihood, potential impact, early warning signs, and possible mitigation strategies: [project].',
    outputFormat: 'Risk assessment matrix: Likelihood | Impact | Early Warning | Mitigation',
    recommendedRole: 'Risk Management Specialist',
    tags: ['risks', 'mitigation', 'early warning', 'impact'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 94,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create an Executive Project Status Report',
    prompt: 'Turn these project updates into a concise status report covering completed work, current work, upcoming tasks, blockers, risks, and decisions required: [updates].',
    outputFormat: 'Executive status briefing: Completed | In Progress | Blockers | Decisions',
    recommendedRole: 'Executive Communications Director',
    tags: ['status report', 'blockers', 'progress', 'decisions'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 95,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Find Project Bottlenecks & Critical Path Constraints',
    prompt: 'Review this project plan and identify tasks that could become bottlenecks because of dependencies, limited resources, uncertainty, or deadlines: [plan].',
    outputFormat: 'Theory of Constraints analysis with critical path protection plan',
    recommendedRole: 'Operations Research Analyst',
    tags: ['bottlenecks', 'critical path', 'constraints', 'dependencies'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 96,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Comprehensive Project Launch Checklist',
    prompt: 'Create a comprehensive launch checklist for [project/product/event]. Divide it into preparation, launch day, quality checks, communication, and post-launch tasks.',
    outputFormat: 'T-Minus chronological launch runbook with verification gates',
    recommendedRole: 'Product Launch Coordinator',
    tags: ['launch checklist', 'runbook', 'go-live', 'verification'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 97,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Conduct a Project Retrospective',
    prompt: 'Create a project retrospective based on these notes. Identify what worked, what didn’t, why, and what should change next time: [notes].',
    outputFormat: 'Agile retrospective matrix: Glad | Sad | Mad | Action Items',
    recommendedRole: 'Continuous Improvement Facilitator',
    tags: ['retrospective', 'lessons learned', 'post-mortem', 'improvements'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 98,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Project Delegation Plan',
    prompt: 'Analyze these project tasks and suggest which tasks could reasonably be delegated based on complexity, required expertise, urgency, and ownership: [tasks].',
    outputFormat: 'Delegation matrix: Task | Skill Level | Autonomy Level | Review Cadence',
    recommendedRole: 'Organizational Leadership Coach',
    tags: ['delegation', 'ownership', 'task assignment', 'leverage'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 99,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Project Tracking Framework',
    prompt: 'Create a simple project tracking framework for these tasks: [tasks]. Include status, owner, deadline, dependencies, blockers, and next action.',
    outputFormat: 'Kanban-aligned tracking table with clear WIP limits',
    recommendedRole: 'Project Operations Manager',
    tags: ['project tracking', 'kanban', 'wip', 'accountability'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 100,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Project Handoff Document',
    prompt: 'Turn these project notes into a handoff document that another person could use to continue the work: [notes].',
    outputFormat: 'Turnkey handoff brief: Context, Repositories, Active Credentials, Next 3 Actions',
    recommendedRole: 'Technical Knowledge Manager',
    tags: ['handoff', 'documentation', 'knowledge transfer', 'onboarding'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 11. Systems, Strategic Reviews & Meta-Productivity (101–110)
  {
    id: 101,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Turn a One-Time Goal into a Repeatable System',
    prompt: 'Turn this goal into a repeatable system rather than a one-time brute-force task: [goal]. Include identity triggers, routines, tools, tracking metrics, and weekly review points.',
    outputFormat: 'James Clear Atomic System Blueprint: Cue | Craving | Response | Reward',
    recommendedRole: 'Behavioral Systems Architect',
    tags: ['atomic habits', 'systems', 'repeatable routines'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 102,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Conduct an Executive Weekly Review',
    prompt: 'Create an executive weekly review protocol based on my workload: [tasks]. Help me audit completed work, triage overdue items, prioritize next week, and celebrate wins.',
    outputFormat: '5-step Sunday review scorecard and clean slate for Monday',
    recommendedRole: 'Executive Performance Coach',
    tags: ['weekly review', 'audit', 'momentum', 'scorecard'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 103,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Perform a Complete Productivity Workflow Audit',
    prompt: 'Perform a comprehensive productivity audit of this workflow: [workflow]. Identify unnecessary steps, hidden friction, manual bottlenecks, and high-impact optimizations.',
    outputFormat: 'Audit report: Friction Points | Waste Percentage | Streamlined Blueprint',
    recommendedRole: 'Workflow Efficiency Consultant',
    tags: ['workflow audit', 'friction', 'efficiency'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 104,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Create a Multi-Criteria Decision Framework',
    prompt: 'Create a decision-making framework for this situation: [situation]. Identify the relevant decision criteria, weighted trade-offs, pre-mortem failure modes, and a clear scoring model.',
    outputFormat: 'Decision matrix table with weighted scoring formula',
    recommendedRole: 'Decision Scientist',
    tags: ['decision framework', 'scoring', 'trade-offs'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 105,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Turn Repetitive Work into an Automated Template',
    prompt: 'Analyze this recurring task: [task]. Create a reusable template or standardized checklist that cuts the required execution time in half.',
    outputFormat: 'Modular template with checklist and variable placeholders',
    recommendedRole: 'Systems Automation Specialist',
    tags: ['automation', 'templates', 'time saver'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 106,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Design a Personal Executive Dashboard',
    prompt: 'Design a simple, high-visibility personal productivity dashboard for tracking my 5 Life Pillars, active projects, critical deadlines, and weekly streak metrics.',
    outputFormat: 'Executive KPI dashboard layout in clean Markdown',
    recommendedRole: 'Personal Life OS Architect',
    tags: ['dashboard', 'kpi', 'life pillars', 'metrics'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 107,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Conduct a Monthly Strategic Retrospective',
    prompt: 'Create a monthly strategic retrospective covering key accomplishments, unfinished initiatives, recurring bottlenecks, budget/time leaks, and priorities for the upcoming month.',
    outputFormat: 'Monthly strategic report with ROI reflection and next month OKRs',
    recommendedRole: 'Strategic Retrospective Facilitator',
    tags: ['monthly review', 'retrospective', 'okrs'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 108,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Identify AI & Software Automation Opportunities',
    prompt: 'Review these recurring tasks and identify which ones can be automated using AI, Zapier, scripts, or keyboard macros: [tasks]. Include risk and setup complexity.',
    outputFormat: 'Automation feasibility matrix: Task | Tool | Difficulty | Time Saved',
    recommendedRole: 'No-Code & AI Automation Architect',
    tags: ['ai automation', 'zapier', 'macros', 'time saved'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 109,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Design a Personal Life Operating System (Life OS)',
    prompt: 'Help me design a simple, friction-free personal operating system for managing tasks, 5 Life Pillars, projects, notes, deadlines, and weekly reviews without software fatigue.',
    outputFormat: 'Life OS Architecture Manifesto: Storage, Triage, Execution, Review',
    recommendedRole: 'Personal Knowledge & Life OS Architect',
    tags: ['life os', 'operating system', 'second brain'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 110,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'End-to-End Workflow Redesign',
    prompt: 'Here is how I currently complete this process: [process]. Redesign it from scratch to reduce manual steps by 50%, improve consistency, and produce high-confidence results.',
    outputFormat: 'Before-and-After process blueprint with streamlined flowchart',
    recommendedRole: 'Systems Re-Engineering Consultant',
    tags: ['workflow redesign', 'bpr', 'streamline'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 11. Chat Smith: Prioritisation and Planning (111–116)
  {
    id: 111,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Priority Audit (High-Leverage vs Maintenance vs Noise)',
    prompt: 'Here is everything on my plate: [list tasks, projects and commitments]. Sort each item into high-leverage (directly advances my main goal), maintenance (necessary but not growth-driving) or noise (could be dropped, delegated or deferred). Then name the one high-leverage item that would make everything else easier if I finished it this week.',
    outputFormat: 'Three-tiered triage table (High-Leverage, Maintenance, Noise) plus Keystone Task spotlight',
    recommendedRole: 'Strategic Prioritization Consultant',
    tags: ['priority', 'audit', 'leverage', 'keystone', 'triage'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 112,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Urgent vs Important Sort & Pressure Filter',
    prompt: 'Sort these tasks into an urgent/important matrix: [list]. For each quadrant, tell me what to do — do now, schedule, delegate or drop — and flag anything that only feels urgent because someone else is pushing it.',
    outputFormat: 'Eisenhower matrix breakdown with false-urgency pressure flags',
    recommendedRole: 'Executive Time & Focus Strategist',
    tags: ['urgent', 'important', 'eisenhower', 'pressure', 'matrix'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 113,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Ideal Week Designer',
    prompt: 'Design an ideal weekly schedule for me. My role: [describe]. Fixed commitments: [list]. I focus best at [time of day]. Include protected deep-work blocks, time for admin and email, buffer time and a weekly planning slot. Show it as a simple day-by-day table.',
    outputFormat: 'Day-by-day time-blocked schedule table with energy alignment',
    recommendedRole: 'Workflow Architecture Coach',
    tags: ['ideal week', 'calendar', 'time-blocking', 'schedule'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 114,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Daily Top Three & Energy Matching',
    prompt: 'Here is my task list for today: [paste]. I have [hours] of available time. Pick the three tasks that matter most, estimate how long each will take, order them by the energy they need, and tell me what to move to tomorrow.',
    outputFormat: 'Ranked Top 3 tasks with duration estimates, energy sequencing, and deferral list',
    recommendedRole: 'High-Performance Daily Planner',
    tags: ['daily top 3', 'energy matching', 'duration', 'defer'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 115,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Goal to Milestones & Friday Metric',
    prompt: 'Break this goal into a realistic plan: [goal and deadline]. Give me 4–6 milestones, the first three concrete actions for this week, the biggest risk to the timeline and one metric I can check every Friday.',
    outputFormat: 'Milestone roadmap with weekly kickstarters, risk mitigation, and Friday KPI',
    recommendedRole: 'Project Milestone Strategist',
    tags: ['goal', 'milestones', 'roadmap', 'friday metric', 'risk'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 116,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Project Kickoff Plan & Definition of Done',
    prompt: 'I am starting a project: [goal, deadline, people involved]. Create a one-page kickoff plan with scope, key deliverables, owners, timeline, dependencies and what ‘done’ looks like. Flag anything I have not decided yet.',
    outputFormat: 'One-page project charter with scope, RACI table, dependencies, and Definition of Done',
    recommendedRole: 'Senior Technical Project Director',
    tags: ['project kickoff', 'charter', 'definition of done', 'dependencies'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 12. Chat Smith: Focus and Deep Work (117–122)
  {
    id: 117,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Distraction Diagnosis & Environment Restructuring',
    prompt: 'Here is how my typical workday goes: [describe]. Identify my biggest sources of distraction and interruption, which ones are within my control, and three specific changes to my environment or habits that would give me back the most focused time.',
    outputFormat: 'Distraction friction audit and 3 environmental intervention protocols',
    recommendedRole: 'Behavioral Productivity Auditor',
    tags: ['distraction', 'environment', 'habits', 'focus', 'interruption'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 118,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Deep Work Planner & Session Boundaries',
    prompt: 'I need to finish [demanding task], which needs about [hours] of focused work. Plan deep-work sessions around my schedule: [describe]. Include session length, what to prepare beforehand, how to handle interruptions and a clear stopping point for each session.',
    outputFormat: 'Structured deep-work sprint schedule with ramp-up checklist and boundary rules',
    recommendedRole: 'Deep Work Flow Specialist',
    tags: ['deep work', 'focus block', 'interruptions', 'boundaries'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 119,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Circadian Energy Management Planner',
    prompt: 'Here is when I usually feel energised, average and drained during the day: [describe]. Match my task types — creative, analytical, admin, meetings — to those energy levels, and suggest two small changes to protect my best hours.',
    outputFormat: 'Chronobiological task alignment matrix with golden hour protection rules',
    recommendedRole: 'Circadian Performance Strategist',
    tags: ['energy management', 'circadian', 'peak hours', 'task alignment'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 120,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Procrastination Breaker (3 Diagnostic Questions)',
    prompt: 'I keep putting off [task]. Ask me three short questions to find out why — an unclear next step, fear of doing it badly, boredom or overwhelm — then break the task into a first step I can finish in under 10 minutes.',
    outputFormat: '3-question psychological root cause diagnosis followed by a sub-10-minute micro-action',
    recommendedRole: 'Cognitive Behavioral Action Coach',
    tags: ['procrastination', 'overwhelm', 'micro-action', '10-minute'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 121,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: '45-Minute Focus Sprint Setup & Wandering Mind Protocol',
    prompt: 'Set up a 45-minute focus sprint for [task]. Give me a clear goal for the session, a short start-up checklist, what to do when my mind wanders, and three questions to answer at the end so I can plan the next sprint.',
    outputFormat: 'Sprint execution card: Launch checklist, attention redirect rule, debrief questions',
    recommendedRole: 'Sprint Execution Coach',
    tags: ['focus sprint', 'pomodoro', 'mind wandering', 'debrief'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 122,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Notification Cleanup & Team Availability Message',
    prompt: 'Here are the apps and tools that interrupt me during work: [list]. Suggest which notifications to turn off, which to batch at set times and which to keep, and write a short status message I can use to set expectations with my team.',
    outputFormat: 'App notification triage matrix + copy-paste Slack/Teams asynchronous status note',
    recommendedRole: 'Digital Minimalism Architect',
    tags: ['notifications', 'slack', 'status message', 'digital minimalism'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 13. Chat Smith: Meetings and Email (123–128)
  {
    id: 123,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Recurring Meeting Audit & Hours-Won-Back Estimator',
    prompt: 'Here are my recurring meetings: [list with length, frequency and purpose]. For each, suggest whether to keep it, shorten it, hold it less often, replace it with an async update or leave it. Estimate the hours I would win back each month.',
    outputFormat: 'Meeting efficiency scorecard with action recommendation (Cut/Shorten/Async) and monthly hours saved',
    recommendedRole: 'Organizational Efficiency Director',
    tags: ['meeting audit', 'time saved', 'async', 'recurring meetings'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 124,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: '30-Minute Targeted Decision Meeting Agenda',
    prompt: 'Create a [30]-minute meeting agenda for [purpose] with [attendees]. Include the decision we need to make, time boxes for each item, what people should read beforehand and how we will capture actions.',
    outputFormat: 'Lean 30-minute agenda with pre-read briefing, hard timeboxes, and action capture protocol',
    recommendedRole: 'Meeting Facilitation Expert',
    tags: ['meeting agenda', 'decision making', 'timebox', 'pre-read'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 125,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Meeting Notes to Decisions, Actions & Open Questions',
    prompt: 'Turn these meeting notes into a clear summary: [paste]. List the decisions made, action items with owners and deadlines, open questions and anything that needs a follow-up meeting.',
    outputFormat: 'Executive briefing: Decisions Log, RACI Action Table (Owner/Deadline), Open Questions',
    recommendedRole: 'Executive Operations Lead',
    tags: ['meeting notes', 'action items', 'decisions', 'raci'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 126,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Inbox Triage & 2-Sentence Reply Drafter',
    prompt: 'Here are the subjects and first lines of my unread emails: [paste]. Sort them into reply now, reply later today, delegate, read later and archive, and draft two-sentence replies for the reply-now group.',
    outputFormat: '5-bucket email classification table with ready-to-send 2-sentence drafts',
    recommendedRole: 'Zero-Inbox Operations Specialist',
    tags: ['inbox zero', 'email triage', 'fast replies', 'email'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 127,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Fast Direct Email Reply (Under Target Word Count)',
    prompt: 'Draft a reply to this email: [paste]. My answer is [yes / no / I need more information]. Keep it under [word count], friendly but direct, and end with a clear next step.',
    outputFormat: 'Concise, high-clarity email draft adhering strictly to character/word count constraint',
    recommendedRole: 'Executive Communications Specialist',
    tags: ['email reply', 'concise', 'direct', 'call to action'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 128,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Async 3-Section Weekly Status Update (Done / In Progress / Blocked)',
    prompt: 'Write a weekly status update for [team or manager] from these notes: [paste]. Use three short sections — done, in progress, blocked — and put anything that needs a decision at the top.',
    outputFormat: 'Structured async update with Decision-Required banner followed by Done, In Progress, Blocked',
    recommendedRole: 'Remote Operations Lead',
    tags: ['status update', 'async', 'done in progress blocked', 'weekly update'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 14. Chat Smith: Systems and Delegation (129–134)
  {
    id: 129,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Personal Productivity System Architecture (Capture / Storage / Review)',
    prompt: 'Design a simple personal productivity system for me. Tools I use: [list]. Where my tasks come from: [email, chat, meetings]. Show me how to capture tasks, where they live, how I review them daily and weekly, and what to stop doing. Keep it as simple as possible.',
    outputFormat: 'Streamlined operating manual: Ingestion pipeline, single source of truth, daily/weekly review loops',
    recommendedRole: 'Personal Knowledge & Systems Architect',
    tags: ['productivity system', 'gtd', 'capture', 'second brain'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 130,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Delegation Planner Without Micromanagement',
    prompt: 'Here are tasks I currently do myself: [list]. Help me decide which to delegate and to whom [list team members or options], what each person needs to succeed, and how to check progress without micromanaging.',
    outputFormat: 'Delegation blueprint: Task mapping, success criteria, autonomy boundaries, check-in cadence',
    recommendedRole: 'Leadership & Delegation Coach',
    tags: ['delegation', 'leadership', 'autonomy', 'accountability'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 131,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Standard Operating Procedure (SOP) Step-by-Step Writer',
    prompt: 'Turn this process into a step-by-step standard operating procedure: [describe how you do it now]. Include the purpose, the tools needed, numbered steps, common mistakes and how to tell the task was done correctly.',
    outputFormat: 'Production-ready SOP document with purpose, prerequisites, numbered procedure, pitfalls, and QA checklist',
    recommendedRole: 'Process Documentation Engineer',
    tags: ['sop', 'documentation', 'process', 'procedure', 'standard operating procedure'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 132,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Automation Finder & Monthly Hours-Saved Calculator',
    prompt: 'Here are the repetitive tasks in my week: [list with rough time for each]. Suggest which ones could be automated, templated or batched, the type of tool that could handle each, and the time I would save per month.',
    outputFormat: 'Automation matrix: Task, opportunity (Automate/Template/Batch), recommended tools, estimated hours saved/month',
    recommendedRole: 'Workflow Automation Consultant',
    tags: ['automation', 'repetitive tasks', 'time saved', 'no-code'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 133,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Reusable Template Builder with Bracket Placeholders',
    prompt: 'Create a reusable template for [recurring task, e.g. weekly report, client onboarding email, project brief]. Include placeholders in brackets, a short instruction at the top and a filled-in example.',
    outputFormat: 'Standardized modular template with bracketed variables and real-world filled example',
    recommendedRole: 'Operations Template Architect',
    tags: ['template', 'reusable', 'framework', 'placeholders'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 134,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Sub-Minute Notes Organizer & Weekly Tidy Routine',
    prompt: 'My notes are scattered across [tools]. Suggest a simple structure for organising them — folders or tags, naming rules and a weekly tidy-up routine — so I can find anything in under a minute.',
    outputFormat: 'PARA/Lightweight taxonomical structure with strict naming syntax and 15-min weekly tidy checklist',
    recommendedRole: 'Information Architecture Specialist',
    tags: ['notes organizer', 'pkm', 'naming conventions', 'para'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 15. Chat Smith: Habits and Reviews (135–140)
  {
    id: 135,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Atomic Habit Builder & Missed-Day Recovery Protocol',
    prompt: 'Help me build the habit of [habit]. Suggest the smallest version I can start with, a cue in my existing routine to attach it to, a simple way to track it, and what to do after I miss a day.',
    outputFormat: 'Atomic habit implementation card: 2-minute starter version, cue stacking, visual tracker, never-miss-twice rebound rule',
    recommendedRole: 'Behavioral Habit Coach',
    tags: ['habit builder', 'atomic habits', 'james clear', 'habit stacking'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 136,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: '20-Minute Guided Weekly Review (One Question at a Time)',
    prompt: 'Guide me through a 20-minute weekly review. Ask me one question at a time about what I finished, what slipped, what I learned and what matters most next week. Then summarise my three priorities for next week.',
    outputFormat: 'Interactive step-by-step reflection interview concluding with an executive Next Week Roadmap',
    recommendedRole: 'Executive Reflection Facilitator',
    tags: ['weekly review', 'reflection', 'priorities', 'gtd review'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 137,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Time Audit Analysis vs Stated Priorities',
    prompt: 'Here is how I spent my time this week: [paste a log or estimates]. Show the breakdown by category, compare it with my stated priorities — [list] — and suggest the two biggest changes for next week.',
    outputFormat: 'Categorical time allocation breakdown, priority-alignment gap analysis, and 2 corrective actions',
    recommendedRole: 'Time Allocation Analyst',
    tags: ['time audit', 'alignment', 'time tracking', 'gap analysis'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 138,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Quarterly Productivity Review & System Assessment',
    prompt: 'Help me review the last quarter. My goals were: [list]. What happened: [describe]. Identify what worked, what did not, which habits or systems helped most, and three focused goals for next quarter.',
    outputFormat: 'Quarterly retrospective summary: Wins, failures, highest-ROI systems, and 3 OKRs for next quarter',
    recommendedRole: 'Quarterly Business & Growth Strategist',
    tags: ['quarterly review', 'retro', 'okrs', 'long-term planning'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 139,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Workload Balance Check & Boundary Renegotiation Script',
    prompt: 'Here is my current workload and schedule: [describe]. Help me spot signs that I am overcommitted, what I could renegotiate or drop, and a short script for raising workload concerns with [manager or client].',
    outputFormat: 'Overcommitment diagnostic, drop/defer recommendations, and professional renegotiation script',
    recommendedRole: 'Workplace Boundary & Capacity Advisor',
    tags: ['workload', 'burnout', 'renegotiate', 'boundaries', 'capacity'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 140,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: '10-Minute End-of-Day Shutdown Routine (5 Steps)',
    prompt: "Create a 10-minute end-of-day shutdown routine for today's work: [list today's completed and pending tasks] for me: reviewing what I did, capturing loose ends, choosing tomorrow's first task and a clear signal that work is over. Keep it to five steps.",
    outputFormat: '5-step shutdown checklist with clear mental closure ritual to prevent after-hours cognitive leak',
    recommendedRole: 'Work-Life Boundary Architect',
    tags: ['shutdown routine', 'end of day', 'deep work closure', 'evening routine'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // 16. GreatPrompts AI Library (141–146)
  {
    id: 141,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Weekly Planning Template',
    subtitle: 'Plan productive weeks with clear priorities and daily focus areas.',
    prompt: `You are a productivity coach. **Task:** Create a weekly planning framework. **Include:** 1. **Weekly review** (last week\'s wins and lessons) 2. **Top 3 priorities** for the week 3. **Daily focus areas** (Mon-Fri) 4. **Time blocks** for deep work 5. **Meetings and commitments** 6. **Self-care activities** scheduled 7. **Weekly theme** or intention **Provide:** - Template structure - Example filled out - Tips for staying on track **My role:** [YOUR JOB/SITUATION] **Key responsibilities:** [LIST MAIN AREAS]`,
    outputFormat: 'Comprehensive 7-part weekly planning framework with filled example and execution guidelines',
    recommendedRole: 'Productivity Coach & Time Strategist',
    tags: ['weekly planning', 'focus areas', 'time blocks', 'review'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 142,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'SMART Goal Framework',
    subtitle: 'Set and track achievable goals with milestones and obstacle mitigation.',
    prompt: `You are a goal-setting expert. **Task:** Help me create SMART goals. **For each goal, provide:** 1. **Specific** - Exactly what to achieve 2. **Measurable** - How to track progress 3. **Achievable** - Required resources/steps 4. **Relevant** - Why this matters 5. **Time-bound** - Deadline and milestones **Also include:** - Potential obstacles - Accountability measures - Weekly action items - Success metrics **Goal area:** [DESCRIBE] **Timeframe:** [3 months/6 months/1 year] **Current situation:** [WHERE YOU ARE NOW]`,
    outputFormat: '5-pillar SMART Goal breakdown with obstacle preemptions, accountability levers, and milestones',
    recommendedRole: 'Goal Setting & OKR Specialist',
    tags: ['smart goals', 'milestones', 'accountability', 'okrs'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 143,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Decision-Making Matrix',
    subtitle: 'Make better decisions with structured weighted analysis and sensitivity scoring.',
    prompt: `You are a decision-making consultant. **Task:** Create a decision matrix. **Steps:** 1. **Define criteria** (5-7 factors that matter) 2. **Weight criteria** (importance 1-10) 3. **Score options** against each criterion 4. **Calculate weighted scores** 5. **Sensitivity analysis** (what if weights change) **Output:** - Completed matrix table - Clear recommendation - Risk assessment for top choice - Implementation next steps **Decision to make:** [DESCRIBE] **Options being considered:** [LIST OPTIONS] **Key constraints:** [TIME/BUDGET/OTHER]`,
    outputFormat: 'Weighted decision matrix table with sensitivity analysis, top choice risk evaluation, and implementation steps',
    recommendedRole: 'Decision-Making Consultant',
    tags: ['decision matrix', 'weighted scoring', 'sensitivity analysis'],
    level: 'Advanced',
    compatibleModels: ['Claude', 'GPT-4']
  },
  {
    id: 144,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Habit Building System',
    subtitle: 'Design habits that stick using behavioral science and habit stacking.',
    prompt: `You are a behavioral psychologist specializing in habit formation. **Task:** Create a habit-building plan. **Include:** 1. **Habit stacking** - Link to existing habits 2. **Cue design** - Environmental triggers 3. **2-minute version** - Smallest starting point 4. **Reward system** - Immediate reinforcement 5. **Tracking method** - Simple measurement 6. **Failure protocol** - How to recover 7. **Escalation plan** - How to level up **Habit to build:** [DESCRIBE] **Current routine:** [DAILY SCHEDULE] **Past attempts:** [WHAT HASN'T WORKED]`,
    outputFormat: '7-phase behavioral habit blueprint: Habit stacking, 2-minute starter, failure recovery, escalation ramp',
    recommendedRole: 'Behavioral Psychologist & Habit Formation Coach',
    tags: ['habit building', 'habit stacking', 'behavioral science', 'failure protocol'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 145,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Audit Analysis',
    subtitle: 'Analyze how you spend time and optimize with ROI activity mapping.',
    prompt: `You are a time management consultant. **Task:** Conduct a time audit analysis. **Analyze:** 1. **Time categories** (work, meetings, admin, etc.) 2. **Energy patterns** (high/low energy times) 3. **Time wasters** identified 4. **ROI activities** (highest value tasks) 5. **Delegation candidates** **Provide:** - Ideal schedule template - Time blocking recommendations - Meeting optimization tips - Automation opportunities **Current schedule:** [DESCRIBE TYPICAL DAY] **Pain points:** [WHAT'S NOT WORKING] **Goals:** [WHAT YOU WANT MORE TIME FOR]`,
    outputFormat: 'Categorical time audit breakdown, ROI prioritization analysis, and optimized schedule template',
    recommendedRole: 'Executive Time Management Consultant',
    tags: ['time audit', 'energy patterns', 'roi activities', 'delegation'],
    level: 'Advanced',
    compatibleModels: ['Claude', 'ChatGPT']
  },
  {
    id: 146,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Professional Email Templates',
    subtitle: 'Write emails faster with proven templates for follow-ups, declines, and introductions.',
    prompt: `You are a business communication expert. **Task:** Create 5 professional email templates. **Templates needed:** 1. **Follow-up** after meeting 2. **Request** for information 3. **Decline** politely 4. **Introduction** to new contact 5. **Thank you** for opportunity **For each template include:** - Subject line options - Email body - [PLACEHOLDER] for customization - Professional sign-off **Tone:** [Professional/Friendly/Formal] **Industry:** [YOUR INDUSTRY]`,
    outputFormat: 'Suite of 5 modular business email templates with subject line variations and placeholder tags',
    recommendedRole: 'Business Communication Expert',
    tags: ['email templates', 'professional email', 'follow-up', 'outreach'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },

  // 17. GreatPrompts Task Prioritization Mastery (147–156)
  {
    id: 147,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Prioritization Master Template',
    subtitle: 'Comprehensive situational analysis, tailored recommendations, and action items.',
    prompt: `You are an expert productivity specialist. I need help with task prioritization. Context: [Describe your situation, goals, and constraints] Please provide: 1. A detailed analysis of the current situation 2. Specific recommendations tailored to my needs 3. Step-by-step action items 4. Potential challenges and how to address them Additional requirements: - Make it actionable and specific - Include realistic time estimates - Focus on high-impact, high-leverage activities first`,
    outputFormat: 'Structured executive briefing: Situation Analysis, Tailored Recommendations, Action Items with Checkboxes, Challenge Mitigation',
    recommendedRole: 'Executive Productivity Specialist',
    tags: ['task prioritization', 'situational analysis', 'action items', 'leverage'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 148,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Quick Task Prioritization Generator',
    subtitle: 'Fast-start prompt tailored for specific audience, tone, and delivery length.',
    prompt: `Generate a task prioritization for [your specific use case]. Details: - Target audience: [describe] - Goal: [what you want to achieve] - Tone: [professional/casual/persuasive] - Length: [short/medium/detailed] Make it compelling, clear, and ready to use.`,
    outputFormat: 'Ready-to-use task priority matrix customized by audience, tone, and scope',
    recommendedRole: 'Rapid Workflow Specialist',
    tags: ['quick generator', 'use case', 'fast start', 'audience alignment'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 149,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: "Task Prioritization Best Practices",
    subtitle: 'Top 5 modern strategies, common pitfalls to avoid, and industry benchmarks.',
    prompt: `As a productivity expert, explain the best practices tailored to my current priorities: [list current high-priority goals and deadlines] for task prioritization. Include: - Top 5 strategies that work in 2026 - Common mistakes to avoid - Industry benchmarks and standards - Tools and resources to use - Real-world examples Make this actionable for someone who wants to improve their task prioritization results.`,
    outputFormat: 'Comprehensive educational guide: Top 5 Strategies, Failure Modes, Tool Stack, Case Examples',
    recommendedRole: 'Productivity Systems Researcher',
    tags: ['best practices', '2026 trends', 'benchmarks', 'mistakes to avoid'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 150,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Prioritization Review & Diagnostic Audit',
    subtitle: 'Expert feedback, impact scoring, and an improved rewrite of your active prioritization.',
    prompt: `Review and improve my task prioritization: [Paste your current task prioritization here] Analyze it for: - Effectiveness and impact - Clarity and structure - Target audience alignment - Areas for improvement Then provide an improved version with explanations for each change.`,
    outputFormat: 'Diagnostic scorecard (Strengths, Weaknesses, Gap Analysis) followed by an Optimized Revised Plan',
    recommendedRole: 'Productivity Quality Assurance Lead',
    tags: ['review', 'diagnostic', 'feedback', 'improved version'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'GPT-4']
  },
  {
    id: 151,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Prioritization for High-Impact Productivity',
    subtitle: 'Tailored specifically for your industry, recurring bottlenecks, and critical deadlines.',
    prompt: `Create a task prioritization specifically for productivity purposes. My situation: - Industry/niche: [specify] - Current challenge: [describe] - Desired outcome: [explain] - Timeline: [when needed] Provide a complete, ready-to-implement task prioritization that addresses my specific needs.`,
    outputFormat: 'Implementation-ready tactical task schedule tailored to industry constraints and key deadlines',
    recommendedRole: 'Industry Productivity Architect',
    tags: ['industry specific', 'bottlenecks', 'deadlines', 'implementation'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 152,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Prioritization Reusable Checklist',
    subtitle: 'Practical checklist covering pre-work, execution, quality checks, and final reviews.',
    prompt: `Create a comprehensive task prioritization checklist that I can use repeatedly. The checklist should cover: - Pre-work preparation steps - Core elements to include - Quality checks to perform - Final review criteria - Optimization opportunities Format as a practical, reusable checklist for my workflow: [describe repetitive workflow or task type] with checkboxes.`,
    outputFormat: 'Standardized SOP checklist with operational checkboxes and quality assurance gates',
    recommendedRole: 'Process Quality Coordinator',
    tags: ['checklist', 'reusable', 'sop', 'quality control'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 153,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'A/B Testing Task Prioritization Frameworks',
    subtitle: 'Create two testable priority models to empirically evaluate focus and velocity.',
    prompt: `Help me create two versions of my task prioritization for A/B testing. Current approach: [describe what you have] Goal: [what you're trying to improve] Audience: [who will see this] Create: - Version A: [optimization focus 1] - Version B: [optimization focus 2] - Key differences to track - Success metrics to measure`,
    outputFormat: 'Comparative A/B testing architecture: Control vs Variant, tracking metrics, evaluation rubric',
    recommendedRole: 'Empirical Workflow Scientist',
    tags: ['a/b testing', 'experimental productivity', 'metrics', 'variant comparison'],
    level: 'Advanced',
    compatibleModels: ['Claude', 'GPT-4', 'ChatGPT']
  },
  {
    id: 154,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Prioritization Examples & Critical Analysis',
    subtitle: 'Comparative dissection of two prioritization examples to extract tactical lessons.',
    prompt: `Analyze these task prioritization examples and explain what makes each effective or ineffective: Example 1: [paste example] Example 2: [paste example] For each example, identify: - What works well - What could be improved - Key takeaways for my own task prioritization - Specific techniques I can apply`,
    outputFormat: 'Critical case study breakdown: Side-by-side analysis, pros/cons, and tactical implementation checklist',
    recommendedRole: 'Comparative Case Analyst',
    tags: ['case analysis', 'examples', 'comparative evaluation', 'tactics'],
    level: 'Advanced',
    compatibleModels: ['Claude', 'GPT-4']
  },
  {
    id: 155,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Beginner\'s Guide to Task Prioritization',
    subtitle: 'Accessible starter guide with key terminology, step-by-step process, and rookie mistakes.',
    prompt: `Create a beginner-friendly guide to task prioritization for someone who's new to productivity. Include: - What task prioritization is and why it matters - Key terminology explained simply - Step-by-step starter process - Common beginner mistakes - Resources for learning more Keep it accessible but comprehensive.`,
    outputFormat: 'Foundational 5-part primer: Definition, Core Terms, 4-Step Starter Protocol, Beginner Mistakes, Tool Guide',
    recommendedRole: 'Productivity Educator & Onboarding Coach',
    tags: ['beginner guide', 'fundamentals', 'terminology', 'onboarding'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 156,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: "Advanced Task Prioritization Techniques",
    subtitle: 'Expert-level optimization tactics, high-leverage frameworks, and competitive metrics.',
    prompt: `Share advanced task prioritization techniques used by top productivity professionals. I'm already familiar with the basics. I want to learn: - Advanced strategies most people don't know - Cutting-edge approaches for 2026 - Expert-level optimization tactics - How to stand out from competitors - Metrics that matter for measuring success`,
    outputFormat: 'Executive Masterclass: Unconventional 2026 Prioritization Frameworks, Second-Order Thinking, High-ROI Metrics',
    recommendedRole: 'High-Performance Executive Coach',
    tags: ['advanced techniques', 'expert level', '2026 strategies', 'second order thinking'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },

  // 18. GreatPrompts Time Management Mastery (157–166)
  {
    id: 157,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Management Master Template',
    subtitle: 'Comprehensive situational analysis, tailored recommendations, and action items.',
    prompt: `You are an expert productivity specialist. I need help with time management. Context: [Describe your situation, goals, and constraints] Please provide: 1. A detailed analysis of the current situation 2. Specific recommendations tailored to my needs 3. Step-by-step action items 4. Potential challenges and how to address them Additional requirements: - Make it actionable and specific - Include realistic time estimates - Focus on eliminating time wasters and protecting focus blocks`,
    outputFormat: 'Structured executive briefing: Situation Analysis, Tailored Recommendations, Action Items with Checkboxes, Challenge Mitigation',
    recommendedRole: 'Executive Time Management Specialist',
    tags: ['time management', 'situational analysis', 'focus blocks', 'time wasters'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 158,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Quick Time Management Generator',
    subtitle: 'Fast-start prompt tailored for specific audience, tone, and delivery length.',
    prompt: `Generate a time management plan for [your specific use case]. Details: - Target audience: [describe] - Goal: [what you want to achieve] - Tone: [professional/casual/persuasive] - Length: [short/medium/detailed] Make it compelling, clear, and ready to use.`,
    outputFormat: 'Ready-to-use time allocation schedule customized by audience, tone, and scope',
    recommendedRole: 'Rapid Workflow Specialist',
    tags: ['quick generator', 'use case', 'fast start', 'time planning'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 159,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: "Time Management Best Practices",
    subtitle: 'Top 5 modern time management frameworks, schedule leak pitfalls, and benchmark standards.',
    prompt: `As a productivity expert, explain the best practices tailored to my daily schedule: [describe daily work hours and commitments] for time management. Include: - Top 5 strategies that work in 2026 - Common mistakes to avoid - Industry benchmarks and standards - Tools and resources to use - Real-world examples Make this actionable for someone who wants to improve their time management results.`,
    outputFormat: 'Comprehensive educational guide: Top 5 Strategies, Failure Modes, Tool Stack, Case Examples',
    recommendedRole: 'Productivity Systems Researcher',
    tags: ['best practices', '2026 trends', 'benchmarks', 'time management'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 160,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Management Review & Schedule Audit',
    subtitle: 'Diagnostic critique and revised schedule optimization for your current time allocation.',
    prompt: `Review and improve my time management: [Paste your current time management here] Analyze it for: - Effectiveness and impact - Clarity and structure - Target audience alignment - Areas for improvement Then provide an improved version with explanations for each change.`,
    outputFormat: 'Diagnostic scorecard (Strengths, Weaknesses, Gap Analysis) followed by an Optimized Revised Plan',
    recommendedRole: 'Productivity Quality Assurance Lead',
    tags: ['review', 'diagnostic', 'feedback', 'improved version'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'GPT-4']
  },
  {
    id: 161,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Management for High-Impact Productivity',
    subtitle: 'Real-world time management architecture customized to your industry, bottlenecks, and timeline.',
    prompt: `Create a time management plan specifically for productivity purposes. My situation: - Industry/niche: [specify] - Current challenge: [describe] - Desired outcome: [explain] - Timeline: [when needed] Provide a complete, ready-to-implement time management plan that addresses my specific needs.`,
    outputFormat: 'Implementation-ready tactical time schedule tailored to industry constraints and key deadlines',
    recommendedRole: 'Industry Productivity Architect',
    tags: ['industry specific', 'bottlenecks', 'deadlines', 'time management'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 162,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Management Reusable Checklist',
    subtitle: 'Standardized operational checklist for daily time-blocking, buffer sizing, and schedule integrity.',
    prompt: `Create a comprehensive time management checklist that I can use repeatedly. The checklist should cover: - Pre-work preparation steps - Core elements to include - Quality checks to perform - Final review criteria - Optimization opportunities Format as a practical, reusable checklist for my routine: [describe daily routine and key deliverables] with checkboxes.`,
    outputFormat: 'Standardized SOP checklist with operational checkboxes and quality assurance gates',
    recommendedRole: 'Process Quality Coordinator',
    tags: ['checklist', 'reusable', 'sop', 'time management'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude']
  },
  {
    id: 163,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'A/B Testing Time Management Schedules',
    subtitle: 'Compare two contrasting time-allocation schedules to empirically measure deep work output.',
    prompt: `Help me create two versions of my time management for A/B testing. Current approach: [describe what you have] Goal: [what you're trying to improve] Audience: [who will see this] Create: - Version A: [optimization focus 1] - Version B: [optimization focus 2] - Key differences to track - Success metrics to measure`,
    outputFormat: 'Comparative A/B testing architecture: Control vs Variant, tracking metrics, evaluation rubric',
    recommendedRole: 'Empirical Workflow Scientist',
    tags: ['a/b testing', 'experimental productivity', 'metrics', 'variant comparison'],
    level: 'Advanced',
    compatibleModels: ['Claude', 'GPT-4', 'ChatGPT']
  },
  {
    id: 164,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Management Examples & Schedule Analysis',
    subtitle: 'Comparative dissection of two daily schedules to extract high-leverage time habits.',
    prompt: `Analyze these time management examples and explain what makes each effective or ineffective: Example 1: [paste example] Example 2: [paste example] For each example, identify: - What works well - What could be improved - Key takeaways for my own time management - Specific techniques I can apply`,
    outputFormat: 'Critical case study breakdown: Side-by-side analysis, pros/cons, and tactical implementation checklist',
    recommendedRole: 'Comparative Case Analyst',
    tags: ['case analysis', 'examples', 'comparative evaluation', 'tactics'],
    level: 'Advanced',
    compatibleModels: ['Claude', 'GPT-4']
  },
  {
    id: 165,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Beginner\'s Guide to Time Management',
    subtitle: 'Accessible beginner blueprint explaining time blocking, calendar hygiene, and common rookie traps.',
    prompt: `Create a beginner-friendly guide to time management for someone who's new to productivity. Include: - What time management is and why it matters - Key terminology explained simply - Step-by-step starter process - Common beginner mistakes - Resources for learning more Keep it accessible but comprehensive.`,
    outputFormat: 'Foundational 5-part primer: Definition, Core Terms, 4-Step Starter Protocol, Beginner Mistakes, Tool Guide',
    recommendedRole: 'Productivity Educator & Onboarding Coach',
    tags: ['beginner guide', 'fundamentals applied to my workday: [describe typical daily distractions and routine]', 'terminology', 'time blocking'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 166,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: "Advanced Time Management Techniques",
    subtitle: 'Elite-level temporal strategies: Chrono-blocking, cognitive load pacing, and deep work ratios.',
    prompt: `Share advanced time management techniques used by top productivity professionals. I'm already familiar with the basics. I want to learn: - Advanced strategies most people don't know - Cutting-edge approaches for 2026 - Expert-level optimization tactics - How to stand out from competitors - Metrics that matter for measuring success`,
    outputFormat: 'Executive Masterclass: Unconventional 2026 Time Management Frameworks, Chrono-biology, High-ROI Metrics',
    recommendedRole: 'High-Performance Executive Coach',
    tags: ['advanced techniques for my high-output schedule: [describe active commitments and targets]', 'expert level', '2026 strategies', 'chrono-blocking'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },

  // =========================================================================
  // 17. GPT Prompts: AI Productivity Prompts Suite (167–196)
  // Source: gptprompts.ai/ai-productivity-prompts
  // =========================================================================

  // --- Task Management & Prioritization (167–172) ---
  {
    id: 167,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Weekly Priority Matrix & Time Allocation',
    subtitle: 'Constructs an Eisenhower-style priority matrix weighing deadlines, impact, dependencies, and effort.',
    prompt: `You are an expert project management assistant. Help me create a weekly priority matrix for these tasks: [list tasks]. Consider deadlines, impact, dependencies, and effort required. Provide a structured prioritization with reasoning and recommended time allocation.`,
    outputFormat: 'Four-tier priority matrix table (Task, Priority Tier, Dependencies, Effort, Recommended Hours Allocation, Strategic Reasoning)',
    recommendedRole: 'Senior Project Management Director',
    tags: ['weekly priority', 'priority matrix', 'time allocation', 'dependencies'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 168,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Large Project Subtask & Milestone Breakdown',
    subtitle: 'Deconstructs complex, overwhelming projects into sequenced milestones, acceptance criteria, and blocker alerts.',
    prompt: `I need to break down this large project into manageable subtasks: [project description]. Create a detailed task breakdown with milestones, dependencies, and realistic time estimates. Include success criteria for each task and any potential blockers to anticipate.`,
    outputFormat: 'Work Breakdown Structure (WBS): Milestones 1-4, Atomic Subtasks, Time Estimates, Pre-requisites, Success Criteria, Risk Mitigation Matrix',
    recommendedRole: 'Technical Program Manager (TPM)',
    tags: ['project breakdown', 'subtasks', 'wbs', 'milestones', 'blockers'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'GPT-4']
  },
  {
    id: 169,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: '4-Way Task Audit & Daily Schedule Optimizer',
    subtitle: 'Sorts task lists into quick wins (<30 min), high-leverage tasks, delegation candidates, and batched clusters.',
    prompt: `Act as my productivity coach. Analyze this task list and identify: (1) quick wins under 30 minutes, (2) high-impact tasks, (3) tasks that could be delegated or automated, (4) tasks that can be batched together. Provide a recommended daily schedule.`,
    outputFormat: '4-Way Categorization Table (Quick Wins, High-Impact, Delegation/Automation, Batch Clusters) plus Chrono-aligned Daily Schedule',
    recommendedRole: 'Executive Productivity Coach',
    tags: ['task audit', 'quick wins', 'high impact', 'batching', 'delegation'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 170,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Management System Architecture Designer',
    subtitle: 'Architects an end-to-end task taxonomy, workflow statuses, priority ladders, and review cadences for your tool.',
    prompt: `Help me implement a task management system using [tool name]. I currently have [number] of tasks across [areas]. Design a system with categories, priority levels, status workflows, and review cadence that matches my team size and project complexity.`,
    outputFormat: 'Complete Operating System Blueprint: Category Taxonomy, 4-Stage Status Pipeline, Priority Matrix, and Daily/Weekly Review Cadences',
    recommendedRole: 'Enterprise Workflow Solutions Architect',
    tags: ['task system', 'workflow design', 'categories', 'review cadence'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },
  {
    id: 171,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Quarterly Task Backlog & Initiative Roadmap',
    subtitle: 'Builds a balanced 3-month roadmap balancing maintenance, strategic OKRs, learning, and unplanned buffer.',
    prompt: `Create a task backlog for my [role/team] covering the next quarter. Include: routine maintenance tasks, strategic initiatives, skill development activities, and buffer time for unexpected priorities. Organize by month and flag dependencies between tasks.`,
    outputFormat: 'Quarterly OKR Gantt-style Backlog: Month-by-Month Schedule (Maintenance, Strategic, Growth, Buffer) with Dependency Flags',
    recommendedRole: 'Strategic Operations Planner',
    tags: ['quarterly backlog', 'roadmap', 'strategic initiatives', 'buffer time'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 172,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Task Overload Triage (4D Audit: Delegate, Defer, Delete, Redesign)',
    subtitle: 'Emergency cognitive reset for overwhelming workloads using rigorous 4D triage criteria.',
    prompt: `I struggle with task overload. My current workload includes: [describe tasks]. Help me audit these tasks and recommend which to: delegate, defer, delete, or redesign. Include criteria for each category and implementation steps.`,
    outputFormat: '4D Triage Action Matrix (Delegate, Defer, Delete, Redesign) with Decision Criteria and Immediate 48-Hour Unburdening Steps',
    recommendedRole: 'Workload De-escalation & Triage Specialist',
    tags: ['task overload', 'triage', 'delegate', 'defer', 'delete', 'redesign'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },

  // --- Time Optimization & Schedule Management (173–178) ---
  {
    id: 173,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Daily Schedule Diagnostic & Friction Eliminator',
    subtitle: 'Dissects your current calendar to eliminate context switches, meetings traps, and reclaim uninterrupted deep work.',
    prompt: `Analyze my typical day: [describe schedule and activities]. Identify time wasters, context switches, and inefficiencies. Provide a redesigned schedule that blocks focus time, reduces interruptions, and builds in review and planning time.`,
    outputFormat: 'Schedule Diagnostic: Friction & Context-Switch Audit, Heatmap Inefficiencies, and Restructured Hour-by-Hour Ideal Schedule',
    recommendedRole: 'Cognitive Ergonomics & Time-Blocking Consultant',
    tags: ['schedule diagnostic', 'context switches', 'time wasters', 'focus blocks'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 174,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Weekly Meeting Audit & Async Consolidation Evaluator',
    subtitle: 'Audits weekly calendar meetings, determining what should be cancelled, async memoized, or consolidated.',
    prompt: `I have [number] of meetings scheduled this week. Help me evaluate which meetings are necessary, which could be async updates, and which should be consolidated. Provide agenda recommendations and decision-making criteria for each meeting.`,
    outputFormat: 'Meeting Triage Matrix: Essential Sync vs Async Memo vs Eliminate, Decision Criteria, and Consolidated Agenda Templates',
    recommendedRole: 'Chief of Staff & Calendar Hygiene Officer',
    tags: ['meeting audit', 'async updates', 'meeting reduction', 'time optimization'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'GPT-4']
  },
  {
    id: 175,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Team Deep Work Operating Schedule',
    subtitle: 'Designs organizational focus windows, silent mornings, async office hours, and collaborative sync slots.',
    prompt: `Create a deep work schedule for my team of [size]. We work on [type of work] and need sustained focus blocks. Design a system that: protects focus time, minimizes meetings, accommodates async collaboration, and includes review cycles.`,
    outputFormat: 'Team Temporal Protocol: Synchronous vs Asynchronous Windows, No-Meeting Days/Blocks, SLA Response Expectations',
    recommendedRole: 'Organizational Design & Deep Work Strategist',
    tags: ['deep work schedule', 'team focus', 'async collaboration', 'no-meeting blocks'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 176,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Zero-Inbox Email Management & Automation Architecture',
    subtitle: 'Transforms chaotic inboxes into disciplined batch-processing workflows with triage rules and templates.',
    prompt: `I spend too much time on email. My current process: [describe process]. Design an email management system with: time blocks, triage rules, response templates, and delegation guidelines. Include automation suggestions.`,
    outputFormat: 'Email OS: 2x Daily Batch Timeblocks, 4-Folder Triage Rules (Action, Read, Waiting, Archive), 5 Snippet Templates, Filter Rules',
    recommendedRole: 'Executive Communications Systems Architect',
    tags: ['email management', 'zero inbox', 'triage rules', 'email templates', 'automation'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 177,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Customized Pomodoro Interval System for Deep Work',
    subtitle: 'Tailors Pomodoro ratios (e.g. 50/10, 90/20) to cognitive task complexity with physical reset protocols.',
    prompt: `Help me implement the Pomodoro technique for [specific work]. My typical tasks take [duration]. Design a customized interval system with: work blocks, break activities, weekly review structure, and productivity tracking.`,
    outputFormat: 'Calibrated Pomodoro Framework: Work/Break Durations, Cognitive Reset Activities, Tally Tracker, and Fatigue Mitigation Rules',
    recommendedRole: 'Cognitive Endurance & Pacing Coach',
    tags: ['pomodoro technique', 'custom intervals', 'break activities', 'focus tracking'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 178,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Time Allocation Audit & High-Impact Transition Plan',
    subtitle: 'Calculates the delta between current hours and optimal high-ROI allocation, creating a stepped transition plan.',
    prompt: `Audit my time allocation across: [list major work areas]. I currently spend [approximate hours] on each. What should my ideal allocation be to maximize impact? Provide a transition plan to shift from current to ideal state.`,
    outputFormat: 'Strategic Time Reallocation Plan: Current vs Ideal Breakdown, High-Leverage Shift Analysis, and 30-Day Transition Roadmap',
    recommendedRole: 'Executive Time Allocation Analyst',
    tags: ['time audit', 'ideal allocation', 'high impact', 'transition plan'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },

  // --- Meeting Efficiency & Communication (179–184) ---
  {
    id: 179,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Complete Team Meeting Architecture & Decision Framework',
    subtitle: 'Structures standups, 1-on-1s, sprint planning, and client calls with strict time allotments and decision gates.',
    prompt: `Design an efficient meeting system for my [team size] team. We need: daily sync-ups, weekly planning, one-on-ones, and client calls. Create agendas, time allocations, attendee lists, and decision-making frameworks for each meeting type.`,
    outputFormat: 'Comprehensive Meeting Operating Manual: 4 Meeting Typologies, Standard Timeboxes, Attendee Criteria, and DACI Decision Rubric',
    recommendedRole: 'VP of Agile Operations & Team Enablement',
    tags: ['meeting system', 'agendas', 'decision frameworks', 'one-on-ones'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 180,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Recurring Meeting Agenda & Pre-Work Decision Templates',
    subtitle: 'Standardized templates enforcing asynchronous pre-reads, decision goals, and action-item ownership.',
    prompt: `Create meeting agenda templates for these recurring meetings: [list meetings]. Include: time allocations, required decisions, participant roles, pre-work required, and follow-up actions to track.`,
    outputFormat: 'Modular Agenda Playbook: Pre-Work Checklist (Sent 24h prior), Timed Section Breakdown, Decision Mandates, and Action Log',
    recommendedRole: 'Executive Facilitator & Scrum Master',
    tags: ['agenda templates', 'recurring meetings', 'pre-work', 'action items'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 181,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Async-First Communication Protocol & Channel Taxonomy',
    subtitle: 'Builds a culture of asynchronous documentation, specifying channel use cases, latency rules, and escalation paths.',
    prompt: `Help me implement async-first communication for my [distributed/co-located] team. We currently rely on: [describe current communication]. Propose: communication channels by use case, response time expectations, synchronous meeting criteria, and knowledge management systems.`,
    outputFormat: 'Async-First Team Charter: Channel Matrix (Slack, Notion, Loom, Email), SLA Response Time Windows, Sync Escalation Triggers',
    recommendedRole: 'Distributed Work & Remote Culture Strategist',
    tags: ['async first', 'communication protocol', 'remote work', 'knowledge management'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },
  {
    id: 182,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Meeting Excellence & Over-Time Elimination Framework',
    subtitle: 'Solves endless rambling meetings through structured time-checks, silent reading, and strict accountability logs.',
    prompt: `My meetings consistently run over time and lack clear decisions. Design a meeting excellence framework including: agenda structure, decision-making process, note-taking system, action item tracking, and accountability measures.`,
    outputFormat: '5-Pillar Meeting Excellence Standard: 5-Minute Warning Rule, Silent Reading Protocol, Single Decision Maker, 48-Hour Accountability Checks',
    recommendedRole: 'High-Performance Meeting Coach',
    tags: ['meeting excellence', 'over-time', 'decision making', 'action tracking', 'accountability'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 183,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Team Communication SLA & Escalation Hierarchy',
    subtitle: 'Defines how information moves across the organization for standups, emergencies, feedback, and celebration.',
    prompt: `Create a communication protocol for my team covering: [areas like standups, escalations, feedback, celebrations]. Include: preferred channels, response time expectations, escalation paths, and documentation requirements.`,
    outputFormat: 'Multi-Tier Communication Playbook: Category, Channel, Expected SLA Window, Escalation Contacts, and Documentation Repository',
    recommendedRole: 'Organizational Communication Director',
    tags: ['communication protocol', 'escalation path', 'sla', 'feedback loops'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 184,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Meeting Load Reduction & Asynchronous Migration Audit',
    subtitle: 'Systematically halves calendar meeting load through async loom updates, shared memos, and optional attendance tags.',
    prompt: `I need to reduce meeting load. I currently have [number] of meetings weekly. Help me redesign this with: asynchronous alternatives, consolidated meetings, optional attendance criteria, and decision frameworks.`,
    outputFormat: 'Calendar Decarbonization Plan: Meeting-to-Async Conversion Table, Optional Attendance Criteria, and 50% Time Recovery Roadmap',
    recommendedRole: 'Executive Time & Focus Strategist',
    tags: ['meeting reduction', 'calendar cleanup', 'async alternatives', 'time recovery'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'GPT-4']
  },

  // --- Workflow Automation & Process Improvement (185–190) ---
  {
    id: 185,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Workflow Automation Opportunity Audit & ROI Matrix',
    subtitle: 'Evaluates your daily operations to identify high-ROI no-code automations, webhook handoffs, and process simplifications.',
    prompt: `Identify automation opportunities in my workflow. I currently handle: [describe processes and tools]. Recommend: (1) quick wins with no-code tools, (2) workflow integrations, (3) process redesigns, (4) implementation priority based on time savings and complexity.`,
    outputFormat: 'Automation Opportunity Matrix (Effort vs Time Saved vs Tool), Tier 1 Quick Wins (Zapier/Make), and Phased Implementation Roadmap',
    recommendedRole: 'No-Code Automation & Process Architect',
    tags: ['automation audit', 'no-code', 'zapier', 'make', 'process improvement'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 186,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'End-to-End Automated Workflow Architecture Blueprint',
    subtitle: 'Designs robust multi-tool integration logic with triggers, webhooks, error handling, and monitoring.',
    prompt: `Design an automated workflow for [process]. I use these tools: [list tools]. Create: integration architecture, trigger points, conditional logic, error handling, and monitoring. Include implementation steps and success metrics.`,
    outputFormat: 'Integration Architecture Spec: Trigger Points, Conditional Branching Rules, Error Fallbacks, Webhook Payload Shapes, and KPIs',
    recommendedRole: 'Principal Systems Integration Engineer',
    tags: ['automated workflow', 'integration architecture', 'triggers', 'conditional logic', 'error handling'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },
  {
    id: 187,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'SOP & Standard Operating Procedure Generator',
    subtitle: 'Turns recurring team tasks into crystal-clear step-by-step SOPs, decision trees, checklists, and quality controls.',
    prompt: `Create templates and standard operating procedures for these recurring tasks: [list tasks]. For each include: step-by-step instructions, decision trees, quality checks, estimated time, and automation potential.`,
    outputFormat: 'Industrial-Strength SOP Playbook: Objective, Step-by-Step Procedure, Decision Tree Logic, QA Checklist, and Automation Flags',
    recommendedRole: 'Quality Assurance & Operations Standardizer',
    tags: ['sop', 'standard operating procedure', 'checklists', 'quality control', 'delegation'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 188,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Process Friction Audit & Scalability Redesign',
    subtitle: 'Audits broken, slow, or manual business processes to eliminate bottlenecks, rework, and latency.',
    prompt: `Help me audit and improve my [specific process]. Currently: [describe steps and pain points]. Redesign for: efficiency, consistency, quality, and scalability. Include technology recommendations and transition plan.`,
    outputFormat: 'Process Re-engineering Blueprint: Current Bottleneck Analysis, Streamlined Future-State Workflow, Tech Stack, and Migration Steps',
    recommendedRole: 'Lean Six Sigma & Business Process Consultant',
    tags: ['process audit', 'lean', 'bottlenecks', 'scalability', 'redesign'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'GPT-4']
  },
  {
    id: 189,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Content Production Pipeline & Batch Processing Engine',
    subtitle: 'Builds an assembly-line content creation workflow from idea backlog to drafting, reviews, multi-channel distribution, and analytics.',
    prompt: `I want to implement a content production pipeline. Current workflow: [describe process]. Design an optimized workflow including: content calendar, batch processing, approval workflows, distribution automation, and performance tracking.`,
    outputFormat: 'Content Engine Architecture: Ideation Pipeline, Batch Production Stages, Review/Approval Gates, Multi-Channel Repurposing, Analytics Loop',
    recommendedRole: 'Content Operations & Media Director',
    tags: ['content pipeline', 'batch processing', 'content calendar', 'distribution automation'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 190,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Customer-Facing Process Automation & Support Escalation',
    subtitle: 'Designs frictionless customer touchpoint automations with instant responses, ticket routing, and human escalation safeguards.',
    prompt: `Create a customer-facing process automation system for [function]. I need to: [describe goals]. Design: user experience, backend workflows, integration points, error handling, and support escalation paths.`,
    outputFormat: 'Customer Journey Automation Spec: Front-End UX Touchpoints, Backend Automation Flow, CRM Integrations, and Escalation Safeguards',
    recommendedRole: 'Customer Experience & Automation Lead',
    tags: ['customer automation', 'crm', 'support escalation', 'ux workflows'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },

  // --- Focus & Mental Wellbeing (191–196) ---
  {
    id: 191,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Personalized Focus Environment & Distraction Shield',
    subtitle: 'Combats notification leaks, physical clutter, and digital interruptions with environmental barriers and recovery rituals.',
    prompt: `I struggle with focus and distractions. My main interruptions are: [list sources]. Design a personalized focus system including: environmental changes, technology setup, schedule adjustments, accountability measures, and recovery strategies.`,
    outputFormat: '5-Layer Distraction Defense: Physical Workspace Setup, Digital Lockdown Tools, Interruption Buffers, and Mindset Re-centering Rituals',
    recommendedRole: 'Attention Management & Deep Work Coach',
    tags: ['focus system', 'distractions', 'digital minimalism', 'deep work', 'mental clarity'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 192,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Role-Specific Burnout Prevention & Capacity Shield',
    subtitle: 'Diagnoses early cognitive fatigue warning signs and enforces hard boundary contracts, workload caps, and recovery blocks.',
    prompt: `Create a burnout prevention plan for my [role]. I notice: [symptoms/warning signs]. Design: workload management, boundary setting, recovery time, support systems, and warning sign tracking to implement proactively.`,
    outputFormat: 'Proactive Burnout Defense Plan: Early Warning Symptom Matrix, Non-Negotiable Boundary Rules, Cognitive Recovery Protocols, and Delegation Triggers',
    recommendedRole: 'Executive Wellness & Cognitive Resilience Coach',
    tags: ['burnout prevention', 'boundaries', 'workload management', 'cognitive recovery', 'mental health'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 193,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Sustainable Work Schedule & Output Designer',
    subtitle: 'Redesigns punishing work weeks into sustainable, high-output rhythms protecting health, family, and deep work.',
    prompt: `Help me design a sustainable work schedule. I currently work: [describe hours and pattern]. I want to: [goal]. Create a transition plan that improves [metric] while maintaining [constraints].`,
    outputFormat: 'Sustainable Schedule Blueprint: Target Workweek Rhythm, 4-Week Phased Transition Plan, Output Preservation Strategies, and Constraint Auditing',
    recommendedRole: 'Work-Life Architecture & Performance Consultant',
    tags: ['sustainable schedule', 'work-life balance', 'output optimization', 'schedule transition'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 194,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Team Productivity Decline Diagnostic & Reset Protocol',
    subtitle: 'Diagnoses systemic causes of team slowdown, low morale, and missed milestones with an actionable recovery intervention.',
    prompt: `My team shows signs of productivity decline. Current situation: [describe context]. Design an intervention including: workload assessment, work-life balance improvements, motivation strategies, and team wellbeing tracking.`,
    outputFormat: '30-Day Team Turnaround Playbook: Root Cause Diagnostic, Workload De-bottlenecking, Motivation Re-ignition, and Weekly Wellbeing Pulse Tracker',
    recommendedRole: 'Organizational Psychologist & Agile Transformation Lead',
    tags: ['team productivity', 'turnaround', 'workload reset', 'motivation', 'wellbeing tracking'],
    level: 'Advanced',
    compatibleModels: ['GPT-4', 'Claude', 'ChatGPT']
  },
  {
    id: 195,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Personal Energy Management Operating System',
    subtitle: 'Aligns cognitive task intensity with circadian energy peaks, nutrition, movement, and mental defragmentation.',
    prompt: `Create a personal operating system for maintaining energy throughout the day. I typically work [hours] with focus on: [work types]. Include: meal timing, movement, breaks, mental reset practices, and energy tracking.`,
    outputFormat: 'Circadian Energy Operating Manual: Peak Energy Matching (Deep vs Admin), 90-Minute Ultradian Cycles, Movement/Fuel Rituals, Evening Decompression',
    recommendedRole: 'Human Performance & Chronobiology Specialist',
    tags: ['energy management', 'circadian rhythms', 'ultradian cycles', 'mental energy', 'stamina'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 196,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Team Weekly Review & Retrospective Planning Ritual',
    subtitle: 'Facilitates a psychologically safe, high-leverage weekly retrospective for our sprint: [team goals, milestones achieved, and blockers] that celebrates wins, audits slips, and plans priorities.',
    prompt: `Design a weekly review and planning ritual for my team. This should: assess the past week, celebrate wins, identify learnings, plan next week, adjust priorities, and build in feedback. Include timing and facilitation guidelines.`,
    outputFormat: 'Facilitation Guide: 45-Minute Team Ritual (10m Wins & Gratitude, 15m Blockers & Learnings, 15m Next Week Keystone Goals, 5m Feedback Round)',
    recommendedRole: 'Master Agile Facilitator & Team Coach',
    tags: ['weekly review', 'retrospective', 'team ritual', 'planning', 'feedback loops'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  // 18. TechDailyAI: 40 Best ChatGPT Prompts for Productivity (2026) (197–236)
  // --- Section 1: Plan your day (197–201) ---
  {
    id: 197,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Turn a Brain Dump into a Plan',
    subtitle: 'Scattered thoughts, sorted',
    prompt: `Here's everything on my mind for today: [paste]. Turn it into a clear plan: group related items, flag anything time-sensitive, and tell me the three things that matter most.`,
    outputFormat: 'Grouped action list with urgency flags and Top 3 highlight',
    recommendedRole: 'Daily Planning Strategist',
    tags: ['brain dump', 'daily plan', 'priorities', 'clarity'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 198,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Pick Your Top 3 for Today',
    subtitle: 'What makes today a win',
    prompt: `From this to-do list, [paste], pick the three tasks that would make today a win, and tell me why each one matters more than the rest.`,
    outputFormat: 'Top 3 high-leverage tasks with strategic justification for each',
    recommendedRole: 'Executive Focus Coach',
    tags: ['top 3', 'daily win', 'focus', 'high leverage'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 199,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Set Up Tomorrow with Ivy Lee',
    subtitle: 'Six tasks, ranked, in order',
    prompt: `Help me set up tomorrow with the Ivy Lee method: from this list, [paste], choose the six most important tasks, rank them in order, and tell me to do them one at a time.`,
    outputFormat: 'Numbered 1-6 strict sequential task schedule with single-tasking guidance',
    recommendedRole: 'Ivy Lee Productivity Consultant',
    tags: ['ivy lee', 'sequential focus', 'tomorrow setup', 'single-tasking'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 200,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Eat the Frog (First Thing Action)',
    subtitle: 'Do the hard thing first',
    prompt: `Look at my tasks for today: [paste]. Which one is my 'frog', the important task I'm most likely to avoid, and how can I get it done first thing?`,
    outputFormat: 'Identified frog task with psychological unblocking breakdown and first 15-minute start protocol',
    recommendedRole: 'Deep Work Performance Coach',
    tags: ['eat the frog', 'high friction', 'morning momentum', 'frictionless start'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 201,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Set a Morning Intention',
    subtitle: 'Three questions to focus your day',
    prompt: `Ask me three short questions to set my focus for the day, then turn my answers into one clear intention and the single most important task to protect.`,
    outputFormat: '3 targeted diagnostic questions followed by synthesised day intention statement and MIT shield',
    recommendedRole: 'Mindful Productivity Coach',
    tags: ['morning intention based on today\'s core focus: [today\'s primary priority and available energy level]', 'daily reflection', 'focus protection', 'clarity'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },

  // --- Section 2: Prioritise what matters (202–206) ---
  {
    id: 202,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Sort with the Eisenhower Matrix',
    subtitle: 'Urgent versus important',
    prompt: `Sort this to-do list into an Eisenhower matrix (urgent and important): [paste]. Tell me what to do now, what to schedule, what to delegate, and what to drop.`,
    outputFormat: '4-quadrant structured matrix (Do Now, Schedule, Delegate, Drop) with immediate starting action',
    recommendedRole: 'Eisenhower Strategy Advisor',
    tags: ['eisenhower matrix', 'urgency vs importance', 'delegation', 'prioritization'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 203,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Decide What to Drop',
    subtitle: 'Less, on purpose',
    prompt: `I have too much on. Here's my list: [paste]. Tell me which two or three things I could drop or postpone with the least consequence, and why.`,
    outputFormat: 'Ranked list of 2-3 de-prioritised items with low-consequence rationale and postponement timeline',
    recommendedRole: 'Workload Rationalization Specialist',
    tags: ['drop tasks', 'workload relief', 'de-prioritize', 'guilt-free pruning'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 204,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Find the 80/20 on Your List',
    subtitle: 'The few tasks that matter most',
    prompt: `Here's my workload: [paste]. Which 20 percent of these tasks will produce 80 percent of the results, and what does that mean I should do first?`,
    outputFormat: 'Pareto principle 20% core task breakdown with expected ROI impact and immediate starting order',
    recommendedRole: 'Pareto Efficiency Analyst',
    tags: ['80/20 rule', 'pareto principle', 'high impact', 'roi'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 205,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Choose Between Two Tasks',
    subtitle: 'When you can only do one well',
    prompt: `I'm stuck between [task A] and [task B] and can only do one well today. Ask me what matters, help me pick, then tell me when I'll do the other.`,
    outputFormat: 'Diagnostic comparison questions, winner selection criteria, and realistic scheduling plan for the secondary task',
    recommendedRole: 'Decision Friction Arbitrator',
    tags: ['tradeoffs', 'task duel', 'single focus', 'scheduling'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 206,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Help Me Say No (Boundaries Shield)',
    subtitle: 'Protect your time, politely',
    prompt: `I've been asked to [request] but I'm already stretched. Help me decide if I should take it on, and if not, draft a polite, clear way to say no.`,
    outputFormat: 'Decision criteria checklist + 3 distinct polite email/Slack rejection scripts (Firm, Alternative, Refer-Out)',
    recommendedRole: 'Executive Communications & Boundaries Coach',
    tags: ['saying no', 'boundaries', 'email templates', 'protect time'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // --- Section 3: Time-block and protect your focus (207–211) ---
  {
    id: 207,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Build a Time-Blocked Day',
    subtitle: 'A realistic hour-by-hour plan',
    prompt: `Build me a realistic time-blocked schedule for today from this list: [paste]. Block deep work in the morning, group small tasks, and leave buffer time. I work [hours].`,
    outputFormat: 'Hour-by-hour time blocks table with designated deep focus, shallow batching, and buffer windows',
    recommendedRole: 'Time-Blocking Architect',
    tags: ['time blocking', 'schedule', 'buffers', 'deep work'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 208,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Schedule Around Your Energy',
    subtitle: 'Hard work in your best hours',
    prompt: `I'm sharp in the [morning or afternoon] and foggy [when]. Build a daily schedule that puts my hardest work in my best hours and easy admin in the low ones.`,
    outputFormat: 'Energy-matched daily schedule matching cognitive peak hours to deep creative work and troughs to admin',
    recommendedRole: 'Chronotype & Energy Management Specialist',
    tags: ['energy matching', 'chronotype', 'cognitive peak', 'sustainable pace'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 209,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Protect Deep-Work Time',
    subtitle: 'Guard two hours of focus',
    prompt: `Help me find two hours of deep-work time in this schedule, [paste], and suggest how to protect it from meetings, messages, and interruptions.`,
    outputFormat: 'Identified 2-hour focus block + anti-interruption defensive protocol (status messages, calendar hold title, Slack pause rules)',
    recommendedRole: 'Deep Work Defense Strategist',
    tags: ['deep work', 'interruption defense', 'calendar defense', 'focus block'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 210,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Get Realistic Time Estimates',
    subtitle: 'Stop overloading your day',
    prompt: `Here are today\'s tasks: [paste]. Estimate how long each really takes (I tend to underestimate), and tell me if my day is overloaded.`,
    outputFormat: 'Table of tasks with optimistic vs realistic durations, total required hours vs standard capacity, and overload warning',
    recommendedRole: 'Cognitive Load Estimator',
    tags: ['time estimates', 'overload prevention', 'planning fallacy', 'capacity'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 211,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Audit Your Calendar',
    subtitle: 'Find where time leaks',
    prompt: `Here's my typical week: [paste or describe]. Point out where my time is leaking, which meetings could be shorter or skipped, and one change that would free up real focus time.`,
    outputFormat: 'Time leakage breakdown, candidate meetings for async shortening/cancellation, and high-impact structural adjustment',
    recommendedRole: 'Calendar Optimization Auditor',
    tags: ['calendar audit', 'meeting reduction', 'time leaks', 'focus reclamation'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // --- Section 4: Beat procrastination and overwhelm (212–216) ---
  {
    id: 212,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: "Find Why You're Avoiding It",
    subtitle: 'The reason under the resistance',
    prompt: `I keep putting off [task]. Ask me a few questions to work out why I'm really avoiding it, then give me one small way to get started.`,
    outputFormat: '3 targeted psychological friction questions followed by micro-entry friction reduction action',
    recommendedRole: 'Behavioral Psychology Coach',
    tags: ['resistance', 'avoidance', 'psychological friction', 'micro-start'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 213,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Brain Dump to a Parking Lot',
    subtitle: 'Empty your head, keep the actions',
    prompt: `I'm about to brain-dump everything stressing me out. When I'm done, pull out the hard deadlines, list the actions I can do today, and put the rest in a 'later' parking lot. [paste].`,
    outputFormat: 'Triaged 3-tier view: Hard Deadlines, Do-Today Actions, and Safe Parking Lot with review trigger',
    recommendedRole: 'Cognitive Decompression Architect',
    tags: ['parking lot', 'stress relief', 'brain dump', 'cognitive load'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 214,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'When Everything Feels Urgent',
    subtitle: 'Cut overwhelm down to two things',
    prompt: `Everything feels urgent and I'm overwhelmed. Here's my list: [paste]. Sort it into must-do-today, nice-to-do, and can-wait, then pick two things that would give me the most relief.`,
    outputFormat: 'Must-Do / Nice-to-Do / Can-Wait breakdown + Two Maximum-Relief items to execute immediately',
    recommendedRole: 'Acute Overwhelm Triage Specialist',
    tags: ['overwhelm', 'emergency triage', 'relief', 'decompression'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 215,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Find the Tiny First Step',
    subtitle: 'Two minutes to momentum',
    prompt: `This task feels too big to start: [task]. Break it into the smallest possible first step, one I could do in two minutes, then the next, so I can build momentum.`,
    outputFormat: '2-minute entry-level physical action, followed by 3 incremental momentum steps',
    recommendedRole: 'Micro-Habits & Kinetic Momentum Specialist',
    tags: ['micro steps', '2-minute rule', 'activation energy', 'momentum'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 216,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Run a Focus Sprint',
    subtitle: '25 minutes, one clear target',
    prompt: `Set me up for a 25-minute focus sprint on [task]: tell me exactly what to aim to finish, what to ignore, and one thing to do if I get stuck.`,
    outputFormat: 'Target objective, explicitly excluded distraction scope, countdown checklist, and unsticking contingency',
    recommendedRole: 'Pomodoro Tactical Sprint Officer',
    tags: ['focus sprint', 'pomodoro', 'single task', '25 minutes'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },

  // --- Section 5: Plan and review your week (217–221) ---
  {
    id: 217,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan Your Week (With Slip Buffer)',
    subtitle: 'Realistic, with room to slip',
    prompt: `Help me plan my week. Here's what's on: [paste]. Spread it across the days realistically, protect time for my top priority, and don't pack it so tight that one slip ruins it.`,
    outputFormat: 'Monday-to-Friday schedule outline with flagship priority protected and 20% slack buffer built-in',
    recommendedRole: 'Weekly Cadence Planner',
    tags: ['weekly planning', 'slack buffer', 'realistic pacing', 'resilience'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 218,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan Backwards from the Result',
    subtitle: 'Start from Friday, work back',
    prompt: `Here's what needs to exist by Friday: [paste]. Work backwards and tell me what I need to do each day to get there, starting from the end.`,
    outputFormat: 'Reverse chronological daily milestones (Friday deliverable -> Thursday review -> Wednesday draft -> Tuesday prep -> Monday kickoff)',
    recommendedRole: 'Backward Design Systems Architect',
    tags: ['backward planning', 'friday deadline', 'reverse engineering', 'milestones'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 219,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Run a Weekly Review',
    subtitle: 'Wins, misses, next week',
    prompt: `Walk me through a weekly review for my system: [wins, challenges, and goals for next week]. Ask me what went well, what didn't, and what I learned, then help me set the three priorities for next week.`,
    outputFormat: 'Facilitated review prompts, retrospective summary template, and Top 3 Next Week priorities',
    recommendedRole: 'Retrospective & Continuous Improvement Facilitator',
    tags: ['weekly review', 'retrospective', 'continuous improvement', 'wins and misses'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 220,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: "Set the Week's Focus",
    subtitle: 'Move the big goal forward',
    prompt: `Here's my big goal this month: [goal]. Help me choose two or three things to focus on this week that move it forward, and what to deliberately ignore.`,
    outputFormat: '2-3 high-impact needle-moving weekly actions + Explicit "Not-To-Do" list for the week',
    recommendedRole: 'Strategic Alignment Advisor',
    tags: ['monthly goal', 'focus alignment', 'not to do list', 'needle mover'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 221,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Reset After a Bad Week',
    subtitle: 'Carry on without the guilt',
    prompt: `This week got away from me: [what happened]. Help me reset without the guilt: what to let go of, what to carry over, and one small win to aim for tomorrow.`,
    outputFormat: 'Compassionate triage breakdown: Let Go list, Carry Over list, and single immediate small win protocol',
    recommendedRole: 'Productivity Recovery & Reset Counselor',
    tags: ['reset', 'recovery', 'guilt-free', 'fresh start'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },

  // --- Section 6: Make better decisions (222–226) ---
  {
    id: 222,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Work Through a Decision',
    subtitle: 'Upside, downside, regret',
    prompt: `I need to decide whether to [decision]. Walk me through it: the upside, the downside, the cost of doing nothing, and what I'd regret most, then tell me what the answer points to.`,
    outputFormat: 'Comprehensive 4-part decision matrix (Upside, Downside, Inaction Cost, Regret Minimization) and synthetic recommendation',
    recommendedRole: 'Executive Decision Strategist',
    tags: ['decision making', 'regret minimization', 'tradeoffs', 'cost of inaction'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 223,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Weight Your Pros and Cons',
    subtitle: 'By what actually matters',
    prompt: `Help me decide between [options]. List the pros and cons, then weight them by what actually matters to me, [what matters], and show me which comes out ahead.`,
    outputFormat: 'Weighted decision scorecard with personal priority multipliers and clear numerical ranking',
    recommendedRole: 'Multi-Criteria Decision Analyst',
    tags: ['weighted criteria', 'pros and cons', 'scorecard', 'values'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 224,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Argue the Other Side',
    subtitle: 'Stress-test before you commit',
    prompt: `I'm leaning toward [decision]. Argue the opposite case as hard as you can, so I can see what I might be missing before I commit.`,
    outputFormat: 'Rigorous counter-arguments, hidden blind spots, worst-case risks, and mitigations',
    recommendedRole: "Devil's Advocate & Risk Auditor",
    tags: ["devil's advocate", 'stress test', 'blind spots', 'risk management'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 225,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Think a Problem Through',
    subtitle: 'One question at a time',
    prompt: `I'm stuck on [problem]. Ask me one question at a time to help me think it through, instead of giving me the answer straight away.`,
    outputFormat: 'Single probing Socratic question designed to uncover core assumptions and root causes',
    recommendedRole: 'Socratic Thinking Facilitator',
    tags: ['socratic method', 'first principles', 'problem solving', 'inquiry'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 226,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Separate Facts from Feelings',
    subtitle: 'Should this wait until tomorrow?',
    prompt: `I'm about to decide [decision] while I'm [stressed, rushed, or emotional]. Help me separate the facts from the feelings, and tell me whether this can wait until tomorrow.`,
    outputFormat: 'Side-by-side Facts vs Emotional Interpretations audit + Overnight incubation verdict',
    recommendedRole: 'Rational Emotion Arbitrator',
    tags: ['emotional clarity', 'facts vs feelings', 'sleep on it', 'decision hygiene'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },

  // --- Section 7: Summarise, digest, and declutter (227–231) ---
  {
    id: 227,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Summarise a Long Document',
    subtitle: 'Key points and what to act on',
    prompt: `Summarise this into the key points and anything I need to act on: [paste]. Keep it short, and put any deadlines or decisions at the top.`,
    outputFormat: 'Top-line Deadlines & Required Decisions box, followed by 3-5 bullet core summary',
    recommendedRole: 'Chief of Staff Briefing Specialist',
    tags: ['document summary', 'action items', 'executive brief', 'deadlines'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 228,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Turn Notes into Actions',
    subtitle: 'Decisions, owners, open questions',
    prompt: `Here are my messy notes from [meeting, call, or idea]: [paste]. Pull out the decisions, the action items with owners, and the open questions.`,
    outputFormat: 'Structured Markdown table: Decisions Made | Action Items & Owners | Unresolved Questions',
    recommendedRole: 'Meeting Operations Synthesizer',
    tags: ['meeting notes', 'action items', 'owners', 'decisions'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 229,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Declutter Your To-Do List',
    subtitle: 'Clear the graveyard',
    prompt: `My to-do list has become a graveyard: [paste]. Help me clean it up: what's actually still relevant, what to delete, and what to schedule for real.`,
    outputFormat: 'Triaged action report: Definite Deletions | Rescheduled Commitments | Someday/Maybe Archive',
    recommendedRole: 'GTD System Decluttering Specialist',
    tags: ['declutter', 'to-do list purge', 'gtd', 'backlog cleanup'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 230,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Triage Your Inbox',
    subtitle: "What needs you, what doesn't",
    prompt: `I'm overwhelmed by my inbox. Here's a list of what's waiting: [paste subjects and senders]. Help me decide what needs a reply today, what can wait, and what to ignore. I'll write the replies myself.`,
    outputFormat: 'Reply Today | Can Wait (Batch Next Day) | Ignore/Archive list with reasoning',
    recommendedRole: 'Inbox Zero Operations Assistant',
    tags: ['inbox zero', 'email triage', 'communication filter', 'overwhelm'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 231,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Understand It with Feynman',
    subtitle: 'Learn it by teaching it',
    prompt: `Explain this dense thing I need to understand, [paste], in plain language as if teaching me, then check what I got by asking me to say it back.`,
    outputFormat: 'Jargon-free analogy-rich explanation followed by 2 comprehension validation questions',
    recommendedRole: 'Feynman Learning Specialist',
    tags: ['feynman technique', 'learning', 'plain language', 'mental models'],
    level: 'All Levels',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },

  // --- Section 8: Build habits and reach goals (232–236) ---
  {
    id: 232,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Set a SMART Goal',
    subtitle: 'Vague wish to clear target',
    prompt: `Help me turn this vague goal, [goal], into a SMART one: specific, measurable, achievable, relevant, and time-bound, with the first step I'd take this week.`,
    outputFormat: 'SMART parameter breakdown with defined weekly leading metric and immediate step',
    recommendedRole: 'Goal Architecture Specialist',
    tags: ['smart goals', 'goal setting', 'metrics', 'actionable target'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 233,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Break a Goal into Milestones',
    subtitle: 'Always know the next thing',
    prompt: `I want to [goal] by [date]. Break it into monthly milestones and a weekly action, so I always know the next thing to do.`,
    outputFormat: 'Timeline breakdown with monthly checkpoints, key dependencies, and week-1 focus sprint',
    recommendedRole: 'Program Manager & Milestone Planner',
    tags: ['milestones', 'long-term goals', 'project roadmap', 'timeline'],
    level: 'Advanced',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4']
  },
  {
    id: 234,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Build a Habit',
    subtitle: 'Tiny start, clear trigger',
    prompt: `I want to build the habit of [habit]. Help me design it: a tiny version to start, when and where I'll do it, what triggers it, and how to get back on track after I miss.`,
    outputFormat: 'Implementation intention formula (When X, I will Y), 2-minute starter version, and never-miss-twice rule',
    recommendedRole: 'Atomic Habits System Designer',
    tags: ['habit building', 'atomic habits', 'triggers', 'habit loop'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 235,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Track Your Progress',
    subtitle: 'Five minutes, real motivation',
    prompt: `I'm working toward [goal]. Suggest a simple way to track my progress each week that takes under five minutes and actually keeps me motivated.`,
    outputFormat: 'Low-friction tracking ritual (visual streak, lead vs lag metric, weekly check-in trigger)',
    recommendedRole: 'Gamification & Motivation Architect',
    tags: ['progress tracking', 'motivation', 'streaks', 'habit tracking'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  },
  {
    id: 236,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Break a Bad Habit',
    subtitle: 'Find the trigger, make a swap',
    prompt: `I want to stop [habit]. Help me understand what triggers it, what need it's meeting, and one realistic swap I could make instead.`,
    outputFormat: 'Cue diagnosis, underlying psychological payoff, and replacement habit friction design',
    recommendedRole: 'Behavioral Modification Consultant',
    tags: ['break bad habits', 'cue swap', 'friction design', 'self-regulation'],
    level: 'Beginner',
    compatibleModels: ['ChatGPT', 'Claude', 'Gemini']
  }
];

/**
 * Universal Formula for Prompt Engineering:
 * Role + Context + Goal + Task + Constraints + Output Format + Quality Criteria
 */
export function buildFormulaPrompt(params: {
  role: string;
  context: string;
  goal: string;
  task: string;
  constraints: string;
  outputFormat: string;
  qualityCriteria?: string;
}): string {
  return `# EXECUTIVE PROMPT (BUILT VIA PROMPTENZA FORMULA)

**Role:** ${params.role}
**Context:** ${params.context}
**Goal:** ${params.goal}

## TASK:
${params.task}

## CONSTRAINTS & LIMITATIONS:
${params.constraints}

## DESIRED OUTPUT FORMAT:
${params.outputFormat}

${params.qualityCriteria ? `## QUALITY & ACCEPTANCE CRITERIA:\n${params.qualityCriteria}\n` : ''}
Provide a concrete, high-leverage response optimized for immediate execution.`;
}

/**
 * Injects user's active SANKALP items into any productivity prompt template
 */
export function injectSankalpItemsIntoPrompt(
  promptText: string,
  itemsFormatted: string
): string {
  const target = itemsFormatted.trim() ? itemsFormatted : 'No active items selected.';
  
  // Replace tokens like [tasks], [commitments], [goals], [details], [paste], [LIST MAIN AREAS], etc.
  return promptText
    .replace(/\[tasks\]|\[list tasks\]|\[list tasks, projects and commitments\]|\[details\]|\[workload\]|\[items\]|\[list\]|\[responsibilities\]|\[notes\]|\[paste\]|\[paste or describe\]|\[paste subjects and senders\]|\[what happened\]|\[LIST MAIN AREAS\]|\[LIST OPTIONS\]|\[Paste your current task prioritization here\]|\[Paste your current time management here\]|\[paste example\]|\[Current approach: describe what you have\]|\[list major work areas\]|\[describe tasks\]|\[describe schedule and activities\]|\[list meetings\]|\[describe current communication\]|\[describe processes and tools\]|\[describe steps and pain points\]|\[describe process\]|\[list sources\]|\[describe hours and pattern\]|\[describe context\]/gi, `\n\n### ACTIVE SANKALP WORKLOAD:\n${target}\n\n`)
    .replace(/\[task\]|\[task A\]|\[task B\]|\[demanding task\]|\[goal\]|\[project\]|\[process\]|\[workflow\]|\[description\]|\[DESCRIBE\]|\[Habit to build\]|\[habit\]|\[your specific use case\]|\[Describe your situation, goals, and constraints\]|\[project description\]/gi, `\n\n### SANKALP FOCUS ITEM:\n${target}\n\n`);
}
