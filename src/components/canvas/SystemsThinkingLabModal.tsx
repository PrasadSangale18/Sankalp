import React, { useState, useMemo } from 'react';
import { 
  X, 
  Layers, 
  GitFork, 
  RotateCcw, 
  TrendingUp, 
  Compass, 
  CheckCircle2, 
  Copy, 
  Check, 
  BookOpen, 
  Clock, 
  Search, 
  ArrowRight,
  Filter,
  Sliders,
  DollarSign,
  Activity,
  AlertTriangle,
  Workflow,
  Maximize2,
  Zap
} from 'lucide-react';
import type { MindMapNodeData } from './HyperMindMapView';
import { useStore } from '../../store';

export interface SystemsThinkingLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadAsMindMap?: (data: MindMapNodeData) => void;
  onSaveToNotes?: (title: string, content: string) => void;
}

export const SYSTEMS_THINKING_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-systems-thinking',
  text: 'System Thinking: See the Whole. Solve the Real.',
  pillar: 'mental',
  notes: `# System Thinking: See the Whole. Solve the Real.
System Thinking is the ability to look at the BIG PICTURE, understand how parts connect, and solve problems at the root not just the surface.

> "You can't change what you don't understand. See the system. Change the game."
> *Remember: Don't just fix the problem. IMPROVE THE SYSTEM.*`,
  children: [
    {
      id: 'st-hidden-causes',
      text: '1. Hidden Causes (The Iceberg Model)',
      pillar: 'mental',
      notes: `## 1. Hidden Causes
The real problem is often not visible. Look deeper.

- **What You See (Above Water)**: Events & immediate symptoms.
- **What's Really There (Below Water)**:
  - Patterns & Trends: What has been happening over time?
  - System Structures: What policies, habits, or structures produce these patterns?
  - Mental Models: What underlying beliefs and assumptions keep the system in place?`,
      children: [
        { id: 'hc-events', text: 'Events: Surface symptoms (What happened?)' },
        { id: 'hc-patterns', text: 'Patterns: Trends over time (What keeps recurring?)' },
        { id: 'hc-structures', text: 'System Structures: Policies & habits driving patterns' },
        { id: 'hc-mental-models', text: 'Mental Models: Core beliefs sustaining the structure' }
      ]
    },
    {
      id: 'st-chain-reactions',
      text: '2. Chain Reactions (Second-Order Thinking)',
      pillar: 'mental',
      notes: `## 2. Chain Reactions
One action can trigger many results. Affects spread.

- **First-Order Effect**: The immediate obvious result.
- **Second-Order Effect**: The subsequent ripple across other life pillars.
- **Cross-Pillar Cascade**: Sleep deficit (Physical) degrades emotional bandwidth (Relational), impairing decision quality (Financial).`,
      children: [
        { id: 'cr-first-order', text: 'First-Order Effect: Immediate localized result' },
        { id: 'cr-second-order', text: 'Second-Order Effect: Downstream ripple consequences' },
        { id: 'cr-cross-pillar', text: 'Cross-Pillar Spillovers: Physical -> Mental -> Financial' }
      ]
    },
    {
      id: 'st-bottlenecks',
      text: '3. Bottlenecks (Theory of Constraints)',
      pillar: 'mental',
      notes: `## 3. Bottlenecks
A single constraint can slow down the whole system. Find and fix the bottleneck.

- **Goldratt's Rule**: Any improvement made anywhere other than the bottleneck is an illusion.
- **Throughput Constraint**: Your pipeline speed is governed strictly by its narrowest choke point.`,
      children: [
        { id: 'bn-identify', text: 'Identify: Pinpoint the single narrowest choke point' },
        { id: 'bn-exploit', text: 'Exploit: Maximize throughput through the constraint' },
        { id: 'bn-subordinate', text: 'Subordinate: Align all secondary resources to support it' }
      ]
    },
    {
      id: 'st-feedback-loops',
      text: '4. Feedback Loops (Reinforcing vs Balancing)',
      pillar: 'mental',
      notes: `## 4. Feedback Loops
Systems have loops that either help or hurt growth.

- **Reinforcing Loops (+)**: Compound growth or vicious spirals (e.g., consistency -> momentum -> higher output).
- **Balancing Loops (-)**: Self-correcting mechanisms that maintain stability and prevent burnout (e.g., sleep debt driving forced rest).`,
      children: [
        { id: 'fl-reinforcing', text: '(+) Reinforcing: Compounding momentum & growth spirals' },
        { id: 'fl-balancing', text: '(-) Balancing: Homeostatic stability & burnout resistance' },
        { id: 'fl-delays', text: 'System Delays: Time lag between action and visible outcome' }
      ]
    },
    {
      id: 'st-optimization',
      text: '5. Optimization (High-Leverage Points)',
      pillar: 'mental',
      notes: `## 5. Optimization
Make the best use of limited resources to get better results. Work smarter, not just harder.

- **The Fulcrum & Lever**: Place minimal force at the point of maximum leverage to move colossal boudlers.
- **Donella Meadows' Rules**: Change system parameters, feedback delay, or rules rather than brute-forcing effort.`,
      children: [
        { id: 'op-fulcrum', text: 'The Fulcrum: Finding high-leverage intervention points' },
        { id: 'op-efficiency', text: 'Smart Allocation: Maximum outcome per unit of energy' },
        { id: 'op-automation', text: 'Systemization: Automate repeated decisions and workflows' }
      ]
    },
    {
      id: 'st-logic',
      text: '6. Logic (Cause & Effect Relationships)',
      pillar: 'mental',
      notes: `## 6. Logic
Every system follows cause and effect. Understand the relationships.

- **Causal Diagrams**: Map dependencies clearly before modifying components.
- **Correlation != Causation**: Validate whether an intervention directly addresses the root mechanism.`,
      children: [
        { id: 'lg-cause-effect', text: 'Cause -> Effect: Mapping direct dependencies' },
        { id: 'lg-root-cause', text: 'Root Cause Analysis: 5-Whys to find the core origin' }
      ]
    },
    {
      id: 'st-flow-mgmt',
      text: '7. Flow Management (Laminar Progress)',
      pillar: 'mental',
      notes: `## 7. Flow Management
Good flow = smooth progress. Manage how things move through the system.

- **Little's Law**: Lead Time = Work in Progress (WIP) / Throughput.
- **Limit WIP**: Reducing active simultaneous projects dramatically accelerates delivery velocity.`,
      children: [
        { id: 'fm-wip-limits', text: "Little's Law: Limit WIP to reduce cycle time" },
        { id: 'fm-laminar', text: 'Laminar Throughput: Minimize friction & context switches' },
        { id: 'fm-batching', text: 'Batching: Group similar cognitive loads together' }
      ]
    },
    {
      id: 'st-bottleneck-detection',
      text: '8. Bottleneck Detection (Find Blockers First)',
      pillar: 'mental',
      notes: `## 8. Bottleneck Detection
Always find the biggest blocker first.

- **Critical Path Analysis**: What single blocked item is preventing downstream milestones from activating?
- **Active Triage**: Relentlessly clear blockers before accepting new incoming work.`,
      children: [
        { id: 'bd-magnifier', text: 'Pinpoint Blockers: Identify what is stalled in Q1' },
        { id: 'bd-clear-path', text: 'Clear Path: Solve blocker before starting new initiatives' }
      ]
    },
    {
      id: 'st-scalability',
      text: '9. Scalability (Design to Grow Without Breaking)',
      pillar: 'mental',
      notes: `## 9. Scalability
Can the system handle growth? Design so it can grow without breaking.

- **Modular Architecture**: Decouple projects into autonomous components.
- **Antifragility**: Design routines that gain strength from volatility rather than crumbling under stress.`,
      children: [
        { id: 'sc-modular', text: 'Modularity: Decoupled tasks that execute independently' },
        { id: 'sc-antifragile', text: 'Antifragile Habits: Systems strengthened by adversity' }
      ]
    },
    {
      id: 'st-resource-planning',
      text: '10. Resource Planning (Time, Energy, Capital, Focus)',
      pillar: 'mental',
      notes: `## 10. Resource Planning
Plan how to use time, money, people, and energy wisely. Right resource, right place, right time.

- **Time (Chronos)**: Fixed 24h allocation.
- **Energy (Battery)**: Circadian chronotype alignment.
- **Capital (Runway)**: Financial security backing decisions.
- **Attention (Focus)**: The ultimate scarce resource in deep work.`,
      children: [
        { id: 'rp-time', text: 'Time: Calendar defense & protected focus blocks' },
        { id: 'rp-energy', text: 'Energy: Circadian peak scheduling & recovery' },
        { id: 'rp-capital', text: 'Capital: Financial runway enabling bold action' },
        { id: 'rp-focus', text: 'Attention: Eliminating low-value cognitive leakage' }
      ]
    }
  ]
};

export const FIRST_PRINCIPLES_PRESETS = [
  {
    title: 'Elon Musk: Battery Cost Breakthrough',
    problem: 'EV battery packs cost $600/kWh, rendering mass-market electric vehicles economically infeasible.',
    pieces: 'Cobalt, Nickel, Aluminum, Carbon, Liquid Electrolyte, Steel Casing, Separator Film, Assembly Energy.',
    assumptions: 'Assumption: Battery packs must cost $600/kWh because tier-1 suppliers charge that. Physics says: Spot market cost of raw chemical elements on the London Metal Exchange is ~$80/kWh.',
    solution: 'Procure raw chemical elements directly. Engineer dry-electrode coating and automated Gigafactory pack assembly in-house to reduce pack costs below $100/kWh.'
  },
  {
    title: 'Startup: Zero-Budget Customer Acquisition',
    problem: 'Paid Meta/Google ads cost $350 per customer, destroying company unit economics.',
    pieces: 'Attention capture, Value demonstration, Conversion funnel, Product utility, Sharing mechanic.',
    assumptions: 'Assumption: B2B products require paid advertising. Physics says: People share artifacts they are proud of creating with coworkers.',
    solution: 'Turn user exports into interactive shareable public links with subtle attribution ("Built with Sankalp"). Virality coefficient k > 1.2 at $0 CAC.'
  },
  {
    title: 'Personal: Deep Work Under Distraction',
    problem: 'Feeling chronically behind on major creative projects despite working 10 hours a day.',
    pieces: 'Total waking hours (16h), Meeting blocks (4h), Context switches (40x), Limbic notifications (120x).',
    assumptions: 'Assumption: Professionalism requires replying to messages within 10 minutes. Physics says: Context switching incurs a 23-minute attention residue cost.',
    solution: 'Block 8:00 AM - 10:30 AM as Inviolable Deep Work. Phone placed in another room. Process messages only in two scheduled batches (11:00 AM & 4:30 PM).'
  }
];

export const SystemsThinkingLabModal: React.FC<SystemsThinkingLabModalProps> = ({
  isOpen,
  onClose,
  onLoadAsMindMap,
  onSaveToNotes
}) => {
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);
  const [selectedConceptIndex, setSelectedConceptIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'principles' | 'diagnosis' | 'mental-models' | 'mindmap-preview'>('principles');
  const [selectedHat, setSelectedHat] = useState<'white' | 'red' | 'black' | 'yellow' | 'green' | 'blue'>('white');
  const [modelSavedToast, setModelSavedToast] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);

  // Interactive First Principles Lab State
  const [showFpLab, setShowFpLab] = useState(false);
  const [fpProblem, setFpProblem] = useState('');
  const [fpPieces, setFpPieces] = useState('');
  const [fpAssumptions, setFpAssumptions] = useState('');
  const [fpSolution, setFpSolution] = useState('');
  const [fpCopied, setFpCopied] = useState(false);
  const [fpAddedTask, setFpAddedTask] = useState(false);

  // Live System Diagnostic Telemetry derived from real user items in store
  const liveSystemDiagnosis = useMemo(() => {
    const activeTasks = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isArchived && i.status !== 'done' && i.status !== 'dropped');
    const completedTasks = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isArchived && i.status === 'done');
    const q1UrgentImportant = activeTasks.filter(t => t.quadrant === 'do');
    const q2Decide = activeTasks.filter(t => t.quadrant === 'decide');
    const now = Date.now();
    const overdue = activeTasks.filter(t => t.deadline && t.deadline < now);

    // Pillar breakdown
    const pillarCounts: Record<string, number> = {
      physical: 0,
      mental: 0,
      relational: 0,
      spiritual: 0,
      financial: 0
    };
    activeTasks.forEach(t => {
      const p = t.pillar || 'mental';
      if (pillarCounts[p] !== undefined) pillarCounts[p]++;
    });

    // WIP Health Score (0 - 100)
    // Little's Law: optimal active WIP is 5-15 tasks
    const wipCount = activeTasks.length;
    let wipStatus: 'Optimal' | 'Congested' | 'Critical Overload' = 'Optimal';
    let wipColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';

    if (wipCount > 25) {
      wipStatus = 'Critical Overload';
      wipColor = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    } else if (wipCount > 12) {
      wipStatus = 'Congested';
      wipColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    }

    // Bottleneck detection
    const hasQ1Bottleneck = q1UrgentImportant.length > 7;
    const hasOverdueBottleneck = overdue.length > 0;
    const neglectedPillars = Object.entries(pillarCounts).filter(([_, count]) => count === 0).map(([p]) => p);

    return {
      totalActiveWip: wipCount,
      completedCount: completedTasks.length,
      q1Count: q1UrgentImportant.length,
      q2Count: q2Decide.length,
      overdueCount: overdue.length,
      wipStatus,
      wipColor,
      hasQ1Bottleneck,
      hasOverdueBottleneck,
      overdueItems: overdue.slice(0, 3),
      q1Items: q1UrgentImportant.slice(0, 3),
      pillarCounts,
      neglectedPillars
    };
  }, [items]);

  const concepts = [
    {
      id: 1,
      name: 'Hidden Causes',
      tagline: 'The real problem is often not visible. Look deeper.',
      icon: Search,
      illustration: 'Iceberg Model',
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10 border-cyan-500/20',
      description: 'Symptoms on the surface are just events. The underlying structure (habits, policies, and mental models) continually regenerates the events.',
      systemAction: 'When a task stalls repeatedly, do not just reschedule it. Ask: what structural friction or hidden fear creates this resistance?'
    },
    {
      id: 2,
      name: 'Chain Reactions',
      tagline: 'One action can trigger many results. Affects spread.',
      icon: GitFork,
      illustration: 'Domino Cascade',
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
      description: 'Second-order thinking: Never ask only "What will this do immediately?" Always ask "And then what happens across my health, focus, and relationships?"',
      systemAction: 'Notice cross-pillar spillovers: Improving sleep immediately raises mental clarity and unlocks higher productivity velocity.'
    },
    {
      id: 3,
      name: 'Bottlenecks',
      tagline: 'A single constraint can slow down the whole system.',
      icon: Filter,
      illustration: 'Constricted Pipe',
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      description: 'Theory of Constraints: A system can only process work as fast as its narrowest bottleneck. Optimizing non-bottlenecks is waste.',
      systemAction: 'Identify the single hardest blocker holding back your week and eliminate it first before touching minor tasks.'
    },
    {
      id: 4,
      name: 'Feedback Loops',
      tagline: 'Systems have loops that either help or hurt growth.',
      icon: RotateCcw,
      illustration: 'Dual Loops (+ / -)',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      description: 'Reinforcing loops build exponential momentum. Balancing loops push back to maintain stability and prevent burnout.',
      systemAction: 'Design positive reinforcing loops (e.g. daily micro-habits -> streak pride -> automatic execution).'
    },
    {
      id: 5,
      name: 'Optimization',
      tagline: 'Make the best use of limited resources to get better results.',
      icon: Sliders,
      illustration: 'The Fulcrum & Lever',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10 border-purple-500/20',
      description: 'Donella Meadows: High leverage points produce maximum output with minimum force. Work smarter at the fulcrum, not just harder.',
      systemAction: 'Invest time in building reusable templates and systems rather than re-executing repetitive manual tasks.'
    },
    {
      id: 6,
      name: 'Logic',
      tagline: 'Every system follows cause and effect. Understand relationships.',
      icon: Workflow,
      illustration: 'Cause -> Effect Mapping',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/20',
      description: 'Map out the logical mechanism driving your outcomes. Understand why something worked, not just that it happened.',
      systemAction: 'Use retrospective debriefs after flow sessions to document root cause insights into your Second Brain.'
    },
    {
      id: 7,
      name: 'Flow Management',
      tagline: 'Good flow = smooth progress. Manage how things move.',
      icon: Activity,
      illustration: 'Laminar River',
      color: 'text-teal-400',
      bgColor: 'bg-teal-500/10 border-teal-500/20',
      description: "Little's Law: Limiting active Work-In-Progress (WIP) directly minimizes lead time and clears cognitive congestion.",
      systemAction: 'Keep active Q1 (Do First) tasks capped between 5 and 7. Do not pull new tasks until the active queue is delivered.'
    },
    {
      id: 8,
      name: 'Bottleneck Detection',
      tagline: 'Always find the biggest blocker first.',
      icon: AlertTriangle,
      illustration: 'Magnifying Glass',
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10 border-rose-500/20',
      description: 'Proactively search for stalled items, overdue deadlines, and emotional resistance before they cascade into system failures.',
      systemAction: 'Launch Resistance Buster on any task delayed more than 48 hours to shrink it into a 2-minute micro-starter.'
    },
    {
      id: 9,
      name: 'Scalability',
      tagline: 'Can the system handle growth? Design so it grows without breaking.',
      icon: TrendingUp,
      illustration: 'Ascending Curve',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      description: 'Antifragile systems decouple components so unexpected surges or shocks do not cause a total collapse of daily routines.',
      systemAction: 'Modularize projects into small, atomic tasks that can be paused, resumed, or delegated without losing state.'
    },
    {
      id: 10,
      name: 'Resource Planning',
      tagline: 'Plan how to use time, money, people, and energy wisely.',
      icon: DollarSign,
      illustration: 'Time • Energy • Capital',
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      description: 'True resource planning balances 4 currencies: Chronos (Time), Battery (Circadian Energy), Runway (Capital), and Focus (Attention).',
      systemAction: 'Align hardest cognitive tasks with your peak circadian alertness window, reserving trough hours for admin.'
    }
  ];

  const handleCopyManifesto = () => {
    const text = `# SYSTEM THINKING: SEE THE WHOLE. SOLVE THE REAL.
System Thinking is the ability to look at the BIG PICTURE, understand how parts connect, and solve problems at the root not just the surface.

${concepts.map(c => `### ${c.id}. ${c.name.toUpperCase()}
> ${c.tagline}
- **Principle**: ${c.description}
- **System Action**: ${c.systemAction}
`).join('\n')}

> "You can't change what you don't understand. See the system. Change the game."
> Remember: Don't just fix the problem. IMPROVE THE SYSTEM.`;

    navigator.clipboard.writeText(text);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2500);
  };

  const handleSaveToNotesAction = () => {
    if (onSaveToNotes) {
      const text = `# System Thinking: See the Whole. Solve the Real.
System Thinking is the ability to look at the BIG PICTURE, understand how parts connect, and solve problems at the root not just the surface.

${concepts.map(c => `## ${c.id}. ${c.name}
*${c.tagline}*

- **Mechanism**: ${c.description}
- **Systemic Execution**: ${c.systemAction}
`).join('\n\n')}

---
*Generated by Sankalp Systems Thinking Engine*`;

      onSaveToNotes('System Thinking Manifesto (10 Core Principles)', text);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="systems-thinking-modal-title"
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[var(--bg-base)] border border-[var(--border-default)] rounded-3xl shadow-2xl flex flex-col text-[var(--text-primary)]"
      >
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[var(--border-default)] flex items-center justify-between gap-4 shrink-0 bg-[var(--bg-surface)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl ui-icon-accent flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-[11px] font-mono tracking-widest text-[var(--accent-ink)] uppercase font-bold">
                  Systems Design Engine
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                  10 Core Principles
                </span>
              </div>
              <h2 id="systems-thinking-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight flex items-center gap-2">
                <span>System Thinking: See the Whole. Solve the Real.</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onLoadAsMindMap && (
              <button
                type="button"
                onClick={() => onLoadAsMindMap(SYSTEMS_THINKING_MINDMAP_DATA)}
                className="px-3.5 py-1.5 rounded-xl sankalp-btn-primary text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Open directly in Mind Map Canvas"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Open in Mind Map</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Close Systems Engine"
              onClick={onClose}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-all cursor-pointer"
              title="Close Systems Engine"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2.5 bg-[var(--bg-surface-elevated)] border-b border-[var(--border-default)] flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('principles')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'principles'
                  ? 'ui-badge-accent font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              10 Basic Ideas Visual Atlas
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('diagnosis')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'diagnosis'
                  ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Live Life System Diagnostic</span>
              {liveSystemDiagnosis.hasQ1Bottleneck && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mental-models')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'mental-models'
                  ? 'ui-badge-accent font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>7 Mental Models & RCA Tree</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyManifesto}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] flex items-center gap-1.5 transition-all cursor-pointer"
              title="Copy System Thinking Manifesto"
            >
              {hasCopied ? <Check className="w-3 h-3 text-[var(--status-success)]" /> : <Copy className="w-3 h-3" />}
              <span>{hasCopied ? 'Copied' : 'Copy'}</span>
            </button>

            {onSaveToNotes && (
              <button
                type="button"
                onClick={handleSaveToNotesAction}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] flex items-center gap-1.5 transition-all cursor-pointer"
                title="Save Manifesto to Notes"
              >
                <BookOpen className="w-3 h-3 text-[var(--accent-ink)]" />
                <span>Save Note</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab 1: 10 Basic Ideas Visual Atlas */}
        {activeTab === 'principles' && (
          <div className="p-6 sm:p-8 flex flex-col gap-6">
            
            {/* Top Manifesto Banner */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--accent-ink)] uppercase tracking-wider">
                  <span>Core Axiom</span>
                  <span>•</span>
                  <span>Everything is Connected</span>
                </div>
                <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-relaxed">
                  "System Thinking is the ability to look at the BIG PICTURE, understand how parts connect, and solve problems at the root not just the surface."
                </p>
                <p className="text-xs text-[var(--text-secondary)] italic">
                  "Don't just fix the problem. IMPROVE THE SYSTEM."
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex items-center gap-3 shrink-0">
                <div className="w-8 h-8 rounded-lg ui-icon-accent flex items-center justify-center font-mono font-black text-sm">
                  10
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  <div className="font-bold text-[var(--text-primary)]">System Levers</div>
                  <div className="text-[var(--text-muted)]">Click any principle to inspect</div>
                </div>
              </div>
            </div>

            {/* Concept Grid: 10 Core Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {concepts.map((c, idx) => {
                const Icon = c.icon;
                const isSelected = selectedConceptIndex === idx;

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedConceptIndex(idx)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'ui-badge-accent shadow-xs'
                        : 'bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-[var(--text-muted)]">
                        0{c.id}
                      </span>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${c.bgColor} ${c.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-[var(--text-primary)] tracking-tight">{c.name}</h4>
                      <p className="text-[10.5px] text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                        {c.tagline}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--border-default)] flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
                      <span>{c.illustration}</span>
                      <ArrowRight className={`w-3 h-3 transition-transform ${isSelected ? 'translate-x-1 text-[var(--accent-ink)]' : 'text-[var(--text-muted)]'}`} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Principle Deep Dive Box */}
            {concepts[selectedConceptIndex] && (
              <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col gap-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-default)]">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md ui-badge-accent">
                      Principle #{concepts[selectedConceptIndex].id}
                    </span>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {concepts[selectedConceptIndex].name} — {concepts[selectedConceptIndex].illustration}
                    </h3>
                  </div>
                  <span className="text-xs text-slate-400 italic font-serif">
                    "{concepts[selectedConceptIndex].tagline}"
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06] space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      The System Mechanism
                    </span>
                    <p className="text-slate-200">
                      {concepts[selectedConceptIndex].description}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                      Sankalp Action Directive
                    </span>
                    <p className="text-emerald-200">
                      {concepts[selectedConceptIndex].systemAction}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Live Life System Diagnostic */}
        {/* TAB 3: 7 MENTAL MODELS & ROOT CAUSE ANALYSIS (Elevated Path) */}
        {activeTab === 'mental-models' && (
          <div className="p-6 space-y-6 max-w-6xl mx-auto animate-in fade-in duration-150">
            {/* Header Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-cyan-500/15 border border-indigo-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-400">
                  Elevated Path • Master Problem Solving
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
                  7 Core Schemas
                </span>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight">
                The 7 Mental Models to Make Better Decisions
              </h3>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                Deconstruct reality into first principles, separate team ego via De Bono's six hats, pinpoint system root causes, leverage Pareto's 80/20, apply Occam's razor, and execute inside the OODA loop.
              </p>
            </div>

            {/* Interactive Six Thinking Hats Studio */}
            <div className="p-5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
                <div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">Interactive Studio • Model #3</span>
                  <h4 className="text-sm font-bold text-white">Six Thinking Hats: Parallel Cognitive Mode Switcher</h4>
                </div>
                <div className="text-[11px] text-slate-400">Click a hat to focus collective intelligence:</div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                {[
                  { id: 'white', name: 'White Hat', role: 'Data & Facts', emoji: '⚪', color: 'border-slate-300 text-slate-200 bg-white/[0.05]', prompt: 'What information do we have? What data is missing? What are the verifiable objective facts?' },
                  { id: 'red', name: 'Red Hat', role: 'Emotions & Gut', emoji: '🔴', color: 'border-rose-500/40 text-rose-300 bg-rose-500/10', prompt: 'What are our visceral feelings, hunches, and emotional reactions without justification or apology?' },
                  { id: 'black', name: 'Black Hat', role: 'Caution & Risk', emoji: '⚫', color: 'border-slate-700 text-slate-300 bg-black/40', prompt: 'What could go wrong? What are the fatal risks, worst-case vulnerabilities, and regulatory pitfalls?' },
                  { id: 'yellow', name: 'Yellow Hat', role: 'Optimism & Value', emoji: '🟡', color: 'border-yellow-500/40 text-yellow-300 bg-yellow-500/10', prompt: 'What are the best-case upsides, long-term benefits, and highest-value opportunities if this succeeds?' },
                  { id: 'green', name: 'Green Hat', role: 'Creativity & Ideas', emoji: '🟢', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10', prompt: 'What unconventional out-of-the-box alternatives exist? How can we bypass legacy constraints?' },
                  { id: 'blue', name: 'Blue Hat', role: 'Process & Control', emoji: '🔵', color: 'border-blue-500/40 text-blue-300 bg-blue-500/10', prompt: 'What is our synthesis? What is our decision, execution roadmap, and next concrete action?' }
                ].map(hat => (
                  <button
                    key={hat.id}
                    type="button"
                    onClick={() => setSelectedHat(hat.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${hat.color} ${
                      selectedHat === hat.id ? 'ring-2 ring-white/50 shadow-md scale-[1.02]' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="text-xl mb-1">{hat.emoji}</div>
                    <div className="text-xs font-bold">{hat.name}</div>
                    <div className="text-[10px] text-slate-400">{hat.role}</div>
                  </button>
                ))}
              </div>

              {/* Active Hat Guide */}
              {(() => {
                const hatDetails = {
                  white: { name: 'White Hat (Data & Rationality)', prompt: 'What empirical metrics, telemetry, and unarguable facts exist? Where are the knowledge gaps?', action: 'Audit analytics, review error logs, and list ground-truth baseline numbers.' },
                  red: { name: 'Red Hat (Intuition & Emotional Bandwidth)', prompt: 'How does this decision feel emotionally? What does fear or excitation tell us about hidden stakes?', action: 'Express emotional hesitation without needing to defend it logically.' },
                  black: { name: 'Black Hat (Critical Risk Assessment)', prompt: 'Why might this fail? Where are the single points of failure, resource drains, and security risks?', action: 'Perform pre-mortem: assume complete catastrophe in 6 months; reverse-engineer causes.' },
                  yellow: { name: 'Yellow Hat (Value & Positive Leverage)', prompt: 'What is the highest-order payoff? Why is this problem worth solving at all?', action: 'Map out 10x multiplier scenarios and compound benefits across life pillars.' },
                  green: { name: 'Green Hat (Lateral & Creative Ideation)', prompt: 'What if all existing rules were abolished? What novel synthesis solves this effortlessly?', action: 'Generate 5 wild hypotheses; apply SCAMPER and cross-domain pollination.' },
                  blue: { name: 'Blue Hat (Orchestration & Decision Synthesis)', prompt: 'Summarize all perspectives. What is the final unambiguous verdict and next physical step?', action: 'Draft the definitive 1-page decision memorandum with allocated owners.' }
                }[selectedHat];

                return (
                  <div className="p-4 rounded-xl bg-black/30 border border-white/[0.06] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{hatDetails.name} Protocol</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (onSaveToNotes) {
                            onSaveToNotes(`Six Thinking Hats: ${hatDetails.name}`, `# Six Thinking Hats Decision Session\n\n**Active Mode:** ${hatDetails.name}\n\n**Key Question:** ${hatDetails.prompt}\n\n**Prescribed Action:** ${hatDetails.action}\n\n*Grounded in Edward De Bono & Elevated Path Systems Architecture*`);
                            setModelSavedToast('Saved Hat protocol to Notes!');
                            setTimeout(() => setModelSavedToast(null), 2500);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-white/[0.08] hover:bg-white/[0.14] text-[10px] text-slate-200 font-medium transition-colors cursor-pointer"
                      >
                        Save Mode to Notes
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 font-medium">{hatDetails.prompt}</p>
                    <div className="text-[11px] text-slate-400 font-mono">Action: {hatDetails.action}</div>
                  </div>
                );
              })()}
            </div>

            {/* 10 Root Cause Analysis Methods Tree */}
            <div className="p-5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                <div>
                  <span className="text-[10px] font-mono font-bold text-rose-400 uppercase">Sakichi Toyoda • Model #5</span>
                  <h4 className="text-sm font-bold text-white">Root Cause Analysis: 10 Diagnostic Methods</h4>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Better Diagnosis &gt; More Effort</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {[
                  { name: 'The 5 Whys', desc: 'Ask "Why?" 5 times iteratively to penetrate past symptoms to core failure.' },
                  { name: 'Fishbone Diagram', desc: 'Ishikawa diagram categorizing causes across People, Process, Machine, Environment.' },
                  { name: 'FMEA', desc: 'Failure Mode & Effects Analysis: score Severity x Occurrence x Detection.' },
                  { name: 'Barrier Analysis', desc: 'Identify which defensive barriers failed or were missing during breakdown.' },
                  { name: 'Change Analysis', desc: 'Compare baseline stable state vs failed state to isolate the single variable change.' },
                  { name: 'Fault-Tree Analysis', desc: 'Top-down deductive logic tree using Boolean gates (AND/OR) to trace failure.' },
                  { name: 'Risk Tree', desc: 'Probabilistic tree mapping cascading secondary and tertiary hazards.' },
                  { name: 'Casual Factor Tree', desc: 'Sequential timeline chart illustrating all contributor factors in event chain.' },
                  { name: 'Parent Analysis', desc: 'Group disparate minor incidents into overarching parent systemic dysfunctions.' },
                  { name: 'Management Oversight', desc: 'Evaluate organizational policies, review cadences, and leadership blindspots.' }
                ].map((rca, idx) => (
                  <div key={rca.name} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold text-rose-400">#{idx + 1}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-200">{rca.name}</div>
                    <p className="text-[10.5px] text-slate-400 leading-snug">{rca.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* First Principles & Occam's Razor Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Principles Card / Interactive Workbench */}
              <div className="p-5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--status-info)]/25 space-y-3 md:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30 uppercase">
                      Model #2 • Elevated Path Series
                    </span>
                    <h4 className="text-sm font-bold text-white">First Principles Thinking</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFpLab(!showFpLab)}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>{showFpLab ? 'Collapse Deconstructor' : '⚡ Open Interactive Deconstructor'}</span>
                  </button>
                </div>

                <blockquote className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-200">
                  <span className="font-bold text-cyan-300 block mb-0.5 font-mono text-[10px] uppercase">
                    "Question Everything Until Only Truth Remains."
                  </span>
                  "Boil problems down to their most fundamental physical/mathematical truths, and reason up from there."
                </blockquote>

                {/* Topology chain: Molecule -> Atom -> Nucleus -> Proton -> Quark */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-[11px] font-mono text-slate-300 overflow-x-auto gap-2">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="font-bold text-cyan-300">Molecule</span>
                    <span className="text-slate-500 text-[10px]">(Symptom)</span>
                  </div>
                  <ArrowRight size={12} className="text-slate-600 shrink-0" />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-sky-400" />
                    <span className="font-bold text-sky-300">Atom</span>
                    <span className="text-slate-500 text-[10px]">(Subsystem)</span>
                  </div>
                  <ArrowRight size={12} className="text-slate-600 shrink-0" />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    <span className="font-bold text-indigo-300">Nucleus</span>
                    <span className="text-slate-500 text-[10px]">(Core Structure)</span>
                  </div>
                  <ArrowRight size={12} className="text-slate-600 shrink-0" />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span className="font-bold text-purple-300">Proton</span>
                    <span className="text-slate-500 text-[10px]">(Component)</span>
                  </div>
                  <ArrowRight size={12} className="text-slate-600 shrink-0" />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-bold text-emerald-400">Quark</span>
                    <span className="text-slate-500 text-[10px]">(Ground Truth)</span>
                  </div>
                </div>

                {/* 4-Step Methodology Guide */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">1. Identify Problem</span>
                    <p className="text-[11px] text-slate-300">State the exact constraint or bottleneck you want to solve.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">2. Break Down Pieces</span>
                    <p className="text-[11px] text-slate-300">Deconstruct into fundamental material or logical building blocks.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">3. Challenge Assumptions</span>
                    <p className="text-[11px] text-slate-300">Strip away convention and analogical mimicry ("everyone does this").</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">4. Ground-Up Solution</span>
                    <p className="text-[11px] text-slate-300">Synthesize an original solution purely from first physical principles.</p>
                  </div>
                </div>

                {/* Interactive First Principles Workbench */}
                {showFpLab && (
                  <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 space-y-4 pt-4 animate-in fade-in duration-200">
                    {/* Presets */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block">
                        Load Landmark First-Principles Case Studies:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {FIRST_PRINCIPLES_PRESETS.map((fp, fpIdx) => (
                          <button
                            key={fpIdx}
                            type="button"
                            onClick={() => {
                              setFpProblem(fp.problem);
                              setFpPieces(fp.pieces);
                              setFpAssumptions(fp.assumptions);
                              setFpSolution(fp.solution);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/25 text-xs transition-colors cursor-pointer"
                          >
                            {fp.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 4 Interactive Input Blocks */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono flex items-center justify-center font-bold">1</span>
                          <span>Identify the Problem</span>
                        </label>
                        <textarea
                          rows={2}
                          value={fpProblem}
                          onChange={(e) => setFpProblem(e.target.value)}
                          placeholder="What specific problem are you trying to solve?"
                          className="w-full p-2.5 rounded-lg bg-black/40 border border-white/[0.1] text-xs text-slate-100 focus:outline-none focus:border-cyan-400 leading-relaxed font-sans"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono flex items-center justify-center font-bold">2</span>
                          <span>Break into Fundamental Pieces</span>
                        </label>
                        <textarea
                          rows={2}
                          value={fpPieces}
                          onChange={(e) => setFpPieces(e.target.value)}
                          placeholder="What are the absolute baseline physical, raw, or operational components?"
                          className="w-full p-2.5 rounded-lg bg-black/40 border border-white/[0.1] text-xs text-slate-100 focus:outline-none focus:border-cyan-400 leading-relaxed font-sans"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono flex items-center justify-center font-bold">3</span>
                          <span>Question & Challenge Assumptions</span>
                        </label>
                        <textarea
                          rows={2}
                          value={fpAssumptions}
                          onChange={(e) => setFpAssumptions(e.target.value)}
                          placeholder="Which beliefs are inherited from convention vs what is physically true?"
                          className="w-full p-2.5 rounded-lg bg-black/40 border border-white/[0.1] text-xs text-slate-100 focus:outline-none focus:border-cyan-400 leading-relaxed font-sans"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                          <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono flex items-center justify-center font-bold">4</span>
                          <span>Create Ground-Up Solution</span>
                        </label>
                        <textarea
                          rows={2}
                          value={fpSolution}
                          onChange={(e) => setFpSolution(e.target.value)}
                          placeholder="Reconstruct a completely new answer using only verified foundational truths."
                          className="w-full p-2.5 rounded-lg bg-black/40 border border-white/[0.1] text-xs text-slate-100 focus:outline-none focus:border-emerald-400 leading-relaxed font-sans"
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cyan-500/20">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Useful for: Innovation, product design, creative problem solving.
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const md = `# First Principles Deconstruction: ${fpProblem || 'Untitled'}\n\n## 1. Problem Statement\n${fpProblem}\n\n## 2. Fundamental Pieces (Molecule → Quark)\n${fpPieces}\n\n## 3. Challenged Assumptions\n${fpAssumptions}\n\n## 4. Ground-Up Solution\n${fpSolution}`;
                            navigator.clipboard.writeText(md);
                            setFpCopied(true);
                            setTimeout(() => setFpCopied(false), 2000);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {fpCopied ? <Check size={13} /> : <Copy size={13} />}
                          <span>{fpCopied ? 'Copied Protocol!' : 'Copy Deconstruction'}</span>
                        </button>

                        {onSaveToNotes && (
                          <button
                            type="button"
                            onClick={() => {
                              const md = `## 1. Problem Statement\n${fpProblem}\n\n## 2. Fundamental Pieces (Molecule → Quark)\n${fpPieces}\n\n## 3. Challenged Assumptions\n${fpAssumptions}\n\n## 4. Ground-Up Solution\n${fpSolution}`;
                              onSaveToNotes(`First Principles: ${fpProblem.slice(0, 30) || 'Deconstruction'}`, md);
                              setModelSavedToast('Saved First Principles to Notes!');
                              setTimeout(() => setModelSavedToast(null), 3000);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <BookOpen size={13} />
                            <span>Save to Notes</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            if (!fpSolution.trim()) return;
                            await addItem({
                              title: `[FIRST-PRINCIPLES] ${fpSolution.slice(0, 80)}`,
                              type: 'task',
                              quadrant: 'do',
                              pillar: 'mental',
                              body: `Problem: ${fpProblem}\n\nChallenged Assumptions: ${fpAssumptions}\n\nSolution: ${fpSolution}`
                            });
                            setFpAddedTask(true);
                            setTimeout(() => setFpAddedTask(false), 2000);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {fpAddedTask ? <Check size={13} /> : <Zap size={13} />}
                          <span>{fpAddedTask ? 'Added to Q1 Task!' : 'Add Solution as Task'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Occam's Razor */}
              <div className="p-5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--status-success)]/25 space-y-3 md:col-span-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 uppercase">
                    Model #6 • Parsimony Principle
                  </span>
                  <h4 className="text-sm font-bold text-white">Occam's Razor</h4>
                </div>
                <blockquote className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 italic">
                  "When faced with two competing hypotheses, always choose the one with fewer assumptions."
                </blockquote>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Avoid convoluted explanations with 5 hidden assumptions. The direct path with the fewest hypothetical leaps is overwhelmingly the true reality. Simplicity is an indicator of truth.
                </p>
              </div>
            </div>

            {modelSavedToast && (
              <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>{modelSavedToast}</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'diagnosis' && (
          <div className="p-6 sm:p-8 flex flex-col gap-6">
            
            {/* Health Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex flex-col gap-2">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Active Work-In-Progress (WIP)
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black font-mono text-white">
                    {liveSystemDiagnosis.totalActiveWip}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${liveSystemDiagnosis.wipColor}`}>
                    {liveSystemDiagnosis.wipStatus}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Little's Law: Excessive WIP creates cognitive switching drag and slows completion cycle time.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex flex-col gap-2">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Q1 Urgent Blocker Load
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black font-mono text-white">
                    {liveSystemDiagnosis.q1Count}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                    liveSystemDiagnosis.hasQ1Bottleneck 
                      ? 'text-rose-400 bg-rose-500/10 border-rose-500/30' 
                      : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                  }`}>
                    {liveSystemDiagnosis.hasQ1Bottleneck ? 'Bottleneck Alert (>7)' : 'Balanced'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  When Q1 exceeds 7 items, executive attention fragments. Subordinate other work to clear Q1.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex flex-col gap-2">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  System Throughput Velocity
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black font-mono text-emerald-400">
                    {liveSystemDiagnosis.completedCount}
                  </span>
                  <span className="text-xs font-mono text-slate-400">Tasks Completed</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Closed feedback loops validate that work is exiting the pipeline and preventing backpressure.
                </p>
              </div>
            </div>

            {/* Diagnostic Findings & Corrective Levers */}
            <div className="p-6 rounded-2xl bg-[#141A14] border border-emerald-500/20 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Workflow className="w-4 h-4 text-emerald-400" />
                <span>Systemic Diagnostics & Corrective Levers</span>
              </h3>

              <div className="space-y-3 text-xs">
                {liveSystemDiagnosis.hasQ1Bottleneck && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-200 flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-rose-300">Bottleneck Detected in Q1 Active Queue</div>
                      <p className="text-rose-200/80 mt-0.5">
                        You have {liveSystemDiagnosis.q1Count} tasks marked "Do First". According to the Theory of Constraints, this single choke point is throttling your output. Launch a Flow Session on the top priority task immediately.
                      </p>
                    </div>
                  </div>
                )}

                {liveSystemDiagnosis.hasOverdueBottleneck && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 flex items-start gap-3">
                    <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-amber-300">Overdue Task Latency ({liveSystemDiagnosis.overdueCount} items)</div>
                      <p className="text-amber-200/80 mt-0.5">
                        Delayed items create hidden cognitive drag. Either reschedule with a realistic timeblock or apply the 2-minute Resistance Buster starter.
                      </p>
                    </div>
                  </div>
                )}

                {liveSystemDiagnosis.neglectedPillars.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-200 flex items-start gap-3">
                    <Compass className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-indigo-300">Pillar Imbalance Detected: {liveSystemDiagnosis.neglectedPillars.join(', ')}</div>
                      <p className="text-indigo-200/80 mt-0.5">
                        Zero active tasks in these life pillars. Over long feedback loops, neglecting physical or relational pillars degrades mental stamina and career execution.
                      </p>
                    </div>
                  </div>
                )}

                {!liveSystemDiagnosis.hasQ1Bottleneck && !liveSystemDiagnosis.hasOverdueBottleneck && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-emerald-300">System Flow Operating in Laminar State</div>
                      <p className="text-emerald-200/80 mt-0.5">
                        WIP is contained, Q1 is under capacity, and feedback loops are closing cleanly. Continue maintaining current cadence.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 5 Life Pillars Balance Radar */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                5 Life Pillars Systemic Distribution
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {Object.entries(liveSystemDiagnosis.pillarCounts).map(([pillar, count]) => (
                  <div key={pillar} className="p-3 rounded-xl bg-black/40 border border-white/[0.06] flex flex-col gap-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400">{pillar}</span>
                    <span className="text-xl font-bold font-mono text-white">{count}</span>
                    <span className="text-[10px] text-slate-500">{count > 0 ? 'Active Stream' : 'Dormant'}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Footer */}
        <div className="p-4 px-6 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400 bg-[#141A14]">
          <span className="font-mono text-[11px] text-[var(--accent-ink)]">
            Sankalp Systems Thinking Engine • First-Principles Architecture
          </span>
          <span className="text-[11px] italic">
            "See the whole. Solve the real."
          </span>
        </div>

      </div>
    </div>
  );
};
