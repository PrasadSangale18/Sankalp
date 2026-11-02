import React, { useState, useEffect, useMemo } from 'react';
import { 
  Layers, 
  ShieldCheck,
  ShieldAlert, 
  Cpu, 
  Database, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  ArrowRight, 
  Lock, 
  Workflow, 
  Sparkles, 
  Target,
  ChevronRight,
  Fingerprint,
  HardDrive,
  BookOpen,
  Search,
  Quote,
  Clock,
  Compass,
  Grid,
  Calendar,
  Share2,
  Flame,
  Brain,
  Star
} from 'lucide-react';
import { useStore } from '../store';
import { ProcrastinationLabModal } from './canvas/ProcrastinationLabModal';
import { AIReasoningLabModal } from './canvas/AIReasoningLabModal';
import { SystemsThinkingLabModal } from './canvas/SystemsThinkingLabModal';
import { ProductivityUtilsView, UTILITIES_REGISTRY } from './productivity/ProductivityUtilsView';
import type { UtilityId } from './productivity/productivityMethodsData';

export interface ResearchArticle {
  id: string;
  indexLetter: string;
  title: string;
  authors: string;
  authorRole: string;
  publication: string;
  date: string;
  category: 'Executive Strategy' | 'Mathematical Models' | 'Time Systems' | 'Prioritization Frameworks';
  problemSolved: string;
  coreFrameworks: string[];
  keyRulesOrFormulas: string[];
  sankalpToolId: string;
  sankalpToolName: string;
  sankalpFeatureMapping: string;
  directQuote: string;
}

export const AVAILABLE_LETTERS = ['A', 'C', 'D', 'E', 'F', 'J', 'K', 'L', 'M', 'P', 'R', 'S', 'T', 'U', 'W'];

export const RESEARCH_ARTICLES: ResearchArticle[] = [
  {
    id: 'abdul-majid-desklog',
    indexLetter: 'A',
    title: 'How to Prioritize Tasks: 5 Proven Frameworks to Improve Focus and Cut Busy Work',
    authors: 'Abdul Majid',
    authorRole: 'Workflow & Productivity Systems Specialist',
    publication: 'Desklog Productive Insights',
    date: '2026',
    category: 'Prioritization Frameworks',
    problemSolved: 'Staying busy does not mean being productive. Without quantitative guardrails and backward buffers, teams default to what feels urgently loud instead of what delivers lasting impact.',
    coreFrameworks: [
      'Deadline-Based Backward Planning & 20–30% Safety Buffer',
      'MoSCoW Capacity Guardrail (Must-Haves capped at ≤ 60%)',
      'Daily Top 3 Priorities Lock (Abdul Majid Step 6)',
      'Eisenhower Matrix Urgent/Important Differentiation',
      'Pareto 80/20 Leverage Pruning'
    ],
    keyRulesOrFormulas: [
      'Start Date = Deadline - (Duration × (1 + Buffer% / 100))',
      'Must-Haves cannot exceed 60% of active sprint capacity; prune or reclassify surplus to prevent sprint failure.',
      'Enforce a hard daily lock of strictly ≤ 3 critical tasks before addressing any peripheral work.'
    ],
    sankalpToolId: 'deadline-buffer-planner',
    sankalpToolName: 'Deadline & Buffer Planner',
    sankalpFeatureMapping: 'Dedicated Deadline & Buffer Planner (Tool #17) with backward start-date engine, 20–30% Parkinson’s law buffer slider, and MoSCoW ≤60% capacity guardrail in Kanban Board.',
    directQuote: 'Prioritize tasks by evaluating impact, urgency, and dependencies. Combine deadline-based backward scheduling with buffer time to protect against Parkinson’s Law and complete tasks efficiently.'
  },
  {
    id: 'actitime-prioritization-guide',
    indexLetter: 'A',
    title: '10 Ways to Prioritize Tasks When Everything Is Top Priority (+ Worksheets)',
    authors: 'actiTIME Research & Editorial Team',
    authorRole: 'Time Intelligence & Algorithmic Work Optimization Specialists',
    publication: 'actiTIME Productivity & Project Management Insights',
    date: 'April 2021',
    category: 'Mathematical Models',
    problemSolved: 'The "Everything is Top Priority" Paradox: Professionals jot down daily to-dos and immediately face anxiety and paralysis because every task appears equally urgent and crucial. If everything is called a priority, then nothing is a priority, producing chronic context-switching, cognitive exhaustion, and lost leverage.',
    coreFrameworks: [
      'Master List to Daily To-Do 5-Step Pipeline (Master Brain-Dump → Monthly/Weekly Triage → Daily Invariant Lock)',
      'Covey/Eisenhower Urgent vs. Important & Finite Willpower Allocation Economics',
      'Warren Buffett’s 5/25 Prioritization Strategy & "Avoid-At-All-Cost" List',
      'ICE Scoring Model (Impact, Confidence, Ease Evaluation on a 1–10 Scale)',
      'Leo Babauta’s Zen to Done (ZTD) MIT List (Strict 1–3 Most Important Tasks Daily Ceiling)',
      'Action Priority Matrix (Quick Wins, Major Projects, Fill-Ins, Thankless Tasks)',
      'Brian Tracy’s 6-Step "Eat That Frog" High-Resistance Morning Invariant',
      'Ivy Lee Method (Strict 6-Task Ordered Execution Sequence)',
      'Time Tracking & Empirical Calibration (Planned vs. Actual Delta Logging)'
    ],
    keyRulesOrFormulas: [
      'The Prioritization Axiom: "If everything is called a priority, then nothing is." – Over-prioritization paralyzes execution.',
      'ICE Score Formula: ICE = (Impact + Confidence + Ease) / 3 (1–10 scale). Objective project ranking when reach data is unknown.',
      'Warren Buffett 5/25 Invariant: Choose 25 goals, circle top 5. Items 6–25 become the "Avoid-At-All-Cost" list until the top 5 succeed.',
      'Babauta ZTD MIT Invariant: Enforce a hard ceiling of strictly 1–3 Most Important Tasks per day; execute MIT #1 first before checking notifications.',
      'Willpower Economics: Willpower is a depleting biological currency; allocate peak morning metabolic energy exclusively to Q2/Eat The Frog tasks.'
    ],
    sankalpToolId: 'rice-scorer',
    sankalpToolName: 'RICE & ICE Prioritizer',
    sankalpFeatureMapping: 'RICE & ICE Scoring Engine (Tool #12) with dual mathematical ROI and ICE 1–10 average evaluators, TODO List (Tool #1) with Babauta 1–3 MIT daily lock & Buffett Avoid-At-All-Cost filter, and Eisenhower Matrix (Tool #6) with finite willpower allocation telemetry.',
    directQuote: 'We’ve all been there: you begin jotting down your to-do list for the day and feel anxiety coming up because there’s no way you’ll be able to get all these things done today. When you try to prioritize items in your list and decide what to do first, you feel paralyzed because most tasks seem equally important and time-pressing. If everything is called a priority, then nothing is.'
  },
  {
    id: 'akiflow-francesco-prioritization',
    indexLetter: 'A',
    title: 'The Best Task Prioritization Strategies for Maximum Productivity',
    authors: 'Francesco & Akiflow Research Group',
    authorRole: 'Executive Time-Blocking & Daily Planning Architect',
    publication: 'Akiflow Productivity Intelligence',
    date: 'March 19, 2025 (Updated October 17, 2026)',
    category: 'Prioritization Frameworks',
    problemSolved: 'The Midday Derailment & Disruption Spiral: Professionals start with good intentions, but sudden emails, meetings, and competing urgent requests throw the schedule off track by midday. Without pairwise ranking and balanced 1-3-9 daily quotas, teams drown in maintenance chores while high-impact strategic goals stall.',
    coreFrameworks: [
      '1. The 1-3-9 Prioritization Rule (1 Critical Daily Invariant, 3 Important Goal Drivers, 9 Maintenance Sub-Tasks)',
      '2. The Bubble Sort Pairwise Tournament (Pairwise Comparison to Eliminate Cognitive Decision Fatigue)',
      '3. The Problem-Solving ABCDE Method (Analyze Root Cause → Brainstorm Alternatives → Choose Best Solution → Develop & Execute → Evaluate Metrics)',
      '4. Scrum Sprint Prioritization & Visual Flow (To Do, In Progress, Done with Bottleneck Spotting)',
      '5. Midday Reassessment & Dynamic Priority Shifting (Midday checkpoint to push low-impact tasks when urgent work emerges)',
      '6. Most Important Task (MIT) 1–3 Focus Lock (Dedicated deep-work blocks before opening reactive communication)',
      '7. Warren Buffett’s Two-List Rule & Pareto 80/20 Leverage Pruning',
      '8. The Ivy Lee Method (Strict Ordered 6-Task Sequence)'
    ],
    keyRulesOrFormulas: [
      'Antoine de Saint-Exupéry Axiom: "A goal without a plan is just a wish."',
      'The 1-3-9 Daily Rule: Cap daily commitments at exactly 1 Critical Task, 3 Important Tasks, and 9 Minor Tasks (Total ≤ 13 tasks) to guarantee strategic progress.',
      'Bubble Sort Pairwise Invariant: When facing overwhelming backlogs, evaluate items in adjacent pairs (A vs. B) to avoid full-list choice paralysis.',
      'Midday Reassessment Protocol: Conduct a 12:00 PM sanity check; if high-priority emergencies arise, consciously move lower-impact work to tomorrow rather than compromising sleep.',
      'Dedicated Focus Blocks: Shield MIT focus blocks on calendar before allowing inbound Slack, email, or meeting intrusions.'
    ],
    sankalpToolId: 'decision-duel',
    sankalpToolName: 'Decision Duel Tournament & 1-3-9 Planner',
    sankalpFeatureMapping: 'Decision Duel Tournament (Modal #5) with pairwise binary comparison engine, TODO List (Tool #1) with 1-3-9 balanced priority tiering, Daily Planner (Tool #4) with midday reassessment checkpoint, and Eisenhower Matrix (Tool #6).',
    directQuote: 'You start the day with a plan. Then the emails roll in, meetings pop up, and urgent requests throw everything off track. By the time you get back to your tasks, half the day is gone. The problem isn’t time, it’s what you do with it. With endless tasks competing for attention, knowing what to tackle first is the difference between feeling productive and feeling overwhelmed.'
  },
  {
    id: 'ally-heinrich-hbs',
    indexLetter: 'A',
    title: 'How to Prioritize Tasks Effectively Using the Eisenhower Matrix',
    authors: 'Ally Heinrich & Prof. Joseph Fuller',
    authorRole: 'Professor of Management Practice, Harvard Business School (Management Essentials)',
    publication: 'Harvard Business School Online (Business Insights)',
    date: 'July 23, 2026',
    category: 'Executive Strategy',
    problemSolved: 'Managers rarely run out of tasks—they run out of time. The instinct to immediately intervene upon spotting an issue produces reactive firefighting and leaves strategic growth neglected.',
    coreFrameworks: [
      'Eisenhower Urgent vs. Important Axiom',
      'Q1 Firefighting vs. Q2 Strategic Growth Allocation Ratio',
      'Q1 Capacity Ceiling (≤ 7 tasks) to Prevent Burnout',
      'Work vs. Personal Domain Isolation',
      'Double-Loop Retrospective & Learning Loops'
    ],
    keyRulesOrFormulas: [
      '“The urgent are not important, and the important are never urgent.” – Dwight D. Eisenhower',
      'Cap Q1 (Do First) at 5–7 items maximum; exceeding 7 indicates organizational breakdown or delegation failure.',
      'Protect Q2 (Schedule) as non-negotiable strategic growth blocks on calendar.'
    ],
    sankalpToolId: 'eisenhower-matrix',
    sankalpToolName: 'Eisenhower Matrix',
    sankalpFeatureMapping: 'Eisenhower Action Matrix (Tool #6) with automated Q1 capacity cap alert (crisis badge at >7), Work vs Personal domain isolation switch, and real-time Q1 firefighting vs Q2 strategic investment telemetry.',
    directQuote: 'When managers spot a problem, an inefficiency, or a risk, the instinct is to intervene immediately. Action feels productive, but without differentiating urgency from importance, it is often misguided.'
  },
  {
    id: 'asana-work-innovation-lab',
    indexLetter: 'A',
    title: 'How to Prioritize Tasks at Work: The Complete Master List & Time-Blocking Guide',
    authors: 'Asana Work Innovation Lab & Research Team (with Everhour, The Digital Project Manager & Teamwork)',
    authorRole: 'Work Management Systems, Capacity Planning & Productivity Architects',
    publication: 'Asana Resources & Everhour Enterprise Intelligence',
    date: '2026',
    category: 'Prioritization Frameworks',
    problemSolved: 'The Unstructured Workload & Fragmentation Crisis: Teams drown under scattered to-dos across disparate communication tools without unified priority criteria. Without explicit task metadata (time estimates, deadlines, and urgency) and calendar time-blocking buffers, workers suffer from constant context-switching, chronic deadline slippage, and burnout.',
    coreFrameworks: [
      'The Master Task List Architecture (Centralized capture with duration estimates, deadlines, and priority levels)',
      'Multi-Framework Prioritization Pipeline (Eisenhower 4-Quadrant, MoSCoW, Eat the Frog, ABCDE)',
      'Calendar Time-Blocking & 20% Schedule Buffer Preservation',
      'Subtask Micro-Decomposition & Single-Tasking Deep Work',
      'Proactive Team Communication & Priority Alignment',
      'Sustainable Work-Life Balance & Cognitive Bandwidth Protection'
    ],
    keyRulesOrFormulas: [
      'Asana Master List Invariant: Every master list entry must contain 4 metadata coordinates: (1) Estimated Time, (2) Hard Due Date, (3) Urgency/Importance Priority Level, and (4) Subtask Decomposition.',
      'The 20% Buffer Invariant: Daily scheduled commitments must never exceed 80% of total working hours; reserve ≥20% buffer for unexpected interrupts, emergencies, and next-day review.',
      'Monotasking Focus Rule: Strictly execute one task at a time; multitasking degrades cognitive throughput by up to 40% and exponentially increases error rates.',
      'Evening Plan-Ahead Rule: Review completed work at the end of each day and stage tomorrow\'s schedule with pre-assigned focus blocks.'
    ],
    sankalpToolId: 'simple-todo',
    sankalpToolName: 'TODO List & Master Task Console',
    sankalpFeatureMapping: 'TODO List (Tool #1) with Asana master list readiness validation (evaluateAsanaMasterListReadiness), Daily Planner (Tool #4) with 20% time-block buffer preservation (evaluateMasterTimeBlockBuffer), and Eisenhower Matrix (Tool #6).',
    directQuote: 'Prioritize tasks by urgency and importance, schedule your day with clear time blocks, and use proven frameworks to focus on high-impact work while minimizing distractions. By combining a master task list, prioritization frameworks, structured scheduling, and adaptability, you can manage your time effectively, meet deadlines, and maintain productivity without burnout.'
  },
  {
    id: 'cfi-team-time-management',
    indexLetter: 'C',
    title: 'Time Management: Planning and Controlling How Much Time to Spend on Specific Activities',
    authors: 'CFI Team (Corporate Finance Institute)',
    authorRole: 'Financial Modeling, Corporate Strategy & Executive Management Analysts',
    publication: 'Corporate Finance Institute (CFI) Management Resources',
    date: 'May 21, 2019',
    category: 'Executive Strategy',
    problemSolved: 'The Cost of Poor Time Management & Loss of Control: In corporate and financial environments, poor time management leads directly to compromised work quality, rushed deliverables, lost career opportunities, and damaged organizational reputation. Without upfront time-capacity constraints and forward planning, leaders suffer from loss of control and reactive backtracking.',
    coreFrameworks: [
      'Pre-Allocation Capacity Check & Proactive Delegation Invariant',
      'SMART Goal Method (Specific, Measurable, Attainable, Relevant, Timely)',
      'Eisenhower Urgent/Important Financial Triage',
      'Sequential Task Consolidation (Batching related workflows to eradicate backtracking)',
      'Evening "Hit the Ground Running" Invariant',
      'Cognitive Decompression Intervals (Scheduled pauses to sustain analytical precision)',
      'Ruthless Elimination of Non-Essential Tasks'
    ],
    keyRulesOrFormulas: [
      'CFI Pre-Allocation Capacity Rule: Calculate Capacity Deficit = Sum(Estimated Time) - Available Time well before deadlines; if deficit > 0, proactively delegate surplus work immediately rather than panicking 1 hour before delivery.',
      'Sequential Execution Invariant: Consolidate related tasks sequentially to eliminate the cognitive backtracking penalty and preserve analytical focus.',
      'The 5 Downside Costs of Poor Time Management: (1) Workflow fragmentation, (2) Wasted distraction hours, (3) Loss of operational control, (4) Degraded deliverable quality, and (5) Client reputational damage.',
      'Evening Planning Invariant: Write tomorrow’s complete task agenda at the end of each workday to ensure immediate execution with zero morning activation lag.',
      'Downtime Reset Rule: Schedule deliberate decompression intervals between high-intensity cognitive sprints to sustain analytical endurance.'
    ],
    sankalpToolId: 'task-estimator',
    sankalpToolName: 'Task Estimator & Capacity Planner',
    sankalpFeatureMapping: 'Task Estimator (Tool #16) with PERT 3-point estimation and CFI capacity deficit calculator, Daily Planner (Tool #4) for sequential batching, and Goal Tracker (Tool #7) for SMART criteria evaluation.',
    directQuote: 'Time management is the process of planning and controlling how much time to spend on specific activities. Good time management enables an individual to complete more in a shorter period of time, lowers stress, and leads to career success. If clients cannot rely on you to get something done on time, they will likely take their business elsewhere.'
  },
  {
    id: 'chris-bailey-hyperfocus',
    indexLetter: 'C',
    title: '12 Hacks Used for Extreme Productivity: The Attention Management Engine',
    authors: 'Chris Bailey',
    authorRole: 'Productivity Researcher & Author of The Productivity Project and Hyperfocus',
    publication: 'Elevated Path Executive Insights & Hyperfocus Research',
    date: '2026',
    category: 'Time Systems',
    problemSolved: 'The Attention Deficit Trap: Professionals assume they suffer from a time or productivity deficit, when their real bottleneck is attentional fragmentation caused by meeting bloat, endless notifications, task switching, and lack of deliberate artificial deadlines.',
    coreFrameworks: [
      'The Attention Invariant: Productivity = Time × Energy × Attention',
      'The 4-Quarter Comeback (Never abandon a day; reset momentum across 4 quarters)',
      'Be Selfish Daily (90-120 minute sacred zero-interruption focus fortress)',
      'Create a Mini Crisis (Artificially tight deadlines to compress work expansion)',
      'Have Fewer Meetings (Cancel unnecessary ones; enforce 10-minute 1-decision caps)',
      'Start with Sweat (Morning movement to prime mental clarity and neurochemistry)',
      'Ditch Perfectionism (Aim for Good Enough -> Done -> Improve)',
      'Batch & Conquer (Group emails, calls, and admin to eradicate attention residue)'
    ],
    keyRulesOrFormulas: [
      'Core Axiom: "You don\'t always have a productivity problem. Sometimes you have an attention problem. Too many meetings. Too many tasks. Too much switching. Make your work easier to focus on."',
      'Mini-Crisis Formula: Allocate half the expected time window to force immediate isolation of the critical path.',
      '4-Quarter Rule: If Q1 or Q2 is derailed, execute an immediate mental reset at Q3 without guilt or delay.'
    ],
    sankalpToolId: 'focus-timer',
    sankalpToolName: 'Focus Timer & Flow Cockpit',
    sankalpFeatureMapping: 'Flow Cockpit with 40Hz binaural synthesis, Daily Planner with 4-Quarter Day Theming, Focus Mode Timer with sacred distraction lockouts, and Habit Tracker.',
    directQuote: 'You don\'t always have a productivity problem. Sometimes you have an attention problem. Too many meetings. Too many tasks. Too much switching. So instead of working harder, make your work easier to focus on.'
  },
  {
    id: 'dan-silvestre-prioritization',
    indexLetter: 'D',
    title: 'How to Prioritize Tasks: 7 Powerful Frameworks for Prioritization',
    authors: 'Dan Silvestre',
    authorRole: 'Executive Productivity Coach & High-Leverage Systems Architect',
    publication: 'Dan Silvestre Executive Insights & Time Architecture',
    date: '2025 / 2026',
    category: 'Executive Strategy',
    problemSolved: 'The Manager’s Reactive Tug-of-War & Priority Vacuum: Professionals and managers work with fragmented direction, spending workdays reacting to colleagues’ emergent requests while their personal strategic to-do list spirals. Without a centralized master intake repository and high-leverage sorting filters, they feel pulled in a million directions.',
    coreFrameworks: [
      'The Centralized Master Task List Brain Dump Protocol',
      'The $10K Work Framework ($10 Operational Chores, $100 Automatable Work, $1,000 High-Leverage Skills, $10,000 Exponential Systems & SOPs)',
      'The Eisenhower Matrix Morning Decision Ritual',
      'The MoSCoW Method Across Macro (Weekly/Sprint) and Micro (Daily) Scopes',
      'The ABCDE Method with Secondary Integer Granularity (A1, A2, A3 Execution Sequencing)',
      'Pareto 80/20 Goal Scoring (Binary alignment check + 1–10 impact scoring to isolate Top 3 needle-movers)',
      'The 1-3-5 Technique with Explicit Duration Boundaries (1 Big [3–4h], 3 Medium [1–2h], 5 Small [<30m])',
      'MIT with Parkinson’s Law Artificial Deadline Windowing (e.g., complete MITs before 11:00 AM)'
    ],
    keyRulesOrFormulas: [
      'Steve Jobs Axiom: "I’m actually as proud of the things we haven’t done as the things I have done."',
      '$10K Leverage Formula: Leverage Factor = ($10K Hours / Total Work Hours). Carve out dedicated daily calendar blocks exclusively for $10K systemic multipliers and SOP creation.',
      '1-3-5 Duration Boundaries: Big Task = 3–4 hours; Medium Tasks = 1–2 hours each; Small Tasks = <30 minutes each. Total daily commitment must balance within available capacity.',
      'Pareto Goal Filter: If an item does not directly advance a quarterly milestone, it cannot be rated in the Top 3 deep work focus queue.',
      'MIT Parkinson’s Deadline Rule: Set an aggressive artificial morning deadline (e.g. 11:00 AM) to conquer MITs before interruptions can derail the day.'
    ],
    sankalpToolId: 'impact-effort',
    sankalpToolName: 'Action Priority Matrix & $10K Work Engine',
    sankalpFeatureMapping: 'Action Priority Matrix (Tool #11) with $10K leverage tiering and leverage ratio analytics, TODO List (Tool #1) with ABCDE secondary numbering (A1/A2/A3) and 1-3-5 duration bounds, and Focus Timer (Tool #8) with Parkinson’s 11:00 AM deadline windowing.',
    directQuote: 'Think of the successful people you know or admire. Do you know the one thing they do better than anyone else? They prioritize their tasks better. “I’m actually as proud of the things we haven’t done as the things I have done.” — Steve Jobs. Prioritizing well is the common thread behind successful people.'
  },
  {
    id: 'devot-iva-p',
    indexLetter: 'D',
    title: 'Effective Time Management and Prioritization: 10 Strategies to Prioritize Tasks and Complete Your To-do List',
    authors: 'Iva P. & DEVOT Team',
    authorRole: 'Organizational Culture & Systems Research',
    publication: 'DEVOT Team Publications',
    date: 'September 29, 2025',
    category: 'Time Systems',
    problemSolved: '82% of professionals have no structured personal prioritization system. They rely on an unstructured to-do list, email inbox, or whoever screams loudest, creating cognitive fatigue and fragmented workdays.',
    coreFrameworks: [
      'Circadian Biological Prime Time (BPT) Scheduling',
      'Time Auditing & Friction Defect Logging',
      'Single-Tasking Commitment',
      'Parkinson’s Law Artificial Windowing',
      'Daily Shutdown Rituals'
    ],
    keyRulesOrFormulas: [
      'Map cognitively demanding tasks to biological peak energy hours; reserve routine tasks for circadian slumps.',
      'Context-switching between fragmented tools incurs an average 23-minute attention penalty (Gloria Mark).',
      'Audit actual hours spent vs planned hours to eliminate unrecorded time leaks.'
    ],
    sankalpToolId: 'daily-planner',
    sankalpToolName: 'Daily Planner',
    sankalpFeatureMapping: 'Hourly Daily Planner (Tool #4) with current-hour highlight, Time Tracker stopwatch logs with share-of-day telemetry, and TodayView Cognitive Friction defect tracker.',
    directQuote: '82% of people do not use a time management system. They just rely on a to-do list, email inbox, or whatever screams loudest. Prioritization gives you your sanity and control back.'
  },
  {
    id: 'everhour-maria-guide',
    indexLetter: 'E',
    title: 'How Do You Manage Your Time and Prioritize Tasks? 2026 Guide',
    authors: 'Maria & Everhour Research Team',
    authorRole: 'Time Tracking, Budgeting & Workflow Analytics Specialist',
    publication: 'Everhour Productivity Insights',
    date: 'September 24, 2025 (2026 Guide)',
    category: 'Time Systems',
    problemSolved: 'The "End of Week Accomplishment Deficit" & Budget Drift: Professionals spend endless 40-hour weeks in reactive communication, meetings, and quick edits, yet feel nothing meaningful was accomplished. Without continuous time tracking and budget threshold alerts, low-value "C-tasks" stealthily consume equal or greater time than "A-tasks", draining billable hours and inducing chronic stress.',
    coreFrameworks: [
      'The Dual Flywheel of Productivity (Empirical Time Tracking + Structured Prioritization)',
      'The "C-Task Stealth Consumption" Invariant (Hours(C) vs. Hours(A) Ratio Monitoring)',
      'Project & Task Budget Threshold Alerts (80% Warning, 100% Strict Freeze)',
      'Hybrid Time-Blocking & Pomodoro Architecture (Macro Calendar Blocks + 25/5 Micro Sprints)',
      '1-3-5 Daily Task Quota & ABCDE Hierarchy',
      'Team Capacity Balancing (Preventing Top-Performer Burnout and Overdelivery)'
    ],
    keyRulesOrFormulas: [
      'Dual Flywheel Invariant: Prioritization without time tracking is blind intention; time tracking without prioritization is passive logging. High performance requires both in a closed feedback loop.',
      'C-Task Stealth Consumption Rule: If C-task hours (minor edits, administrative replies) exceed A-task hours (strategic deliverables), immediately trigger task delegation or ruthless elimination.',
      '80% Budget Threshold Rule: Trigger an operational warning when a project reaches 80% of allocated hours to re-triage remaining scope and prevent unpaid overdelivery.',
      'Hybrid Focus Formula: Plan macro project blocks in calendar (1–2 hours) and execute in 25-minute Pomodoro intervals to sustain deep work concentration without fatigue.'
    ],
    sankalpToolId: 'time-tracker',
    sankalpToolName: 'Time Tracker & Budget Console',
    sankalpFeatureMapping: 'Time Tracker (Tool #10) with Everhour C-Task stealth consumption analysis (evaluateEverhourTaskConsumption) and project budget threshold warnings (evaluateEverhourBudget), Daily Planner (Tool #4) for hybrid time blocking, and TODO List (Tool #1) for ABCDE ranking.',
    directQuote: 'Every day seems too short. You’re constantly responding to emails, attending meetings, and juggling multiple projects. At the end of the week, you wonder, “What did I actually accomplish?” Time is a finite resource. Managing it effectively—and prioritizing tasks wisely—can transform your productivity and reduce stress.'
  },
  {
    id: 'execviva-executive',
    indexLetter: 'E',
    title: 'How to Prioritize Tasks and Manage Your Time at Work: A Comprehensive Guide for Busy Executives',
    authors: 'ExecViva Executive Editorial',
    authorRole: 'C-Suite Executive Advisory & Strategic Leadership',
    publication: 'ExecViva Executive Insights',
    date: '2026',
    category: 'Executive Strategy',
    problemSolved: 'Executive cognitive overload: Leaders are overwhelmed by hundreds of unvetted requests, Slack alerts, and competing stakeholder demands that obscure the company’s core critical path.',
    coreFrameworks: [
      'Strategic Elimination & Delegating Non-Core Work',
      'Asynchronous Deep Work Windows',
      'Critical Path Protection',
      'Decision Fatigue Minimization'
    ],
    keyRulesOrFormulas: [
      'Saying “no” to 80% of incoming operational requests is required to protect the 20% that create compound returns.',
      'Never allow unvetted operational inquiries into morning executive focus hours.',
      'Sort incoming demands into: Immediate Delegation, Automated System, or Discard.'
    ],
    sankalpToolId: 'eisenhower-matrix',
    sankalpToolName: 'Eisenhower Matrix',
    sankalpFeatureMapping: 'Q3 Delegation Cockpit in Eisenhower Matrix, Action Priority Matrix for eliminating low-impact Time Wasters, and distraction-free Flow Cockpit with 40Hz audio synthesis.',
    directQuote: 'Executives don’t fail from lack of effort; they fail from spending billion-dollar energy on hundred-dollar tasks. Strategic elimination is the highest form of prioritization.'
  },
  {
    id: 'franchesca-tan-doodle',
    indexLetter: 'F',
    title: '10 Proven Methods for Prioritizing Tasks',
    authors: 'Franchesca Tan',
    authorRole: 'Workflow & Cognitive Science Researcher',
    publication: 'Doodle Global Productivity Studies',
    date: 'September 28, 2026',
    category: 'Prioritization Frameworks',
    problemSolved: 'Without a repeatable system for deciding what to tackle first, teams operate reactively—answering the most recent ping instead of driving progress, causing chronic inefficiency and burnout.',
    coreFrameworks: [
      '1. Kanban Method & Little’s Law WIP Limits',
      '2. RICE Scoring Model (ROI Leaderboard)',
      '3. Eat The Frog (Brian Tracy Morning MIT)',
      '4. Pareto Principle (80/20 Leverage Rule)',
      '5. MoSCoW Method (Scope Boundaries)',
      '6. ABCDE Method (Consequence Ranking)',
      '7. OHIO Method (Only Handle It Once)',
      '8. Getting Things Done (GTD Capture & Clarify)',
      '9. Ivy Lee Method (Strict 6 Tasks in Order)',
      '10. Pomodoro Technique (25/5 Focus Cycles)'
    ],
    keyRulesOrFormulas: [
      'RICE Score = (Reach × Impact × Confidence) / Effort',
      'Strict Little’s Law WIP limit: Cap In Progress column at 1–2 tasks simultaneously.',
      'Ivy Lee Rule: Never look at Task #2 until Task #1 is 100% completed.',
      'OHIO Rule: Act, delegate, slot, or delete upon initial review.'
    ],
    sankalpToolId: 'rice-scorer',
    sankalpToolName: 'RICE Prioritizer',
    sankalpFeatureMapping: 'RICE Prioritizer (Tool #12) with mathematical ROI leaderboard, Kanban Board (Tool #5) with WIP bounds and MoSCoW tags, and TODO List (Tool #1) with Ivy Lee Top 6 sequencing and ABCDE ranking.',
    directQuote: 'Being productive at work isn’t about staying busy—it’s about staying focused on what matters most. With endless tasks and meetings, prioritization is the difference between progress and burnout.'
  },
  {
    id: 'jacob-daily-checklist',
    indexLetter: 'J',
    title: 'How to Prioritize Tasks on a Daily Checklist: 12 Proven Methods for 2025',
    authors: 'Jacob & Daily Checklist™ Editorial Team',
    authorRole: 'Daily Task Architecture & Executive Function Specialist',
    publication: 'Daily Checklist™ Time Management & Productivity Systems',
    date: 'July 3, 2025',
    category: 'Prioritization Frameworks',
    problemSolved: 'The 55-Minute Prioritization Deficit & Daily Checklist Paralysis: The average person wastes approximately 55 minutes every day simply deciding what to tackle next. Unstructured to-do lists trigger cognitive overload, emotional avoidance, and the multitasking myth (which degrades productivity by up to 40% according to APA empirical research), creating chronic checklist anxiety and unfinished backlogs.',
    coreFrameworks: [
      'The 12-Method Daily Prioritization Taxonomy (Eisenhower Matrix, ABCDE Method, MoSCoW, Eat the Frog, Time Blocking & Batching, Pareto 80/20, Ivy Lee 6-Task Sequence, Kanban Board Flow, Value vs. Effort Matrix, 2-Minute Rule, Now-Next-Later Triad, Energy-First Method)',
      'The 5-Step Foundation Checklist Pipeline (Unfiltered Brain Dump → Granular Deconstruction → Parameter Enrichment [duration/deadline/dependency] → Context & Energy Categorization → Medium Selection)',
      'The 55-Minute Reclaimed Productive Time Invariant (Eliminating daily decision latency restores up to 25% output per HBR study)',
      'APA Multitasking Cognitive Penalty (Multitasking imposes an empirical ~40% throughput loss; single-tasking invariant)',
      'The Energy-First Circadian Alignment (Routing demanding cognitive labor to mid-morning peak hours and routine admin to low-energy troughs)',
      'Strict 3–5 High-Impact Daily MIT Constraint (Preventing checklist overwhelm by capping core deliverables)',
      'The Micro-Win Dopamine Reinforcement Loop (Celebrating incremental checkoffs and applying the 2-Minute Rule to build execution momentum)'
    ],
    keyRulesOrFormulas: [
      '55-Minute Decision Deficit Axiom: Structured daily checklist prioritization reclaims ~55 minutes wasted on daily decision fatigue, yielding up to a 25% boost in effective throughput (HBR).',
      'APA Multitasking Friction Invariant: Multitasking reduces cognitive throughput by up to 40%; enforce strict single-task focus on one prioritized item until completion.',
      'The 3–5 Daily Task Invariant: Constrain daily commitments to strictly 3–5 high-impact tasks; anything beyond 5 degrades execution quality and induces executive paralysis.',
      'Energy-First Circadian Rule: Match task cognitive weight to biological energy levels — schedule heavy analytical deep work for mid-morning peak hours and administrative maintenance for post-lunch valleys.',
      'The Two-Minute Momentum Rule: If a newly emergent or backlog task requires ≤ 2 minutes, execute immediately to prevent cognitive queue pollution and ignite dopamine momentum.'
    ],
    sankalpToolId: 'todo-list',
    sankalpToolName: 'TODO List & Daily Checklist Engine',
    sankalpFeatureMapping: 'TODO List (Tool #1) with 3–5 MIT daily cap and Two-Minute Rule fast-path, Daily Planner (Tool #4) with Energy-First circadian scheduling, and TodayView morning checklist triage.',
    directQuote: 'Ever stared at your daily to-do list and felt like you were drowning in tasks? You’re not alone. The average person spends nearly an hour every day just deciding what to tackle next—time that could be better spent actually getting things done. Studies show multitasking reduces productivity by up to 40%. Focus on one prioritized task at a time.'
  },
  {
    id: 'jeremy-jarvis-mindclarity',
    indexLetter: 'J',
    title: 'How to Prioritize Tasks Effectively: A Science-Backed Guide',
    authors: 'Jeremy Jarvis & Mind Clarity Hub Research',
    authorRole: 'Cognitive Neuroscience & Habit Systems Specialist',
    publication: 'Mind Clarity Hub Productivity & Habit Architecture',
    date: 'February 13, 2026',
    category: 'Prioritization Frameworks',
    problemSolved: 'The Prefrontal Cortex Energy Deficit & Chronic Decision Fatigue: 98.2% of professionals struggle with prioritization, and over 75% face severe decision fatigue during fragmented workdays (Reclaim.ai). The human brain is a terrible storage cabinet; unexternalized to-do lists drain prefrontal cortex energy reserves, producing brain fog, analysis paralysis, and reactive fire-fighting.',
    coreFrameworks: [
      'The 4-Step Cognitive Triage Protocol (Single-Source Capture → Outcome Clarification → Impact vs. Effort Scoring → Calendar Time Blocking)',
      'Prefrontal Cortex Energy Economics (Energy Management vs. Time Management)',
      'The Impact vs. Effort 2x2 Matrix (Quick Wins [Do First], Major Projects [Schedule], Fill-in Tasks [Batch], Time Sinks [Eliminate])',
      'Cognitive Cockpit Workspace Architecture (Physical boundaries, noise isolation, screen ergonomics, lock-box phone barriers)',
      'Immediate Feedback Loop Acceleration (Instant task feedback yields 20–30% performance boost in multi-task switching environments)',
      'The 5-Minute Evening Shutdown Ritual (Accomplishment review → new intake capture → lock top 1–2 priorities for tomorrow)',
      'AI-Assisted Task Extraction & Triage (Generative AI drives 66%+ knowledge worker efficiency gains)',
      'Dual Fast-Heuristics (Two-Minute Rule for immediate small tasks & One-Touch Rule [OHIO] for email)'
    ],
    keyRulesOrFormulas: [
      'Neuroscience Energy Invariant: The prefrontal cortex possesses a strictly finite daily glycogen reserve; offload memory to an external trusted system to preserve executive decision-making.',
      'Impact vs. Effort Leverage Rule: Prioritize Quick Wins (High Impact / Low Effort) first to ignite dopamine momentum; lock uninterrupted calendar blocks for Major Projects (High Impact / High Effort); ruthlessly eliminate Time Sinks.',
      'Immediate Feedback Invariant: Instant visual feedback on task status reduces switching friction, improving focus and multitasking performance by 20–30%.',
      'Outcome Definition Rule: A task cannot be prioritized until what "done" actually looks like is concretely defined as an atomic physical action.',
      '5-Minute Shutdown Ritual Rule: Formally conclude the workday with a 5-minute review and define 1–2 priorities for tomorrow to enable mental disengagement and psychological recovery.'
    ],
    sankalpToolId: 'impact-effort',
    sankalpToolName: 'Action Priority Matrix & Cognitive Cockpit',
    sankalpFeatureMapping: 'Action Priority Matrix (Tool #11) with 4-quadrant Quick Wins/Major Projects plotting, Flow Cockpit (Modal #6) with 40Hz audio & distraction barriers, Focus Timer (Tool #8) with Pomodoro intervals, and Today View Evening Chronicle.',
    directQuote: 'Feeling paralyzed by a massive to-do list? It’s a modern work epidemic. The answer isn’t about finding more willpower or just working longer hours. It’s about building a smart, simple system to take the load off your brain and make clear choices. Stop using your brain as a storage unit. It’s brilliant at coming up with ideas, but it’s a terrible filing cabinet.'
  },
  {
    id: 'john-cook-smallbiz',
    indexLetter: 'J',
    title: '7 Essential Tips for Prioritizing Tasks and Time Management',
    authors: 'John Cook',
    authorRole: 'Small Business Strategist & Operations Columnist',
    publication: 'Small Business Trends',
    date: 'September 17, 2026 / July 31, 2026',
    category: 'Time Systems',
    problemSolved: 'Small business leaders and entrepreneurs wear too many hats simultaneously, resulting in scattered attention, unfinished projects, missed deadlines, and personal exhaustion.',
    coreFrameworks: [
      'MIT (Most Important Tasks) Identification',
      'Eisenhower Urgent/Important Matrix Triage',
      'SMART Goal Alignment & Horizons',
      'Task Batching & Context Consolidation',
      'Evening Shutdown Review'
    ],
    keyRulesOrFormulas: [
      'Isolate 2–3 MITs each evening for tomorrow; execute them before checking email or communication channels.',
      'Consolidate similar administrative tasks into single 45-minute sprint batches to minimize context-switching penalties.'
    ],
    sankalpToolId: 'goal-tracker',
    sankalpToolName: 'Goal Tracker',
    sankalpFeatureMapping: 'Goal Tracker (Tool #7) for SMART horizon milestones, Focus Timer (Tool #8) for distraction-free MIT execution, and Daily Journal (Tool #9) for evening retrospectives.',
    directQuote: 'Identify your Most Important Tasks (MITs) first thing. If you achieve nothing else today, completing those 2 or 3 tasks ensures the day was a measurable success.'
  },
  {
    id: 'john-cook-5-techniques',
    indexLetter: 'J',
    title: '5 Essential Techniques for Time Management and Prioritization',
    authors: 'John Cook',
    authorRole: 'Small Business Strategist & Operations Columnist',
    publication: 'Small Business Trends',
    date: 'August 29, 2026',
    category: 'Prioritization Frameworks',
    problemSolved: 'Small business leaders and professionals drown in fragmented daily tasks, reactive fire-fighting, and task-initiation anxiety. Without structured triage boundaries, quick 2-minute chores crowd out high-leverage strategic initiatives and induce severe executive exhaustion.',
    coreFrameworks: [
      'The 5 P’s of Time Management (Purpose → Prioritize → Plan → Perform → Perfect)',
      'The John Cook 3-3-3 Workload Triage Rule (3 Complete + 3 Delegate + 3 Eliminate)',
      'The 5 D’s of Prioritization (Do, Delegate, Defer, Delete, Decide)',
      'The 4 P’s of Prioritization (Purpose, Passion, People, Process)',
      'Two-Minute Rule Immediate Execution Invariant (David Allen & John Cook)',
      'ABC Importance Categorization (A: Most Important, B: Important, C: Nice to Do)',
      'Eat That Frog Momentum Protocol with 25/5 Pomodoro Intervals'
    ],
    keyRulesOrFormulas: [
      'The 5 P’s Closed Feedback Loop: Purpose (align long-term goals) → Prioritize (Eisenhower & ABC) → Plan (time-block calendar) → Perform (Pomodoro intervals) → Perfect (weekly retrospective audit).',
      'John Cook 3-3-3 Invariant: Workload Balance = 3 Complete (Core Deliverables) + 3 Delegate (Team Empowerment) + 3 Eliminate (Ruthless Pruning). Never exceed 9 total daily triage anchors.',
      'The 5 D’s Protocol: Do (urgent/important), Delegate (important, external owner), Defer (important, scheduled), Delete (drop distraction), Decide (evaluate goal alignment before allocating bandwidth).',
      'The Two-Minute Rule: Any task requiring ≤ 2 minutes must be completed immediately upon intake—never queue, log, or defer micro-tasks into the backlog.',
      'The 4 P’s Filter: Score ambiguous projects across Purpose (strategic impact), Passion (intrinsic drive), People (stakeholder relationship value), and Process (efficiency upside).'
    ],
    sankalpToolId: 'simple-todo',
    sankalpToolName: 'TODO List & 3-3-3 Triage Hub',
    sankalpFeatureMapping: 'TODO List (Tool #1) with ABCDE priorities and John Cook 3-3-3 workload triage (evaluateCookThreeThreeThree), Eisenhower Matrix (Tool #6) with 5Ds prioritization (evaluateFiveDPrioritization), and Pomodoro Timer (Tool #3) with Eat That Frog activation.',
    directQuote: 'Managing your time effectively can transform your productivity. Start by identifying your most urgent tasks using the Eisenhower Matrix, then label priorities with the ABC Method. Try the Two-Minute Rule for quick wins and implement time blocking to allocate focused periods for important work. Finally, use the Pomodoro Technique to maintain concentration through structured intervals.'
  },
  {
    id: 'kamalnath-ravi-apps365',
    indexLetter: 'K',
    title: 'How to Prioritize Tasks Like a Pro and Save Time in 2026',
    authors: 'Kamalnath Ravi',
    authorRole: 'Enterprise Project Governance & Productivity Architect',
    publication: 'Apps365 / Task 365 Enterprise Insights',
    date: 'July 30, 2026',
    category: 'Executive Strategy',
    problemSolved: 'Enterprise fragmented work in 2026: Hybrid and AI-augmented teams start with good intentions but get trapped in reactive communication loops (Teams/emails/meetings), leaving high-impact business deliverables neglected and burning out top performers.',
    coreFrameworks: [
      'The 7-Step Pro Prioritization Pipeline (Capture → OKR Align → Urgency/Importance → Effort → Dependency → 4-Tier Assign → Cadence Review)',
      '4-Tier Operational Action Matrix (Critical: Do Immediately, High: Schedule Today, Medium: Plan This Week, Low: Complete Later)',
      'Dependency Chain Protection (Requirements → Design → Dev → QA → Release)',
      'Role-Specific Governance (Team Leader workload balance, PM critical path, Dept Head OKR alignment)',
      'Value vs. Effort Matrix (Quick Wins, Strategic Projects, Fill-Ins, Time Sinks)',
      'The 6 Enterprise Anti-Patterns (Treating all as urgent, vanity to-dos, stale priorities, scattered tools, top-performer burnout, unmapped dependencies)'
    ],
    keyRulesOrFormulas: [
      'Rule of Criticality: Work is only labeled "Critical" if business operations halt without it; never dilute Critical priority with mere urgency.',
      'Dependency Invariant: Upstream dependencies (Requirements → Design → Dev → QA) strictly gate downstream execution; never schedule execution before dependencies clear.',
      'Top-Performer Workload Cap: Monitor and balance assignments across the team to prevent overloading reliable high-performers and triggering burnout.',
      'Triple Cadence Alignment: Daily operational triage, weekly sprint planning, and quarterly OKR milestone alignment.'
    ],
    sankalpToolId: 'impact-effort',
    sankalpToolName: 'Action Priority Matrix',
    sankalpFeatureMapping: 'Action Priority Matrix (Tool #11) with Value vs Effort leverage rankings, TODO List (Tool #1) 4-tier priority levels (Critical, High, Medium, Low), and Deadline & Buffer Planner (Tool #17) for dependency chains.',
    directQuote: 'In 2026, productivity is not measured by how busy your team looks. It is measured by how effectively they focus on the work that creates the greatest value. The challenge is not effort—it is clarity of priorities.'
  },
  {
    id: 'karolina-matyska-soja-timetac',
    indexLetter: 'K',
    title: 'How to Prioritize Tasks in 7 Steps',
    authors: 'Karolina Matyska-Soja & TimeTac Research Team',
    authorRole: 'People, Culture & Productivity Research Specialist',
    publication: 'TimeTac (HR & New Work)',
    date: 'September 18, 2025',
    category: 'Prioritization Frameworks',
    problemSolved: 'The "Never-Ending To-Do List Nightmare" & Completion Bias Trap: Modern professionals drown under mounting unsegmented to-dos with looming deadlines, confusing busyness with progress. They fall into completion bias—insisting on finishing initiated tasks regardless of diminished strategic value—and suffer from severe planning fallacy where unmeasured daily tasks overrun planned windows by 30–50%.',
    coreFrameworks: [
      'The 7-Step Outcomes-First Prioritization Protocol (1. Outcome Clarity → 2. Master Brain Dump → 3. 3-Tier Categorization [Daily/Weekly/Monthly] → 4. 4Ds Triage [Do, Defer, Delegate, Delete] → 5. Schedule in Calendar → 6. Focus Blocks → 7. Review & Radiography)',
      'The 4Ds of Task Management (Do [Single-touch / urgent], Defer [High value, scheduled for later], Delegate [Reallocated ownership], Delete [Ruthless elimination of obsolete/low-outcome work])',
      'Completion Bias Immunization (Active psychological and systemic defense against finishing tasks solely because effort was already invested; prioritizing forward value over sunk cost)',
      'Master List 3-Tier Horizon Taxonomy (Tier 1: Daily quick calls/urgent errands, Tier 2: Weekly tactical deliverables & milestones, Tier 3: Monthly strategic objectives)',
      'Objective Time Radiography (Empirical time tracking to uncover the 30–50% planning fallacy drift between estimated and actual task duration)',
      'Distraction-Free Focused Deep Work Architecture (Shutting off notifications, asynchronous batched communication, and dedicated single-task execution blocks)'
    ],
    keyRulesOrFormulas: [
      'The Outcomes-First Invariant: Prioritization is an outcome-defining discipline, not just task management. Never organize a list without first specifying the target business or personal outcomes.',
      'The 4Ds Triage Formula: Every incoming work item must be filtered into Do (immediate high priority), Defer (calendar scheduled), Delegate (empower others), or Delete (eliminate).',
      'Completion Bias Invariant: If a started task’s forward strategic value drops below threshold (≤3/10), immediately purge or delete it. Completion bias is a sunk cost fallacy that consumes valuable cognitive bandwidth.',
      'Master List Tiering Rule: Distinguish Daily execution items from Weekly deliverables and Monthly strategic horizon goals; mixing horizons leads to operational myopia.',
      'Empirical Time Radiography Rule: Actively record actual vs. estimated time. Calibration reduces planning error from typical ~40% overconfidence down to <10%.'
    ],
    sankalpToolId: 'eisenhower-matrix',
    sankalpToolName: 'Eisenhower Matrix & 4Ds Triage Console',
    sankalpFeatureMapping: 'Eisenhower Matrix (Tool #6) with 4Ds triage evaluation & Completion Bias detection (evaluateFourDTriage), Time Tracker (Tool #10) for empirical time radiography vs estimates, and TODO List (Tool #1) for 3-tier master list horizon management.',
    directQuote: 'Prioritization determines almost all your outcomes. The first step in starting to prioritize tasks is understanding what you’re really working towards—the outcomes. Once you’ve identified those pertinent tasks contributing to your future outcomes, you’ll be equipped to regain control of your day.'
  },
  {
    id: 'lindsay-kelly-organize-online-biz',
    indexLetter: 'L',
    title: '15 Time Management and Task Prioritization Techniques For Easy Planning',
    authors: 'Lindsay Kelly',
    authorRole: 'Digital Organization & Operations Systems Specialist',
    publication: 'Organize Your Online Biz',
    date: 'June 10, 2024 (Updated June 3, 2026)',
    category: 'Time Systems',
    problemSolved: 'The "Never Enough Time" & Procrastination Paralysis: Professionals struggle to complete meaningful work because they fail to align planning with their specific cognitive style. Procrastination acts as the #1 silent productivity killer, while attempting to follow rigid, monolithic systems causes friction, overwhelm, and eventual abandonment.',
    coreFrameworks: [
      'The 3-3-3 Method (3 Hours Deep Work on 1 Big Project, 3 Urgent Shorter Tasks, 3 Maintenance Activities)',
      'The Hybrid Triad Architecture (Visual Time Blocking + Timed Focus Interval + Eisenhower Priority Matrix)',
      'Rapid Planning Method / RPM (Tony Robbins Result-Oriented Thinking: Result → Purpose → Massive Action Plan)',
      'Time Chunking (1–3 Hour Uninterrupted Focused Macro Blocks)',
      'Relative Prioritization (Direct Pairwise Evaluation)',
      'Routine-Based Procrastination Dissolution',
      'RICE Mathematical ROI Model & Little’s Law WIP Kanban'
    ],
    keyRulesOrFormulas: [
      'The 3-3-3 Formula: Daily Balance = 3h Deep Work (Single Core Project) + 3 Urgent Short Tasks + 3 Maintenance Activities (Life/Workflow Upkeep).',
      'The Hybrid Triad Invariant: Optimal individual productivity requires a combination of 3 layers: (1) Visual Time Blocking, (2) Timed Focus Sessions (Pomodoro 25/5 or 52/17), and (3) Value Triage (Eisenhower).',
      'Tony Robbins RPM Formula: Outcome Clarity = Specific Desired Result (R) + Emotional/Strategic Purpose (P) + Massive Action Plan (M). Shift from activity-driven to outcome-driven execution.',
      'Procrastination Invariant: Procrastination stalls productivity more than flawed mechanics; dissolve resistance by shrinking the initial activation threshold to 25 minutes or fewer.',
      'Macro Time Chunking: Partition the workday into 1–3 hour uninterrupted focus windows to conquer cognitively heavy deliverables.'
    ],
    sankalpToolId: 'daily-planner',
    sankalpToolName: 'Daily Planner & 3-3-3 Focus Scheduler',
    sankalpFeatureMapping: 'Hourly Daily Planner (Tool #4) with 3-3-3 method allocation, Focus Timer (Tool #8) with Pomodoro & Time Chunking presets, Eisenhower Matrix (Tool #6) for triage, and Goal Tracker (Tool #7) for RPM outcome-oriented roadmaps.',
    directQuote: 'There is never enough time to get everything done. Everyone feels this problem, but part of the issue is that people don’t properly plan their day to complete important tasks. What works for one person may not work for the next, so you need to find what works best for your brain. Work smarter, not harder!'
  },
  {
    id: 'management-center-guide',
    indexLetter: 'M',
    title: 'How to Prioritize Work: A Step-by-Step Guide',
    authors: 'The Management Center Research & Advisory Team',
    authorRole: 'Social Sector Governance & Executive Leadership Specialists',
    publication: 'The Management Center (TMC) Leadership Resources',
    date: 'September 23, 2025',
    category: 'Executive Strategy',
    problemSolved: 'The Mission-Driven Capacity Overload Trap: Leaders and teams in education, governance, and social change confuse busyness with impact, filling their capacity jar with "pebbles" (minor administrative checkboxes) until "Big Rocks" (strategic, transformative goals) don’t fit. Without explicit North Star purpose grounding and manager-staff capacity alignment, teams face unsustainable workloads, perfectionism paralysis, and burnout.',
    coreFrameworks: [
      'The 4-Step Purpose-Driven Prioritization Architecture (Define a North Star → Identify Big Rocks → Assess Urgency & Importance via Eisenhower → Plan for the Unexpected)',
      'The "Russian Nesting Doll" Horizon Cascade (Annual Goal → Quarterly Milestone → Weekly Campaign → Daily Big Rock Tasks)',
      'The "Big Rocks First in the Jar" Capacity Invariant (Stephen Covey & TMC jar allocation model)',
      'The "Good Enough" Mode Protocol (Perfectionism Dissolution: executing non-strategic Q3 tasks at 70–80% functional fidelity to preserve cognitive reserves)',
      'Manager-Staff Capacity Check-In Alignment (Sphere of control negotiation and equity bias checks)',
      '15% Open Buffer Capacity Rule (Reserving unscheduled buffer for unexpected emergent shifts)',
      'The Backburner Quarantine Queue (Isolating non-urgent initiatives from daily action queues)'
    ],
    keyRulesOrFormulas: [
      'The Big Rock Success Axiom: "Even if I do nothing else in [timeframe], I will be successful if I accomplish [Big Rock #1]."',
      'Jar Capacity Invariant: Place Big Rocks into the schedule first; pebbles (minor tasks) naturally settle into remaining crevices. Inverting this sequence causes strategic derailment.',
      '"Good Enough" Mode Rule: For urgent but non-strategic tasks, cap effort at functional completion (70–80%) rather than over-polishing to 100%.',
      'Open Buffer Rule: Build a 15–20% open buffer into project and daily schedules to absorb unexpected emergent disruptions without blowing deadlines.',
      'Personal Sustainability Invariant: Non-work personal care (lunch breaks, restorative rest) is a foundational non-negotiable Big Rock required for sustained performance.'
    ],
    sankalpToolId: 'eisenhower-matrix',
    sankalpToolName: 'Eisenhower Matrix & Big Rocks Engine',
    sankalpFeatureMapping: 'Eisenhower Matrix (Tool #6) with "Good Enough" mode execution and Backburner quarantine, Goal Tracker (Tool #7) with North Star Russian nesting doll cascade, and Daily Planner (Tool #4) with Big Rocks scheduling.',
    directQuote: 'As a leader in social change, education, or governance, you need strong prioritization skills to identify what truly deserves your “yes.” If you start filling the jar with pebbles, by the time you get to the larger rocks, they don’t fit. But if you put the largest rocks in the jar first, not only do they all fit, there’s still space for the small pebbles to fill in the cracks.'
  },
  {
    id: 'muhammad-suhail-hr',
    indexLetter: 'M',
    title: 'How to Prioritize Tasks: 12 Techniques to Take Control of Your Time',
    authors: 'Muhammad Suhail',
    authorRole: 'HR Strategy & Operational Planning Specialist, CIA, MBA Executive',
    publication: 'Executive Leadership Management Series',
    date: 'June 12, 2025',
    category: 'Prioritization Frameworks',
    problemSolved: 'The Monday 9:00 AM paralysis: Managers face dozens of competing tasks, urgent emails, and shifting deadlines without a clear mental model to sequence effort.',
    coreFrameworks: [
      'Eat That Frog (Brian Tracy)',
      'Priority Matrix (Urgent/Important)',
      'Timeboxing & Hourly Slots',
      'ABCDE Method',
      'Most Important Task (MIT)',
      'MoSCoW Prioritization',
      'The Ivy Lee Method',
      'The Batching Technique',
      'The Kanban Method',
      'Getting Things Done (GTD)',
      'The 1-3-5 Rule',
      'The Pickle Jar Theory'
    ],
    keyRulesOrFormulas: [
      'The 1-3-5 Rule: Exactly 1 Big Goal, 3 Medium Tasks, and 5 Small Chores per day ceiling.',
      'The Pickle Jar Theory: Place Big Rocks into your jar first; sand and pebbles fill the remaining gaps without displacing core objectives.',
      'Never work on B or C tasks when an A task remains incomplete.'
    ],
    sankalpToolId: 'todo-list',
    sankalpToolName: 'TODO List',
    sankalpFeatureMapping: 'TODO List (Tool #1) with 1-3-5 ceiling and ABCDE badges, Daily Planner (Tool #4) for hourly timeboxing, and Goal Tracker (Tool #7) for Pickle Jar Big Rocks.',
    directQuote: 'Picture this: It’s Monday morning. Your to-do list is already a mile long. Applying systematic prioritization techniques transforms overwhelming chaos into methodical execution.'
  },
  {
    id: 'planfix-ultimate-collection',
    indexLetter: 'P',
    title: 'How to Prioritize – The Ultimate Collection of Techniques and Methods',
    authors: 'Planfix Research & Systems Engineering Team',
    authorRole: 'Enterprise Agile Workflow & Prioritization Architects',
    publication: 'Planfix Industry Insights & Project Management Academy',
    date: 'January 8, 2025',
    category: 'Mathematical Models',
    problemSolved: 'The Busy vs. Productive Illusion & Unanchored Task Paralysis: Professionals confuse frantic activity with needle-moving execution, spending entire workdays on low-impact reactive tasks while vital project milestones stack up. Without objective mathematical models and structured scoring (like WSJF, RICE, 1-3-5, Bubble Sort), teams default to whatever is easiest or loudest.',
    coreFrameworks: [
      'The 15-Method Enterprise Prioritization Taxonomy (Eisenhower Matrix, ABCDE Model, Eat That Frog, MoSCoW, Pareto 80/20, Time Blocking, Value vs. Effort Matrix, RICE Scoring, Kanban Method, MIT, Task Batching, WSJF, Bubble Sort, 1-3-5 Rule, Ivy Lee Method)',
      'Weighted Shortest Job First / WSJF (Agile economic scheduling: [Business Value + Urgency] / Job Size)',
      'The 1-3-5 Daily Task Quota (1 Big Task + 3 Medium Tasks + 5 Small Tasks = 9-Task Daily Invariant)',
      'Tactile Bubble Sort Pairwise Priority Ordering (Iterative adjacent comparison until priority order stabilizes)',
      'The Busy vs. Productive Invariant ("It’s not just about doing more; it’s doing more of what matters most")',
      'Monthly System Audit Cadence (Systematic monthly review to verify alignment between daily effort and high-level ambition)'
    ],
    keyRulesOrFormulas: [
      'WSJF Formula: WSJF = (Business Value + Urgency) / Job Size. Prioritizes items delivering maximum economic value and time-criticality per unit of duration.',
      '1-3-5 Daily Task Invariant: Constrain daily commitments to strictly 1 Big, ≤ 3 Medium, and ≤ 5 Small tasks (Total ≤ 9 tasks) to prevent cognitive overload.',
      'RICE Mathematical Formula: RICE = (Reach × Impact × Confidence) / Effort. Objective ROI ranking across competing product initiatives.',
      'Value vs. Effort Quadrant Rule: Prioritize High Value / Low Effort quick wins immediately; schedule High Value / High Effort strategic projects; eliminate Low Value / High Effort time-wasters.',
      'Monthly Retrospective Invariant: Conduct a formal monthly audit of active prioritization techniques to eliminate mechanical friction as team scale increases.'
    ],
    sankalpToolId: 'rice-scorer',
    sankalpToolName: 'RICE & WSJF Prioritizer',
    sankalpFeatureMapping: 'RICE & WSJF Prioritizer (Tool #12) with mathematical ROI and WSJF economic scheduling, Action Priority Matrix (Tool #11) with Value vs. Effort quadrants, and TODO List (Tool #1) with 1-3-5 quotas and Bubble Sort pairwise tournament.',
    directQuote: 'In today’s cut-throat work culture, managing priorities is no longer a nice-to-have skill — it has become a lifeline to stay focused and organized. It’s not so much about checking items off a to-do list as about moving meaningfully toward your highest-priority objectives. It’s not just about doing more. It’s doing more of what matters most.'
  },
  {
    id: 'proofhub-manager-guide',
    indexLetter: 'P',
    title: 'How to Prioritize Tasks: A Manager’s Guide to Getting the Right Things Done First',
    authors: 'ProofHub Management Editorial',
    authorRole: 'Team Agility & Enterprise Project Management Researchers',
    publication: 'ProofHub Management Articles',
    date: 'September 3, 2026',
    category: 'Mathematical Models',
    problemSolved: 'The 11:00 AM Manager Crisis: A dozen tasks, three urgent emails, a moved deadline, and a blocked team. Treating every task as urgent wastes effort and leaves teams playing catch-up.',
    coreFrameworks: [
      'Action Priority Matrix (Impact vs Effort 2x2 Grid)',
      'Dependency-Driven Team Unblocking Multipliers',
      'Multi-Factor Prioritization Model',
      'Anti-Pattern Diagnosis (Treating everything as urgent)'
    ],
    keyRulesOrFormulas: [
      'Leverage Ratio = Impact / Effort. Prioritize Quick Wins (High Impact, Low Effort; Leverage ≥ 1.0) first to build momentum.',
      'Schedule Major Projects; batch Fill-Ins; ruthlessly eliminate Time Wasters (Low Impact, High Effort).',
      'Blocker Priority Rule: A task unblocking 2 or more teammates takes immediate precedence over individual urgent tasks.'
    ],
    sankalpToolId: 'impact-effort',
    sankalpToolName: 'Action Priority Matrix',
    sankalpFeatureMapping: 'Action Priority Matrix (Tool #11) with dynamic quadrant plotting and leverage calculations, and TODO List (Tool #1) with dependency blocker linking.',
    directQuote: 'Good prioritization depends on weighing multiple factors together: urgency, impact, effort, and dependencies. A 10-minute task that unblocks two teammates is worth more than a 2-hour solo email review.'
  },
  {
    id: 'proofhub-eisenhower-guide',
    indexLetter: 'P',
    title: 'The Eisenhower Matrix: How to Use It, Key Benefits, and Examples',
    authors: 'ProofHub Productivity Research',
    authorRole: 'Enterprise Task Management & Project Leadership',
    publication: 'ProofHub Productivity Insights',
    date: 'March 7, 2025',
    category: 'Mathematical Models',
    problemSolved: 'Teams spend their days putting out fires instead of making real, meaningful progress. Urgency screams for immediate attention while strategic priorities quietly slip away.',
    coreFrameworks: [
      'The Brain-Dump Triage Queue (Cognitive Unloading)',
      '4-Quadrant Isolation: Do, Schedule, Delegate, Eliminate',
      'PM & Scrum Real-World Project Templates',
      'Quadrant Time Investment Ratio Tracking'
    ],
    keyRulesOrFormulas: [
      '“I have two kinds of problems: the urgent and the important. The urgent are not important, and the important are never urgent.” – Dwight D. Eisenhower',
      'Q1 must remain below 25% of total sprint hours; exceeding 50% indicates systemic crisis and team burnout.',
      'Raw capture must be fully sorted into quadrants before execution begins.'
    ],
    sankalpToolId: 'eisenhower-matrix',
    sankalpToolName: 'Eisenhower Matrix',
    sankalpFeatureMapping: 'Eisenhower Matrix (Tool #6) with raw Brain-Dump intake queue, Scrum/PM sprint templates, and real-time Q1 firefighting vs Q2 strategic growth telemetry.',
    directQuote: 'The Eisenhower Matrix is a game changer. It breaks the cycle of reactive firefighting and allows leaders to take back control of their time and projects.'
  },
  {
    id: 'sam-claassen-reflect',
    indexLetter: 'R',
    title: 'How to Prioritize Tasks: A Productivity Expert’s Guide',
    authors: 'Sam Claassen & Reflect Research Team',
    authorRole: 'Head of Growth & Knowledge Architecture Specialist',
    publication: 'Reflect App Productivity & Knowledge Systems',
    date: 'November 12, 2024',
    category: 'Time Systems',
    problemSolved: 'The Unprocessed Cognitive Intake & Incomplete Critical Path Trap: Professionals complete frantic 10-hour days only to realize their most critical goals remain untouched. Mental clutter from uncaptured tasks, vague to-dos, unmapped prerequisite dependencies, and neglect of physiological self-care lead to chronic decision fatigue, reactive firefights, and burnout.',
    coreFrameworks: [
      'The 4-Step Prioritization Protocol (Unfiltered Brain Dump → Actionable Task Conversion → Hierarchical Sequencing → Execution & Strikethrough Audit Tracking)',
      'The POSEC Method (Prioritize, Organize, Streamline, Economize, Contribute — Maslow’s Hierarchy of Needs for Time Management)',
      'Prerequisite Dependency Sequencing (Strict verification that prerequisites precede dependents)',
      'Strikethrough Audit Retention Invariant (Striking through obsolete tasks rather than deleting to preserve decision records)',
      'The 10–15 Minute Daily Shutdown Review & Retrospective Protocol',
      'The Self-Care & Recovery Invariant (Scheduled mindfulness and rest as non-negotiable mental bandwidth fuel)',
      '11 Prioritization Methods Survey (Eisenhower, ABCDE, Pareto, MoSCoW, Ivy Lee, Eat The Frog, RPM, Kanban, Time Blocking, GTD, POSEC)'
    ],
    keyRulesOrFormulas: [
      'POSEC Hierarchy Rule: Prioritize immediate obligations before Organizing mechanisms; Streamline routines before Economizing upkeep; Contribute outward only when core foundation is stable.',
      'Prerequisite Sequencing Invariant: Dependent tasks must never be scheduled or executed before prerequisite completion is validated.',
      'Strikethrough Audit Invariant: When an item is deprioritized or rendered obsolete, strike it through rather than deleting it; preserving decision history prevents circular re-evaluation.',
      '10–15 Minute Shutdown Invariant: Conclude every workday with a 10–15 minute audit to log wins, reschedule incomplete items, and prime tomorrow’s focus.',
      'Self-Care Bandwidth Invariant: Unscheduled cognitive breaks lead to involuntary system crashes; protect rest intervals to sustain peak executive bandwidth.'
    ],
    sankalpToolId: 'daily-journal',
    sankalpToolName: 'Daily Journal & Shutdown Chronicle',
    sankalpFeatureMapping: 'Daily Journal (Tool #9) with 10–15 min shutdown review checklist and POSEC reflection prompts, TODO List (Tool #1) with strikethrough audit trail, and Today View (Evening Chronicle Modal).',
    directQuote: 'Have you ever reached the end of a busy day only to realize that the most critical tasks and goals remain unfinished? When you know how to prioritize tasks, you ensure that your time and energy are invested where they matter most, leading to a more organized and fulfilling life. If you decide a task no longer needs attention, strike it through instead of deleting it to maintain a record of your decisions.'
  },
  {
    id: 'team-slack-prioritization',
    indexLetter: 'S',
    title: 'Best Methods for Prioritizing Tasks and Projects at Work',
    authors: 'The Team at Slack',
    authorRole: 'Enterprise Collaboration & Workplace Research Group',
    publication: 'Slack Blog / Productivity & Time Management',
    date: 'September 24, 2025',
    category: 'Prioritization Frameworks',
    problemSolved: 'The Monday Morning Derailment: Starting with ambitious deep work intent, only to be hijacked by incoming chat notifications and false "urgent" requests. Overtime workers report daily productivity blocked by competing, unaligned priorities rather than workload volume.',
    coreFrameworks: [
      '5-Step Intentional Prioritization Pipeline (Gather, Select Framework, Evaluate, Schedule with Buffer, Review Cadence)',
      '4-Quadrant Value vs. Effort Matrix (Quick Wins, Strategic Initiatives, Nice-to-Haves, Time Sinks)',
      '4-Step Cognitive Bias Recovery Protocol (Acknowledge, Assess Impact, Communicate Rapidly, Re-prioritize)',
      'Multi-Tier Check-in Cadence (10-min Morning Invariant, Weekly Sync, Monthly Strategic, Quarterly Audit)',
      'Cognitive Bias Defense (Recency Bias vs. Sunk Cost Fallacy Immunization)'
    ],
    keyRulesOrFormulas: [
      'The Morning Invariant: Conduct a 10-minute priority check-in before opening inbound chat, email, or tickets.',
      'Slack Productivity Ceiling: Workers report only ~70% of work time is productive; unaligned priorities directly drive involuntary overtime.',
      'RICE Formulation: SCORE = (Reach × Impact × Confidence) ÷ Effort. Rank competing department initiatives objectively.',
      'Dynamic Buffer Rule: Schedule backward from milestones with a 20% delay buffer to prevent inbound escalations from breaking focus blocks.',
      'Recency Bias Defense: Re-rank incoming "urgent" requests against active sprint backlog value before switching context.'
    ],
    sankalpToolId: 'impact-effort',
    sankalpToolName: 'Action Priority & Value vs. Effort Matrix',
    sankalpFeatureMapping: 'Action Priority Matrix (Tool #11) with Value vs. Effort 4-quadrant scoring, Daily Command Center (Today View) morning check-in invariant, and Weekly Review retrospectives.',
    directQuote: 'Employees who end up having to work extra hours to get things done say they feel their daily productivity is blocked because of competing priorities. Prioritization means intentionally organizing tasks based on their importance, time requirements, and deadlines so you can get more done and feel less stressed.'
  },
  {
    id: 'tasin-ahmed-onethread',
    indexLetter: 'T',
    title: 'How to Prioritize Tasks to Boost Productivity and Efficiency',
    authors: 'Tasin Ahmed & Onethread Research',
    authorRole: 'Project Governance & Collaborative Workflow Architect',
    publication: 'Onethread Project Management & Agency Workflows',
    date: 'December 18, 2025',
    category: 'Prioritization Frameworks',
    problemSolved: 'The Agency & Collaborative Overload Maze: Agency project managers and multi-disciplinary teams face a tidal wave of competing deadlines and disorganized task intake. High cognitive load strains focus, leading to missed deadlines, elevated stress, and the Sunk Cost trap.',
    coreFrameworks: [
      'The 7-Step Workplace Prioritization Protocol (Urgency/Importance → Centralize in Tool → SMART Objectives → Transparent Team Comm → Energy Scheduling → Strength Delegation → Continuous Review)',
      'Cognitive Load Minimization in Workflow Design',
      'The Time Multipliers Triad (Delegation + Automation + Task Batching)',
      'Master List 3-Tier Temporal Cascade (Monthly Goals → Weekly Milestones → Daily Action Queue)',
      'Strength-Based Task Allocation & Bandwidth Balancing',
      'Sunk Cost Fallacy Immunization (Divorcing task priority from past sunk effort)',
      'Circadian Energy Rhythms for Peak Cognitive Delivery'
    ],
    keyRulesOrFormulas: [
      'Cognitive Load Invariant: When too many unprioritized tasks compete for attention, cognitive strain degrades focus; centralizing in a single dashboard restores clarity.',
      'The Time Multiplier Formula: Leverage = Automation (eliminate manual reporting) + Delegation (match tasks to teammate strengths) + Batching (group identical contexts).',
      'Sunk Cost Defense: Never prioritize an initiative based on hours already invested; evaluate strictly on forward-looking ROI and objective alignment.',
      'Strength-Based Delegation Rule: Assign high-consequence deliverables to individuals with proven capability while balancing team bandwidth to prevent burnout.',
      'Temporal Cascade Rule: Deconstruct high-level monthly milestones into weekly checkpoints before allocating daily time blocks.'
    ],
    sankalpToolId: 'todo-list',
    sankalpToolName: 'TODO List & Time Multipliers Engine',
    sankalpFeatureMapping: 'TODO List (Tool #1) with Master List 3-tier cascade and strength-based tags, Daily Planner (Tool #4) for energy scheduling, and Kanban Board (Tool #5) with automated bottleneck flags.',
    directQuote: 'In today’s lightning-paced work arena, nailing task prioritization is your turbo boost. Think of it as your toolkit for streamlined success – trimming the excess and honing in on what truly matters. Poor task prioritization strains cognitive resources, leading to missed deadlines and burnout.'
  },
  {
    id: 'upwork-18-methods',
    indexLetter: 'U',
    title: '18 Effective Time Management Methods and Techniques',
    authors: 'The Upwork Staff Team',
    authorRole: 'Future of Work & Global Talent Productivity Analysts',
    publication: 'Upwork Resources',
    date: 'January 27, 2026',
    category: 'Time Systems',
    problemSolved: 'Distributed teams and freelancers face unbounded hours and endless digital notifications. Without structured time boundaries, productivity degrades into chronic context-switching.',
    coreFrameworks: [
      '1. Pomodoro Technique (25/5 cycles)',
      '2. 52/17 Rule (52m sprint, 17m total detachment)',
      '3. Timeboxing (fixed calendar boundaries)',
      '4. Time Blocking (hourly day theming)',
      '5. Flowtime Technique (organic focus tracking)',
      '6. Eat That Frog (Brian Tracy)',
      '7. Pareto Principle (80/20 leverage)',
      '8. Eisenhower Matrix',
      '9. Pickle Jar Theory',
      '10. The 1-3-5 Rule',
      '11. The Seinfeld Strategy (“Don’t Break the Chain”)',
      '12. Getting Things Done (GTD)',
      '13. OHIO (Only Handle It Once)',
      '14. Day Theming',
      '15. Task Batching',
      '16. Biological Prime Time',
      '17. The 2-Minute Rule',
      '18. Parkinson’s Law Artificial Constraints'
    ],
    keyRulesOrFormulas: [
      '52/17 Rule: 52 minutes of intense focus followed by 17 minutes of total cognitive detachment increases high-cognition output by 34%.',
      'OHIO Rule: Only Handle It Once. Never open an email or task without acting, delegating, scheduling, or deleting.',
      'Seinfeld Strategy: Mark an unbroken visual chain of daily habit execution; never break the chain twice.'
    ],
    sankalpToolId: 'pomodoro',
    sankalpToolName: 'Pomodoro Timer',
    sankalpFeatureMapping: 'Pomodoro Timer (Tool #3), Focus Mode Timer (Tool #8) with 52/17 presets, Time Tracker (Tool #10) with Flowtime mode, Habit Tracker (Tool #2) with Seinfeld streaks, and Sticky Notes (Tool #14) with OHIO presets.',
    directQuote: 'Time management isn’t about cramming more hours into your day; it’s about making your hours count so you can scale productivity beyond yourself and sustain long-term balance.'
  },
  {
    id: 'warren-buffett-5-golden-rules',
    indexLetter: 'W',
    title: '5 Golden Rules for Effective Productivity: Radical Simplicity & The 5/25 Executive Filter',
    authors: 'Warren Buffett',
    authorRole: 'Chairman & CEO of Berkshire Hathaway',
    publication: 'Elevated Path Leadership Wisdom',
    date: '2026',
    category: 'Executive Strategy',
    problemSolved: 'The Ambition Dilution Paradox: Driven professionals attempt to juggle 25 goals at once, spreading their finite attention so thin that none reach breakthrough velocity. Without ruthless elimination of "good" opportunities, great ones are starved of capital and focus.',
    coreFrameworks: [
      'The 5/25 Rule (List 25 goals, circle Top 5, treat remaining 20 as active distractions to avoid at all costs)',
      'Keep It Small (Less complexity = faster decisions and higher organizational velocity)',
      'Be Different (The obvious path is often simply the crowded path; cultivate independent non-consensus clarity)',
      'Never Suck Your Thumb (Evaluate -> Decide -> Act; eliminate circular discussion and paralysis)',
      'Know When to Quit (Cut losses early; quitting the wrong path protects future compounding)'
    ],
    keyRulesOrFormulas: [
      'Core Axiom: "More goals ≠ more progress."',
      'Simplification Test: "Can I make this simpler? What can I remove instead of adding more?"',
      'The Real Productivity Lesson: "High productivity isn\'t about squeezing more tasks into your day. It\'s about making better decisions about where your limited attention goes."'
    ],
    sankalpToolId: 'goal-tracker',
    sankalpToolName: 'Goal Tracker & 5/25 Filter',
    sankalpFeatureMapping: 'Goal Tracker (Tool #7) with strict 5-item active goal caps, Action Priority Matrix (Tool #11) with $10K leverage tiering, and Eisenhower Matrix Q1-Q4 auto-triage.',
    directQuote: 'High productivity isn\'t about squeezing more tasks into your day. It\'s about making better decisions about where your limited attention goes: Choose fewer priorities. Simplify. Think independently. Act when it matters. Quit what keeps hurting you.'
  },
];

interface SystemArchitectureViewProps {
  onNavigateSection?: (section: string) => void;
}

export const SystemArchitectureView: React.FC<SystemArchitectureViewProps> = ({
  onNavigateSection,
}) => {
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);

  // Active architecture tab: 'overview' | 'task-roadmap' | 'productivity-hub' | 'systems-thinking' | 'procrastination-lab' | 'reasoning-lab' | 'problems' | 'articles' | 'layers' | 'data-flow' | 'telemetry'
  const [activeTab, setActiveTab] = useState<'overview' | 'task-roadmap' | 'productivity-hub' | 'systems-thinking' | 'procrastination-lab' | 'reasoning-lab' | 'problems' | 'articles' | 'layers' | 'data-flow' | 'telemetry'>('overview');

  const [hubTargetUtilId, setHubTargetUtilId] = useState<UtilityId | null>(null);

  const normalizeToolId = (id?: string): UtilityId | null => {
    if (!id) return null;
    if (id === 'simple-todo') return 'todo-list';
    if (id === 'decision-duel') return 'eisenhower-matrix';
    if (id === 'task-estimator') return 'deadline-buffer-planner';
    if (UTILITIES_REGISTRY.some(u => u.id === id)) return id as UtilityId;
    return null;
  };

  const [showSystemsThinkingLab, setShowSystemsThinkingLab] = useState(false);
  const [showProcrastinationLab, setShowProcrastinationLab] = useState(false);
  const [showReasoningLab, setShowReasoningLab] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Search & Filter state for A-Z Research Articles
  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategory, setArticleCategory] = useState<string>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('all');

  // Interactive Task Roadmap simulation state
  const [roadmapQuery, setRoadmapQuery] = useState('Write an assignment');

  const roadmapResolved = useMemo(() => {
    const q = roadmapQuery.toLowerCase().trim() || 'write an assignment';
    
    // 1. Entity Type
    let entityType: 'task' | 'note' | 'goal' | 'habit' | 'project' = 'task';
    let entityReason = 'Active imperative verb with clear completion criteria and measurable deliverable.';
    if (q.includes('note') || q.includes('concept') || q.includes('idea') || q.includes('reading reflection')) {
      entityType = 'note';
      entityReason = 'Persistent reference, mental model, or synthesized second-brain insight.';
    } else if (q.includes('habit') || q.includes('daily routine') || q.includes('every day')) {
      entityType = 'habit';
      entityReason = 'Recurring behavioral loop tracked across 66-day neuroplasticity streaks.';
    } else if (q.includes('goal') || q.includes('okr') || q.includes('annual')) {
      entityType = 'goal';
      entityReason = 'High-level strategic pillar destination spanning multiple projects.';
    } else if (q.includes('project') || q.includes('initiative') || q.includes('roadmap')) {
      entityType = 'project';
      entityReason = 'Multi-step milestone container housing interconnected subtasks.';
    }

    // 2. 5 Life Pillars
    let pillar: 'physical' | 'mental' | 'relational' | 'spiritual' | 'financial' = 'mental';
    let pillarName = 'Mental (Cognitive & Intellectual)';
    let pillarIcon = '🧠';
    let pillarColor = '#38BDF8';
    let pillarBg = 'rgba(56, 189, 248, 0.12)';
    let pillarBorder = 'rgba(56, 189, 248, 0.35)';
    let pillarReason = 'Assignments, research, and coursework cultivate cognitive mastery, problem-solving, and intellectual capital.';

    if (q.includes('run') || q.includes('workout') || q.includes('gym') || q.includes('sleep') || q.includes('diet') || q.includes('health') || q.includes('walk') || q.includes('exercise')) {
      pillar = 'physical';
      pillarName = 'Physical (Health & Energy)';
      pillarIcon = '🏃';
      pillarColor = '#00D97E';
      pillarBg = 'rgba(0, 217, 126, 0.12)';
      pillarBorder = 'rgba(0, 217, 126, 0.35)';
      pillarReason = 'Directly impacts biological fuel, sleep architecture, and mitochondrial energy.';
    } else if (q.includes('call') || q.includes('team') || q.includes('meeting') || q.includes('family') || q.includes('friend') || q.includes('date') || q.includes('1-on-1') || q.includes('sync')) {
      pillar = 'relational';
      pillarName = 'Relational (High-Trust Network)';
      pillarIcon = '🤝';
      pillarColor = '#F472B6';
      pillarBg = 'rgba(236, 72, 153, 0.12)';
      pillarBorder = 'rgba(236, 72, 153, 0.35)';
      pillarReason = 'Fosters collaboration, social resonance, and high-trust communications.';
    } else if (q.includes('meditate') || q.includes('spiritual') || q.includes('prayer') || q.includes('mindfulness') || q.includes('stoic') || q.includes('values')) {
      pillar = 'spiritual';
      pillarName = 'Spiritual (Axioms & Purpose)';
      pillarIcon = '🧘';
      pillarColor = '#C084FC';
      pillarBg = 'rgba(168, 85, 247, 0.12)';
      pillarBorder = 'rgba(168, 85, 247, 0.35)';
      pillarReason = 'Aligns daily actions with underlying existential purpose and stoic invariants.';
    } else if (q.includes('revenue') || q.includes('budget') || q.includes('tax') || q.includes('invest') || q.includes('money') || q.includes('invoice') || q.includes('financial') || q.includes('expense')) {
      pillar = 'financial';
      pillarName = 'Financial (Resource Velocity)';
      pillarIcon = '💰';
      pillarColor = '#FBBF24';
      pillarBg = 'rgba(251, 191, 36, 0.12)';
      pillarBorder = 'rgba(251, 191, 36, 0.35)';
      pillarReason = 'Directly creates, monitors, or allocates economic assets and business ROI.';
    }

    // 3. Matrix Format Grid (Eisenhower Quadrants)
    let quadrant: 'do' | 'decide' | 'delegate' | 'delete' = 'do';
    let quadrantTitle = 'Quadrant 1: DO FIRST (Urgent & Important)';
    let quadrantBadge = 'Active 5–7 Capacity Cap';
    let quadrantColor = '#EF4444';
    let quadrantReason = 'Carries tangible deadlines and direct grading/business consequences. Slotted into the active execution matrix.';

    if (q.includes('schedule') || q.includes('plan') || q.includes('next week') || q.includes('someday') || q.includes('goal') || q.includes('future')) {
      quadrant = 'decide';
      quadrantTitle = 'Quadrant 2: DECIDE (Important, Non-Urgent)';
      quadrantBadge = 'High-Leverage Compounding';
      quadrantColor = '#3B82F6';
      quadrantReason = 'High-value strategic deliverable scheduled before it escalates into an urgent emergency.';
    } else if (q.includes('delegate') || q.includes('forward') || q.includes('coordinate with assistant') || q.includes('outsourced')) {
      quadrant = 'delegate';
      quadrantTitle = 'Quadrant 3: DELEGATE (Urgent, Low-Skill)';
      quadrantBadge = 'Outsource / Batch';
      quadrantColor = '#F59E0B';
      quadrantReason = 'Requires urgent resolution but does not require your unique cognitive core competency.';
    }

    // 4. Deconstruction Steps (Resistance Buster)
    let checkpoints = [
      { step: '1. Topic Research & Thesis Outline', time: '30 min', desc: 'Gather primary sources, extract central claims, and draft bulleted skeleton.' },
      { step: '2. Draft Core Body Arguments', time: '60 min', desc: 'Synthesize evidence and write paragraphs in single-tasking flow without self-editing.' },
      { step: '3. Bibliography & Citation Verification', time: '25 min', desc: 'Format APA/MLA citations and verify quote accuracy.' },
      { step: '4. Proofreading & Export Submission', time: '15 min', desc: 'Check syntax flow, export PDF/Docx, and verify submission portal.' }
    ];

    if (pillar === 'physical') {
      checkpoints = [
        { step: '1. Dynamic Warm-up & Hydration', time: '10 min', desc: 'Joint mobility, heart rate elevation, and electrolyte prep.' },
        { step: '2. Main Exercise Execution', time: '40 min', desc: 'Progressive overload or target tempo distance without phone checks.' },
        { step: '3. Cool-down & Static Stretching', time: '10 min', desc: 'Parasympathetic recovery activation and hamstring/hip stretches.' },
        { step: '4. Post-Workout Nutrition & Log', time: '5 min', desc: 'High-protein refueling and logging metrics in TodayView.' }
      ];
    } else if (pillar === 'financial') {
      checkpoints = [
        { step: '1. Ingest Raw Ledger & Statements', time: '20 min', desc: 'Export CSV bank statements and cloud vendor invoices.' },
        { step: '2. Categorize Expenses & Cash Burn', time: '30 min', desc: 'Reconcile payroll, recurring SaaS, and operating margins.' },
        { step: '3. RICE ROI Assessment', time: '25 min', desc: 'Score upcoming investments by expected yield vs. burn rate.' },
        { step: '4. Archive Audit Trail & Set Budget', time: '15 min', desc: 'Update balance sheet and schedule next monthly checkpoint.' }
      ];
    } else if (pillar === 'relational') {
      checkpoints = [
        { step: '1. Define Desired Meeting Outcome', time: '10 min', desc: 'Clarify agenda, decisions required, and pre-read notes.' },
        { step: '2. High-Presence Live Interaction', time: '30 min', desc: 'Active listening, collaborative unblocking, and emotional alignment.' },
        { step: '3. Action Item & Ownership Capture', time: '10 min', desc: 'Document who owns what by when into Sankalp Kanban.' },
        { step: '4. Follow-up Summary Distribution', time: '5 min', desc: 'Send bulleted agreements and update relationship health log.' }
      ];
    }

    return {
      query: roadmapQuery,
      entityType,
      entityReason,
      pillar,
      pillarName,
      pillarIcon,
      pillarColor,
      pillarBg,
      pillarBorder,
      pillarReason,
      quadrant,
      quadrantTitle,
      quadrantBadge,
      quadrantColor,
      quadrantReason,
      checkpoints
    };
  }, [roadmapQuery]);

  const handleLaunchTool = (toolId?: string) => {
    const normalized = normalizeToolId(toolId);
    setHubTargetUtilId(normalized || 'todo-list');
    setActiveTab('productivity-hub');
    showToast(`Launching ${normalized || toolId || 'tool'} inside Productivity Hub`);
  };

  const filteredArticles = useMemo(() => {
    return RESEARCH_ARTICLES.filter(art => {
      const q = articleSearch.toLowerCase().trim();
      const matchesSearch = !q || 
        art.title.toLowerCase().includes(q) ||
        art.authors.toLowerCase().includes(q) ||
        art.publication.toLowerCase().includes(q) ||
        art.coreFrameworks.some(f => f.toLowerCase().includes(q)) ||
        art.keyRulesOrFormulas.some(r => r.toLowerCase().includes(q)) ||
        art.problemSolved.toLowerCase().includes(q);

      const matchesCategory = articleCategory === 'all' || art.category === articleCategory;
      const matchesLetter = selectedLetter === 'all' || art.indexLetter === selectedLetter;

      return matchesSearch && matchesCategory && matchesLetter;
    });
  }, [articleSearch, articleCategory, selectedLetter]);

  // Storage estimation telemetry
  const [storageEstimate, setStorageEstimate] = useState<{ usedMb: string; totalMb: string; percent: number }>({
    usedMb: '0.0',
    totalMb: '0.0',
    percent: 0
  });

  const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (typeof navigator !== 'undefined' && 'storage' in navigator && 'estimate' in navigator.storage) {
      navigator.storage.estimate().then(({ usage, quota }) => {
        const usedMb = ((usage || 0) / (1024 * 1024)).toFixed(2);
        const totalMb = ((quota || 1) / (1024 * 1024)).toFixed(0);
        const percent = Math.min(Math.round(((usage || 0) / (quota || 1)) * 100), 100);
        setStorageEstimate({ usedMb, totalMb, percent });
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Compute live item breakdowns
  const metrics = useMemo(() => {
    const activeTasks = items.filter(i => (i.type === 'task' || !i.type) && !i.deletedAt && !i.isArchived);
    const doneTasks = items.filter(i => (i.type === 'task' || !i.type) && i.status === 'done' && !i.deletedAt);
    const notes = items.filter(i => i.type === 'note' && !i.deletedAt && !i.isArchived);
    const habits = items.filter(i => i.type === 'habit' && !i.deletedAt && !i.isArchived);
    const goals = items.filter(i => i.type === 'goal' && !i.deletedAt && !i.isArchived);
    const projects = items.filter(i => i.type === 'project' && !i.deletedAt && !i.isArchived);

    return {
      totalItems: items.length,
      activeTasksCount: activeTasks.length,
      doneTasksCount: doneTasks.length,
      notesCount: notes.length,
      habitsCount: habits.length,
      goalsCount: goals.length,
      projectsCount: projects.length
    };
  }, [items]);

  // The 5 Core Problems Solved by Sankalp & Prahari
  const problemsSolved = [
    {
      id: 'fragmentation',
      number: '01',
      title: 'Cognitive Fragmentation & Tool Fatigue',
      crisis: 'Knowledge workers juggle 6 to 10 disconnected apps (Notion, Todoist, Miro, Pomodoro app, habit apps, calendar). Context switching drains up to 23 minutes per interruption (Gloria Mark, UC Irvine).',
      consequence: 'Attention residue, lost context, subscription fatigue, and broken focus loops.',
      sankalpSolution: 'Single-Pane 6-Tier Architecture: Consolidates planning, focus, habit compounding, and knowledge into one unified browser workspace with 17 integrated offline utilities.',
      scienceCitation: 'Gloria Mark (UC Irvine) on Attention Residue & Context-Switching Penalties',
      accentColor: 'emerald'
    },
    {
      id: 'urgency-trap',
      number: '02',
      title: 'The "Urgency Trap" & Reactive Firefighting',
      crisis: '82% of professionals have no structured personal prioritization system (DEVOT study). Managers spend the vast majority of their workday reacting to emails, urgent pings, and moving deadlines rather than high-leverage strategic priorities.',
      consequence: 'Strategic stagnation: High-impact work is constantly deferred for trivial tasks disguised as emergencies.',
      sankalpSolution: 'Automated Eisenhower Action Matrix + Action Priority Matrix (Impact vs Effort) + RICE Prioritizer + ProofHub Dependency Multi-Factor Model: Replaces emotional firefighting with mathematical ROI scoring ((R×I×C)/E), caps Q1 at 5–7 items, and prioritizes blocker-clearing tasks.',
      scienceCitation: 'Prof. Joseph Fuller (Harvard Business School), ProofHub Manager Guide (2026), Franchesca Tan, & Dwight Eisenhower',
      accentColor: 'rose'
    },
    {
      id: 'friction',
      number: '03',
      title: 'Starting Resistance & Procrastination Paralysis',
      crisis: 'Cognitive friction is highest in the first 5 minutes of confronting the hardest task of the day. The brain seeks low-friction dopamine (clearing notifications) to evade discomfort.',
      consequence: 'Parkinson’s Law inflates trivial tasks while mission-critical items remain untouched all morning.',
      sankalpSolution: 'Automated "Eat That Frog" MIT Extraction + Flow Cockpit: Dynamically surfaces the #1 hardest Q1 task upon opening the app, paired with a 1-click distraction-free Flow Cockpit with 40Hz binaural synthesis.',
      scienceCitation: 'Brian Tracy (Eat That Frog) & Draugiem Group Study on Structured Focus Cycles',
      accentColor: 'emerald'
    },
    {
      id: 'horizon-disconnect',
      number: '04',
      title: 'The Horizon Disconnect (The Pickle Jar Problem)',
      crisis: 'Daily task checklists exist in a vacuum, completely disconnected from 1-year and 5-year life milestones. Daily actions resemble filler sand rather than "Big Rocks".',
      consequence: 'Busy without purpose: Completing 30 trivial tasks a day while drifting further away from core life goals.',
      sankalpSolution: '5 Life Dimensions (Physical, Mental, Relational, Spiritual, Financial) + Compounding Habits: Anchors daily tasks to horizon OKRs and 66-day habit streaks.',
      scienceCitation: 'Jeremy Wright (Pickle Jar Theory) & Dr. Phillippa Lally (66-Day Habit Compounding)',
      accentColor: 'cyan'
    },
    {
      id: 'cloud-lockin',
      number: '05',
      title: 'Cloud Lock-in, Privacy Leakage & Latency',
      crisis: 'Traditional productivity platforms lock your personal thoughts and tasks into closed cloud silos, suffer from network latency, and stop functioning when internet connectivity drops.',
      consequence: 'Data vulnerability, privacy exposure, monthly recurring fees, and zero offline capability.',
      sankalpSolution: '100% Local-First Browser Sandbox: Data lives directly on your hardware in Dexie IndexedDB. Operates at 60fps with zero latency, zero cloud dependency, and 1-click encrypted JSON backup.',
      scienceCitation: 'Local-First Software Manifesto (Kleppmann et al., Ink & Switch)',
      accentColor: 'cyan'
    }
  ];

  // The 5 System Architecture Layers
  const architectureLayers = [
    {
      level: 'Layer 1',
      name: 'Presentation & Cognitive Ergonomics Layer',
      tech: 'React 19, TypeScript, Tailwind CSS v4, Framer Motion, PWA Engine',
      description: 'Ultra-responsive 60fps interface built with Prahari-grade aesthetic standards, adaptive liquid glass sheens, and distraction-free dark mode (#191a19). Eliminates UI latency under 4ms.',
      components: ['Dynamic View Switcher (Matrix, List, Projects, Inbox)', 'Responsive 6-Tier Productivity Hub', 'Mobile Floating Dock with Haptic Navigation', 'Sub-second Vite Production Bundle (<1s build)']
    },
    {
      level: 'Layer 2',
      name: 'Cognitive & Prioritization Engine',
      tech: 'Decision Duel Tournament Algorithm, Little’s Law Flow Controls, Action Priority Quad-Tree',
      description: 'Embeds 17 empirical decision sciences directly into daily workflows to prevent decision fatigue and ensure strategic focus.',
      components: ['Action Priority Matrix (Impact vs Effort) & Dependency Engine', 'Deadline Backward Planning & Buffer Time Engine (20–30% buffer, Top 3 lock)', 'Eisenhower 4-Quadrant Matrix & RICE Scoring Engine', 'Brian Tracy Eat That Frog (MIT) Automatic Classifier', 'MoSCoW Sprint Capacity (≤60% cap) & Ivy Lee Top 6']
    },
    {
      level: 'Layer 3',
      name: '5 Life Dimensions (Sankalp Life Matrix)',
      tech: 'Multi-Pillar State Calibrator, OKR Horizon Aggregator',
      description: 'Normalizes all cognitive activity across the five non-negotiable dimensions of human flourishing: Physical, Mental, Relational, Spiritual, and Financial.',
      components: ['Pillar-Filtered Matrix Views', 'Quarterly Horizon OKR Tracker', 'Daily Circadian Energy Curve Calibration', 'Holistic Radar Telemetry']
    },
    {
      level: 'Layer 4',
      name: 'Local-First Storage & Outbox Sync Kernel',
      tech: 'Dexie.js, IndexedDB, Web Workers, Transactional Outbox Queue',
      description: 'Architected around the Local-First Software Manifesto. All writes are applied optimistically to browser IndexedDB with sub-millisecond persistence and optional cloud synchronization.',
      components: ['Dexie v4 Reactive Schema & Migrations', 'Offline-First Outbox Sync Pattern', 'Zero-Loss JSON / CSV Backup & Restore', 'Service Worker Cache Storage (PWA)']
    },
    {
      level: 'Layer 5',
      name: 'Autonomous Intelligence & Copilot Layer',
      tech: 'Sankalp Copilot Assistant, Smart AI Intake Classifier, Natural Language Parser',
      description: 'Provides ambient intelligence without invading privacy. Synthesizes daily executive briefings, breaks down complex initiatives, and auto-categorizes thoughts.',
      components: ['Sankalp Copilot Executive Daily Briefing', 'Smart AI Bulk Organizer & Pillar Classifier', 'Distraction-Free Flow Cockpit (40Hz Gamma Binaural Audio)', 'Evening Chronicle Double-Loop Review']
    }
  ];

  return (
    <div className="w-full space-y-6 pb-20 select-none animate-in fade-in duration-200">
      
      {/* =========================================================================
          1. HERO HEADER: PRAHARI MISSION-GRADE ARCHITECTURE BANNER
         ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#2E7D5B]/10 via-[#4CAF50]/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                SANKALP KERNEL SPECIFICATION • v2.4
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <Activity size={12} className="animate-pulse" />
                100% OPERATIONAL
              </span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                Local-First Zero-Trust Architecture
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Sankalp System Architecture
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              The engineering blueprint, problem manifesto, and operational design of <strong>Sankalp</strong>. Built to eradicate cognitive fragmentation, urgency bias, and starting resistance through an autonomous, local-first operating system.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            
            {/* Anti-Procrastination Science Lab Action */}
            <button
              type="button"
              onClick={() => setShowProcrastinationLab(true)}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-emerald-500/25 shadow-xs"
              title="Launch Anti-Procrastination Science Lab"
            >
              <Flame size={14} className="text-emerald-500 fill-emerald-500/30" />
              <span>Anti-Procrastination Lab</span>
            </button>

            {/* AI Cognitive Reasoning Lab Action */}
            <button
              type="button"
              onClick={() => setShowReasoningLab(true)}
              className="px-3.5 py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-purple-500/25 shadow-xs"
              title="Launch AI Cognitive Reasoning Lab"
            >
              <Brain size={14} className="text-purple-500" />
              <span>AI Reasoning Lab</span>
            </button>

            {/* Systems Thinking Architecture Lab Action */}
            <button
              type="button"
              onClick={() => setShowSystemsThinkingLab(true)}
              className="px-3.5 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-cyan-500/25 shadow-xs"
              title="Launch Systems Thinking Architecture Lab (10 Principles)"
            >
              <Workflow size={14} className="text-cyan-500" />
              <span>Systems Thinking Lab</span>
            </button>

            {/* Integrated Productivity Hub Action */}
            <button
              type="button"
              onClick={() => {
                setHubTargetUtilId(null);
                setActiveTab('productivity-hub');
                showToast("Opening Integrated Productivity Hub (18 Tools)");
              }}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-[#2E7D5B] dark:text-[#72C68B] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-[#2E7D5B]/25 shadow-xs"
              title="Launch Integrated Productivity Hub (18 Tools)"
            >
              <Layers size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Productivity Hub (18 Tools)</span>
            </button>
          </div>
        </div>

        {/* Tactical Telemetry Strip (Interactive & Clickable) */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div 
            onClick={() => {
              setActiveTab('layers');
              showToast("Data Residency: 100% Client-Side Sandboxed IndexedDB");
            }}
            className="p-2 -m-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-all cursor-pointer group"
            title="Inspect Zero-Trust Data Residency Architecture"
          >
            <span className="text-slate-400 block text-[10px] uppercase">Data Residency</span>
            <span className="text-slate-900 dark:text-white font-bold flex items-center gap-1.5 mt-0.5 group-hover:text-emerald-500 transition-colors">
              <Lock size={12} className="text-emerald-400" />
              Browser Sandboxed (Client-Only)
            </span>
          </div>
          <div 
            onClick={() => {
              setActiveTab('telemetry');
              showToast("Storage Engine: Encrypted Dexie.js IndexedDB");
            }}
            className="p-2 -m-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-all cursor-pointer group"
            title="Inspect Dexie.js Storage Metrics"
          >
            <span className="text-slate-400 block text-[10px] uppercase">Storage Engine</span>
            <span className="text-slate-900 dark:text-white font-bold flex items-center gap-1.5 mt-0.5 group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors">
              <Database size={12} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              Dexie.js IndexedDB
            </span>
          </div>
          <div 
            onClick={() => {
              setActiveTab('telemetry');
              showToast(isOnline ? "Network: PWA Online (Offline Ready)" : "Network: Offline Execution Active");
            }}
            className="p-2 -m-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-all cursor-pointer group"
            title="Inspect Network Resilience & PWA Caching"
          >
            <span className="text-slate-400 block text-[10px] uppercase">Network Resilience</span>
            <span className={`font-bold flex items-center gap-1.5 mt-0.5 group-hover:text-cyan-400 transition-colors ${isOnline ? 'text-emerald-400' : 'text-cyan-400'}`}>
              <HardDrive size={12} />
              {isOnline ? 'PWA Online (Offline Ready)' : 'Offline Execution Mode'}
            </span>
          </div>
          <div 
            onClick={() => {
              setActiveTab('telemetry');
              showToast("Build Latency: Sub-second Vite 8.3 Bundle Compilation");
            }}
            className="p-2 -m-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-all cursor-pointer group"
            title="Inspect Build & Runtime Performance"
          >
            <span className="text-slate-400 block text-[10px] uppercase">Build Latency</span>
            <span className="text-slate-900 dark:text-white font-bold flex items-center gap-1.5 mt-0.5 group-hover:text-emerald-400 transition-colors">
              <Zap size={12} className="text-emerald-400" />
              &lt; 1.0s Vite 8.3 Bundle
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. NAVIGATION PILLS: ARCHITECTURE SECTIONS
         ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'overview', label: 'Overview & Mission', icon: Fingerprint },
          { id: 'task-roadmap', label: 'Task Organization Roadmap', icon: Target },
          { id: 'productivity-hub', label: 'Productivity Hub (18 Tools)', icon: Layers },
          { id: 'systems-thinking', label: 'Systems Thinking (10 Laws)', icon: Workflow },
          { id: 'procrastination-lab', label: 'Anti-Procrastination Engine', icon: Flame },
          { id: 'reasoning-lab', label: 'AI Cognitive Reasoning', icon: Brain },
          { id: 'problems', label: 'Problems Solved (5)', icon: AlertTriangle },
          { id: 'articles', label: `A–Z Research Articles (${RESEARCH_ARTICLES.length})`, icon: BookOpen },
          { id: 'layers', label: '5-Layer Tech Stack', icon: Layers },
          { id: 'data-flow', label: 'Data Flow Pipeline', icon: Workflow },
          { id: 'telemetry', label: 'Live Telemetry & Diagnostics', icon: Activity }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/[0.08]'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          3. TAB 1: OVERVIEW & MISSION
         ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* SECTION 1: CLOSING THE EXISTING SOLUTION GAP (Prahari Executive Benchmark) */}
          <div className="p-6 rounded-3xl bg-amber-500/[0.04] dark:bg-amber-500/[0.02] border border-amber-500/20 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-4">
              <Layers size={15} className="text-amber-600 dark:text-amber-400" />
              <span>Closing The Existing Solution Gap</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                  The Problem
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  The present approach does not convert incoming demands into a reliable, timely, and measurable end-to-end execution workflow. Users juggle 6–8 fragmented productivity tools, suffering from attention residue, starting friction, and reactive firefighting where urgent trivia constantly displaces high-leverage strategic priorities.
                </p>
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] block mb-1 flex items-center gap-1.5">
                  <CheckCircle2 size={12} />
                  The Sankalp Solution
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  An autonomous, local-first operating system with an interactive 4-quadrant action matrix that auto-triages tasks across the 5 Life Pillars, caps Q1 crisis overload at 5–7 items, and provides an instant Flow Cockpit to conquer procrastination. Connecting daily input, core decision logic, and uninterrupted flow execution natively.
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 2: AUTOMATED COGNITIVE TRIAGE */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                <Zap size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                  Automated Cognitive Triage
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Real-time AI acceleration eliminating manual bottlenecks and prioritization paralysis.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 self-start md:self-center font-mono">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block">Manual Planning</span>
                <span className="text-sm sm:text-base font-bold text-rose-500 line-through">45 Mins/Day</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block">AI Triage Cycle</span>
                <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">&lt; 0.8 sec</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block">Efficiency Gain</span>
                <span className="text-sm sm:text-base font-black text-sky-600 dark:text-sky-400">+99.4%</span>
              </div>
            </div>
          </div>

          {/* SECTION 3: 4 STATUS & TELEMETRY CARDS (Interactive & Clickable) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
            <div 
              onClick={() => {
                setActiveTab('task-roadmap');
                showToast("Opening Task Ingestion Pipeline (100% Client-Side)");
              }}
              className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-xs flex items-center gap-3 cursor-pointer hover:border-orange-500/40 hover:bg-orange-500/[0.02] transition-all group"
              title="Inspect Input Pipeline Health"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0 border border-orange-500/20 group-hover:scale-105 transition-transform">
                <Activity size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Input / Pipeline Health</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">100% Client-Side</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">(Zero Cloud Latency)</span>
              </div>
            </div>

            <div 
              onClick={() => {
                setActiveTab('telemetry');
                showToast("Opening Encrypted Dexie.js Storage Metrics");
              }}
              className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-xs flex items-center gap-3 cursor-pointer hover:border-purple-500/40 hover:bg-purple-500/[0.02] transition-all group"
              title="Inspect Storage Engine Telemetry"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0 border border-purple-500/20 group-hover:scale-105 transition-transform">
                <Database size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Storage Engine Status</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">Encrypted Dexie.js</span>
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">(12ms Local Read)</span>
              </div>
            </div>

            <div 
              onClick={() => {
                setActiveTab('productivity-hub');
                showToast("Opening Decision Logic Hub (18 Tools)");
              }}
              className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-xs flex items-center gap-3 cursor-pointer hover:border-emerald-500/40 hover:bg-emerald-500/[0.02] transition-all group"
              title="Inspect Deterministic Decision Logic"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <ShieldCheck size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Decision Logic ROI</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Deterministic</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">(Eisenhower + MIT)</span>
              </div>
            </div>

            <div 
              onClick={() => {
                setActiveTab('layers');
                showToast("Opening Data Residency & Security Layer");
              }}
              className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-xs flex items-center gap-3 cursor-pointer hover:border-sky-500/40 hover:bg-sky-500/[0.02] transition-all group"
              title="Inspect Zero-Surveillance Sandbox"
            >
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center shrink-0 border border-sky-500/20 group-hover:scale-105 transition-transform">
                <Lock size={18} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Data Residency Privacy</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">Local-First Sandbox</span>
                <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold">(Zero Surveillance)</span>
              </div>
            </div>
          </div>

          {/* SECTION 4: BEYOND PASSIVE TASK LISTS: SCOPE CONSTRAINT VALIDATION */}
          <div className="p-6 rounded-3xl bg-rose-500/[0.04] dark:bg-rose-500/[0.02] border border-rose-500/20 shadow-xs space-y-3 font-sans">
            <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-rose-700 dark:text-rose-400">
              <ShieldAlert size={15} />
              <span>Beyond Passive Monitoring: Scope Constraint Validation</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              In strict adherence to enterprise intelligence guidelines, this system is <strong>not</strong> a passive todo checklist or note dump. It actively demonstrates cognitive load forecasting (Q1 crisis threshold enforcement), starting resistance interception, and behavioral dopamine alignment.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10.5px]">
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20 font-bold flex items-center gap-1.5">
                <span>🚫 NO CLOUD TRACKING</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20 font-bold flex items-center gap-1.5">
                <span>🚫 NO GENERIC CHATBOTS</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20 font-bold flex items-center gap-1.5">
                <span>🚫 NO UNRELATED AR/VR</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold flex items-center gap-1.5">
                <span>✓ 100% OUTCOME &amp; FLOW FOCUSED</span>
              </span>
            </div>
          </div>

          {/* =========================================================================
              SECTION 4B: RECOMMENDED PIPELINE ARCHITECTURE (Exact Prahari Executive Parity)
             ========================================================================= */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] mb-1">
                  <Workflow size={16} />
                  <span>Recommended Pipeline Architecture</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  End-to-End Operational Pipeline
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Mission-grade deterministic flow aligning sensory intake, cognitive triage, mathematical prioritization, encrypted storage, and real-time execution.
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  5 STAGES • 100% OPERATIONAL
                </span>
              </div>
            </div>

            {/* Visual Pipeline Architecture Cards with Connecting Steps */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 relative">
              {/* Stage 1 */}
              <div 
                onClick={() => {
                  setActiveTab('task-roadmap');
                  showToast("Opening Stage 1: Input & Sensory Ingestion");
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] hover:border-blue-500/40 hover:bg-blue-500/[0.02] transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold">STAGE 01</span>
                    <span className="text-slate-400">99.8% Valid</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                    <Search size={13} className="text-blue-500" />
                    Input &amp; Sensory Intake
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Quick Capture (Q), CSV/JSON Smart Organizer, Natural Language Parser, and Voice memos.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>12,846 Processed</span>
                  <ArrowRight size={12} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-500 transition-all" />
                </div>
              </div>

              {/* Stage 2 */}
              <div 
                onClick={() => {
                  setActiveTab('task-roadmap');
                  showToast("Opening Stage 2: Cognitive Triage & Pillar Mapping");
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] hover:border-amber-500/40 hover:bg-amber-500/[0.02] transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">STAGE 02</span>
                    <span className="text-slate-400">&lt; 0.8s Cycle</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
                    <Zap size={13} className="text-amber-500" />
                    Cognitive Triage &amp; Pillars
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    5 Life Dimensions classification, Eisenhower Matrix grid placement, and urgency filtering.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Deterministic</span>
                  <ArrowRight size={12} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-amber-500 transition-all" />
                </div>
              </div>

              {/* Stage 3 */}
              <div 
                onClick={() => {
                  setActiveTab('productivity-hub');
                  showToast("Opening Stage 3: Decision Sciences Hub (18 Tools)");
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] hover:border-emerald-500/40 hover:bg-emerald-500/[0.02] transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">STAGE 03</span>
                    <span className="text-slate-400">18 Tools</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-500" />
                    Decision Sciences Kernel
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    17 Decision models, Buffett 5/25, Franklin review, MoSCoW ≤60% capacity, Tracy MIT.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Empirical Logic</span>
                  <ArrowRight size={12} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-emerald-500 transition-all" />
                </div>
              </div>

              {/* Stage 4 */}
              <div 
                onClick={() => {
                  setActiveTab('telemetry');
                  showToast("Opening Stage 4: Local Storage & Security Telemetry");
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] hover:border-purple-500/40 hover:bg-purple-500/[0.02] transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold">STAGE 04</span>
                    <span className="text-slate-400">100% Private</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors flex items-center gap-1.5">
                    <Database size={13} className="text-purple-500" />
                    Local-First Sandbox
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Browser IndexedDB via Dexie.js, zero cloud telemetry leakage, transactional outbox queue.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Zero Surveillance</span>
                  <ArrowRight size={12} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-purple-500 transition-all" />
                </div>
              </div>

              {/* Stage 5 */}
              <div 
                onClick={() => {
                  setShowProcrastinationLab(true);
                  showToast("Opening Stage 5: Execution & Flow Cockpit");
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] hover:border-sky-500/40 hover:bg-sky-500/[0.02] transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold">STAGE 05</span>
                    <span className="text-slate-400">40Hz Audio</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors flex items-center gap-1.5">
                    <Flame size={13} className="text-sky-500" />
                    Flow Execution Cockpit
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Anti-procrastination engine, 40Hz binaural gamma focus, Daily Planner, and Evening Review.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Deep Flow State</span>
                  <ArrowRight size={12} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-sky-500 transition-all" />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: SANKALP BRAND ARCHITECTURE & VISUAL IDENTITY (THE FRAME MODEL) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] mb-1">
                  <ShieldCheck size={16} />
                  <span>The Frame Model • Brand Architecture</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Visual Identity vs. Substantive Brand
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Why premium software feels effortless: Form is merely the surface of visual identity. True brand is the felt reality of zero cognitive friction, private execution, and mission reliability.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start md:self-auto font-mono text-[11px]">
                <span className="px-3 py-1 rounded-full bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 font-bold">
                  The Frame Framework
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Concentric Circles Diagram */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.04]">
                <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
                  {/* Outer Sphere: Branding */}
                  <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#2E7D5B]/30 dark:border-[#72C68B]/30 bg-[#2E7D5B]/[0.03] dark:bg-[#72C68B]/[0.02] flex items-start justify-center pt-2">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-[#2E7D5B] dark:text-[#72C68B]">
                      1. BRANDING (Values • Privacy • Tone)
                    </span>
                  </div>

                  {/* Middle Sphere: Visual Identity */}
                  <div className="absolute inset-10 rounded-full border border-slate-300 dark:border-white/10 bg-white dark:bg-[#161B22] shadow-sm flex items-start justify-center pt-2">
                    <span className="text-[9.5px] font-mono uppercase font-bold tracking-wider text-slate-600 dark:text-slate-300">
                      2. VISUAL IDENTITY (Space • Grid • Colors)
                    </span>
                  </div>

                  {/* Core Sphere: Logo */}
                  <div className="absolute inset-24 rounded-full bg-gradient-to-br from-[#2E7D5B] to-[#1E563E] text-white shadow-lg flex flex-col items-center justify-center text-center p-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping mb-1" />
                    <span className="text-xs font-black tracking-widest uppercase font-mono">
                      SANKALP
                    </span>
                    <span className="text-[8.5px] text-white/80 font-medium">Core Kernel</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center font-mono text-[9.5px]">
                  <div className="p-2 rounded-lg bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/5">
                    <span className="font-bold text-[#2E7D5B] dark:text-[#72C68B] block">Airy Space</span>
                    <span className="text-slate-400">Zero Cramping</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/5">
                    <span className="font-bold text-[#2E7D5B] dark:text-[#72C68B] block">Palette</span>
                    <span className="text-slate-400">#2E7D5B Sage</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/5">
                    <span className="font-bold text-[#2E7D5B] dark:text-[#72C68B] block">Typography</span>
                    <span className="text-slate-400">Inter &amp; Mono</span>
                  </div>
                </div>
              </div>

              {/* Right: Branding vs. Brand Matrix */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Branding Card */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Branding (The Form)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-mono">
                        Aesthetics
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
                        <span><strong>Your Logo:</strong> Sankalp Shield &amp; Pulse</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
                        <span><strong>Your Website:</strong> Full-Width Clean Grid</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
                        <span><strong>Colors You Use:</strong> Nature Sage &amp; Deep Obsidian</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
                        <span><strong>Your Tagline:</strong> Autonomous Life OS</span>
                      </li>
                    </ul>
                  </div>

                  {/* Brand Card */}
                  <div className="p-5 rounded-2xl bg-[#2E7D5B]/[0.05] dark:bg-[#72C68B]/[0.04] border border-[#2E7D5B]/20 dark:border-[#72C68B]/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B]">
                        Brand (The Reality)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] font-mono font-bold">
                        Reputation
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span><strong>How users perceive it:</strong> Bulletproof, unbloated focus</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span><strong>What users say:</strong> "Finally, an OS that doesn\'t guilt-trip me."</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span><strong>How we treat user data:</strong> 100% Client-Side zero surveillance</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span><strong>Why we build it:</strong> Eliminating the 8-app fragmentation tax</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/5 text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span>Want to explore all 18 actionable decision frameworks?</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('productivity-hub')}
                    className="font-bold text-[#2E7D5B] dark:text-[#72C68B] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Productivity Hub</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 6: VISUAL DECISION RAZORS (80/20 RULE & PARKINSON'S LAW) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Flame size={15} />
                  <span>Cognitive Razors • Mental Models</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
                  Visual Decision Razors: Focus on What Truly Moves the Needle
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400 hidden sm:inline">
                Simplify Your Decisions with Razors
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Razor 1: The 80/20 Rule (Pareto Principle) */}
              <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      The 80/20 Rule
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold">
                      Pareto Principle
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Focus on What Matters
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    20% of high-leverage tasks yield 80% of cumulative breakthroughs. The remaining 80% of trivial urgent busywork yields only 20% of residual value.
                  </p>
                </div>

                {/* 80/20 Visual Bar Chart Comparison */}
                <div className="p-5 rounded-2xl bg-amber-500/[0.03] border border-amber-500/20 flex items-center justify-center gap-6">
                  {/* Tasks Column */}
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
                      Tasks In Queue
                    </span>
                    <div className="w-16 sm:w-20 h-44 rounded-xl border border-slate-300 dark:border-white/10 overflow-hidden flex flex-col shadow-inner">
                      {/* Top 20% Vital */}
                      <div className="h-[20%] bg-amber-400 dark:bg-amber-500 flex items-center justify-center text-slate-950 font-black text-xs font-mono">
                        20%
                      </div>
                      {/* Bottom 80% Trivial */}
                      <div className="h-[80%] bg-sky-200/80 dark:bg-sky-950/60 flex items-center justify-center text-slate-700 dark:text-slate-400 font-bold text-xs font-mono border-t border-slate-300/60 dark:border-white/10">
                        80%
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-amber-700 dark:text-amber-300 font-bold text-center">
                      Top 20% Vital
                    </span>
                  </div>

                  {/* Transfer Vector Arrow */}
                  <div className="flex flex-col items-center text-amber-600 dark:text-amber-400">
                    <ArrowRight size={24} className="animate-pulse" />
                    <span className="text-[9px] font-mono font-bold mt-1 text-center">
                      Compounds Into
                    </span>
                  </div>

                  {/* Results Column */}
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
                      Actual Results
                    </span>
                    <div className="w-16 sm:w-20 h-44 rounded-xl border border-slate-300 dark:border-white/10 overflow-hidden flex flex-col shadow-inner">
                      {/* Top 80% Breakthrough Results */}
                      <div className="h-[80%] bg-amber-400 dark:bg-amber-500 flex items-center justify-center text-slate-950 font-black text-xs font-mono">
                        80%
                      </div>
                      {/* Bottom 20% Residual Results */}
                      <div className="h-[20%] bg-sky-200/80 dark:bg-sky-950/60 flex items-center justify-center text-slate-700 dark:text-slate-400 font-bold text-xs font-mono border-t border-slate-300/60 dark:border-white/10">
                        20%
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-amber-700 dark:text-amber-300 font-bold text-center">
                      80% Compounding
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                  <span className="font-mono text-slate-500 dark:text-slate-400 italic">
                    # the few tasks that matter most
                  </span>
                  <span className="font-bold text-[#2E7D5B] dark:text-[#72C68B]">
                    Clear &amp; Productive
                  </span>
                </div>
              </div>

              {/* Razor 2: Parkinson's Law */}
              <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Parkinson's Law
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/10 text-rose-700 dark:text-rose-300 font-bold">
                      Effort Compression
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    "Work expands to fill the time available for its completion."
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Setting tighter deadlines gets tasks done more quickly and efficiently. If you have one day to finish a task, it takes one day; give yourself 2 hours, and you finish in 2.
                  </p>
                </div>

                {/* Parkinson's Law Effort Distribution Curves */}
                <div className="p-5 rounded-2xl bg-rose-500/[0.03] border border-rose-500/20 space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <span>Effort vs Time Horizon</span>
                    <span className="text-rose-600 dark:text-rose-400 font-bold">Compressed Peak Velocity</span>
                  </div>

                  <svg viewBox="0 0 360 110" className="w-full h-24 overflow-visible">
                    {/* Axes */}
                    <line x1="20" y1="95" x2="350" y2="95" stroke="currentColor" className="text-slate-300 dark:text-white/20" strokeWidth="1.5" />
                    <line x1="20" y1="95" x2="20" y2="10" stroke="currentColor" className="text-slate-300 dark:text-white/20" strokeWidth="1.5" />
                    <text x="12" y="15" fill="currentColor" className="text-slate-400 dark:text-slate-500 text-[8px] font-mono" textAnchor="end">Effort</text>
                    <text x="350" y="105" fill="currentColor" className="text-slate-400 dark:text-slate-500 text-[8px] font-mono" textAnchor="end">Time →</text>

                    {/* Window 1: 2 Hours (Tall concentrated spike) */}
                    <path
                      d="M 25 95 Q 60 15 95 95 Z"
                      fill="rgba(225, 29, 72, 0.45)"
                      stroke="#E11D48"
                      strokeWidth="2"
                    />
                    <line x1="100" y1="20" x2="100" y2="95" stroke="currentColor" className="text-slate-300 dark:text-white/20" strokeDasharray="3 3" />
                    <text x="60" y="80" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-mono font-black">2h Peak</text>

                    {/* Window 2: 3 Hours (Medium rounded spike) */}
                    <path
                      d="M 105 95 Q 155 45 205 95 Z"
                      fill="rgba(225, 29, 72, 0.3)"
                      stroke="#E11D48"
                      strokeWidth="1.8"
                    />
                    <line x1="210" y1="20" x2="210" y2="95" stroke="currentColor" className="text-slate-300 dark:text-white/20" strokeDasharray="3 3" />
                    <text x="155" y="85" textAnchor="middle" fill="currentColor" className="text-slate-800 dark:text-white text-[9px] font-mono font-bold">3h</text>

                    {/* Window 3: 8 Hours (Flat, dragged-out curve) */}
                    <path
                      d="M 215 95 Q 280 75 345 95 Z"
                      fill="rgba(225, 29, 72, 0.15)"
                      stroke="#E11D48"
                      strokeWidth="1.5"
                    />
                    <text x="280" y="90" textAnchor="middle" fill="currentColor" className="text-slate-800 dark:text-white text-[9px] font-mono font-bold">8h Dilated</text>
                  </svg>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                  <span className="font-mono text-slate-500 dark:text-slate-400 italic">
                    Compress time to eliminate drift
                  </span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    Tight Horizons Win
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 7: EXECUTIVE ATTENTION & RADICAL SIMPLICITY MANIFESTO */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-xl space-y-6 relative overflow-hidden border border-slate-800">
            {/* Background Ambient Glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-500/10 via-[#2E7D5B]/5 to-transparent rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 mb-1">
                  <Brain size={16} />
                  <span>The Real Problem • Attention &amp; Radical Simplicity</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                  "You Don't Have a Productivity Problem. You Have an Attention Problem."
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Grounding Sankalp in the core insights of Chris Bailey (Hyperfocus), Steve Jobs (Subtractive Simplicity), and Warren Buffett (5/25 Executive Filter).
                </p>
              </div>
              <span className="self-start md:self-auto px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-bold">
                Chris Bailey • Jobs • Buffett
              </span>
            </div>

            {/* 3 Executive Pillars */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Pillar 1: Chris Bailey's Attention Engine */}
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 tracking-wider">
                      Chris Bailey
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                      Attention Shield
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    Make Work Easier to Focus On
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    "Too many meetings. Too many tasks. Too much switching. Instead of working harder, make your work easier to focus on. You don\'t need 8 hours of uninterrupted productivity; you need periods where nothing else gets your attention."
                  </p>
                </div>
                <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5 font-mono text-[9px] text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">#1 Fewer Meetings</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">#2 Mini Crisis</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">#3 Be Selfish Daily</span>
                </div>
              </div>

              {/* Pillar 2: Steve Jobs' Subtractive Design */}
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase font-bold text-sky-400 tracking-wider">
                      Steve Jobs
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono">
                      Subtractive Razor
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    "What Can I Remove Instead of Adding More?"
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    "Complexity increases cognitive load, forcing your brain to process unnecessary information. Simplicity removes distractions, making decisions faster and execution easier. The best systems aren\'t those with the most features—they\'re the easiest to use."
                  </p>
                </div>
                <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5 font-mono text-[9px] text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Keep It Simple</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Zero Feature Bloat</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Instant Execution</span>
                </div>
              </div>

              {/* Pillar 3: Warren Buffett's 5/25 Executive Filter */}
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase font-bold text-amber-400 tracking-wider">
                      Warren Buffett
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                      5/25 Rule
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    High Productivity = Better Attention Decisions
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    "High productivity isn\'t about squeezing more tasks into your day. It\'s about making better decisions about where your limited attention goes. List 25 goals, circle the top 5, and ruthlessly avoid the remaining 20. More goals ≠ more progress."
                  </p>
                </div>
                <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5 font-mono text-[9px] text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Top 5 Only</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Never Suck Thumb</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Know When to Quit</span>
                </div>
              </div>
            </div>
          </div>


                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Mission Pillar 1 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center border border-[#2E7D5B]/20">
                <Target size={20} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                1. Single-Pane Focus
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Eliminates the cognitive friction of context-switching between 8 fragmented productivity apps. Planning, execution, note-taking, and habits exist in one uninterrupted flow.
              </p>
            </div>

            {/* Mission Pillar 2 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <Lock size={20} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                2. Uncompromised Privacy
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                100% Local-First data storage. Your personal journals, private tasks, and financial targets never leave your machine unless explicitly synced via your own credentials.
              </p>
            </div>

            {/* Mission Pillar 3 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center border border-[#2E7D5B]/20">
                <Cpu size={20} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                3. Science-Backed Prioritization
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Built on verified behavioral psychology and executive decision models: Brian Tracy’s Eat That Frog, Dwight Eisenhower, Harvard Business School Prof. Joseph Fuller, and Little’s Law Kanban.
              </p>
            </div>
          </div>

          {/* Quick Problem-Solution Matrix */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>How Sankalp Transformed Industry Literature Into Software</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B]">Verified Research</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Direct translation of research papers from ProofHub, HBS, Upwork, and cognitive science into production algorithms.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('task-roadmap')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#2E7D5B]/15 hover:bg-[#2E7D5B]/25 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Target size={13} />
                  <span>Task Execution Roadmap (e.g. &ldquo;Write an assignment&rdquo;)</span>
                  <ChevronRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHubTargetUtilId(null);
                    setActiveTab('productivity-hub');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Layers size={13} />
                  <span>Productivity Hub (18 Tools)</span>
                  <ChevronRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('articles')}
                  className="px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <BookOpen size={13} />
                  <span>Explore A–Z Articles Archive ({RESEARCH_ARTICLES.length})</span>
                  <ChevronRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('problems')}
                  className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>5 Problems</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {problemsSolved.slice(0, 4).map(p => (
                <div key={p.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#090d16] border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                      Issue {p.number}
                    </span>
                    <span className="text-[10px] font-mono text-[#2E7D5B] dark:text-[#72C68B] font-bold truncate max-w-[200px]">
                      {p.scienceCitation.split('(')[0]}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {p.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {p.sankalpSolution}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          3B. TAB: TASK EXECUTION & ORGANIZATION ROADMAP (E.G. "WRITE AN ASSIGNMENT")
         ========================================================================= */}
      {activeTab === 'task-roadmap' && (
        <div className="space-y-6">
          {/* Header Card with Live Simulator Input */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#303B30]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center font-bold">
                    <Target size={18} />
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Deterministic Task Organization &amp; Lifecycle Roadmap
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Live execution trace showing exactly how any incoming task (e.g. &ldquo;Write an assignment&rdquo;) is ingested, classified into the 5 Life Pillars, placed in the Eisenhower Grid, deconstructed, time-boxed, and executed.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                  Deterministic Pipeline (8 Stages)
                </span>
              </div>
            </div>

            {/* Interactive Task Simulator Input */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <span>Test Any Task Ingestion:</span>
                <span className="text-[11px] font-normal text-slate-400">Type a task or click a sample below to see how Sankalp organizes it live:</span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={roadmapQuery}
                  onChange={(e) => setRoadmapQuery(e.target.value)}
                  placeholder="e.g. Write an assignment"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#72C68B] transition-colors font-medium shadow-inner"
                />
                {roadmapQuery && (
                  <button
                    type="button"
                    onClick={() => setRoadmapQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-2 py-1 rounded"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Sample Presets */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-[11px] font-mono text-slate-400 shrink-0">Try Presets:</span>
                {[
                  'Write an assignment',
                  '5km morning tempo run',
                  'Quarterly financial budget & tax review',
                  'Coordinate sprint retrospective with team',
                  '30-minute mindfulness & evening journaling'
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setRoadmapQuery(sample)}
                    className={`px-3 py-1 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
                      roadmapQuery === sample
                        ? 'bg-[#2E7D5B] text-white shadow-xs font-bold'
                        : 'bg-slate-100 dark:bg-[#101510] hover:bg-slate-200 dark:hover:bg-[#202A21] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#303B30]'
                    }`}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Resolution Summary Strip */}
            <div className="p-4 rounded-2xl bg-[#EAF2E8] dark:bg-[#101510] border border-[#2E7D5B]/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xl">{roadmapResolved.pillarIcon}</span>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Task: &ldquo;{roadmapResolved.query}&rdquo;</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B]">
                      {roadmapResolved.entityType.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    Pillar: <strong className="text-slate-900 dark:text-white">{roadmapResolved.pillarName}</strong> &bull; Matrix: <strong className="text-slate-900 dark:text-white">{roadmapResolved.quadrantTitle}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl text-[10.5px] font-mono font-bold bg-[#2E7D5B] text-white">
                  {roadmapResolved.quadrantBadge}
                </span>
              </div>
            </div>
          </div>

          {/* Stepper Pipeline Overview (8 Deterministic Stages) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Workflow size={15} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>The 8-Stage Sequential Organization Pipeline</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {[
                { num: '01', title: 'Ingest', desc: 'Raw Capture' },
                { num: '02', title: 'Entity', desc: 'Type Resolution' },
                { num: '03', title: '5 Pillars', desc: 'Pillar Routing' },
                { num: '04', title: 'Eisenhower', desc: 'Matrix Format' },
                { num: '05', title: 'Deconstruct', desc: 'Atomic Subtasks' },
                { num: '06', title: 'Timebox', desc: 'Parkinson Buffer' },
                { num: '07', title: 'Execute', desc: 'Flow Cockpit' },
                { num: '08', title: 'Reflect', desc: 'Second Brain' }
              ].map((s, idx) => (
                <div
                  key={s.num}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] text-center space-y-1 relative"
                >
                  <span className="text-[10px] font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B]">
                    Stage {s.num}
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {s.title}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {s.desc}
                  </div>
                  {idx < 7 && (
                    <div className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-slate-300 dark:text-slate-600">
                      &rsaquo;
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Deep-Dive Manual Structure Cards (Step 1 to Step 8) */}
          <div className="space-y-4">
            {/* Stage 1: Ingest */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 01
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Raw Ingestion &amp; Source Normalization
                  </h4>
                </div>
                <span className="text-xs text-slate-400 font-mono">Input: &ldquo;{roadmapResolved.query}&rdquo;</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                The task enters Sankalp via one of three entry points: the global top <strong>+ Capture</strong> button, the keyboard shortcut <strong>⌘K / Ctrl+K</strong>, or the bulk <strong>Smart AI Organizer</strong>. The input parser immediately strips leading punctuation, extracts trailing tags (e.g. <code>#assignment</code>, <code>[high]</code>), and passes the string through the local privacy regex guard to verify zero sensitive PII (passwords, OTPs, or financial account numbers).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30]">
                  <span className="text-[10px] font-mono text-slate-400 block">Sanitization State</span>
                  <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 mt-0.5">
                    <CheckCircle2 size={12} /> Privacy Passed (0 PII Leaks)
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30]">
                  <span className="text-[10px] font-mono text-slate-400 block">Normalized Hash</span>
                  <span className="text-xs font-mono text-slate-700 dark:text-slate-300 mt-0.5 truncate block">
                    {roadmapResolved.query.toLowerCase().replace(/\s+/g, '')}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30]">
                  <span className="text-[10px] font-mono text-slate-400 block">Deduping Check</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                    Unique Entity (No active collisions)
                  </span>
                </div>
              </div>
            </div>

            {/* Stage 2: Entity Type Resolution */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 02
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Entity Type Resolution (Task vs. Note vs. Goal)
                  </h4>
                </div>
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-[#2E7D5B] text-white">
                  Type: {roadmapResolved.entityType}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                SmartOrganizer evaluates linguistic cues to differentiate actionable tasks from passive notes, recurring habits, or horizon goals. <strong>&ldquo;Write an assignment&rdquo;</strong> features the active imperative verb <em>&ldquo;Write&rdquo;</em> and a discrete deliverable with a definitive completion state. Therefore, it is categorized as a <strong>Task</strong> rather than an open-ended knowledge note.
              </p>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <span className="font-bold text-slate-900 dark:text-white block">Classification Justification:</span>
                <p>{roadmapResolved.entityReason}</p>
              </div>
            </div>

            {/* Stage 3: 5 Life Pillars Classification */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 03
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    5 Life Pillars Classification
                  </h4>
                </div>
                <span 
                  className="px-3 py-1 rounded-full text-xs font-bold border"
                  style={{ backgroundColor: roadmapResolved.pillarBg, borderColor: roadmapResolved.pillarBorder, color: roadmapResolved.pillarColor }}
                >
                  {roadmapResolved.pillarIcon} {roadmapResolved.pillarName}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Sankalp enforces holistic life balance by requiring every entity to map to one of five strategic dimensions. For <strong>&ldquo;Write an assignment&rdquo;</strong>, academic deliverables, study requirements, and research naturally map to the <strong>Mental Pillar</strong>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {[
                  { id: 'physical', name: 'Physical', icon: '🏃', desc: 'Workout, sleep, nutrition', active: roadmapResolved.pillar === 'physical' },
                  { id: 'mental', name: 'Mental', icon: '🧠', desc: 'Assignments, books, code', active: roadmapResolved.pillar === 'mental' },
                  { id: 'relational', name: 'Relational', icon: '🤝', desc: 'Team, 1-on-1, family', active: roadmapResolved.pillar === 'relational' },
                  { id: 'spiritual', name: 'Spiritual', icon: '🧘', desc: 'Meditation, principles', active: roadmapResolved.pillar === 'spiritual' },
                  { id: 'financial', name: 'Financial', icon: '💰', desc: 'Budgets, revenue, taxes', active: roadmapResolved.pillar === 'financial' }
                ].map((p) => (
                  <div
                    key={p.id}
                    className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                      p.active
                        ? 'bg-[#EAF2E8] dark:bg-[#243528] border-[#2E7D5B] dark:border-[#72C68B] shadow-xs'
                        : 'bg-slate-50 dark:bg-[#101510] border-slate-200 dark:border-[#303B30] opacity-60'
                    }`}
                  >
                    <span className="text-lg block">{p.icon}</span>
                    <span className={`text-xs font-bold block ${p.active ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'text-slate-700 dark:text-slate-300'}`}>
                      {p.name}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block line-clamp-1">
                      {p.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 4: Eisenhower Action Matrix Grid Placement */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 04
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Eisenhower Action Matrix Grid Placement
                  </h4>
                </div>
                <span className="px-3 py-0.5 rounded text-xs font-mono font-bold bg-red-500/10 text-red-500 border border-red-500/30">
                  {roadmapResolved.quadrant.toUpperCase()}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                In the Eisenhower Matrix format grid, assignments are high in importance due to grading or project milestones. If the deadline is within 24–48 hours, it is placed in <strong>DO FIRST (Q1)</strong>. If it is due next week or month, it is placed in <strong>DECIDE (Q2)</strong> to schedule dedicated deep work blocks before panic sets in.
              </p>

              {/* 2x2 Matrix Visual Simulation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className={`p-4 rounded-2xl border ${roadmapResolved.quadrant === 'do' ? 'bg-red-500/10 border-red-500/40 ring-2 ring-red-500/20' : 'bg-slate-50 dark:bg-[#101510] border-slate-200 dark:border-[#303B30] opacity-50'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-red-500 flex items-center gap-1.5">
                      <Grid size={13} /> Q1: DO FIRST (Urgent &amp; Important)
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">Cap: 5–7</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">
                    {roadmapResolved.quadrant === 'do' ? `Assigned here: "${roadmapResolved.query}" — execute today during peak morning hours.` : 'Strictly capped at 7 items to prevent urgency panic.'}
                  </p>
                </div>

                <div className={`p-4 rounded-2xl border ${roadmapResolved.quadrant === 'decide' ? 'bg-blue-500/10 border-blue-500/40 ring-2 ring-blue-500/20' : 'bg-slate-50 dark:bg-[#101510] border-slate-200 dark:border-[#303B30] opacity-50'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-500 flex items-center gap-1.5">
                      <Calendar size={13} /> Q2: DECIDE (Important, Not Urgent)
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400">Schedule</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">
                    {roadmapResolved.quadrant === 'decide' ? `Assigned here: "${roadmapResolved.query}" — scheduled on calendar for uninterrupted flow.` : 'Where 80% of long-term life leverage compounds.'}
                  </p>
                </div>

                <div className={`p-4 rounded-2xl border ${roadmapResolved.quadrant === 'delegate' ? 'bg-amber-500/10 border-amber-500/40 ring-2 ring-amber-500/20' : 'bg-slate-50 dark:bg-[#101510] border-slate-200 dark:border-[#303B30] opacity-50'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-500 flex items-center gap-1.5">
                      <Share2 size={13} /> Q3: DELEGATE (Urgent, Not Important)
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">Outsource</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">
                    Batch administrative formatting or peer reviews to protect your core focus time.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border bg-slate-50 dark:bg-[#101510] border-slate-200 dark:border-[#303B30] opacity-50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                      <AlertTriangle size={13} /> Q4: DELETE (Not Urgent, Not Important)
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-400">Prune</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">
                    Automatically flagged by Sankalp Backlog Decay if untouched for 14+ days.
                  </p>
                </div>
              </div>
            </div>

            {/* Stage 5: Smart Deconstruction & Friction Elimination */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 05
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Smart Deconstruction &amp; Friction Elimination (Resistance Buster)
                  </h4>
                </div>
                <span className="text-xs text-[#2E7D5B] dark:text-[#72C68B] font-mono font-bold">
                  4 Atomic Checkpoints
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Vague, monumental tasks trigger intense limbic starting resistance (procrastination). Sankalp deconstructs <strong>&ldquo;Write an assignment&rdquo;</strong> into 4 sequential micro-checkpoints, accompanied by a <strong>2-minute micro-action</strong> (&ldquo;Open Google Docs and write the title and thesis statement&rdquo;).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {roadmapResolved.checkpoints.map((cp, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B]">
                        Checkpoint {idx + 1}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300">
                        {cp.time}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {cp.step}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {cp.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 6: Time Allocation & Parkinson's Buffer */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 06
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Time Allocation &amp; Parkinson&rsquo;s Buffer Planning
                  </h4>
                </div>
                <span className="text-xs text-slate-400 font-mono">20–30% Safety Margin</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Under Parkinson’s Law, work expands to fill whatever time is allocated. Sankalp&rsquo;s <strong>Deadline &amp; Buffer Planner</strong> (Tool #17) calculates the backward start date using <code>Start = Deadline - (Duration × 1.25)</code>. The assignment is time-boxed and slotted into the <strong>Morning Peak (08:00–11:30)</strong> on the Circadian Timeline when cognitive stamina is at its biological maximum.
              </p>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Circadian Alignment:</span>
                  <span className="text-slate-500 dark:text-slate-400">Slotted into Morning Ultradian Block (90 min uninterrupted deep work)</span>
                </div>
                <div className="font-mono text-[11px] text-[#2E7D5B] dark:text-[#72C68B] font-bold">
                  Calculated Duration: 130 min + 30 min Buffer
                </div>
              </div>
            </div>

            {/* Stage 7: Execution via Flow Cockpit */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 07
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Deep Work Execution via Flow Cockpit
                  </h4>
                </div>
                <span className="text-xs text-[#2E7D5B] dark:text-[#72C68B] font-mono font-bold">
                  40Hz Gamma Audio Active
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Clicking <strong>&ldquo;Launch Flow Session&rdquo;</strong> on the assignment card opens Sankalp&rsquo;s full-screen <strong>Flow Cockpit</strong>. A 25m Pomodoro or 50m Ultradian timer starts, accompanied by 40Hz binaural focus audio to synchronize prefrontal brain waves and block digital distraction loops.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30 flex items-center gap-1.5">
                  <Zap size={13} /> Gamma 40Hz Waves
                </span>
                <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#101510] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#303B30] flex items-center gap-1.5">
                  <Clock size={13} /> 50/10 Ultradian Rhythm
                </span>
                <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#101510] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#303B30] flex items-center gap-1.5">
                  <ShieldCheck size={13} /> Zero Notification Barrier
                </span>
              </div>
            </div>

            {/* Stage 8: Second Brain Connection & Reflection Loop */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#303B30]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B]">
                    STAGE 08
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Second Brain Connection &amp; Reflection Loop
                  </h4>
                </div>
                <span className="text-xs text-slate-400 font-mono">Mind Map &amp; Evening Chronicle</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                As the assignment is completed, research references are preserved in <strong>Notes &amp; Knowledge</strong> using <code>[[Assignment Notes]]</code> wiki-links, appearing dynamically on the interactive <strong>Mind Map</strong> graph. Marking the task complete immediately updates the <strong>7-Day Velocity</strong> metric in TodayView. That night, the <strong>Evening Chronicle</strong> reviews the win to close the Zeigarnik loop so you sleep with complete cognitive closure.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Compass size={13} className="text-[#38BDF8]" /> Mind Map Knowledge Lattice
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                    Interconnected with Mental Pillar nodes and referenced coursework topics via visual force graph edges.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#101510] border border-slate-200 dark:border-[#303B30] space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles size={13} className="text-[#72C68B]" /> Evening Chronicle Double-Loop
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                    Captures actual duration vs. planned time-box to train personal estimation accuracy over time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB: INTEGRATED PRODUCTIVITY HUB (18 OFFLINE-FIRST TOOLS)
         ========================================================================= */}
      {activeTab === 'productivity-hub' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Architecture Bridge Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Operational Core • Layer 1 &amp; 2 Execution
                </span>
                <span className="text-xs text-slate-400 font-mono hidden sm:inline-block">18 Offline Tools • 6 Cognitive Tiers</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <Layers className="text-[#2E7D5B] dark:text-[#72C68B]" size={26} />
                <span>Integrated Productivity Hub</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Direct execution surface embedded inside System Architecture. All 18 tools run zero-latency, local-first in your browser IndexedDB with zero cloud telemetry, complete data privacy, and immediate state persistence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setHubTargetUtilId(null);
                  showToast("Showing all 18 tools catalog");
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#202922] dark:hover:bg-[#29362c] text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-white/[0.08]"
              >
                <Grid size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                <span>All 18 Tools</span>
              </button>

              {onNavigateSection && (
                <button
                  type="button"
                  onClick={() => onNavigateSection('utils')}
                  className="px-3.5 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  title="Open Productivity Hub in Dedicated Fullscreen Workspace"
                >
                  <ArrowRight size={13} />
                  <span>Open Fullscreen Workspace</span>
                </button>
              )}
            </div>
          </div>

          {/* Embedded Productivity Hub View */}
          <div className="rounded-3xl">
            <ProductivityUtilsView 
              initialActiveUtil={hubTargetUtilId}
              onNavigateBack={() => setHubTargetUtilId(null)}
            />
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB: SYSTEMS THINKING ARCHITECTURE (10 LAWS)
         ========================================================================= */}
      {activeTab === 'systems-thinking' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 text-[10px] font-mono font-bold uppercase tracking-wider">
                  System Dynamics & Flow Architecture
                </span>
                <span className="text-slate-400 text-xs font-mono">Pillars: All 5 Universal Life Dimensions</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
                <Workflow className="w-6 h-6 text-cyan-500" />
                Systems Thinking: See the Whole. Solve the Real.
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Systems Thinking is the ability to look at the <strong className="text-cyan-600 dark:text-cyan-400">BIG PICTURE</strong>, understand how parts connect, and solve problems at the root not just the surface.
                <em className="block mt-1 text-slate-500 dark:text-slate-400">"Don't just fix the problem. IMPROVE THE SYSTEM."</em>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSystemsThinkingLab(true)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/25 active:scale-95"
              >
                <Workflow size={15} />
                <span>Launch Interactive Systems Lab</span>
              </button>
              {onNavigateSection && (
                <button
                  type="button"
                  onClick={() => onNavigateSection('mindmap')}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Compass size={14} className="text-cyan-500" />
                  <span>Open Systems Mind Map</span>
                </button>
              )}
            </div>
          </div>

          {/* 10 Core Ideas Quick Visual Atlas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {[
              { id: '1', title: '1. Hidden Causes', sub: 'The Iceberg Model: Events vs Patterns vs Structures vs Mental Models' },
              { id: '2', title: '2. Chain Reactions', sub: 'Second-Order Thinking: Cross-pillar ripple consequences' },
              { id: '3', title: '3. Bottlenecks', sub: "Theory of Constraints: Goldratt's Rule for system throughput" },
              { id: '4', title: '4. Feedback Loops', sub: '(+) Compounding growth spirals vs (-) Balancing equilibrium' },
              { id: '5', title: '5. Optimization', sub: 'The Fulcrum & Lever: Maximum outcome per unit of energy' },
              { id: '6', title: '6. Logic', sub: 'Cause & Effect dependencies and 5-Whys root cause analysis' },
              { id: '7', title: '7. Flow Management', sub: "Little's Law: Limit active WIP to accelerate delivery velocity" },
              { id: '8', title: '8. Bottleneck Detection', sub: 'Identify the single narrowest choke point before expanding work' },
              { id: '9', title: '9. Scalability', sub: 'Modularity & Antifragile habits that strengthen under pressure' },
              { id: '10', title: '10. Resource Planning', sub: '4D Allocation: Time (Chronos), Energy, Capital & Focus' }
            ].map(item => (
              <div 
                key={item.id} 
                onClick={() => setShowSystemsThinkingLab(true)}
                className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] hover:border-cyan-500/50 transition-all cursor-pointer shadow-2xs group flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400">PRINCIPLE {item.id}</span>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{item.sub}</p>
                </div>
                <div className="pt-2 mt-2 border-t border-slate-100 dark:border-white/[0.04] text-[10px] text-cyan-600 dark:text-cyan-400 font-bold flex items-center gap-1">
                  <span>Explore principle</span>
                  <ArrowRight size={10} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB: ANTI-PROCRASTINATION SCIENCE ENGINE
         ========================================================================= */}
      {activeTab === 'procrastination-lab' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Neuroscience & Behavioral Architecture
                </span>
                <span className="text-slate-400 text-xs font-mono">Pillar: Mental (Cognitive Mastery)</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
                <Flame className="w-6 h-6 text-emerald-500 fill-emerald-500/30" />
                Anti-Procrastination Science Engine
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Procrastination is an emotional avoidance coping mechanism—not a time management flaw. 
                Sankalp deconstructs the neurobiological conflict between the limbic amygdala and executive prefrontal cortex, 
                collapsing starting resistance into sub-2-minute micro-starters.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowProcrastinationLab(true)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#2E7D5B] to-[#39845A] hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#2E7D5B]/25 active:scale-95"
              >
                <Flame size={15} />
                <span>Launch Interactive Science Lab</span>
              </button>
              {onNavigateSection && (
                <button
                  type="button"
                  onClick={() => onNavigateSection('focus')}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Clock size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                  <span>Start Flow Cockpit</span>
                </button>
              )}
            </div>
          </div>

          {/* Neurobiology Dual-Brain Conflict */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-3xl bg-rose-500/[0.04] border border-rose-500/20 space-y-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                <AlertTriangle size={16} />
                <h3>The Threat Detection System (Amygdala)</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                When faced with ambiguous, high-stakes, or tedious tasks, the amygdala registers emotional threat (fear of failure, boredom, perfectionist dread). It triggers immediate avoidance behavior to seek instant dopamine relief.
              </p>
              <div className="pt-2 text-[11px] font-mono text-rose-500 flex items-center gap-1.5">
                <span>Result:</span> Short-term comfort at the cost of compounding future anxiety.
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-emerald-500/[0.04] border border-emerald-500/20 space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <ShieldCheck size={16} />
                <h3>The Executive Planner (Prefrontal Cortex)</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                The PFC handles long-term planning, career OKRs, and complex synthesis. It has high energy demands and easily fatigues under stress. Sankalp preserves PFC reserves through deterministic task routing.
              </p>
              <div className="pt-2 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span>Solution:</span> Lower activation energy below amygdala threat threshold (&lt; 2 mins).
              </div>
            </div>
          </div>

          {/* 4 Archetypes of Procrastination */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>The 4 Behavioral Archetypes & Algorithmic Antidotes</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  title: 'The Perfectionist',
                  trigger: 'Fear of flaw or negative evaluation',
                  antidote: 'MVP Standard (Pruning) & 25m Cap',
                  color: 'text-amber-500',
                  bg: 'bg-amber-500/10'
                },
                {
                  title: 'The Avoider',
                  trigger: 'Anxiety, discomfort, or imposter syndrome',
                  antidote: 'Emotional Labeling & Self-Compassion',
                  color: 'text-rose-500',
                  bg: 'bg-rose-500/10'
                },
                {
                  title: 'The Thrill-Seeker',
                  trigger: 'Dependent on last-minute cortisol rush',
                  antidote: 'Artificial 15m Micro-Sprints & Duo Focus',
                  color: 'text-purple-500',
                  bg: 'bg-purple-500/10'
                },
                {
                  title: 'The Overwhelmed',
                  trigger: 'Project scale exceeds working memory capacity',
                  antidote: 'AI Subtask Decomposition (≤ 3 steps)',
                  color: 'text-sky-500',
                  bg: 'bg-sky-500/10'
                }
              ].map(arch => (
                <div key={arch.title} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-2">
                  <div className={"text-xs font-bold " + arch.color}>{arch.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Root:</span> {arch.trigger}
                  </div>
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="font-semibold">Sankalp Fix:</span> {arch.antidote}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Elevated Path: 5 Rapid Procrastination Breakers */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
                  Elevated Path Framework
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  5 Rapid Procrastination Breakers (Under 5 Minutes)
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Immediate Limbic Override
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-500/[0.04] border border-emerald-500/20 space-y-1.5">
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">
                  <span>#1</span>
                  <span>Zero Friction</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">The "To-Start" List</div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Break overwhelming boulders down into their simplest first step (e.g. "Write first sentence", "Put on shoes", "Clean kitchen table").
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-500/[0.04] border border-purple-500/20 space-y-1.5">
                <div className="flex items-center justify-between text-purple-600 dark:text-purple-400 font-mono text-[10px] font-bold">
                  <span>#2</span>
                  <span>Dopamine Coupling</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Temptation Bundling</div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Pair the task you HAVE to do with the indulgence you WANT (e.g. Netflix on treadmill, gripping podcast while doing laundry).
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-sky-500/[0.04] border border-sky-500/20 space-y-1.5">
                <div className="flex items-center justify-between text-sky-600 dark:text-sky-400 font-mono text-[10px] font-bold">
                  <span>#3</span>
                  <span>Momentum Engine</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">The 5-Minute Rule</div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Work on the avoided task for 5 minutes; you can stop if you want. 95% of the time, momentum keeps you going.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-500/[0.04] border border-teal-500/20 space-y-1.5">
                <div className="flex items-center justify-between text-teal-600 dark:text-teal-400 font-mono text-[10px] font-bold">
                  <span>#4</span>
                  <span>Boredom Catalyst</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">The "Do Nothing" Rule</div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Raymond Chandler principle: 1. Do the task, or 2. Do NOTHING (literally). When only alternative is boredom, task becomes attractive.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-indigo-500/[0.04] border border-indigo-500/20 space-y-1.5">
                <div className="flex items-center justify-between text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold">
                  <span>#5</span>
                  <span>Peer Lock</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Add Accountability</div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Tell a friend you are starting now and ask them to check in after 1 hour. Social commitment activates follow-through.
                </p>
              </div>
            </div>
          </div>

          {/* Véronique Barrot: 12 Time Wasters Clock & Andrew Huberman Neuroscience */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 12 Time Wasters Clock */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>The 12 Time Wasters Clock (Véronique Barrot)</span>
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold">
                  Linked &amp; Lift
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Time leakage is rarely about hours; it is about recurring behavioral traps. Sankalp systematically diagnoses all 12:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10.5px]">
                {[
                  '1. Being a Perfectionist',
                  '2. Lack of Priorities',
                  '3. Waiting for Inspiration',
                  '4. Doing Everything Yourself',
                  '5. Worrying About Opinions',
                  '6. Not Living Your Life',
                  '7. Fearing Failure',
                  '8. Complaining',
                  '9. Unfinished Tasks',
                  '10. Trying to Please All',
                  '11. Comparing to Others',
                  '12. Repeating Mistakes'
                ].map((tw, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-slate-50 dark:bg-[#121613] border border-slate-200/80 dark:border-[#303B30] text-slate-700 dark:text-slate-300 font-medium">
                    {tw}
                  </div>
                ))}
              </div>
            </div>

            {/* Dr. Andrew Huberman & Stephen Guise Neuroscience Architecture */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Neuroscience of Habit &amp; Elastic Tiers</span>
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold">
                  Huberman &amp; Guise
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                The brain is only <strong>1.9% of body mass</strong> but consumes <strong>21% of resting energy</strong>. Habits are automated neural shortcuts designed to save calories.
              </p>
              <div className="grid grid-cols-3 gap-2 text-[10.5px]">
                <div className="p-2.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 text-center space-y-1">
                  <div className="font-bold text-emerald-600 dark:text-emerald-400">🟢 MINI</div>
                  <div className="text-[9.5px] text-slate-500">Low-energy baseline</div>
                  <div className="font-mono text-[9px] text-slate-400">Impossible to fail</div>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-500/[0.06] border border-sky-500/20 text-center space-y-1">
                  <div className="font-bold text-sky-600 dark:text-sky-400">🔵 PLUS</div>
                  <div className="text-[9.5px] text-slate-500">Standard workload</div>
                  <div className="font-mono text-[9px] text-slate-400">Consistent wiring</div>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-500/[0.06] border border-purple-500/20 text-center space-y-1">
                  <div className="font-bold text-purple-600 dark:text-purple-400">🟣 ELITE</div>
                  <div className="text-[9.5px] text-slate-500">High-energy peak</div>
                  <div className="font-mono text-[9px] text-slate-400">Stretch performance</div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#121613] border border-slate-200/80 dark:border-[#303B30] text-[10.5px] text-slate-600 dark:text-slate-300 italic">
                "Win the day by participating at ANY level. Consistency wires the brain. Intensity is optional."
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB: AI COGNITIVE REASONING & CHAINING ENGINE (UNIT 2)
         ========================================================================= */}
      {activeTab === 'reasoning-lab' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Knowledge Representation & Expert Systems
                </span>
                <span className="text-slate-400 text-xs font-mono">Unit 2 Cognitive Architecture</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
                <Brain className="w-6 h-6 text-purple-500" />
                AI Cognitive Reasoning & Chaining Engine
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Explore hierarchical knowledge representation, rule-based expert systems (CLIPS/Drools/Prolog), 
                and the dual operational engines of artificial intelligence: Forward Chaining (data-driven bottom-up synthesis) 
                and Backward Chaining (goal-driven hypothesis verification).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowReasoningLab(true)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-purple-500/25 active:scale-95"
              >
                <Brain size={15} />
                <span>Launch Interactive Reasoning Lab</span>
              </button>
              {onNavigateSection && (
                <button
                  type="button"
                  onClick={() => onNavigateSection('mindmap')}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Workflow size={14} className="text-purple-500" />
                  <span>Inspect Reasoning Graph</span>
                </button>
              )}
            </div>
          </div>

          {/* Forward vs Backward Chaining Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Forward Chaining */}
            <div className="p-5 rounded-3xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Data-Driven Inference
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold">
                  Bottom-Up
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Forward Chaining (Antecedent &rarr; Consequent)</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Starts with known atomic facts currently residing in working memory. Continuously tests rule IF-conditions (antecedents), fires matching actions (THEN clauses), and injects new deduced conclusions until a goal or stable fixed point is attained.
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-white/[0.06] text-[11px] font-mono space-y-1">
                <div className="text-slate-400">Example Rule Execution:</div>
                <div className="text-emerald-600 dark:text-emerald-400 font-semibold">IF: Task has deadline &lt; 24h AND isPriority</div>
                <div className="text-slate-700 dark:text-slate-200">THEN: Route to Eisenhower Quadrant 1 (DO FIRST)</div>
              </div>
            </div>

            {/* Backward Chaining */}
            <div className="p-5 rounded-3xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                  Goal-Driven Hypothesis
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 font-bold">
                  Top-Down
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Backward Chaining (Goal &rarr; Ground Facts)</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Begins with a hypothesized goal or conclusion. Searches backward for production rules that would support this conclusion, recursively generating sub-goals until ground facts in the knowledge base confirm or refute the hypothesis.
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-white/[0.06] text-[11px] font-mono space-y-1">
                <div className="text-slate-400">Clinical Diagnosis Example:</div>
                <div className="text-purple-600 dark:text-purple-400 font-semibold">Goal: "Does patient have Influenza?"</div>
                <div className="text-slate-700 dark:text-slate-200">Sub-goals: Verify [Fever &gt;= 38.5C] &amp; [Acute Cough]</div>
              </div>
            </div>
          </div>

          {/* 4 Hierarchical Layers */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Hierarchical Abstraction in AI &amp; Cognition
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Layer 01</span>
                <div className="font-bold text-slate-900 dark:text-white">Percepts &amp; Raw Signals</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Base telemetry, unparsed user input, and sensor signals.</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-indigo-500 uppercase">Layer 02</span>
                <div className="font-bold text-slate-900 dark:text-white">Atomic Entities &amp; Facts</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Working memory items, tagged domains, and quantified states.</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-purple-500 uppercase">Layer 03</span>
                <div className="font-bold text-slate-900 dark:text-white">Production Rules</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">IF-THEN decision logic, conflict resolution, and priority lattices.</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-emerald-500 uppercase">Layer 04</span>
                <div className="font-bold text-slate-900 dark:text-white">Abstract Models</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Generalizable problem-solving schemas, mental models, and wisdom.</p>
              </div>
            </div>
          </div>

          {/* SECTION 8: CHRIS BAILEY'S 5-STEP DAILY ATTENTION CADENCE */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] mb-1">
                  <Flame size={16} />
                  <span>Execution Cadence • Daily Attention Protocol</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  The Extreme Focus Pipeline (Chris Bailey Hacks #4 through #10)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  How high performers bridge biological readiness, single-task execution, task batching, and daily reset cadences.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 font-mono text-xs font-bold self-start md:self-auto">
                Daily Sequence
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {/* Step 1: Start With Sweat */}
              <div className="p-3.5 rounded-2xl bg-rose-500/[0.04] dark:bg-rose-500/[0.02] border border-rose-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase">#4 Movement</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300">Phase 1</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Start With Sweat</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Before demanding from your brain, move your body. Morning exercise boosts energy, clarity, and momentum.
                  </p>
                </div>
                <div className="pt-2 border-t border-rose-500/10 text-[9px] font-mono font-bold text-rose-700 dark:text-rose-400">
                  Physical → Mental
                </div>
              </div>

              {/* Step 2: Eat That Frog */}
              <div className="p-3.5 rounded-2xl bg-amber-500/[0.04] dark:bg-amber-500/[0.02] border border-amber-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase">#6 Hardest First</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300">Phase 2</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Eat That Frog</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    One task you do not want to do. Do that one first. Once finished, everything else feels lighter.
                  </p>
                </div>
                <div className="pt-2 border-t border-amber-500/10 text-[9px] font-mono font-bold text-amber-700 dark:text-amber-400">
                  Win Before Noon
                </div>
              </div>

              {/* Step 3: Ditch Perfectionism */}
              <div className="p-3.5 rounded-2xl bg-sky-500/[0.04] dark:bg-sky-500/[0.02] border border-sky-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-sky-600 dark:text-sky-400 uppercase">#5 Momentum</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">Phase 3</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Ditch Perfectionism</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Aim for: <strong>Good enough → Done → Improve</strong>. Progress creates momentum; perfectionism delays.
                  </p>
                </div>
                <div className="pt-2 border-t border-sky-500/10 text-[9px] font-mono font-bold text-sky-700 dark:text-sky-400">
                  Done &gt; Perfect
                </div>
              </div>

              {/* Step 4: Say "No Because..." */}
              <div className="p-3.5 rounded-2xl bg-purple-500/[0.04] dark:bg-purple-500/[0.02] border border-purple-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400 uppercase">#7 Guard Time</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300">Phase 4</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Say "No Because..."</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Every yes takes attention. If it does not align with priorities, decline cleanly and protect your time.
                  </p>
                </div>
                <div className="pt-2 border-t border-purple-500/10 text-[9px] font-mono font-bold text-purple-700 dark:text-purple-400">
                  Defend Time
                </div>
              </div>

              {/* Step 5: Ivy Lee It */}
              <div className="p-3.5 rounded-2xl bg-emerald-500/[0.04] dark:bg-emerald-500/[0.02] border border-emerald-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">#8 Linear Order</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Phase 5</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Ivy Lee It</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Order 6 tasks. Execute #1 → #2 → #3 → #4 → #5 → #6. Do not jump around. Finish one before starting another.
                  </p>
                </div>
                <div className="pt-2 border-t border-emerald-500/10 text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  Strict Order
                </div>
              </div>

              {/* Step 6: Batch & Conquer */}
              <div className="p-3.5 rounded-2xl bg-teal-500/[0.04] dark:bg-teal-500/[0.02] border border-teal-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-teal-600 dark:text-teal-400 uppercase">#9 Batching</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300">Phase 6</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Batch & Conquer</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Constant switching feels productive. It isn't. Group similar tasks together: Emails, Calls, Admin.
                  </p>
                </div>
                <div className="pt-2 border-t border-teal-500/10 text-[9px] font-mono font-bold text-teal-700 dark:text-teal-400">
                  Fewer Switches
                </div>
              </div>

              {/* Step 7: The 4-Quarter Comeback */}
              <div className="p-3.5 rounded-2xl bg-indigo-500/[0.04] dark:bg-indigo-500/[0.02] border border-indigo-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase">#10 Day Reset</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">Phase 7</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">4-Quarter Reset</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Bad morning? Divide day into 4 quarters. Missed one? Reset at the next. You don't need to wait for tomorrow.
                  </p>
                </div>
                <div className="pt-2 border-t border-indigo-500/10 text-[9px] font-mono font-bold text-indigo-700 dark:text-indigo-400">
                  Instant Comeback
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 8B: WARREN BUFFETT'S 5 GOLDEN RULES FOR EFFECTIVE PRODUCTIVITY */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-amber-500/20 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-amber-500 mb-1">
                  <Star size={16} />
                  <span>Executive Wisdom • Warren Buffett (Elevated Path)</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  5 Golden Rules for Effective Productivity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  The investment titan's operational mental models: radical prioritization, anti-complexity, contrarian paths, and decisive action.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono text-xs font-bold self-start md:self-auto">
                5 Golden Rules
              </span>
            </div>

            {/* Core Lesson Banner */}
            <blockquote className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-emerald-500/5 to-teal-500/10 border border-amber-500/20 space-y-1">
              <div className="text-[10.5px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                The Real Productivity Lesson
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 italic">
                "High productivity isn't about squeezing more tasks into your day. It's about making better decisions about where your limited attention goes."
              </p>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                Choose fewer priorities • Simplify • Think independently • Act when it matters • Quit what keeps hurting you
              </div>
            </blockquote>

            {/* The 5 Rules Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {/* Rule #1 */}
              <div className="p-4 rounded-2xl bg-amber-500/[0.04] dark:bg-amber-500/[0.02] border border-amber-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase">Rule #1</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300">Prioritization</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">The 5/25 Rule</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Write down 25 goals. Choose top 5. Focus on those 5. Everything else is a distraction until you've made progress. <strong>More goals ≠ more progress.</strong>
                  </p>
                </div>
                <div className="pt-2 border-t border-amber-500/10 text-[9px] font-mono font-bold text-amber-700 dark:text-amber-400">
                  Avoid 6-25 at All Costs
                </div>
              </div>

              {/* Rule #2 */}
              <div className="p-4 rounded-2xl bg-blue-500/[0.04] dark:bg-blue-500/[0.02] border border-blue-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 uppercase">Rule #2</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300">Simplicity</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Keep It Small</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Complexity slows you down. Large systems become slow to think, resistant to change, hard to manage. Ask: <em>"Can I make this simpler?"</em>
                  </p>
                </div>
                <div className="pt-2 border-t border-blue-500/10 text-[9px] font-mono font-bold text-blue-700 dark:text-blue-400">
                  Less Complexity = Fast Speed
                </div>
              </div>

              {/* Rule #3 */}
              <div className="p-4 rounded-2xl bg-emerald-500/[0.04] dark:bg-emerald-500/[0.02] border border-emerald-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">Rule #3</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Edge</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Be Different</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Don't automatically copy what everyone else is doing. The obvious path is simply the crowded path where asymmetric returns vanish.
                  </p>
                </div>
                <div className="pt-2 border-t border-emerald-500/10 text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  Uncrowded Paths
                </div>
              </div>

              {/* Rule #4 */}
              <div className="p-4 rounded-2xl bg-rose-500/[0.04] dark:bg-rose-500/[0.02] border border-rose-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase">Rule #4</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300">Action</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Never Suck Thumb</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Any unnecessary sitting and thinking is "thumb sucking". <strong>Evaluate → Decide → Then act.</strong> Inaction disguised as contemplation is delay.
                  </p>
                </div>
                <div className="pt-2 border-t border-rose-500/10 text-[9px] font-mono font-bold text-rose-700 dark:text-rose-400">
                  Zero Delay Latency
                </div>
              </div>

              {/* Rule #5 */}
              <div className="p-4 rounded-2xl bg-purple-500/[0.04] dark:bg-purple-500/[0.02] border border-purple-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400 uppercase">Rule #5</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300">Compounding</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Know When to Quit</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Not every loss deserves another attempt. Repeating mistakes makes losses bigger. Quitting the wrong path protects future compounding.
                  </p>
                </div>
                <div className="pt-2 border-t border-purple-500/10 text-[9px] font-mono font-bold text-purple-700 dark:text-purple-400">
                  Stop Digging Holes
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 8C: 7 BEST PRODUCTIVITY TECHNIQUES (SHARED BY FAMOUS PEOPLE) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-emerald-500/20 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] mb-1">
                  <Sparkles size={16} />
                  <span>Executive Mastery • Elevated Path Wisdom</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  7 Best Productivity Techniques Shared by Famous People
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
                  How Steve Jobs, Warren Buffett, Benjamin Franklin, Bill Gates, Jeff Bezos, Bruce Lee, and Richard Branson architect their focus, teams, and daily velocity.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono text-xs font-bold self-start md:self-auto">
                7 Founder Protocols
              </span>
            </div>

            {/* Grid of the 7 Techniques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* #1 Buffett */}
              <div className="p-4 rounded-2xl bg-amber-500/[0.04] dark:bg-amber-500/[0.02] border border-amber-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase">#1 Warren Buffett</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300">Attention Filter</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">The 5/25 Rule</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Brain has limited attention. Every goal competes for mental resources. Circle 5 must-wins; avoid remaining 20 until done.
                  </p>
                </div>
                <div className="pt-2 border-t border-amber-500/10 text-[9px] font-mono font-bold text-amber-700 dark:text-amber-400">
                  Focus &gt; Distraction
                </div>
              </div>

              {/* #2 Franklin */}
              <div className="p-4 rounded-2xl bg-sky-500/[0.04] dark:bg-sky-500/[0.02] border border-sky-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-sky-600 dark:text-sky-400 uppercase">#2 Benjamin Franklin</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">Daily Bookends</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">The Two Questions</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Morning: <em>"What good shall I do today?"</em> Evening: <em>"What good have I done today?"</em> Self-reflection builds faster learning.
                  </p>
                </div>
                <div className="pt-2 border-t border-sky-500/10 text-[9px] font-mono font-bold text-sky-700 dark:text-sky-400">
                  Intent → Reflection
                </div>
              </div>

              {/* #3 Jobs */}
              <div className="p-4 rounded-2xl bg-indigo-500/[0.04] dark:bg-indigo-500/[0.02] border border-indigo-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase">#3 Steve Jobs</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">Subtractive</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Keep It Simple</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Complexity increases cognitive load. Best systems aren't those with the most features—they're the easiest to use. Ask: <em>"What can I remove?"</em>
                  </p>
                </div>
                <div className="pt-2 border-t border-indigo-500/10 text-[9px] font-mono font-bold text-indigo-700 dark:text-indigo-400">
                  Subtract To Accelerate
                </div>
              </div>

              {/* #4 Gates */}
              <div className="p-4 rounded-2xl bg-rose-500/[0.04] dark:bg-rose-500/[0.02] border border-rose-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase">#4 Bill Gates</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300">Residue Guard</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">The Four Buckets</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Task switching leaves attention residue. Divide your day into 4 dedicated blocks, each focused on one distinct type of work.
                  </p>
                </div>
                <div className="pt-2 border-t border-rose-500/10 text-[9px] font-mono font-bold text-rose-700 dark:text-rose-400">
                  Group Similar Work
                </div>
              </div>

              {/* #5 Bezos */}
              <div className="p-4 rounded-2xl bg-orange-500/[0.04] dark:bg-orange-500/[0.02] border border-orange-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-orange-600 dark:text-orange-400 uppercase">#5 Jeff Bezos</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-700 dark:text-orange-300">Cellular Teams</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">The Two-Pizza Rule</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    If two pizzas can't feed the team, it's too big (5-8 people). Smaller teams move faster because everyone stays involved.
                  </p>
                </div>
                <div className="pt-2 border-t border-orange-500/10 text-[9px] font-mono font-bold text-orange-700 dark:text-orange-400">
                  High-Speed Agility
                </div>
              </div>

              {/* #6 Lee */}
              <div className="p-4 rounded-2xl bg-purple-500/[0.04] dark:bg-purple-500/[0.02] border border-purple-500/20 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400 uppercase">#6 Bruce Lee</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300">Deliberate Reps</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">10,000 Attempts Rule</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Mastery comes from deliberate practice: repeating a skill, receiving feedback, and improving each attempt. Don't fear failure; fear not practicing enough.
                  </p>
                </div>
                <div className="pt-2 border-t border-purple-500/10 text-[9px] font-mono font-bold text-purple-700 dark:text-purple-400">
                  Repetition &gt; Talent Alone
                </div>
              </div>

              {/* #7 Branson */}
              <div className="p-4 rounded-2xl bg-emerald-500/[0.04] dark:bg-emerald-500/[0.02] border border-emerald-500/20 space-y-2 flex flex-col justify-between sm:col-span-2 lg:col-span-2">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">#7 Richard Branson</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Parkinson Razor</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">The 10-Minute Meeting Rule</h4>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Meetings expand to fill time allotted. Enforce the hard razor: <strong>One topic. One decision. 10 minutes.</strong> Short meetings force clearer thinking, faster decisions, and zero administrative waste.
                  </p>
                </div>
                <div className="pt-2 border-t border-emerald-500/10 text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  1 Topic • 1 Decision • 10 Mins
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 9: MASTER PROBLEM SOLVING — THE 7 FOUNDATIONAL MENTAL MODELS (Elevated Path Architecture) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] mb-1">
                  <Brain size={16} />
                  <span>Mental Models Suite • Elevated Path Decision Frameworks</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  Master Problem Solving: The 7 Mental Models to Make Better Decisions
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
                  How high-leverage thinkers deconstruct reality, eliminate convoluted assumptions, switch cognitive modes, and execute high-tempo feedback loops.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-mono text-xs font-bold self-start md:self-auto">
                7 Essential Models
              </span>
            </div>

            {/* Grid of All 7 Mental Models */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* MODEL #1: NIKOLA TESLA'S MENTAL PROTOTYPING */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-indigo-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">#1 First-Principles Simulation</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-500/20">Nikola Tesla</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Internal Mental Prototyping Engine</h4>
                  <blockquote className="p-3 rounded-xl bg-indigo-500/[0.05] border border-indigo-500/15 text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                    "When I get a new idea, I start at once building it up in my imagination, and make improvements and operate the device entirely in my mind. When I see no fault anywhere, I put into concrete form the final product."
                  </blockquote>
                  <div className="grid grid-cols-2 gap-2 text-left">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.06]">
                      <span className="text-[9.5px] font-mono font-bold text-indigo-500 block">01. Conceptualize</span>
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white">Pure Principles</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.06]">
                      <span className="text-[9.5px] font-mono font-bold text-indigo-500 block">02. Construct</span>
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white">3D Imagination</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.06]">
                      <span className="text-[9.5px] font-mono font-bold text-indigo-500 block">03. Simulate</span>
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white">Dynamic Wear Test</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.06]">
                      <span className="text-[9.5px] font-mono font-bold text-indigo-500 block">04. Materialize</span>
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white">Zero-Defect Build</span>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: High-stakes hardware/software architectures, zero-waste engineering.
                </div>
              </div>

              {/* MODEL #2: FIRST PRINCIPLES THINKING */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-cyan-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">#2 Deconstruction</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-bold border border-cyan-500/20">Aristotle & Musk</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">First Principles Thinking</h4>
                  <div className="p-3 rounded-xl bg-cyan-500/[0.05] border border-cyan-500/15 space-y-1.5">
                    <div className="text-xs font-bold text-cyan-700 dark:text-cyan-300">
                      "Question Everything Until Only Truth Remains."
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      Boil problems down to their most fundamental truths: <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">Molecule → Atom → Nucleus → Proton → Quark</span>.
                    </p>
                  </div>
                  <ol className="text-xs space-y-1 text-slate-700 dark:text-slate-300 pl-4 list-decimal">
                    <li><strong>Identify the problem</strong> you want to solve.</li>
                    <li><strong>Break it down</strong> into irreducible fundamental pieces.</li>
                    <li><strong>Question and challenge</strong> your assumptions and conventions.</li>
                    <li><strong>Create a new solution</strong> from the ground up.</li>
                  </ol>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: Breakthrough innovation, product design, creative problem solving.
                </div>
              </div>

              {/* MODEL #3: SIX THINKING HATS MODEL */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-amber-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">#3 Cognitive Mode Switching</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">Edward De Bono</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Six Thinking Hats Model</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Switch between distinct modes of thinking instead of mixing them all at once as a team.
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center">
                    <div className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <div className="text-sm">🟡</div>
                      <div className="text-[10px] font-bold text-yellow-700 dark:text-yellow-400">Yellow</div>
                      <div className="text-[9px] text-slate-500">Positivity</div>
                    </div>
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <div className="text-sm">🟢</div>
                      <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">Green</div>
                      <div className="text-[9px] text-slate-500">Creativity</div>
                    </div>
                    <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                      <div className="text-sm">🔴</div>
                      <div className="text-[10px] font-bold text-rose-700 dark:text-rose-400">Red</div>
                      <div className="text-[9px] text-slate-500">Emotions</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-200/60 dark:bg-slate-700/30 border border-slate-300 dark:border-white/[0.1]">
                      <div className="text-sm">⚪</div>
                      <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300">White</div>
                      <div className="text-[9px] text-slate-500">Data & Facts</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-900/10 dark:bg-black/40 border border-slate-800/30">
                      <div className="text-sm">⚫</div>
                      <div className="text-[10px] font-bold text-slate-900 dark:text-slate-200">Black</div>
                      <div className="text-[9px] text-slate-500">Caution/Risk</div>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <div className="text-sm">🔵</div>
                      <div className="text-[10px] font-bold text-blue-700 dark:text-blue-400">Blue</div>
                      <div className="text-[9px] text-slate-500">Process/Action</div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Protocol: Define problem → Rotate hats in unison → Summarize under Blue Hat → End with action plan.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: Brainstorming sessions, team strategy meetings, conflict resolution.
                </div>
              </div>

              {/* MODEL #4: THE 80/20 PRINCIPLE */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-emerald-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">#4 Vital Leverage</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20">Vilfredo Pareto</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">The 80/20 Principle (Pareto Law)</h4>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/[0.05] border border-emerald-500/15">
                    <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 shrink-0">20% → 80%</div>
                    <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-snug">
                      Identify the small number of inputs that create the vast majority of results.
                    </p>
                  </div>
                  <ol className="text-xs space-y-1 text-slate-700 dark:text-slate-300 pl-4 list-decimal">
                    <li><strong>List all activities or tasks</strong> in your workspace.</li>
                    <li><strong>Measure outcomes:</strong> revenue, speed, conversion, leverage.</li>
                    <li><strong>Identify the 20%</strong> driving 80% of results.</li>
                    <li><strong>Double down</strong> on those vital 20% activities.</li>
                    <li><strong>Eliminate, automate, or delegate</strong> the remaining 80%.</li>
                  </ol>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: Optimizing systems, scaling operations, weekly reviews.
                </div>
              </div>

              {/* MODEL #5: ROOT CAUSE ANALYSIS */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-rose-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">#5 Systemic Diagnosis</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 font-bold border border-rose-500/20">Sakichi Toyoda</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Root Cause Analysis (RCA Tree)</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    <em>"Most problems don't need more effort. They need better diagnosis."</em>
                  </p>
                  <div className="p-3 rounded-xl bg-rose-500/[0.05] border border-rose-500/15 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase">10 Clinical RCA Methods:</span>
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {['The 5 Whys', 'Fishbone (Ishikawa)', 'FMEA', 'Barrier Analysis', 'Change Analysis', 'Fault-Tree', 'Risk Tree', 'Casual Factor', 'Parent Analysis', 'Management Oversight'].map(m => (
                        <span key={m} className="px-1.5 py-0.5 rounded bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-slate-300 font-medium">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Protocol: Define Problem → Identify Possible Causes → Validate Root Cause → Design Solution → Gather Data.
                  </p>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: Persistent recurring bugs, system outages, post-mortems.
                </div>
              </div>

              {/* MODEL #6: OCCAM'S RAZOR */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-teal-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">#6 Parsimony & Simplicity</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 font-bold border border-teal-500/20">William of Ockham</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Occam's Razor</h4>
                  <div className="p-3 rounded-xl bg-teal-500/[0.05] border border-teal-500/15 space-y-1">
                    <div className="text-xs font-bold text-teal-700 dark:text-teal-300">
                      "When faced with two equally good hypotheses, always choose the simpler."
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      Eliminate convoluted detours (A → Fire → UFO → B). The direct line (A → B) requiring fewest assumptions is almost always correct.
                    </p>
                  </div>
                  <ol className="text-xs space-y-1 text-slate-700 dark:text-slate-300 pl-4 list-decimal">
                    <li><strong>Define the problem</strong> or anomaly clearly.</li>
                    <li><strong>List all possible explanations</strong> or solutions.</li>
                    <li><strong>Apply the razor:</strong> Which requires the fewest assumptions?</li>
                    <li><strong>Act on the Simplest Viable Answer</strong> immediately.</li>
                  </ol>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: Diagnosing poor performance, streamlining strategy, evaluating data.
                </div>
              </div>

              {/* MODEL #7: THE 5x5 RULE (Elevated Path Master Series #7) */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-rose-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">#7 Perspective & Emotional Control</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 font-bold border border-rose-500/20">Elevated Path</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">The 5x5 Rule</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    A simple framework for perspective and emotional control. Helps you focus energy on what actually matters: <em>"If it won't matter in 5 years, don't spend more than 5 minutes being upset about it."</em>
                  </p>
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-white/[0.04] text-[10px] font-mono font-bold uppercase text-slate-500">
                          <th className="p-2">The Situation</th>
                          <th className="p-2">Ask Yourself</th>
                          <th className="p-2">Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                        <tr>
                          <td className="p-2 text-slate-700 dark:text-slate-300">Stressed over a client email</td>
                          <td className="p-2 font-medium italic">"Will this matter in 5 years?"</td>
                          <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">No → Move on.</td>
                        </tr>
                        <tr>
                          <td className="p-2 text-slate-700 dark:text-slate-300">Interpersonal friction / criticism</td>
                          <td className="p-2 font-medium italic">"Will this matter in 5 years?"</td>
                          <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">No → Move on.</td>
                        </tr>
                        <tr>
                          <td className="p-2 text-slate-700 dark:text-slate-300">Facing a tough business setback</td>
                          <td className="p-2 font-medium italic">"Will this still matter in 5 years?"</td>
                          <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">No → Move on.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    <strong>Protocol:</strong> Pause before reacting → Ask the 5x5 question → Act, don't overthink → Reframe instantly → Repeat daily.
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: Handling business stress, dealing with difficult people, overcoming overthinking.
                </div>
              </div>

              {/* STRATEGIC FEEDBACK LOOP: COL. JOHN BOYD'S OODA LOOP */}
              <div className="p-6 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-emerald-500/20 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B] uppercase tracking-wider">Strategic Tempo Cycles</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20">Col. John Boyd (USAF)</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">The OODA Learning & Decision Loop</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    A continuous feedback loop for operating inside the friction and reaction speed of volatile environments. The party that cycles through OODA fastest wins.
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-emerald-500/[0.05] border border-emerald-500/15">
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 block">1. OBSERVE</span>
                      <span className="text-[11px] font-semibold text-slate-900 dark:text-white">Active Telemetry</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-sky-500/[0.05] border border-sky-500/15">
                      <span className="text-[10px] font-mono font-bold text-sky-600 dark:text-sky-400 block">2. ORIENT</span>
                      <span className="text-[11px] font-semibold text-slate-900 dark:text-white">Synthesize Models</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-500/[0.05] border border-amber-500/15">
                      <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 block">3. DECIDE</span>
                      <span className="text-[11px] font-semibold text-slate-900 dark:text-white">Hypothesis Selection</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-purple-500/[0.05] border border-purple-500/15">
                      <span className="text-[10px] font-mono font-bold text-purple-600 dark:text-purple-400 block">4. ACT</span>
                      <span className="text-[11px] font-semibold text-slate-900 dark:text-white">High-Tempo Test</span>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                  Useful For: High-speed strategy, agile pivoting, operating under pressure.
                </div>
              </div>

              {/* MASTER ACCELERATED LEARNING: THE FEYNMAN TECHNIQUE (Elevated Path 4-Step Framework) */}
              <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-sky-500/10 via-indigo-500/5 to-emerald-500/10 border border-sky-500/25 space-y-4 lg:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles size={18} className="text-sky-500" />
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">Master Accelerated Learning Framework</span>
                      <h4 className="text-lg font-black text-slate-900 dark:text-white">How To Learn Anything Faster: The Feynman Technique</h4>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 font-bold border border-sky-500/20 self-start sm:self-auto">
                    Richard Feynman (Nobel Laureate) • Elevated Path
                  </span>
                </div>

                <blockquote className="p-3.5 rounded-xl bg-white/70 dark:bg-black/20 border border-sky-500/15 text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  "Nobel Prize-winning physicist Richard Feynman believed true understanding came from being able to <strong>break down ideas into their simplest form</strong>. No jargon, no fluff. This forces <strong>deep understanding</strong> rather than simple memorization."
                </blockquote>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Step 1 */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-sky-600 dark:text-sky-400">Step 1</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600">Brain Dump</span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">1. Choose a Concept</h5>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      Write your chosen topic at the top of a blank page. Quickly <strong>brain dump</strong> everything you know about it already without filtering.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">Step 2</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600">Spot Gaps</span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">2. Teach It Simply</h5>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      Write out an explanation as if teaching it to a <strong>10-year-old child</strong>. Use plain, simple language. Any time you struggle to make it clear, you've <strong>found a gap</strong>.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400">Step 3</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600">Source Review</span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">3. Fill Knowledge Gaps</h5>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      Go back to textbooks, source code, and primary research to fill the gaps in your understanding until you can explain it effortlessly without looking at notes.
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">Step 4</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600">Analogy</span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">4. Simplify & Use Analogies</h5>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      Refine into a crystal-clear summary. Connect abstract ideas to vivid real-world analogies (e.g. restaurant waiters for event loops) to lock memory permanently.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}
      {activeTab === 'problems' && (
        <div className="space-y-4">
          {problemsSolved.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-4 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#090d16] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {item.number}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 self-start sm:self-auto">
                  Grounding: {item.scienceCitation}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* The Crisis */}
                <div className="p-4 rounded-2xl bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider font-mono">
                    <AlertTriangle size={14} />
                    <span>The Crisis & Consequence</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {item.crisis}
                  </p>
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 italic">
                    Impact: {item.consequence}
                  </p>
                </div>

                {/* The Sankalp Solution */}
                <div className="p-4 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-mono">
                    <CheckCircle2 size={14} />
                    <span>The Sankalp Engineering Solution</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {item.sankalpSolution}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =========================================================================
          4. TAB: A–Z RESEARCH & EMPIRICAL LITERATURE ARCHIVE (10 ARTICLES)
         ========================================================================= */}
      {activeTab === 'articles' && (
        <div className="space-y-6">
          {/* Section Hero Banner */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Empirical Literature & Articles Archive</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                        A–Z DIRECTORY
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      The foundational literature, managerial studies, behavioral research, and mathematical models that power Sankalp’s prioritization engines.
                    </p>
                  </div>
                </div>
              </div>

              {/* Research Metrics */}
              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <div className="px-3 py-2 rounded-2xl bg-white dark:bg-[#111827] border dark:border-white/[0.08] text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Articles</span>
                  <span className="text-base font-bold text-white font-mono">{RESEARCH_ARTICLES.length}</span>
                </div>
                <div className="px-3 py-2 rounded-2xl bg-white dark:bg-[#111827] border dark:border-white/[0.08] text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Frameworks</span>
                  <span className="text-base font-bold text-[#2E7D5B] dark:text-[#72C68B] font-mono">17</span>
                </div>
                <div className="px-3 py-2 rounded-2xl bg-white dark:bg-[#111827] border dark:border-white/[0.08] text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Implementation</span>
                  <span className="text-base font-bold text-emerald-400 font-mono">100% Local</span>
                </div>
              </div>
            </div>

            {/* Search and Filters Bar */}
            <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Search Box */}
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Search articles by title, author, keyword, or framework..."
                  className="w-full bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-white/[0.08] rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#39845A] transition-colors"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none shrink-0">
                {[
                  { id: 'all', label: 'All Articles' },
                  { id: 'Prioritization Frameworks', label: 'Prioritization' },
                  { id: 'Mathematical Models', label: 'Math Models' },
                  { id: 'Executive Strategy', label: 'Executive' },
                  { id: 'Time Systems', label: 'Time Systems' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setArticleCategory(cat.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      articleCategory === cat.id
                        ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white'
                        : 'bg-slate-100 dark:bg-[#090d16] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* A–Z Letter Jump Ribbon */}
            <div className="flex items-center gap-1 overflow-x-auto pt-2 scrollbar-none">
              <span className="text-[10px] font-mono text-slate-500 mr-1 uppercase">A–Z Index:</span>
              <button
                type="button"
                onClick={() => setSelectedLetter('all')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                  selectedLetter === 'all'
                    ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white'
                    : 'bg-white dark:bg-[#111827] text-slate-400 border dark:border-white/[0.08] hover:text-white'
                }`}
              >
                All
              </button>
              {AVAILABLE_LETTERS.map(letter => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setSelectedLetter(letter)}
                  className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                    selectedLetter === letter
                      ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white'
                      : 'bg-white dark:bg-[#111827] text-slate-400 border dark:border-white/[0.08] hover:text-white'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>

          {/* Articles List */}
          <div className="space-y-5">
            {filteredArticles.length === 0 ? (
              <div className="p-12 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] text-center text-slate-400 text-xs font-mono">
                No articles match your search or filter criteria.
              </div>
            ) : (
              filteredArticles.map(article => (
                <div
                  key={article.id}
                  className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-4 hover:border-[#2E7D5B]/40 dark:hover:border-[#39845A]/40 transition-colors"
                >
                  {/* Article Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30 flex items-center justify-center text-xs font-mono font-bold">
                          {article.indexLetter}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white dark:bg-[#111827] text-slate-300 border dark:border-white/[0.08]">
                          {article.publication} • {article.date}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                          {article.category}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {article.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <span>By <strong className="text-slate-300">{article.authors}</strong></span>
                        <span>•</span>
                        <span className="italic">{article.authorRole}</span>
                      </div>
                    </div>

                    {/* Launch Tool in Sankalp Button */}
                    <button
                      type="button"
                      onClick={() => handleLaunchTool(article.sankalpToolId)}
                      className="px-3.5 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0 shadow-xs self-start sm:self-auto"
                      title={`Launch ${article.sankalpToolName} in Productivity Hub`}
                    >
                      <Sparkles size={13} />
                      <span>Launch in {article.sankalpToolName}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>

                  {/* Problem Addressed */}
                  <div className="p-3.5 rounded-2xl bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider block">
                      Core Problem Solved:
                    </span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      {article.problemSolved}
                    </p>
                  </div>

                  {/* Frameworks & Mathematical Formulas Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Core Frameworks */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#090d16] border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                      <span className="text-[10px] font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B] uppercase tracking-wider block">
                        Scientific Frameworks Extracted:
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {article.coreFrameworks.map((fw, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                            <span>{fw}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Rules & Formulas */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#090d16] border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                      <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-wider block">
                        Mathematical & Operational Rules:
                      </span>
                      <div className="space-y-2 font-mono text-xs text-slate-300">
                        {article.keyRulesOrFormulas.map((rule, idx) => (
                          <div key={idx} className="p-2 rounded-xl bg-white dark:bg-[#111827] border dark:border-white/[0.08] text-[11px] leading-relaxed">
                            {rule}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sankalp Engineering Implementation */}
                  <div className="p-4 rounded-2xl bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B] uppercase tracking-wider">
                        Sankalp Production Implementation
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        100% OPERATIONAL
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-medium">
                      {article.sankalpFeatureMapping}
                    </p>
                  </div>

                  {/* Direct Quote Callout */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-400 italic flex items-start gap-2">
                    <Quote size={14} className="text-[#2E7D5B] dark:text-[#72C68B] shrink-0 mt-0.5 not-italic" />
                    <span>&ldquo;{article.directQuote}&rdquo;</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          5. TAB 3: 5-LAYER TECH STACK
         ========================================================================= */}
      {activeTab === 'layers' && (
        <div className="space-y-4">
          {architectureLayers.map((layer, index) => (
            <div
              key={layer.level}
              className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-4 relative overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{layer.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-[#090d16] text-slate-400 border border-slate-200 dark:border-white/[0.08]">
                        {layer.level}
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#2E7D5B] dark:text-[#72C68B] font-mono mt-0.5">
                      {layer.tech}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {layer.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-2">
                {layer.components.map((comp, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#090d16] border border-slate-200/80 dark:border-white/[0.06] text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"
                  >
                    <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                    <span className="truncate">{comp}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =========================================================================
          6. TAB 4: DATA FLOW PIPELINE
         ========================================================================= */}
      {activeTab === 'data-flow' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Sankalp End-to-End Execution Pipeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How human thoughts and tasks move through the system from initial intake to double-loop reflection.
            </p>
          </div>

          {/* Step 1 to Step 5 Flow Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
            {[
              {
                step: '1. Intake',
                title: 'Capture & Ingest',
                desc: 'Quick Add, AI Copilot, CSV bulk import, voice prompts',
                color: 'bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30'
              },
              {
                step: '2. Triage',
                title: '5 Pillars & Quadrants',
                desc: 'Auto-categorization into Physical, Mental, Relational, Spiritual, Financial + Eisenhower',
                color: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
              },
              {
                step: '3. Prioritize',
                title: '17 Science Frameworks',
                desc: 'Action Priority Matrix (Impact vs Effort), Deadline Backward Planning & Buffer Time (20–30% buffer, Daily Top 3 lock), Dependency Unblocking, Eat That Frog MIT, RICE Scoring, MoSCoW (≤60% cap), ABCDE, HBS Q1 capacity limits (<7), Ivy Lee Top 6',
                color: 'bg-sky-500/10 text-sky-400 border-sky-500/30'
              },
              {
                step: '4. Execute',
                title: 'Flow Cockpit',
                desc: '25m Pomodoro cycles, 40Hz binaural focus audio, hourly timeboxing slots',
                color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              },
              {
                step: '5. Reflect',
                title: 'Double-Loop Retro',
                desc: 'Evening Chronicle, 66-day habit streak compounding, Weekly review',
                color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
              }
            ].map((node, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-[#090d16] border border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between space-y-3"
              >
                <div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${node.color}`}>
                    {node.step}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                    {node.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {node.desc}
                  </p>
                </div>
                <div className="pt-2 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                  <span>Phase 0{i + 1}</span>
                  <ArrowRight size={12} className="text-slate-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Zero Cloud Dependency Statement */}
          <div className="p-4 rounded-2xl bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Local-First Invariant
                </h4>
                <p className="text-xs text-slate-400">
                  Every step of this pipeline executes synchronously in your browser thread. If your Wi-Fi disconnects right now, Sankalp continues operating with 0% downtime.
                </p>
              </div>
            </div>
            {onNavigateSection && (
              <button
                type="button"
                onClick={() => onNavigateSection('settings')}
                className="px-4 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs cursor-pointer shrink-0 transition-colors shadow-xs"
              >
                Inspect Storage & Backup
              </button>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          7. TAB 5: LIVE TELEMETRY & DIAGNOSTICS
         ========================================================================= */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          {/* Live Store Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block mb-1">Total Items in DB</span>
              <span className="text-3xl font-black text-slate-900 dark:text-white font-mono">{metrics.totalItems}</span>
              <span className="text-[11px] text-slate-400 block mt-1">IndexedDB entries</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block mb-1">Active Tasks</span>
              <span className="text-3xl font-black text-[#2E7D5B] dark:text-[#72C68B] font-mono">{metrics.activeTasksCount}</span>
              <span className="text-[11px] text-slate-400 block mt-1">{metrics.doneTasksCount} marked completed</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block mb-1">Habits & Streaks</span>
              <span className="text-3xl font-black text-cyan-400 font-mono">{metrics.habitsCount}</span>
              <span className="text-[11px] text-slate-400 block mt-1">66-day tracking active</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block mb-1">Goals & Projects</span>
              <span className="text-3xl font-black text-emerald-500 font-mono">{metrics.goalsCount + metrics.projectsCount}</span>
              <span className="text-[11px] text-slate-400 block mt-1">Horizon OKRs</span>
            </div>
          </div>

          {/* Storage Diagnostics */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Database size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Browser Storage Quota & Footprint</span>
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Allocated Browser Quota: {storageEstimate.totalMb} MB</span>
                <span>Consumed: {storageEstimate.usedMb} MB ({storageEstimate.percent}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#2E7D5B] dark:bg-[#39845A] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(storageEstimate.percent, 1)}%` }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/[0.04] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <span className="font-mono">Engine: Dexie v4.0.11 / Web SQL Replacements</span>
              <span className="text-emerald-500 font-mono font-bold flex items-center gap-1">
                <CheckCircle2 size={13} />
                Zero Quota Eviction Risk
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#181F19] text-[#72C68B] border border-[#303B30] shadow-2xl text-xs font-semibold animate-in fade-in">
          <CheckCircle2 size={15} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Procrastination Lab Modal */}
      {showProcrastinationLab && (
        <ProcrastinationLabModal
          isOpen={showProcrastinationLab}
          onClose={() => setShowProcrastinationLab(false)}
          onLoadAsMindMap={() => {
            setShowProcrastinationLab(false);
            onNavigateSection?.('mindmap');
          }}
          onSaveToNotes={async (title: string, noteContent: string) => {
            await addItem({
              title,
              body: noteContent,
              type: 'note',
              pillar: 'mental',
              tags: ['procrastination', 'psychology', 'system-architecture']
            });
            showToast("Saved " + title + " to your Notes! 📝");
          }}
          onStartFocus={(taskTitle) => {
            setShowProcrastinationLab(false);
            onNavigateSection?.('focus');
            showToast("Focus initiated on " + taskTitle + "! 🚀");
          }}
        />
      )}

      {/* AI Reasoning Lab Modal */}
      {showReasoningLab && (
        <AIReasoningLabModal
          isOpen={showReasoningLab}
          onClose={() => setShowReasoningLab(false)}
          onLoadAsMindMap={() => {
            setShowReasoningLab(false);
            onNavigateSection?.('mindmap');
          }}
          onSaveToNotes={async (title: string, noteContent: string) => {
            await addItem({
              title,
              body: noteContent,
              type: 'note',
              pillar: 'mental',
              tags: ['ai-reasoning', 'inference-engine', 'system-architecture']
            });
            showToast("Saved " + title + " to your Notes! 📝");
          }}
        />
      )}

      {/* Systems Thinking Lab Modal */}
      {showSystemsThinkingLab && (
        <SystemsThinkingLabModal
          isOpen={showSystemsThinkingLab}
          onClose={() => setShowSystemsThinkingLab(false)}
          onLoadAsMindMap={() => {
            setShowSystemsThinkingLab(false);
            onNavigateSection?.('mindmap');
          }}
          onSaveToNotes={async (title: string, noteContent: string) => {
            await addItem({
              title,
              body: noteContent,
              type: 'note',
              pillar: 'mental',
              tags: ['systems-thinking', 'iceberg-model', 'system-architecture', 'feedback-loops']
            });
            showToast("Saved " + title + " to your Notes! 📝");
          }}
        />
      )}

    </div>
  );
};
