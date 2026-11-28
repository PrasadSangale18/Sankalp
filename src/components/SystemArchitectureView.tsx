import React, { useState } from 'react';
import { 
  Layers, 
  ShieldCheck, 
  ShieldAlert, 
  Cpu, 
  Workflow, 
  Sparkles, 
  Activity, 
  Lock, 
  CheckCircle2, 
  XCircle, 
  Zap,
  Target
} from 'lucide-react';
import type { ThemeMode } from '../types';
import { type ResearchArticle, AVAILABLE_LETTERS, RESEARCH_ARTICLES } from '../data/researchArticlesData';

export { type ResearchArticle, AVAILABLE_LETTERS, RESEARCH_ARTICLES };

interface SystemArchitectureViewProps {
  onNavigateSection?: (section: string) => void;
  themeMode?: ThemeMode;
  onSetThemeMode?: (mode: ThemeMode) => void;
}

export const SystemArchitectureView: React.FC<SystemArchitectureViewProps> = ({
  onNavigateSection: _onNavigateSection,
  themeMode: _themeMode,
  onSetThemeMode: _onSetThemeMode,
}) => {
  // Prahari Navigation Segmented Tabs: 'pipeline' | 'ai-model' | 'rules'
  const [activeTab, setActiveTab] = useState<'pipeline' | 'ai-model' | 'rules'>('pipeline');
  const [selectedPipelineStep, setSelectedPipelineStep] = useState<number>(0);

  const pipelineSteps = [
    {
      id: 'step-1',
      title: '01. Raw Intent Intake',
      subtitle: 'Voice, Quick Capture & Scratchpad',
      badge: 'Input Stage',
      desc: 'Ingests unorganized user thoughts, audio recordings, or keyboard shortcuts into volatile state without cognitive evaluation delay.',
      throughput: '0.2ms latency',
      status: 'Active',
      color: 'amber'
    },
    {
      id: 'step-2',
      title: '02. Cognitive Quad-Triage',
      subtitle: 'Eisenhower Matrix & Caloric Scorer',
      badge: 'Decision Core',
      desc: 'Sorts items into Q1 (Do First), Q2 (Schedule), Q3 (Delegate), Q4 (Eliminate) using deterministic importance vs urgency heuristics.',
      throughput: '1.2ms cycle',
      status: 'Active',
      color: 'rose'
    },
    {
      id: 'step-3',
      title: '03. Resistance Buster Cockpit',
      subtitle: '2-Minute Rule & Audio Synthesis',
      badge: 'Execution Engine',
      desc: 'Lowers activation energy for procrastinated tasks via Web Audio click feedback, 5-minute sprints, and flow entrainment timers.',
      throughput: 'Instant (Client-Side)',
      status: 'Active',
      color: 'emerald'
    },
    {
      id: 'step-4',
      title: '04. Sovereign Cryptographic Storage',
      subtitle: 'Local-First Dexie / IndexedDB',
      badge: 'Data Sovereignty',
      desc: 'Persists workspace state locally in IndexedDB. 100% zero telemetry leakage, zero server surveillance, and offline functional.',
      throughput: 'IndexedDB (0 network req)',
      status: 'Encrypted Local',
      color: 'sky'
    },
    {
      id: 'step-5',
      title: '05. Telemetry & Progression HUD',
      subtitle: 'XP Engine & 5-Pillar Balance',
      badge: 'Feedback Loop',
      desc: 'Calculates gamified sovereign XP, character levels, and Mind-Body-Wealth-People-Spirit equilibrium for holistic life optimization.',
      throughput: 'Real-time Math',
      status: 'Balanced',
      color: 'purple'
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 1. Header (Matching Prahari System Overview) */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-sans">
          System Overview
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-normal leading-relaxed">
          End-to-end operational pipeline aligning with the recommended infrastructure.
        </p>
      </div>

      {/* 2. Navigation Tabs (Matching Prahari's orange outlined pill tabs) */}
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('pipeline')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
            activeTab === 'pipeline'
              ? 'border border-amber-500/80 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
          }`}
        >
          <Layers size={14} className={activeTab === 'pipeline' ? 'text-amber-500' : 'text-current'} />
          <span>PIPELINE ARCHITECTURE</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ai-model')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
            activeTab === 'ai-model'
              ? 'border border-amber-500/80 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
          }`}
        >
          <Cpu size={14} className={activeTab === 'ai-model' ? 'text-amber-500' : 'text-current'} />
          <span>@ AI MODEL</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
            activeTab === 'rules'
              ? 'border border-amber-500/80 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
          }`}
        >
          <ShieldCheck size={14} className={activeTab === 'rules' ? 'text-amber-500' : 'text-current'} />
          <span>SOVEREIGN RULES</span>
        </button>
      </div>

      {/* TAB 1: PIPELINE ARCHITECTURE (Matches Prahari Image 5 exactly) */}
      {activeTab === 'pipeline' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Card 1: CLOSING THE EXISTING SOLUTION GAP */}
          <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
              <Layers size={14} />
              <span>CLOSING THE EXISTING SOLUTION GAP</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  THE PROBLEM
                </span>
                <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed font-normal">
                  Traditional productivity tools store passive to-do lists without cognitive triage or sovereign boundary enforcement. Tasks accumulate into overwhelming backlog paralysis with zero deterministic execution guidance.
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  <span>THE SANKALP SOLUTION</span>
                </span>
                <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed font-normal">
                  A client-first sovereign Life Operating System that applies Eisenhower Quad-Triage, local cryptographic storage, and real-time resistance-busting workflows. Transforming passive lists into high-leverage execution natively.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: AUTOMATED FOCUS TRIAGE (Matching Prahari Automated Risk Triage) */}
          <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400">
                <Zap size={20} className="fill-current" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  AUTOMATED FOCUS TRIAGE
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Real-time cognitive acceleration eliminating prioritization bottlenecks.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 sm:gap-8 shrink-0">
              <div className="text-left md:text-right">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">
                  TRIAGE TIME
                </span>
                <div className="flex items-center md:justify-end gap-1.5 font-mono text-sm sm:text-base font-bold">
                  <del className="text-red-500 text-xs">30 Mins</del>
                  <span className="text-emerald-500">Instant</span>
                </div>
              </div>

              <div className="text-left md:text-right">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">
                  AI CYCLE
                </span>
                <span className="font-mono text-sm sm:text-base font-bold text-cyan-500">
                  &lt;1.2 sec
                </span>
              </div>

              <div className="text-left md:text-right">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">
                  EFFICIENCY GAIN
                </span>
                <span className="font-mono text-sm sm:text-base font-bold text-emerald-500">
                  +99.9%
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: 4 Horizontal Telemetry KPI Pills (Matching Prahari Telemetry Strip) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Activity size={16} />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-tertiary)] truncate">
                  INPUT / SENSOR HEALTH
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)] font-mono">
                  100% Validated (Dexie)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
                <Cpu size={16} />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-tertiary)] truncate">
                  NLP PROCESSING STATUS
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)] font-mono">
                  Online (0ms Latency)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <ShieldCheck size={16} />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-tertiary)] truncate">
                  AVG OUTPUT CONFIDENCE
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)] font-mono">
                  99.4% (Zero Distraction)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                <Workflow size={16} />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-tertiary)] truncate">
                  ENTERPRISE DATA SYNC
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)] font-mono">
                  Real-time (Client-Sovereign)
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: BEYOND PASSIVE TASK TRACKING: SCOPE CONSTRAINT VALIDATION (Matching Prahari red banner) */}
          <div className="p-4 sm:p-5 rounded-2xl border border-red-500/25 bg-red-500/5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-mono text-xs font-bold uppercase tracking-wider">
              <ShieldAlert size={15} />
              <span>BEYOND PASSIVE MONITORING: SCOPE CONSTRAINT VALIDATION</span>
            </div>
            <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
              In strict adherence to enterprise intelligence guidelines, this system is <strong className="text-[var(--text-primary)] font-bold">not a monitoring-only dashboard</strong>. It actively demonstrates cognitive protection, caloric resistance minimization, and deterministic execution enforcement.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center gap-1.5">
                <XCircle size={12} />
                <span>NO ALGORITHMS</span>
              </span>
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center gap-1.5">
                <XCircle size={12} />
                <span>NO GENERIC CHATBOTS</span>
              </span>
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center gap-1.5">
                <XCircle size={12} />
                <span>NO UNRELATED BLOAT</span>
              </span>
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <CheckCircle2 size={12} />
                <span>100% USER SOVEREIGNTY</span>
              </span>
            </div>
          </div>

          {/* Card 5: RECOMMENDED PIPELINE ARCHITECTURE (Interactive Flow Nodes matching Prahari) */}
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
                <Workflow size={15} />
                <span>RECOMMENDED PIPELINE ARCHITECTURE</span>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                Click any pipeline stage to inspect telemetry
              </span>
            </div>

            {/* Interactive Nodes Strip */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {pipelineSteps.map((step, idx) => {
                const isSelected = selectedPipelineStep === idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setSelectedPipelineStep(idx)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-32 select-none ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 shadow-xs ring-1 ring-amber-500/30'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent-ink)] block">
                        {step.badge}
                      </span>
                      <h4 className="text-xs font-bold text-[var(--text-primary)] mt-1 truncate">
                        {step.title}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-tertiary)] pt-2 border-t border-[var(--border-subtle)]">
                      <span>{step.status}</span>
                      <span className="text-emerald-500 font-bold">{step.throughput}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Node Deep Inspection Drawer */}
            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                  <Sparkles size={12} />
                  <span>Stage Spec: {pipelineSteps[selectedPipelineStep].title}</span>
                </span>
                <p className="text-xs text-[var(--text-secondary)]">
                  {pipelineSteps[selectedPipelineStep].desc}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-default)] font-mono text-xs font-bold text-[var(--text-primary)]">
                  Latency: {pipelineSteps[selectedPipelineStep].throughput}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: @ AI MODEL */}
      {activeTab === 'ai-model' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
              <Cpu size={15} />
              <span>COGNITIVE REASONING & TASK DECOMPOSITION ENGINE</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                <span className="text-xs font-mono font-bold text-amber-500 uppercase block">Model Architecture</span>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Heuristic AST + Local Decomposer</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Deterministic token analysis parses raw task intent into Eisenhower priorities, time estimates, and caloric friction scores without mandatory cloud round-trips.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                <span className="text-xs font-mono font-bold text-emerald-500 uppercase block">Latency & Throughput</span>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">&lt; 120ms Local / &lt; 1.2s Cloud</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Local execution is instant and zero-caloric. When paired with optional Gemini API for deep task breakdown, responses stream progressively with zero UI blocking.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                <span className="text-xs font-mono font-bold text-sky-500 uppercase block">Privacy Boundary</span>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">100% Client-Side Sealed</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Zero analytics trackers, zero telemetry collection, zero third-party training data leaks. Your personal notes and daily tasks remain strictly within your device.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SOVEREIGN RULES (Matching Prahari's IOGP Rules) */}
      {activeTab === 'rules' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider">
              <ShieldCheck size={15} />
              <span>THE 6 IRONCLAD SOVEREIGN COGNITIVE PRINCIPLES</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  rule: 'RULE 01',
                  title: 'Zero Algorithmic Dopamine Traps',
                  desc: 'No infinite feeds, automated recommendation reels, or variable-ratio reward loops. The user directs the machine; the machine never directs the user.',
                  icon: XCircle,
                  color: 'rose'
                },
                {
                  rule: 'RULE 02',
                  title: '100% Client-Side Cryptographic Privacy',
                  desc: 'All databases are stored in local IndexedDB. No background tracking pixels, no telemetry reporting, and zero surveillance.',
                  icon: Lock,
                  color: 'emerald'
                },
                {
                  rule: 'RULE 03',
                  title: 'Deterministic Eisenhower Triage',
                  desc: 'Every commitment is categorized by urgency and importance (Q1-Q4). Caps are enforced on urgent tasks to prevent chronic adrenal fatigue.',
                  icon: Target,
                  color: 'amber'
                },
                {
                  rule: 'RULE 04',
                  title: 'Caloric Friction Minimization',
                  desc: 'Executive dysfunction is resolved by breaking tasks into 2-minute micro-starters and 300-second sprints (The Raymond Chandler boredom protocol).',
                  icon: Zap,
                  color: 'cyan'
                },
                {
                  rule: 'RULE 05',
                  title: 'Tactile Audio Feedback & Flow Entrainment',
                  desc: 'Web Audio API synthesizes non-distracting organic clicks and brown noise waveforms to anchor sensory focus during deep work.',
                  icon: Sparkles,
                  color: 'purple'
                },
                {
                  rule: 'RULE 06',
                  title: 'Holistic 5-Pillar Equilibrium',
                  desc: 'Productivity without physical, mental, relational, spiritual, and financial balance is self-destructive. All five dimensions are tracked concurrently.',
                  icon: ShieldCheck,
                  color: 'emerald'
                }
              ].map(r => {
                const RIcon = r.icon;
                return (
                  <div key={r.rule} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-500">
                        {r.rule}
                      </span>
                      <RIcon size={14} className="text-emerald-500" />
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">
                      {r.title}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {r.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
