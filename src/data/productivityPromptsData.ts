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
  prompt: string;
  outputFormat: string;
  recommendedRole: string;
  tags: string[];
}

export const PROMPT_CATEGORIES = [
  { id: 'all', label: 'All Prompts', count: 110 },
  { id: 'planning', label: 'Day Planning', count: 10 },
  { id: 'prioritization', label: 'Task Prioritization', count: 10 },
  { id: 'time_management', label: 'Time Management', count: 10 },
  { id: 'anti_procrastination', label: 'Beating Procrastination', count: 10 },
  { id: 'work_execution', label: 'Work & Projects', count: 10 },
  { id: 'email_comms', label: 'Email & Comms', count: 10 },
  { id: 'writing_content', label: 'Writing Faster', count: 10 },
  { id: 'research_analysis', label: 'Research & Analysis', count: 10 },
  { id: 'learning_mastery', label: 'Learning Faster', count: 10 },
  { id: 'systems_audit', label: 'Systems & Reviews', count: 10 }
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
    tags: ['schedule', 'daily', 'prioritize', 'hours']
  },
  {
    id: 2,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan a Busy Day',
    prompt: 'I have a very busy day with these commitments: [commitments]. Help me organize my available time so I can complete the most important tasks without creating an unrealistic schedule.',
    outputFormat: 'Optimized action agenda with defensive buffers',
    recommendedRole: 'Time Optimization Specialist',
    tags: ['busy', 'overwhelmed', 'buffer', 'commitments']
  },
  {
    id: 3,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Build a Morning Plan',
    prompt: 'Create a simple morning productivity plan for me. I have [number] hours available before [commitment]. My most important tasks are [tasks]. Prioritize focused work and avoid unnecessary activities.',
    outputFormat: 'Morning focus sequence prioritized for peak cognitive alertness',
    recommendedRole: 'Circadian Peak Work Specialist',
    tags: ['morning', 'focus', 'deep work', 'alertness']
  },
  {
    id: 4,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create an Evening Plan',
    prompt: 'Help me organize my evening. I need to complete [tasks] and be finished by [time]. Create a realistic schedule with appropriate breaks.',
    outputFormat: 'Gentle shutdown schedule with pacing and wind-down',
    recommendedRole: 'Evening Pacing & Recovery Coach',
    tags: ['evening', 'shutdown', 'recovery', 'pacing']
  },
  {
    id: 5,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan Tomorrow (Shutdown Ritual)',
    prompt: 'Based on these unfinished tasks and tomorrow’s commitments, create a practical plan for tomorrow: [tasks]. Identify the three most important things (MITs) I should accomplish.',
    outputFormat: 'Top 3 MIT spotlight followed by secondary schedule',
    recommendedRole: 'Chief of Staff',
    tags: ['tomorrow', 'shutdown', 'mit', 'preparation']
  },
  {
    id: 6,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create a Weekly Plan',
    prompt: 'Create a weekly productivity plan based on these goals: [goals]. My available working hours are [hours]. Divide the goals into manageable tasks and assign realistic deadlines across Monday through Friday.',
    outputFormat: 'Day-by-day weekly breakdown table with capacity limits',
    recommendedRole: 'Agile Sprint Master',
    tags: ['weekly', 'sprint', 'capacity', 'deadlines']
  },
  {
    id: 7,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Turn Goals into Actions',
    prompt: 'Take these goals and turn them into specific actionable tasks: [goals]. Organize the tasks from highest priority to lowest priority with clear definition of done.',
    outputFormat: 'Action checklist with immediate physical next steps',
    recommendedRole: 'Strategic Execution Coach',
    tags: ['goals', 'actions', 'next steps', 'decomposition']
  },
  {
    id: 8,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Create a Realistic Schedule',
    prompt: 'Create a realistic schedule for completing these tasks: [tasks]. Consider estimated effort, deadlines, dependencies, and my available working hours.',
    outputFormat: 'Realistic schedule with task buffers and dependencies',
    recommendedRole: 'Workload Feasibility Analyst',
    tags: ['schedule', 'realistic', 'buffers', 'dependencies']
  },
  {
    id: 9,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Find the Most Important Tasks (MIT)',
    prompt: 'Review this list of tasks: [tasks]. Identify which tasks deserve my attention first and explain the reasoning based on urgency, importance, impact, and deadlines.',
    outputFormat: 'Ranked list with leverage-score reasoning',
    recommendedRole: 'High-Leverage Prioritization Strategist',
    tags: ['mit', 'ranking', 'impact', 'leverage']
  },
  {
    id: 10,
    category: 'planning',
    categoryLabel: 'Day Planning',
    title: 'Plan Backward from Deadlines',
    prompt: 'I have these deadlines coming up: [deadlines]. Create a schedule that works backward from each deadline and gives me enough time to complete every task without last-minute panic.',
    outputFormat: 'Reverse timeline milestone roadmap with contingency dates',
    recommendedRole: 'Critical Path Project Planner',
    tags: ['deadlines', 'backward planning', 'milestones', 'buffer']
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
    tags: ['do first', 'delegate', 'schedule', 'triage']
  },
  {
    id: 12,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Find My Top Three Priorities',
    prompt: 'Here is everything I need to do: [tasks]. Identify the three tasks that would create the greatest impact if completed today, and explain why.',
    outputFormat: 'Top 3 Focus Showcase with 80/20 impact breakdown',
    recommendedRole: '80/20 Principle Coach',
    tags: ['top 3', 'pareto', '80/20', 'focus']
  },
  {
    id: 13,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Use the Eisenhower Matrix',
    prompt: 'Organize these tasks using the Eisenhower Matrix: 1) Urgent & Important (Do First), 2) Important but Not Urgent (Schedule), 3) Urgent but Not Important (Delegate), and 4) Neither Urgent nor Important (Eliminate): [tasks].',
    outputFormat: 'Eisenhower 4-quadrant structured matrix with action plan',
    recommendedRole: 'Eisenhower Decision Architect',
    tags: ['eisenhower', 'quadrants', 'urgent', 'important']
  },
  {
    id: 14,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Identify Low-Value Tasks & Waste',
    prompt: 'Review my task list and identify activities that consume time but produce relatively little value. Explain how I could reduce, automate, delegate, or eliminate them: [tasks].',
    outputFormat: 'Pruning report with elimination and automation recommendations',
    recommendedRole: 'Lean Productivity Auditor',
    tags: ['low value', 'eliminate', 'automate', 'waste']
  },
  {
    id: 15,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Decide What to Do First with Trade-Offs',
    prompt: 'I have limited time and these tasks: [tasks]. Tell me what order I should tackle them in and explicitly explain the trade-offs of what I will be postponing.',
    outputFormat: 'Sequential queue with explicit opportunity cost audit',
    recommendedRole: 'Decision Scientist',
    tags: ['trade-offs', 'sequence', 'opportunity cost']
  },
  {
    id: 16,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Prioritize by Deadline Risk',
    prompt: 'Rank these tasks according to deadline risk and explain which ones could cause the biggest catastrophic problems if delayed: [tasks].',
    outputFormat: 'Risk-ranked table: High Risk, Moderate Risk, Low Risk',
    recommendedRole: 'Risk Management Specialist',
    tags: ['deadline risk', 'bottleneck', 'delay']
  },
  {
    id: 17,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Prioritize by Compounded Impact',
    prompt: 'Rank these tasks by potential long-term compounded impact rather than simply short-term urgency: [tasks]. Explain your reasoning.',
    outputFormat: 'Compound-leverage ranking with 6-month payoff projection',
    recommendedRole: 'Long-Term Strategic Advisor',
    tags: ['compounded impact', 'long-term', 'high leverage']
  },
  {
    id: 18,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Create a Priority Clean List',
    prompt: 'Turn this unorganized task list into a clean priority list divided cleanly into High, Medium, and Low priority: [tasks]. Add an estimated time to each.',
    outputFormat: 'Formatted tier list with durations and tags',
    recommendedRole: 'Organization Specialist',
    tags: ['high medium low', 'tier list', 'clean']
  },
  {
    id: 19,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Find Dependencies & Unblock Order',
    prompt: 'Analyze these tasks and identify which tasks must be completed before others can begin: [tasks]. Create the correct sequence and highlight the critical bottleneck.',
    outputFormat: 'Dependency tree with prerequisite chain and critical path',
    recommendedRole: 'Systems Dependency Architect',
    tags: ['dependencies', 'unblocking', 'critical path']
  },
  {
    id: 20,
    category: 'prioritization',
    categoryLabel: 'Task Prioritization',
    title: 'Make a Minimum Viable Plan (MVP)',
    prompt: 'I have too many tasks and not enough time. Create the smallest realistic set of actions (Minimum Viable Plan) that would still allow me to make meaningful progress today: [tasks].',
    outputFormat: 'Essentialist 3-point action plan',
    recommendedRole: 'Essentialist Coach',
    tags: ['mvp', 'essentialism', 'overwhelm', 'triage']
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
    tags: ['time blocking', 'calendar', 'buffers', 'deep work']
  },
  {
    id: 22,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Find Time-Wasting Activities',
    prompt: 'Review this description of how I spend my typical day: [description]. Identify activities that may be consuming unnecessary time and suggest practical alternatives.',
    outputFormat: 'Audit report: Time Wasters | Hidden Cost | Lean Replacement',
    recommendedRole: 'Time Audit Consultant',
    tags: ['time wasters', 'audit', 'efficiency', 'habits']
  },
  {
    id: 23,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Estimate Task Duration (Three-Point)',
    prompt: 'Estimate how long each of these tasks might reasonably take for someone with [skill level]: [tasks]. Give me a low (best case), typical (expected), and high (contingency) estimate.',
    outputFormat: 'Three-point estimation table with PERT expected duration',
    recommendedRole: 'Agile Estimation Specialist',
    tags: ['estimation', 'duration', 'three point', 'pert']
  },
  {
    id: 24,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Design a Focused Work Session',
    prompt: 'Design a 90-minute focused deep work session for this task: [task]. Divide it into clear stages (prep, execution, sprint, review) and include a short recovery break.',
    outputFormat: 'Minute-by-minute execution playbook',
    recommendedRole: 'Flow State Architect',
    tags: ['90-minute', 'deep work', 'flow state', 'sprint']
  },
  {
    id: 25,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Build a Balanced Workday Schedule',
    prompt: 'I work from [start time] to [end time]. These are my tasks: [tasks]. Create a schedule that balances focused deep work, administrative tasks, meetings, and breaks without cognitive fatigue.',
    outputFormat: 'Balanced workday agenda with energy-aligned blocks',
    recommendedRole: 'Workplace Ergonomics & Pacing Coach',
    tags: ['workday', 'balance', 'fatigue', 'energy']
  },
  {
    id: 26,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Schedule Recurring Tasks (Batching)',
    prompt: 'Turn these recurring responsibilities into a weekly schedule: [tasks]. Group similar tasks together into batches where possible to eliminate context switching.',
    outputFormat: 'Weekly batching framework (e.g. Admin Mondays, Deep Work Tue-Thu)',
    recommendedRole: 'Task Batching Architect',
    tags: ['recurring', 'batching', 'weekly template']
  },
  {
    id: 27,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Reduce Context Switching',
    prompt: 'Analyze these tasks and group them into logical work blocks so I spend less time switching between completely different types of mental work: [tasks].',
    outputFormat: 'Cognitive clusters: Creative, Analytical, Administrative, Reactive',
    recommendedRole: 'Cognitive Load Specialist',
    tags: ['context switching', 'mental energy', 'clustering']
  },
  {
    id: 28,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Create a Deadline Countdown',
    prompt: 'My deadline is [date]. Create a day-by-day plan showing exactly what I should complete each day between now and the deadline, including a final review buffer.',
    outputFormat: 'Countdown timeline checklist with milestones',
    recommendedRole: 'Milestone Countdown Planner',
    tags: ['countdown', 'deadline', 'pacing']
  },
  {
    id: 29,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Recover Lost Time (Emergency Plan)',
    prompt: 'I lost several hours today and still need to complete these tasks: [tasks]. Help me create a realistic recovery plan without making the schedule impossible or burning out.',
    outputFormat: 'Triage recovery checklist: Must-Do Today | Defer to Tomorrow | Drop',
    recommendedRole: 'Crisis Triage Specialist',
    tags: ['recovery', 'lost time', 'emergency triage']
  },
  {
    id: 30,
    category: 'time_management',
    categoryLabel: 'Time Management',
    title: 'Plan a Short 30-Minute Sprint',
    prompt: 'I only have 30 minutes available. Which of these tasks should I focus on, and what specific concrete result should I aim to achieve by minute 30: [tasks]?',
    outputFormat: 'Single-task 30-minute hyper-focused action brief',
    recommendedRole: 'Micro-Sprint Specialist',
    tags: ['30 minutes', 'micro sprint', 'quick momentum']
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
    tags: ['intimidation', 'breakdown', 'momentum', 'atomic']
  },
  {
    id: 32,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create a Frictionless 5-Step Starting Plan',
    prompt: 'I keep delaying this task: [task]. Break it into the first five actions I should take, beginning with an action that requires almost zero physical effort.',
    outputFormat: 'Micro-step staircase: Step 1 (30s) through Step 5 (5m)',
    recommendedRole: 'Friction Removal Specialist',
    tags: ['delay', 'starting', 'frictionless', 'habits']
  },
  {
    id: 33,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create a 10-Minute Starter Session',
    prompt: 'Turn this task into a 10-minute starter session: [task]. My goal is only to make meaningful progress, not finish the entire task. Tell me what to do minute-by-minute.',
    outputFormat: '10-minute action protocol with permission to stop after 10m',
    recommendedRole: 'Activation Energy Coach',
    tags: ['10-minute rule', 'starter', 'activation energy']
  },
  {
    id: 34,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Remove Unnecessary Complexity',
    prompt: 'Look at this task and simplify the process as much as humanly possible while still achieving the intended result: [task]. Cut out perfectionist overhead.',
    outputFormat: 'Radically simplified execution path (Cut vs Keep)',
    recommendedRole: 'Radical Simplifier',
    tags: ['simplify', 'perfectionism', 'lean']
  },
  {
    id: 35,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create an Anti-Distraction Protocol',
    prompt: 'I need to work on [task] for [duration]. Create a simple anti-distraction plan that anticipates common triggers (phone, tabs, snacks) and keeps me focused.',
    outputFormat: 'Pre-flight focus checklist: Environmental, Digital, Psychological',
    recommendedRole: 'Focus & Attention Guardian',
    tags: ['distractions', 'environment', 'deep focus']
  },
  {
    id: 36,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Turn a Project into Milestones',
    prompt: 'Break this project into 3–5 core milestones, then divide each milestone into specific next actions with clear deliverables: [project].',
    outputFormat: 'Hierarchical milestone blueprint with completion gates',
    recommendedRole: 'Project Decomposition Master',
    tags: ['milestones', 'deliverables', 'hierarchy']
  },
  {
    id: 37,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Identify a Dopamine Quick Win',
    prompt: 'From this list of tasks, identify one small task I can complete in under 5 minutes to create useful progress and kickstart my motivation: [tasks].',
    outputFormat: 'Spotlight quick-win brief with 5-minute action prompt',
    recommendedRole: 'Motivation Catalyst',
    tags: ['quick win', 'dopamine', 'motivation', '5-minute']
  },
  {
    id: 38,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Diagnose a Blocked Project',
    prompt: 'I’m completely stuck on this project: [project]. Help me identify the likely bottleneck (unclear goal, missing info, emotional resistance, tool problem) and give me 3 practical ways to move forward.',
    outputFormat: 'Root-cause diagnosis + 3 unblocking pathways',
    recommendedRole: 'Project Unblock Specialist',
    tags: ['stuck', 'bottleneck', 'diagnosis', 'unblocking']
  },
  {
    id: 39,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Create a Project Restart Plan',
    prompt: 'I abandoned this project for [time period]. Help me review where I left off, discard obsolete work, and create a clean 3-step plan to restart it without guilt: [project].',
    outputFormat: 'Fresh-start audit and immediate resumption checklist',
    recommendedRole: 'Resumption Coach',
    tags: ['restart', 'abandoned', 'fresh start']
  },
  {
    id: 40,
    category: 'anti_procrastination',
    categoryLabel: 'Beating Procrastination',
    title: 'Turn Vague Work into Concrete Actions',
    prompt: 'Turn this vague goal into concrete actions with clear completion criteria (Definition of Done): [goal]. Remove all ambiguous wording.',
    outputFormat: 'Concrete action checklist with measurable exit criteria',
    recommendedRole: 'Clarity & Precision Specialist',
    tags: ['vague', 'definition of done', 'clarity']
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
    tags: ['responsibilities', 'cadence', 'daily weekly monthly']
  },
  {
    id: 42,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Reusable Process Checklist',
    prompt: 'Create a reusable checklist for completing this process consistently: [process]. Include preparation, execution, quality verification, and follow-up.',
    outputFormat: 'Four-phase standard checklist with checkboxes',
    recommendedRole: 'Standard Operating Procedure (SOP) Designer',
    tags: ['checklist', 'reusable', 'quality assurance']
  },
  {
    id: 43,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Prepare for Tomorrow’s Workday',
    prompt: 'Help me prepare for tomorrow’s workday. Here are my meetings, deadlines, responsibilities, and unfinished tasks: [details]. Create a prioritized game plan.',
    outputFormat: 'Tomorrow readiness briefing with prioritized action order',
    recommendedRole: 'Executive Assistant',
    tags: ['preparation', 'briefing', 'tomorrow game plan']
  },
  {
    id: 44,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Prepare for a High-Stakes Meeting',
    prompt: 'Help me prepare for this meeting: [meeting details]. Create an agenda, 5 key questions, background info I should review, and decisions that need to be made before leaving.',
    outputFormat: 'Meeting prep document: Objectives, Agenda, Probing Questions, Decisions',
    recommendedRole: 'Executive Meeting Facilitator',
    tags: ['meeting prep', 'agenda', 'questions', 'decisions']
  },
  {
    id: 45,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Synthesize Meeting Notes into Action',
    prompt: 'Turn these rough meeting notes into organized executive notes with decisions made, action items, owners, deadlines, and unresolved questions: [notes].',
    outputFormat: 'Structured executive summary: Decisions | Action Items | Open Questions',
    recommendedRole: 'Executive Scribe',
    tags: ['meeting notes', 'action items', 'decisions', 'summary']
  },
  {
    id: 46,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Extract Action Items from Rough Notes',
    prompt: 'Extract clear action items from these notes. For each item, identify the exact task, responsible person, deadline, and dependency: [notes].',
    outputFormat: 'Table: Task | Owner | Due Date | Dependencies',
    recommendedRole: 'Project Coordinator',
    tags: ['action items', 'extraction', 'table']
  },
  {
    id: 47,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Draft Post-Meeting Follow-up',
    prompt: 'Create a concise follow-up message based on these meeting notes: [notes]. Clearly summarize key decisions, agreed owners, and immediate next steps.',
    outputFormat: 'Polite, actionable email message ready to send',
    recommendedRole: 'Corporate Communications Lead',
    tags: ['meeting follow up', 'email', 'clarity']
  },
  {
    id: 48,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Organize a Project Plan',
    prompt: 'Turn this project description into a structured project plan with objectives, key milestones, tasks, dependencies, risks, and deadlines: [description].',
    outputFormat: 'Project Charter: Scope, Milestones, Work Breakdown, Risk Log',
    recommendedRole: 'Senior Project Manager',
    tags: ['project plan', 'charter', 'milestones', 'wbs']
  },
  {
    id: 49,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Create a Standard Operating Procedure (SOP)',
    prompt: 'Turn this process into a clear step-by-step Standard Operating Procedure (SOP) that another person could follow without asking questions: [process].',
    outputFormat: 'Formal SOP: Purpose, Prerequisites, Step-by-Step Procedure, Troubleshooting',
    recommendedRole: 'Operations Systems Specialist',
    tags: ['sop', 'delegation', 'documentation']
  },
  {
    id: 50,
    category: 'work_execution',
    categoryLabel: 'Work & Projects',
    title: 'Audit & Improve a Workflow',
    prompt: 'Analyze this workflow and identify repetitive steps, bottlenecks, unnecessary approvals, and opportunities for automation or elimination: [workflow].',
    outputFormat: 'Workflow Audit: Current Flaws | Bottlenecks | Recommended Lean Flow',
    recommendedRole: 'Lean Six Sigma Consultant',
    tags: ['workflow audit', 'optimization', 'bottlenecks']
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
    tags: ['email', 'professional', 'concise', 'call to action']
  },
  {
    id: 52,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Shorten an Email by 50%',
    prompt: 'Shorten this email by at least 50% while preserving the crucial information, context, and requested action: [email].',
    outputFormat: 'Before / After email comparison with word count reduction',
    recommendedRole: 'Executive Copy Editor',
    tags: ['shorten', 'email', 'brevity', 'clarity']
  },
  {
    id: 53,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Improve Email Clarity & Tone',
    prompt: 'Rewrite this email so it is clearer, more confident, and easier to understand without sounding overly formal or aggressive: [email].',
    outputFormat: 'Polished email draft with explanation of tone adjustments',
    recommendedRole: 'Communications Coach',
    tags: ['tone', 'clarity', 'confidence']
  },
  {
    id: 54,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Extract Actions & Deadlines from Email',
    prompt: 'Analyze this long email and identify every action I need to take, deadlines mentioned, questions I must answer, and documents I need to provide: [email].',
    outputFormat: 'Action bullet list: [My Tasks], [Deadlines], [Questions to Answer]',
    recommendedRole: 'Inbox Extraction Specialist',
    tags: ['extract actions', 'deadlines', 'inbox triage']
  },
  {
    id: 55,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: '5-Point Executive Email Summary',
    prompt: 'Summarize this email into five distinct sections: Main Point, Important Context, Decisions Needed, Action Items for Me, and Deadlines: [email].',
    outputFormat: '5-point structured executive brief',
    recommendedRole: 'Executive Briefing Officer',
    tags: ['email summary', '5-point', 'executive']
  },
  {
    id: 56,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Draft a Fast, Polite Response',
    prompt: 'Draft a professional response to this email. My intended message is: [what I want to say]. Keep it concise, polite, and ensure next steps are clear.',
    outputFormat: 'Ready-to-send reply with polite closing',
    recommendedRole: 'Business Writing Assistant',
    tags: ['reply', 'response', 'polite']
  },
  {
    id: 57,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Triage Inbox to Zero',
    prompt: 'Here is a list of emails that require action: [list]. Group them by urgency (Today, This Week, Someday) and specify the quickest 2-minute reply for each.',
    outputFormat: 'Inbox triage table with 2-minute response suggestions',
    recommendedRole: 'Inbox Zero Strategist',
    tags: ['inbox zero', 'triage', '2-minute rule']
  },
  {
    id: 58,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Write a Tactful Follow-up Email',
    prompt: 'Write a polite, non-demanding follow-up regarding [topic]. The previous communication happened on [date]. Keep it under 75 words.',
    outputFormat: 'Short, courteous nudge email',
    recommendedRole: 'Professional Follow-up Expert',
    tags: ['follow up', 'polite nudge', 'brevity']
  },
  {
    id: 59,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Turn Rough Notes into a Professional Email',
    prompt: 'Turn these fragmented, bulleted notes into a clean, well-structured professional email ready to send to a client or team: [notes].',
    outputFormat: 'Polished client-ready email with greeting and signature block',
    recommendedRole: 'Business Writing Consultant',
    tags: ['notes to email', 'client communication', 'polish']
  },
  {
    id: 60,
    category: 'email_comms',
    categoryLabel: 'Email & Comms',
    title: 'Create Reusable Email Templates',
    prompt: 'Create 3 reusable email templates for these recurring business situations: [situations]. Include bracketed placeholders for easy personal customization.',
    outputFormat: 'Modular email template suite with customization guide',
    recommendedRole: 'Email Systems Architect',
    tags: ['templates', 'reusable', 'automation']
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
    tags: ['outline', 'structure', 'writing']
  },
  {
    id: 62,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Improve a Rough Draft',
    prompt: 'Improve this draft for clarity, structure, flow, and impact while strictly preserving my original voice and core arguments: [draft].',
    outputFormat: 'Revised text accompanied by key editorial rationale',
    recommendedRole: 'Senior Line Editor',
    tags: ['editing', 'draft polish', 'flow', 'voice']
  },
  {
    id: 63,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Turn Bullet Notes into an Article',
    prompt: 'Turn these rough notes into a well-structured, engaging article: [notes]. Add logical transitions and identify places where examples would strengthen the point.',
    outputFormat: 'Complete article draft with engaging subheadings',
    recommendedRole: 'Content Strategist',
    tags: ['notes to article', 'drafting', 'transitions']
  },
  {
    id: 64,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Generate 20 Practical Problem-Solving Ideas',
    prompt: 'Generate 20 practical, unconventional ideas related to [topic]. Avoid generic surface-level suggestions and prioritize ideas that solve real bottlenecks.',
    outputFormat: 'Numbered list with 1-sentence execution description per idea',
    recommendedRole: 'Creative Ideation Facilitator',
    tags: ['brainstorming', 'ideas', 'innovation']
  },
  {
    id: 65,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Create a Content Brief',
    prompt: 'Create a content brief for [topic] including search intent, target audience, core questions answered, proposed outline, and counter-intuitive angles.',
    outputFormat: 'Full content brief document for writers and creators',
    recommendedRole: 'Editorial Strategist',
    tags: ['content brief', 'seo', 'strategy']
  },
  {
    id: 66,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Generate 15 Compelling Headlines',
    prompt: 'Generate 15 headline options for this topic: [topic]. Make them specific, useful, and compelling without misleading clickbait. Group by styles (How-To, Question, Direct).',
    outputFormat: '15 categorized headline options',
    recommendedRole: 'Direct-Response Copywriter',
    tags: ['headlines', 'titles', 'copywriting']
  },
  {
    id: 67,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Turn Instructions into a Step-by-Step Checklist',
    prompt: 'Turn these verbose instructions into a clear, numbered checklist that a beginner can follow without making mistakes: [instructions].',
    outputFormat: 'Numbered step-by-step checklist with verification points',
    recommendedRole: 'Technical Writer',
    tags: ['instructions', 'checklist', 'procedural']
  },
  {
    id: 68,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Synthesize Research Notes into Findings',
    prompt: 'Summarize these research notes into key findings, supporting empirical evidence, unanswered questions, and practical real-world implications: [notes].',
    outputFormat: 'Structured research synthesis report',
    recommendedRole: 'Research Analyst',
    tags: ['research synthesis', 'findings', 'evidence']
  },
  {
    id: 69,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Find Argument Gaps in Writing',
    prompt: 'Review this article and critically identify missing explanations, unaddressed reader counterarguments, repetitive sections, and weak assumptions: [article].',
    outputFormat: 'Constructive critique list: Gaps | Weak Arguments | Fixes',
    recommendedRole: 'Peer Review Editor',
    tags: ['gap analysis', 'critique', 'argumentation']
  },
  {
    id: 70,
    category: 'writing_content',
    categoryLabel: 'Writing Faster',
    title: 'Create an Editing QA Checklist',
    prompt: 'Create an editing and proofreading checklist for this type of content: [content type]. Cover accuracy, clarity, readability, voice consistency, and formatting.',
    outputFormat: 'Comprehensive quality assurance checklist',
    recommendedRole: 'Managing Editor',
    tags: ['editing checklist', 'qa', 'proofreading']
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
    tags: ['research plan', 'methodology', 'questions']
  },
  {
    id: 72,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Generate 20 Tiered Research Questions',
    prompt: 'Generate 20 specific research questions about [topic]. Group them logically into Beginner (Foundations), Intermediate (Mechanisms), and Advanced (Frontiers).',
    outputFormat: 'Tiered question list with suggested exploration angles',
    recommendedRole: 'Academic Researcher',
    tags: ['research questions', 'tiered', 'inquiry']
  },
  {
    id: 73,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Organize Thematic Research Notes',
    prompt: 'Organize these scattered research notes by theme and identify recurring patterns, contradictions between sources, and important evidence: [notes].',
    outputFormat: 'Thematic synthesis document with evidence citations',
    recommendedRole: 'Knowledge Synthesizer',
    tags: ['thematic analysis', 'synthesis', 'patterns']
  },
  {
    id: 74,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Neutral Comparative Matrix',
    prompt: 'Create a neutral, balanced comparison between [option A] and [option B]. Compare core features, pros, cons, costs, limitations, and ideal use cases.',
    outputFormat: 'Markdown comparison table followed by nuanced verdict',
    recommendedRole: 'Unbiased Market Analyst',
    tags: ['comparison', 'pros and cons', 'matrix']
  },
  {
    id: 75,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Research Due Diligence Checklist',
    prompt: 'Create a checklist I can use when investigating [topic] to ensure I do not overlook hidden costs, edge cases, risks, or conflicting data.',
    outputFormat: 'Due diligence verification checklist',
    recommendedRole: 'Due Diligence Officer',
    tags: ['due diligence', 'verification', 'checklist']
  },
  {
    id: 76,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Audit Knowledge & Identify Information Gaps',
    prompt: 'Review what I currently know about [topic]: [notes]. Identify the most critical blind spots and information gaps I must investigate next.',
    outputFormat: 'Blind-spot audit report with prioritized search terms',
    recommendedRole: 'Epistemic Auditor',
    tags: ['information gaps', 'blind spots', 'audit']
  },
  {
    id: 77,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Turn Research into an Executive Presentation Outline',
    prompt: 'Turn these research findings into a logical, persuasive outline for an executive slide deck or report: [research]. Focus on bottom-line decisions.',
    outputFormat: 'Slide-by-slide executive deck outline with key takeaways',
    recommendedRole: 'Management Consultant (McKinsey style)',
    tags: ['executive deck', 'slide outline', 'consulting']
  },
  {
    id: 78,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Explain Complex Research in Plain English (Feynman)',
    prompt: 'Explain these complex research findings in plain English using an intuitive real-world analogy without dumbing down the essential conclusions: [research].',
    outputFormat: 'Clear analogy + 3 plain-language takeaways',
    recommendedRole: 'Richard Feynman Science Communicator',
    tags: ['feynman technique', 'plain english', 'analogy']
  },
  {
    id: 79,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create Expert Interview Questions',
    prompt: 'Create 12 thoughtful interview questions for a world-class expert in [topic]. Group questions by Experience, Process, Failure Points, and Future Trends.',
    outputFormat: 'Categorized expert interview script with follow-up prompts',
    recommendedRole: 'Journalist & Podcast Host',
    tags: ['interview questions', 'expert inquiry', 'insights']
  },
  {
    id: 80,
    category: 'research_analysis',
    categoryLabel: 'Research & Analysis',
    title: 'Create a Fact-Checking & Claims Checklist',
    prompt: 'Create a fact-checking checklist for this content. Identify every factual claim that requires independent empirical verification and how to verify it: [content].',
    outputFormat: 'Claim verification matrix: [Claim] | [Risk] | [Source Needed]',
    recommendedRole: 'Investigative Fact-Checker',
    tags: ['fact checking', 'verification', 'accuracy']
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
    tags: ['learning plan', 'curriculum', '4-week']
  },
  {
    id: 82,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: '3-Tier Concept Explainer (Beginner to Technical)',
    prompt: 'Explain [concept] in 3 distinct tiers: 1) Like I am 10 years old with a fun analogy, 2) Intermediate practical explanation, 3) Technical deep-dive with edge cases.',
    outputFormat: 'Three progressive explanations with vocabulary definitions',
    recommendedRole: 'Master Educator',
    tags: ['eli5', 'progressive learning', 'mental models']
  },
  {
    id: 83,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create a Comprehensive Study Guide',
    prompt: 'Create a structured study guide for [subject]. Include key concepts, essential formulas/terms, common pitfalls, 5 sample questions, and a final review checklist.',
    outputFormat: 'Full study guide document with glossary and test questions',
    recommendedRole: 'Professor & Exam Prep Lead',
    tags: ['study guide', 'exam prep', 'glossary']
  },
  {
    id: 84,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Socratic Adaptive Quizzer',
    prompt: 'Quiz me on [topic] one question at a time. Do NOT give me the answer until I respond. After my response, critique my answer and ask a progressively harder question.',
    outputFormat: 'Interactive one-by-one diagnostic question',
    recommendedRole: 'Socratic Tutor',
    tags: ['socratic', 'quiz', 'active recall', 'adaptive']
  },
  {
    id: 85,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Generate Active Recall Flashcards',
    prompt: 'Turn these notes into concise question-and-answer active recall flashcards: [notes]. Focus on testing fundamental principles rather than trivial trivia.',
    outputFormat: 'Formatted Q&A flashcards ready for Anki or spaced repetition',
    recommendedRole: 'Spaced Repetition Architect',
    tags: ['flashcards', 'active recall', 'anki']
  },
  {
    id: 86,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Diagnose Weak Areas from Quiz Answers',
    prompt: 'Based on these quiz answers, diagnose which fundamental concepts I seem to misunderstand and create a targeted remedial study plan: [answers].',
    outputFormat: 'Weakness diagnostic report + 3 corrective exercises',
    recommendedRole: 'Diagnostic Educator',
    tags: ['weak areas', 'diagnosis', 'remedial']
  },
  {
    id: 87,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Learn Through 5 Progressive Examples',
    prompt: 'Teach me [topic] using five progressively more difficult real-world examples. For each example, walk through the step-by-step logic and common failure points.',
    outputFormat: '5-level example ladder with commentary',
    recommendedRole: 'Case-Method Instructor',
    tags: ['examples', 'progressive difficulty', 'case studies']
  },
  {
    id: 88,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create an Exam Spaced-Revision Schedule',
    prompt: 'Create a spaced repetition revision schedule for [subject] leading up to my exam on [date]. I can study for [hours] per day.',
    outputFormat: 'Calendar revision matrix based on Ebbinghaus forgetting curve',
    recommendedRole: 'Cognitive Memory Coach',
    tags: ['spaced repetition', 'revision schedule', 'forgetting curve']
  },
  {
    id: 89,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Analyze Mistakes & Re-Explain Root Concepts',
    prompt: 'Analyze these mistakes I made: [mistakes]. Explain the root misconception I had, provide a mental model to never repeat it, and give me 3 practice drills.',
    outputFormat: 'Root-cause analysis + mental model + 3 drills',
    recommendedRole: 'Mistake Analysis Tutor',
    tags: ['mistake analysis', 'mental models', 'drills']
  },
  {
    id: 90,
    category: 'learning_mastery',
    categoryLabel: 'Learning Faster',
    title: 'Create a Zero-to-Competent Skill Roadmap',
    prompt: 'Create a self-study roadmap for learning [skill] from complete beginner to workplace competence. Specify what to learn first, what to practice, and how to verify skill.',
    outputFormat: 'Skill progression roadmap with verification milestones',
    recommendedRole: 'Skill Acquisition Coach (Josh Kaufman 20-Hour method)',
    tags: ['skill acquisition', 'roadmap', 'competence']
  },

  // 10. Systems, Strategic Reviews & Meta-Productivity (101–110)
  {
    id: 101,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Turn a One-Time Goal into a Repeatable System',
    prompt: 'Turn this goal into a repeatable system rather than a one-time brute-force task: [goal]. Include identity triggers, routines, tools, tracking metrics, and weekly review points.',
    outputFormat: 'James Clear Atomic System Blueprint: Cue | Craving | Response | Reward',
    recommendedRole: 'Behavioral Systems Architect',
    tags: ['atomic habits', 'systems', 'repeatable routines']
  },
  {
    id: 102,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Conduct an Executive Weekly Review',
    prompt: 'Create an executive weekly review protocol based on my workload: [tasks]. Help me audit completed work, triage overdue items, prioritize next week, and celebrate wins.',
    outputFormat: '5-step Sunday review scorecard and clean slate for Monday',
    recommendedRole: 'Executive Performance Coach',
    tags: ['weekly review', 'audit', 'momentum', 'scorecard']
  },
  {
    id: 103,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Perform a Complete Productivity Workflow Audit',
    prompt: 'Perform a comprehensive productivity audit of this workflow: [workflow]. Identify unnecessary steps, hidden friction, manual bottlenecks, and high-impact optimizations.',
    outputFormat: 'Audit report: Friction Points | Waste Percentage | Streamlined Blueprint',
    recommendedRole: 'Workflow Efficiency Consultant',
    tags: ['workflow audit', 'friction', 'efficiency']
  },
  {
    id: 104,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Create a Multi-Criteria Decision Framework',
    prompt: 'Create a decision-making framework for this situation: [situation]. Identify the relevant decision criteria, weighted trade-offs, pre-mortem failure modes, and a clear scoring model.',
    outputFormat: 'Decision matrix table with weighted scoring formula',
    recommendedRole: 'Decision Scientist',
    tags: ['decision framework', 'scoring', 'trade-offs']
  },
  {
    id: 105,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Turn Repetitive Work into an Automated Template',
    prompt: 'Analyze this recurring task: [task]. Create a reusable template or standardized checklist that cuts the required execution time in half.',
    outputFormat: 'Modular template with checklist and variable placeholders',
    recommendedRole: 'Systems Automation Specialist',
    tags: ['automation', 'templates', 'time saver']
  },
  {
    id: 106,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Design a Personal Executive Dashboard',
    prompt: 'Design a simple, high-visibility personal productivity dashboard for tracking my 5 Life Pillars, active projects, critical deadlines, and weekly streak metrics.',
    outputFormat: 'Executive KPI dashboard layout in clean Markdown',
    recommendedRole: 'Personal Life OS Architect',
    tags: ['dashboard', 'kpi', 'life pillars', 'metrics']
  },
  {
    id: 107,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Conduct a Monthly Strategic Retrospective',
    prompt: 'Create a monthly strategic retrospective covering key accomplishments, unfinished initiatives, recurring bottlenecks, budget/time leaks, and priorities for the upcoming month.',
    outputFormat: 'Monthly strategic report with ROI reflection and next month OKRs',
    recommendedRole: 'Strategic Retrospective Facilitator',
    tags: ['monthly review', 'retrospective', 'okrs']
  },
  {
    id: 108,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Identify AI & Software Automation Opportunities',
    prompt: 'Review these recurring tasks and identify which ones can be automated using AI, Zapier, scripts, or keyboard macros: [tasks]. Include risk and setup complexity.',
    outputFormat: 'Automation feasibility matrix: Task | Tool | Difficulty | Time Saved',
    recommendedRole: 'No-Code & AI Automation Architect',
    tags: ['ai automation', 'zapier', 'macros', 'time saved']
  },
  {
    id: 109,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'Design a Personal Life Operating System (Life OS)',
    prompt: 'Help me design a simple, friction-free personal operating system for managing tasks, 5 Life Pillars, projects, notes, deadlines, and weekly reviews without software fatigue.',
    outputFormat: 'Life OS Architecture Manifesto: Storage, Triage, Execution, Review',
    recommendedRole: 'Personal Knowledge & Life OS Architect',
    tags: ['life os', 'operating system', 'second brain']
  },
  {
    id: 110,
    category: 'systems_audit',
    categoryLabel: 'Systems & Reviews',
    title: 'End-to-End Workflow Redesign',
    prompt: 'Here is how I currently complete this process: [process]. Redesign it from scratch to reduce manual steps by 50%, improve consistency, and produce high-confidence results.',
    outputFormat: 'Before-and-After process blueprint with streamlined flowchart',
    recommendedRole: 'Systems Re-Engineering Consultant',
    tags: ['workflow redesign', 'bpr', 'streamline']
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
  
  // Replace tokens like [tasks], [commitments], [goals], [details], etc.
  return promptText
    .replace(/\[tasks\]|\[list tasks\]|\[details\]|\[workload\]|\[items\]|\[list\]|\[responsibilities\]|\[notes\]/gi, `\n\n### ACTIVE SANKALP WORKLOAD:\n${target}\n\n`)
    .replace(/\[task\]|\[goal\]|\[project\]|\[process\]|\[workflow\]|\[description\]/gi, `\n\n### SANKALP FOCUS ITEM:\n${target}\n\n`);
}
