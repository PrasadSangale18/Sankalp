import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  CheckCircle2, 
  Zap, 
  Brain, 
  Flame, 
  ShieldCheck, 
  Layers, 
  Activity, 
  Check, 
  RotateCcw, 
  Trophy, 
  Target,
  Compass,
  Database,
  Heart
} from 'lucide-react';
import { ArchitectureFlowGraphs } from './ArchitectureFlowGraphs';

export interface SankalpVisualArchitectureProps {
  onNavigateSection?: (section: string) => void;
  onOpenQuickCapture?: () => void;
}

interface PipelineStep {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  details: {
    whatHappens: string;
    userAction: string;
    systemAction: string;
    activeComponents: string[];
    benefit: string;
  };
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 'capture',
    number: '01',
    title: 'User Input & Capture',
    shortDesc: 'Thoughts, tasks, audio notes, bulk text & ideas ingested in < 2 seconds.',
    icon: Zap,
    color: 'from-amber-500 to-orange-500',
    details: {
      whatHappens: 'Any spontaneous idea, deadline, or task is captured without disrupting your current train of thought.',
      userAction: 'Press "Q" anywhere or tap the center FAB on mobile to type or paste thoughts.',
      systemAction: 'Raw input is saved instantaneously to client-side Dexie IndexedDB with zero cloud network lag.',
      activeComponents: ['Cirrus Quick Capture', 'Smart AI Organizer', 'Mobile Bottom Sheet'],
      benefit: 'Eliminates mental distraction and "brain hoarding" by immediately offloading cognitive load.'
    }
  },
  {
    id: 'triage',
    number: '02',
    title: 'Cognitive Triage & Pillars',
    shortDesc: 'Auto-categorization into the 5 Life Pillars: Mind, Body, Wealth, People & Spirit.',
    icon: Brain,
    color: 'from-sky-500 to-blue-600',
    details: {
      whatHappens: 'Tasks are categorized so no single life sector is neglected at the expense of another.',
      userAction: 'Select or let AI suggest the appropriate Life Pillar and urgency tier.',
      systemAction: 'Tags with pillar metadata and calculates balanced workload distribution across your weekly progression.',
      activeComponents: ['4-Pillar Engine', 'Cognitive Triage', 'Life Scoreboard Rollup'],
      benefit: 'Prevents career burnout by ensuring Physical Vitality and Mental Peace receive equal visibility.'
    }
  },
  {
    id: 'organization',
    number: '03',
    title: 'Visual Matrix & Second Brain',
    shortDesc: 'Sorted into Eisenhower Quadrants (Do, Decide, Delegate, Delete) & HyperOS Mind Maps.',
    icon: Compass,
    color: 'from-emerald-500 to-teal-600',
    details: {
      whatHappens: 'High-leverage tasks are visually separated from urgent noise and trivia.',
      userAction: 'View the Eisenhower Matrix to see what truly matters today; inspect related notes via Wiki-links.',
      systemAction: 'Enforces a strict 5–7 item cap on Q1 (Urgent & Important) to avoid decision paralysis and anxiety.',
      activeComponents: ['4-Quadrant Action Matrix', 'Xiaomi/Notion Notes', 'HyperOS Mind Map'],
      benefit: 'Stops you from spending all day answering minor emails while ignoring life-changing strategic work.'
    }
  },
  {
    id: 'execution',
    number: '04',
    title: 'Deep Work & Flow Execution',
    shortDesc: 'Conquering procrastination with the 2-Minute Micro-Start & Flow Cockpit.',
    icon: Flame,
    color: 'from-rose-500 to-red-600',
    details: {
      whatHappens: 'Boulders and intimidating projects are broken down into irresistible starting actions.',
      userAction: 'Click "Micro-Start" to shrink resistance down to a non-intimidating 2-minute action.',
      systemAction: 'Dims peripheral distractions, initiates the focus timer, and silences notifications.',
      activeComponents: ['Flow Cockpit', 'Starting Resistance Buster', 'Pomodoro Timer'],
      benefit: 'Bypasses the brain’s amygdala fear response, turning daunting goals into immediate momentum.'
    }
  },
  {
    id: 'tracking',
    number: '05',
    title: 'Habit Loops & Gamified XP',
    shortDesc: 'Instant dopamine alignment: +10 XP per task, +15 XP per workout/focus session.',
    icon: Trophy,
    color: 'from-violet-500 to-purple-600',
    details: {
      whatHappens: 'Every positive real-world action rewards you with meaningful progress visualization.',
      userAction: 'Complete tasks, check daily habits, or finish an exercise workout.',
      systemAction: 'Fires celebratory micro-animations, logs your streak, updates your 60-day heatmap, and levels up your XP HUD.',
      activeComponents: ['XP Progression HUD', '60-Day Habit Heatmap', 'Achievement Badges'],
      benefit: 'Replaces toxic guilt with positive behavioral dopamine reinforcement.'
    }
  },
  {
    id: 'insights',
    number: '06',
    title: 'Wisdom & Guilt-Free Review',
    shortDesc: 'Weekly reviews, backlog decay radar, and 95+ cognitive science razors.',
    icon: ShieldCheck,
    color: 'from-indigo-500 to-cyan-600',
    details: {
      whatHappens: 'Unfinished or stale items are cleared guilt-free so your system never becomes a depressing graveyard.',
      userAction: 'Complete the 3-minute Sunday weekly review and purge stale tasks with 1 click.',
      systemAction: 'Cognitive Drift Radar automatically flags tasks stale > 14 days and suggests archiving without guilt.',
      activeComponents: ['Backlog Decay Radar', 'Weekly Review Hub', 'Cognitive Sciences Library'],
      benefit: 'Keeps your second brain pristine, lightweight, and perpetually exciting to open.'
    }
  }
];

export const SankalpVisualArchitecture: React.FC<SankalpVisualArchitectureProps> = ({
  onNavigateSection,
  onOpenQuickCapture
}) => {
  const [selectedStep, setSelectedStep] = useState<string>('capture');
  const [selectedTopologyNode, setSelectedTopologyNode] = useState<string>('input');
  const [simStep, setSimStep] = useState<number>(0);
  const [simRunning, setSimRunning] = useState<boolean>(false);

  const activeStepData = PIPELINE_STEPS.find(s => s.id === selectedStep) || PIPELINE_STEPS[0];

  const handleRunSimulator = () => {
    setSimRunning(true);
    setSimStep(1);
    const timers = [
      setTimeout(() => setSimStep(2), 1200),
      setTimeout(() => setSimStep(3), 2400),
      setTimeout(() => setSimStep(4), 3600),
      setTimeout(() => setSimStep(5), 4800),
      setTimeout(() => setSimRunning(false), 5600),
    ];
    return () => timers.forEach(clearTimeout);
  };

  return (
    <div className="space-y-6">
      {/* 1. CLEAN PRAHARI OVERVIEW BLOCK (Single Elevated Dimensional Card) */}
      <div className="relative overflow-hidden p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--surface-specular)] to-transparent" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles size={17} className="text-[var(--accent-ink)]" />
              <span>User Success &gt; App Clutter. Built to Serve You.</span>
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Sankalp unifies Cognitive Psychology and Frictionless Execution into a single local-first workspace. Click any stage below to inspect how raw thoughts convert into focused daily momentum.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRunSimulator}
              disabled={simRunning}
              className="px-4 py-2 rounded-xl text-xs font-bold sankalp-btn-primary inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
            >
              <Activity size={14} className={simRunning ? "animate-spin" : ""} />
              <span>{simRunning ? "Simulating..." : "Run Task Simulation"}</span>
            </button>
            {onOpenQuickCapture && (
              <button
                type="button"
                onClick={onOpenQuickCapture}
                className="px-3.5 py-2 rounded-xl text-xs font-bold sankalp-btn-soft inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Zap size={13} />
                <span>Quick Capture</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. PRAHARI IOGP-STYLE 3D 6-STAGE LIFECYCLE GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono flex items-center gap-2">
              <Layers size={15} className="ui-icon-accent" />
              <span>The 6-Stage Information Lifecycle</span>
            </h3>
          </div>
          <span className="text-[11px] font-mono font-bold text-[var(--accent-ink)] px-2.5 py-1 rounded-lg bg-[var(--accent-bg)] border border-[var(--accent-border)]">
            Stage {activeStepData.number} Active
          </span>
        </div>

        {/* 3x2 Dimensional Prahari Cards with Faint Watermark Numbers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PIPELINE_STEPS.map((step) => {
            const Icon = step.icon;
            const isSelected = selectedStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setSelectedStep(step.id)}
                className={`relative overflow-hidden text-left rounded-xl p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer group ${
                  isSelected
                    ? 'bg-[var(--bg-surface)] border border-[var(--accent-primary)] shadow-[var(--shadow-md)] -translate-y-0.5 ring-1 ring-[var(--accent-border)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:border-[var(--border-strong)] hover:-translate-y-0.5'
                }`}
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--surface-specular)] to-transparent" />
                <div className="absolute top-0 right-0 p-3 opacity-[0.05] pointer-events-none transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform">
                  <span className="text-7xl font-black font-mono text-[var(--text-primary)]">{step.number}</span>
                </div>

                <div className="relative z-10 space-y-2.5 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold font-mono text-[var(--accent-ink)]">{step.number}</span>
                    <h4 className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                      {step.title}
                    </h4>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {step.shortDesc}
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] w-full">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase font-mono border ${
                    isSelected
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-tertiary)] border-[var(--border-subtle)]'
                  }`}>
                    {isSelected ? 'Selected Stage' : 'Inspect Stage'}
                  </span>
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isSelected ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]' : 'bg-[var(--bg-surface-elevated)] text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)]'}`}>
                    <Icon size={13} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Detail Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStepData.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] flex items-center justify-center shadow-xs shrink-0">
                <activeStepData.icon size={20} />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent-ink)]">
                  Stage {activeStepData.number} Deep Dive
                </span>
                <h4 className="text-base font-bold text-[var(--text-primary)]">
                  {activeStepData.title}
                </h4>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {activeStepData.details.whatHappens}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  👤 What The User Does
                </span>
                <p className="text-xs text-[var(--text-primary)] font-medium leading-relaxed">
                  {activeStepData.details.userAction}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent-ink)] block">
                  ⚡ What The System Automates
                </span>
                <p className="text-xs text-[var(--text-primary)] font-medium leading-relaxed">
                  {activeStepData.details.systemAction}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono text-[var(--text-muted)] mr-1">Active Modules:</span>
                {activeStepData.details.activeComponents.map((comp) => (
                  <span
                    key={comp}
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-primary)]"
                  >
                    {comp}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-[11px] font-semibold text-[var(--accent-ink)] flex items-center gap-1">
                  <CheckCircle2 size={13} />
                  <span>{activeStepData.details.benefit}</span>
                </div>
                {onNavigateSection && (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeStepData.id === 'capture') onNavigateSection('tasks');
                      else if (activeStepData.id === 'triage') onNavigateSection('tasks');
                      else if (activeStepData.id === 'organization') onNavigateSection('mindmap');
                      else if (activeStepData.id === 'execution') onNavigateSection('focus');
                      else if (activeStepData.id === 'tracking') onNavigateSection('habits');
                      else if (activeStepData.id === 'insights') onNavigateSection('review');
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-bold sankalp-btn-soft cursor-pointer"
                  >
                    Open Live Module →
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2B. VISUAL SYSTEM TOPOLOGY DIAGRAM & FLOWCHART (How Everything Connects) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono flex items-center gap-2">
              <Compass size={16} className="text-sky-500" />
              <span>Interactive Visual System Diagram • Data & Focus Flow</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Clear, simple diagram showing how raw thoughts transform into calm, focused execution without distraction.
            </p>
          </div>
          <span className="text-[11px] font-mono font-bold text-sky-600 dark:text-sky-400 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20 self-start sm:self-center">
            Tap Any Node to Inspect
          </span>
        </div>

        {/* Visual Node Flow Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              id: 'input',
              step: 'Stage 1',
              title: 'Instant Capture Gate',
              subtitle: 'Keyboard Q & Mobile FAB',
              icon: Zap,
              color: 'text-amber-500 border-amber-500/30 bg-amber-500/10',
              desc: 'Takes raw voice, notes, or tasks out of working memory in under 2 seconds. Zero cloud delay.'
            },
            {
              id: 'storage',
              step: 'Stage 2',
              title: 'Local Dexie Engine',
              subtitle: 'Client-Side IndexedDB',
              icon: Database,
              color: 'text-purple-500 border-purple-500/30 bg-purple-500/10',
              desc: '100% private and offline-first. Your personal thoughts never leak to ad networks or third-party servers.'
            },
            {
              id: 'matrix',
              step: 'Stage 3',
              title: 'Eisenhower Action Matrix',
              subtitle: 'Do · Decide · Delegate · Delete',
              icon: Compass,
              color: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10',
              desc: 'Enforces strict 5–7 item cap on Q1 crisis tasks to eliminate overwhelm and list paralysis.'
            },
            {
              id: 'pillars',
              step: 'Stage 4',
              title: '5 Life Pillars Engine',
              subtitle: 'Body · Mind · Wealth · Love · Purpose',
              icon: Heart,
              color: 'text-rose-500 border-rose-500/30 bg-rose-500/10',
              desc: 'Protects life balance: ensures career ambition never destroys physical fitness or personal relationships.'
            },
            {
              id: 'flow',
              step: 'Stage 5',
              title: 'Deep Work Flow Cockpit',
              subtitle: '2-Min Micro-Start & Timer',
              icon: Flame,
              color: 'text-orange-500 border-orange-500/30 bg-orange-500/10',
              desc: 'Overcomes amygdala resistance. Shrinks big intimidating tasks into non-threatening 2-minute starting steps.'
            },
            {
              id: 'gamification',
              step: 'Stage 6',
              title: 'Gamified XP & Streaks',
              subtitle: '+10/+15 XP Progression HUD',
              icon: Trophy,
              color: 'text-violet-500 border-violet-500/30 bg-violet-500/10',
              desc: 'Positive dopamine loops: rewards real workouts, tasks, and consistency instead of endless screen scrolling.'
            }
          ].map(node => {
            const Icon = node.icon;
            const isSelected = selectedTopologyNode === node.id;
            const stepMapping: Record<string, string> = {
              input: 'capture',
              storage: 'capture',
              matrix: 'organization',
              pillars: 'triage',
              flow: 'execution',
              gamification: 'tracking'
            };
            return (
              <div
                key={node.id}
                onClick={() => {
                  setSelectedTopologyNode(node.id);
                  if (stepMapping[node.id]) {
                    setSelectedStep(stepMapping[node.id]);
                  }
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[var(--accent-bg)] border-[var(--accent-primary)] shadow-sm scale-[1.02]'
                    : 'bg-[var(--bg-base)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {node.step}
                  </span>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${node.color}`}>
                    <Icon size={16} />
                  </div>
                </div>

                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-snug">
                    {node.title}
                  </h4>
                  <span className="text-[10.5px] font-mono text-[var(--text-secondary)] block mt-0.5">
                    {node.subtitle}
                  </span>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mt-2 line-clamp-3">
                    {node.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 5 Life Pillars Balance Wheel (Simple Visual Graph) */}
        <div className="p-5 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
              <ShieldCheck size={14} />
              <span>5 Pillars Balance Radar • Anti-Burnout Life Wheel</span>
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">Holistic Human Health</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { name: 'Physical (Body)', icon: '🏋️', goal: 'Exercise, sleep, vitality', color: 'from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400' },
              { name: 'Mental (Mind)', icon: '🧠', goal: 'Learning, deep work, memory', color: 'from-sky-500/20 to-blue-500/20 text-sky-600 dark:text-sky-400' },
              { name: 'Financial (Wealth)', icon: '💰', goal: 'Budget, savings, assets', color: 'from-violet-500/20 to-purple-500/20 text-violet-600 dark:text-violet-400' },
              { name: 'Relational (Love)', icon: '❤️', goal: 'Family, friends, bonds', color: 'from-rose-500/20 to-pink-500/20 text-rose-600 dark:text-rose-400' },
              { name: 'Spiritual (Peace)', icon: '🕊️', goal: 'Mindfulness, ethics, calm', color: 'from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400' },
            ].map(pillar => (
              <div
                key={pillar.name}
                className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-center space-y-1"
              >
                <span className="text-xl block">{pillar.icon}</span>
                <span className={`text-[11px] font-bold block ${pillar.color}`}>{pillar.name}</span>
                <span className="text-[10px] text-[var(--text-secondary)] block leading-snug">{pillar.goal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE SIMULATOR (What Happens When You Add a Task?) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono flex items-center gap-2">
              <Activity size={16} className="text-amber-500" />
              <span>Interactive Simulator: What Happens When You Add a Task?</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Watch step-by-step how a sample task passes through the cognitive architecture in real-time.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunSimulator}
            disabled={simRunning}
            className="px-4 py-2 rounded-xl text-xs font-bold sankalp-btn-primary flex items-center gap-1.5 cursor-pointer self-start sm:self-center shrink-0"
          >
            <RotateCcw size={13} className={simRunning ? "animate-spin" : ""} />
            <span>{simStep === 0 ? "Start Demo" : simRunning ? "Running..." : "Restart Demo"}</span>
          </button>
        </div>

        {/* Simulation Visual Tracker */}
        <div className="p-5 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-5">
          {/* Sample Input Banner */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)]">
            <span className="text-xs font-mono font-bold text-[var(--accent-ink)] shrink-0">Sample Input:</span>
            <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
              "Complete Physics Mechanics Problem Set 4 & 45m Gym Workout"
            </span>
          </div>

          {/* Stepper Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {[
              {
                stepNum: 1,
                label: 'Ingestion',
                desc: 'Client-side Dexie DB write (< 1ms). Zero cloud latency.'
              },
              {
                stepNum: 2,
                label: 'Pillar Routing',
                desc: 'Tagged: Mental (Physics) + Physical (Gym Workout).'
              },
              {
                stepNum: 3,
                label: 'Eisenhower Cap',
                desc: 'Placed in Q1 Do First. Cap validated (under 7 items).'
              },
              {
                stepNum: 4,
                label: 'Flow Trigger',
                desc: '2-min Micro-Start: "Open notebook to problem 1".'
              },
              {
                stepNum: 5,
                label: 'XP Awarded',
                desc: '+25 XP gained (+10 task, +15 workout) & streak updated!'
              }
            ].map(step => {
              const isPastOrCurrent = simStep >= step.stepNum;
              const isCurrent = simStep === step.stepNum;
              return (
                <div
                  key={step.stepNum}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-[var(--accent-bg)] border-[var(--accent-primary)] shadow-sm scale-105'
                      : isPastOrCurrent
                      ? 'bg-[var(--bg-surface)] border-[var(--accent-border)]'
                      : 'bg-[var(--bg-surface-elevated)]/40 border-[var(--border-subtle)] opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono font-bold text-[var(--text-muted)]">
                      Step {step.stepNum}
                    </span>
                    {isPastOrCurrent ? (
                      <Check size={13} className="text-[var(--accent-ink)]" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-[var(--border-default)]" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-[var(--text-primary)] mb-1">
                    {step.label}
                  </div>
                  <div className="text-[10.5px] text-[var(--text-secondary)] leading-snug">
                    {step.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. INTERACTIVE ARCHITECTURE FLOW GRAPHS & SPEED BENCHMARKS */}
      <ArchitectureFlowGraphs />

      {/* 5. BEFORE VS. AFTER COMPARISON (Why Sankalp Over Normal Apps) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm space-y-6">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono flex items-center gap-2">
            <Target size={16} className="text-rose-500" />
            <span>The Reality: Normal Productivity Apps vs. Sankalp</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Why traditional todo lists create anxiety, and how Sankalp engineers genuine focus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Traditional Way */}
          <div className="p-5 rounded-2xl bg-rose-500/[0.04] dark:bg-rose-500/[0.02] border border-rose-500/20 space-y-3">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <span>❌ The Fragmented Normal Way</span>
            </span>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>6–10 disconnected apps</strong> (Todoist, Notion, Miro, Forest, Habitica) wasting 23 min/day in context switching.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>Endless todo lists</strong> that cause "list paralysis", anxiety, and shame over 100+ overdue tasks.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>Starting friction</strong> is ignored: big projects sit intimidatingly until the 11th hour panic.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>Cloud lock-in & paywalls</strong> that hold your personal thoughts hostage behind monthly subscriptions.</span>
              </li>
            </ul>
          </div>

          {/* The Sankalp Way */}
          <div className="p-5 rounded-2xl bg-[var(--accent-bg)] border border-[var(--accent-border)] space-y-3">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
              <CheckCircle2 size={14} />
              <span>✓ The Sovereign Sankalp Way</span>
            </span>
            <ul className="space-y-2 text-xs text-[var(--text-primary)]">
              <li className="flex items-start gap-2">
                <span className="text-[var(--accent-ink)] font-bold">•</span>
                <span><strong>Unified Life Operating System:</strong> Execution, second brain notes, mind maps, and habits under one roof.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--accent-ink)] font-bold">•</span>
                <span><strong>Q1 5–7 Item Crisis Cap:</strong> Enforces cognitive limits to protect against overwhelm and burnout.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--accent-ink)] font-bold">•</span>
                <span><strong>2-Minute Micro-Start & Decay Purge:</strong> Shrinks starting friction and purges stale items guilt-free.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--accent-ink)] font-bold">•</span>
                <span><strong>100% Local-First Sovereignty:</strong> Stored on your device in Dexie IndexedDB. Works completely offline.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
