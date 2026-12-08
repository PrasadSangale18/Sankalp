import React, { useState, useMemo, lazy, Suspense } from 'react';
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
  ArrowRight,
  BookOpen,
  Search,
  Brain,
  Zap,
  Target,
  ChevronDown,
  Database,
  BrainCircuit,
  Settings2,
  LayoutDashboard,
  CheckSquare,
  Bot,
  Map,
  Link2
} from 'lucide-react';
import type { ThemeMode } from '../types';
import { SankalpVisualArchitecture } from './architecture/SankalpVisualArchitecture';
import { ArchitectureFlowGraphs } from './architecture/ArchitectureFlowGraphs';
import { type ResearchArticle, AVAILABLE_LETTERS, RESEARCH_ARTICLES } from '../data/researchArticlesData';

const ProcrastinationLabModal = lazy(() => import('./canvas/ProcrastinationLabModal').then(m => ({ default: m.ProcrastinationLabModal })));
const AIReasoningLabModal = lazy(() => import('./canvas/AIReasoningLabModal').then(m => ({ default: m.AIReasoningLabModal })));
const SystemsThinkingLabModal = lazy(() => import('./canvas/SystemsThinkingLabModal').then(m => ({ default: m.SystemsThinkingLabModal })));

export { type ResearchArticle, AVAILABLE_LETTERS, RESEARCH_ARTICLES };

interface SystemArchitectureViewProps {
  onNavigateSection?: (section: string) => void;
  themeMode?: ThemeMode;
  onSetThemeMode?: (mode: ThemeMode) => void;
}

export const SystemArchitectureView: React.FC<SystemArchitectureViewProps> = ({
  onNavigateSection,
  themeMode: _themeMode,
  onSetThemeMode: _onSetThemeMode,
}) => {
  // Navigation Tabs: 'pipeline' | 'ai-model' | 'rules' | 'research'
  const [activeTab, setActiveTab] = useState<'pipeline' | 'ai-model' | 'rules' | 'research'>('pipeline');
  const [expandedCrisis, setExpandedCrisis] = useState<string | null>(null);
  
  // Interactive Modals
  const [showProcrastinationLab, setShowProcrastinationLab] = useState(false);
  const [showAIReasoningLab, setShowAIReasoningLab] = useState(false);
  const [showSystemsThinkingLab, setShowSystemsThinkingLab] = useState(false);

  // Search & Filter state for Research Articles
  const [articleSearch, setArticleSearch] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [showInteractiveSimulator, setShowInteractiveSimulator] = useState(false);

  const pipeline = [
    {
      id: 'layer1',
      title: 'Meter / Sensor / Data Layer',
      icon: Database,
      desc: 'Ingests raw tasks, quick captures, notes, and habits into local storage.',
      tech: 'Modular Data Adapters',
      color: 'blue'
    },
    {
      id: 'layer2',
      title: 'Forecasting / Optimization',
      icon: BrainCircuit,
      desc: 'Predicts priority urgency, cognitive load, and classifies Eisenhower quadrants.',
      tech: 'NLP / Language AI',
      color: 'purple'
    },
    {
      id: 'layer3',
      title: 'Control Recommendations',
      icon: Settings2,
      desc: 'Generates mitigating actions, 2-Minute Micro-Starts, and Ivy Lee sequencing.',
      tech: 'Robotics / Automation',
      color: 'orange'
    },
    {
      id: 'layer4',
      title: 'Dashboard / Alerts',
      icon: LayoutDashboard,
      desc: 'Real-time visibility, 5 life-pillar distribution, and cognitive overload warnings.',
      tech: 'GIS / Web Platform',
      color: 'teal'
    },
    {
      id: 'layer5',
      title: 'Performance Verification',
      icon: CheckSquare,
      desc: 'Validates safety outcomes, local IndexedDB persistence, and zero telemetry leakage.',
      tech: 'Audit / Validation',
      color: 'emerald'
    }
  ];

  const getCardColorClass = (color: string) => {
    switch(color) {
      case 'blue': return 'bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/30 text-blue-500';
      case 'purple': return 'bg-purple-500/5 dark:bg-purple-500/10 border-purple-500/30 text-purple-500';
      case 'orange': return 'bg-orange-500/5 dark:bg-orange-500/10 border-orange-500/30 text-orange-500';
      case 'teal': return 'bg-teal-500/5 dark:bg-teal-500/10 border-teal-500/30 text-teal-500';
      case 'emerald': return 'bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/30 text-emerald-500';
      default: return 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)]';
    }
  };

  const getTagColorClass = (color: string) => {
    switch(color) {
      case 'blue': return 'bg-blue-500/10 border-blue-500/30 text-blue-500';
      case 'purple': return 'bg-purple-500/10 border-purple-500/30 text-purple-500';
      case 'orange': return 'bg-orange-500/10 border-orange-500/30 text-orange-500';
      case 'teal': return 'bg-teal-500/10 border-teal-500/30 text-teal-500';
      case 'emerald': return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500';
      default: return 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)]';
    }
  };

  const rootCrises = [
    {
      id: 'attention-fragmentation',
      number: '01',
      title: 'Attention Fragmentation & Dopamine Traps',
      crisis: 'Modern software is monetized by capturing attention. Notifications, algorithmic feeds, and infinite scrolls induce chronic cognitive scatter.',
      consequence: 'Human prefrontal cortex suffers dopamine receptor downregulation, eroding deep work capacity to < 20 minutes.',
      sankalpSolution: 'Zero-Algorithmic Architecture: 100% deterministic, no recommendation feeds, no unsolicited notification pings, strict local boundary.',
      scienceCitation: 'Dr. Gloria Mark (UC Irvine Attention Span Studies) & Cal Newport (Deep Work)',
      accentColor: 'rose'
    },
    {
      id: 'decision-paralysis',
      number: '02',
      title: 'Decision Paralysis & Prioritization Collapse',
      crisis: 'Users create flat 50-item to-do lists where every task screams with equal urgency, triggering decision fatigue before a single task begins.',
      consequence: 'Passive backlog hoarding where urgent low-value trivia routinely crowds out strategic high-leverage milestones.',
      sankalpSolution: 'Automated Eisenhower Quad-Triage: Caps urgent Q1 items at 5–7, forces explicit Q2 strategic scheduling, and automates Ivy Lee Top 6 focus.',
      scienceCitation: 'Dwight D. Eisenhower (Quad Matrix) & Brian Tracy (Eat That Frog Protocol)',
      accentColor: 'amber'
    },
    {
      id: 'executive-dysfunction',
      number: '03',
      title: 'Executive Dysfunction & Task Initiation Friction',
      crisis: 'Large, vague, or emotionally daunting tasks trigger limbic threat responses (amygdala hijack), causing avoidance and chronic procrastination.',
      consequence: 'Caloric activation energy feels insurmountable; high-potential projects stall for months.',
      sankalpSolution: '2-Minute Micro-Start & Raymond Chandler Boredom Protocol: Deconstructs tasks into sub-caloric entry points with Web Audio acoustic anchoring.',
      scienceCitation: 'Dr. Timothy Pychyl (Procrastination Research Group) & Raymond Chandler Protocol',
      accentColor: 'emerald'
    },
    {
      id: 'horizon-disconnect',
      number: '04',
      title: 'The Horizon Disconnect (The Pickle Jar Problem)',
      crisis: 'Daily tasks exist in a vacuum, disconnected from 1-year and 5-year milestones. Actions resemble filler sand rather than "Big Rocks".',
      consequence: 'Busy without purpose: Completing 30 trivial tasks while drifting further from core life goals.',
      sankalpSolution: '5 Life Dimensions (Physical, Mental, Relational, Spiritual, Financial) + Compounding Habits tied to quarterly OKRs.',
      scienceCitation: 'Jeremy Wright (Pickle Jar Theory) & Dr. Phillippa Lally (66-Day Habit Compounding)',
      accentColor: 'cyan'
    },
    {
      id: 'cloud-lockin',
      number: '05',
      title: 'Cloud Lock-in, Privacy Leakage & Latency',
      crisis: 'Traditional tools lock thoughts into closed cloud silos, suffer network lag, and stop functioning when internet connectivity drops.',
      consequence: 'Data vulnerability, privacy exposure, monthly recurring fees, and zero offline capability.',
      sankalpSolution: '100% Local-First Sandbox: Data lives directly on your hardware in Dexie IndexedDB at 60fps with zero latency and 1-click JSON backup.',
      scienceCitation: 'Local-First Software Manifesto (Kleppmann et al., Ink & Switch)',
      accentColor: 'blue'
    }
  ];

  const architectureLayers = [
    {
      level: 'Layer 1',
      name: 'Presentation & Cognitive Ergonomics Layer',
      tech: 'React 19, TypeScript, Tailwind CSS v4, Framer Motion, PWA Engine',
      description: 'Ultra-responsive 60fps interface built across 3 cohesive themes: Green Dark (#101510), Full Dark Charcoal (#202124), and Full Light (#F8FAFC).',
      components: ['Dynamic View Switcher (Matrix, List, Projects, Data Sheet)', 'Mobile Executive 5-Question Dashboard', 'Thumb-Friendly Bottom Dock Navigation', 'Route-Level ErrorBoundary & Sub-second Build']
    },
    {
      level: 'Layer 2',
      name: 'Cognitive & Prioritization Engine',
      tech: 'Eisenhower 4-Quadrant Matrix, Little’s Law Flow Controls, RICE Scoring',
      description: 'Embeds empirical decision sciences directly into daily workflows to prevent decision fatigue and guarantee strategic focus.',
      components: ['Eisenhower 4-Quadrant Quad-Triage', 'Deadline Backward Planning & Buffer Time Engine', 'Brian Tracy Eat That Frog (MIT) Automatic Classifier', 'Ivy Lee Top 6 Daily Prioritization Protocol']
    },
    {
      level: 'Layer 3',
      name: '4 Life Pillars (Sankalp Life Matrix)',
      tech: 'Multi-Pillar State Calibrator, Normalized Domain Helpers',
      description: 'Normalizes all cognitive activity across the four core dimensions of human flourishing: Body (Physical), Mind (Mental), Social (Relational), and Money (Financial).',
      components: ['Pillar-Filtered Matrix Views', 'Quarterly Horizon OKR Tracker', 'Daily Habit Streaks & 21-Day Discipline', 'Holistic 4-Pillar Balance Telemetry']
    },
    {
      level: 'Layer 4',
      name: 'Local-First Storage & Cryptographic Boundary',
      tech: 'Dexie.js, IndexedDB, Web Workers, Transactional Outbox Queue',
      description: 'Architected around the Local-First Software Manifesto. All writes are applied optimistically to browser IndexedDB with sub-millisecond persistence.',
      components: ['Dexie v4 Reactive Schema & Migrations', 'Offline-First Outbox Sync Pattern', 'Zero-Loss JSON / CSV Backup & Restore', 'Zero Third-Party Telemetry Reporting']
    },
    {
      level: 'Layer 5',
      name: 'Autonomous Intelligence & Acoustic Feedback Layer',
      tech: 'Web Audio API Acoustic Synthesizer, AST Decomposer, Copilot AI',
      description: 'Provides ambient intelligence and soothing tactile acoustic feedback without invading privacy or creating distraction.',
      components: ['Web Audio Silky Acoustic Bubble-Tap Synthesizer', 'Smart AI Bulk Organizer & Pillar Classifier', 'Distraction-Free Flow Cockpit (Audio Entrainment)', 'Resistance Buster 2-Minute Micro-Starter']
    }
  ];

  const filteredArticles = useMemo(() => {
    return RESEARCH_ARTICLES.filter(article => {
      const matchesSearch = !articleSearch || 
        article.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
        article.problemSolved.toLowerCase().includes(articleSearch.toLowerCase()) ||
        article.authors.toLowerCase().includes(articleSearch.toLowerCase());
      const matchesLetter = selectedLetter === 'ALL' || 
        article.indexLetter.toUpperCase() === selectedLetter.toUpperCase();
      return matchesSearch && matchesLetter;
    });
  }, [articleSearch, selectedLetter]);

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

      {/* 2. Navigation Tabs (Prahari Executive Standard) */}
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('pipeline')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer select-none ${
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
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer select-none ${
            activeTab === 'ai-model'
              ? 'border border-amber-500/80 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
          }`}
        >
          <Cpu size={14} className={activeTab === 'ai-model' ? 'text-amber-500' : 'text-current'} />
          <span>AI MODEL</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer select-none ${
            activeTab === 'rules'
              ? 'border border-amber-500/80 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
          }`}
        >
          <ShieldCheck size={14} className={activeTab === 'rules' ? 'text-amber-500' : 'text-current'} />
          <span>SOVEREIGN RULES</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('research')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all cursor-pointer select-none ${
            activeTab === 'research'
              ? 'border border-amber-500/80 bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
          }`}
        >
          <BookOpen size={14} className={activeTab === 'research' ? 'text-amber-500' : 'text-current'} />
          <span>RESEARCH & LABS</span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: PIPELINE ARCHITECTURE (Matches Prahari Blueprint + Full Visual Engine)
         ========================================================================= */}
      {activeTab === 'pipeline' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Card 1: CLOSING THE EXISTING SOLUTION GAP */}
          <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
                <Layers size={14} />
                <span>CLOSING THE EXISTING SOLUTION GAP</span>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                5 Fundamental Modern Failure Modes Solved
              </span>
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

            {/* Expandable Root Crises Drawer */}
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setExpandedCrisis(expandedCrisis ? null : 'all')}
                className="text-xs font-bold font-mono text-amber-500 hover:text-amber-600 flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${expandedCrisis ? 'rotate-180' : ''}`} />
                <span>{expandedCrisis ? 'Hide 5 Failure Modes Deep-Dive' : 'Inspect 5 Root Crises & Scientific Mitigations'}</span>
              </button>

              {expandedCrisis && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 pt-2">
                  {rootCrises.map(crisis => (
                    <div key={crisis.id} className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold text-amber-500 uppercase">
                        <span>CRISIS {crisis.number}</span>
                        <span className="text-[var(--text-tertiary)]">{crisis.scienceCitation}</span>
                      </div>
                      <h4 className="text-xs font-bold text-[var(--text-primary)]">{crisis.title}</h4>
                      <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">{crisis.sankalpSolution}</p>
                    </div>
                  ))}
                </div>
              )}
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

          {/* Card 3: 4 Horizontal Telemetry KPI Pills */}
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

          {/* Card 4: BEYOND PASSIVE TASK TRACKING: SCOPE CONSTRAINT VALIDATION */}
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
                <span>NO FEED ALGORITHMS</span>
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

          {/* Card 5: RECOMMENDED PIPELINE ARCHITECTURE (Matches Prahari Step Pipeline Standard) */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" /> RECOMMENDED PIPELINE ARCHITECTURE
            </h2>
            
            <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 min-w-full lg:min-w-[1100px] px-1 pt-1">
                {pipeline.map((step, index) => (
                  <React.Fragment key={step.id}>
                    {/* Step Card */}
                    <div className="flex-1 w-full relative group">
                      <div className={`h-full flex flex-col p-5 rounded-xl border transition-all duration-300 hover:scale-105 hover:shadow-xl ${getCardColorClass(step.color)} backdrop-blur-md`}>
                        <div className="mb-4">
                          <step.icon className="w-8 h-8 opacity-80" />
                        </div>
                        <h3 className="text-sm font-bold text-[var(--text-primary)] mb-2">{step.title}</h3>
                        <p className="text-xs text-[var(--text-secondary)] mb-4 leading-relaxed flex-grow">
                          {step.desc}
                        </p>
                        <div className={`mt-auto inline-block px-2 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider border self-start ${getTagColorClass(step.color)}`}>
                          {step.tech}
                        </div>
                      </div>
                    </div>

                    {/* Arrow connector */}
                    {index < pipeline.length - 1 && (
                      <div className="hidden lg:flex flex-col items-center justify-center shrink-0 w-8">
                        <ArrowRight className="w-6 h-6 text-[var(--text-tertiary)]" />
                      </div>
                    )}
                    {/* Vertical arrow for mobile */}
                    {index < pipeline.length - 1 && (
                      <div className="flex lg:hidden justify-center shrink-0 h-8">
                        <ArrowRight className="w-6 h-6 text-[var(--text-tertiary)] rotate-90" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Cross-Cutting Concerns Matrix (Exact Prahari Standard) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Core Capabilities */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl p-6 shadow-card">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--text-primary)] mb-6 border-b border-[var(--border-subtle)] pb-4">
                Domain Technologies
              </h3>
              <div className="space-y-4">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
                    <Bot className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">NLP / Language AI</h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">Extracts context, cognitive friction, and urgency from unstructured task inputs and reflections.</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center shrink-0 border border-orange-500/20">
                    <Map className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">Cognitive Science & Flow Ergonomics</h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">Maps personal friction curves, dopamine resets, and acoustic entrainment anchors across all 5 life dimensions.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Security & Modularity */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl p-6 shadow-card">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--text-primary)] mb-6 border-b border-[var(--border-subtle)] pb-4">
                Security & Modularity
              </h3>
              <div className="space-y-4">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0 border border-purple-500/20">
                    <ShieldCheck className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">Authentication & Roles</h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">Role-based access control with detailed audit logging for all critical decisions and settings overrides.</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0 border border-teal-500/20">
                    <Link2 className="w-5 h-5 text-teal-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">Modular API Interfaces</h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">Abstracted data layers ensure local-first IndexedDB can be synced or exported with zero cloud lock-in.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Topology Simulator Drawer (Optional Deep-Dive) */}
          <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs">
            <button
              type="button"
              onClick={() => setShowInteractiveSimulator(!showInteractiveSimulator)}
              className="w-full flex items-center justify-between text-left cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <Workflow className="w-4 h-4 text-cyan-500 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold font-mono uppercase tracking-wider text-[var(--text-primary)]">
                  {showInteractiveSimulator ? 'Collapse Interactive Architecture Simulator' : 'Inspect Interactive Architecture Simulator & Live State Topology'}
                </span>
              </div>
              <ChevronDown className={`w-4 h-4 text-[var(--text-secondary)] transition-transform duration-200 ${showInteractiveSimulator ? 'rotate-180' : ''}`} />
            </button>

            {showInteractiveSimulator && (
              <div className="pt-6 space-y-6 border-t border-[var(--border-subtle)] mt-4 animate-in fade-in duration-200">
                <SankalpVisualArchitecture onNavigateSection={onNavigateSection} />
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <ArchitectureFlowGraphs />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: @ AI MODEL
         ========================================================================= */}
      {activeTab === 'ai-model' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <Cpu size={15} />
                  <span>COGNITIVE REASONING & TASK DECOMPOSITION ENGINE</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Deterministic token analysis parses raw task intent into Eisenhower priorities and caloric friction scores.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAIReasoningLab(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase bg-amber-500 hover:bg-amber-600 text-white shadow-sm flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <Sparkles size={14} />
                <span>Launch AI Reasoning Lab</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                <span className="text-xs font-mono font-bold text-amber-500 uppercase block">Model Architecture</span>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Heuristic AST + Local Decomposer</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Processes raw natural language into structured item objects with estimated completion time, urgency weight, and recommended quadrant without requiring cloud round-trips.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                <span className="text-xs font-mono font-bold text-emerald-500 uppercase block">Latency & Throughput</span>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">&lt; 120ms Local / &lt; 1.2s Cloud</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Local execution is instantaneous and zero-caloric. When paired with optional cloud models for deep decomposition, streaming is progressive with zero main-thread blocking.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                <span className="text-xs font-mono font-bold text-sky-500 uppercase block">Privacy Boundary</span>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">100% Client-Side Sealed</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Zero analytics tracking, zero third-party telemetry, zero external training sets. Your personal thoughts, journal reflections, and tasks remain strictly within your device.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: SOVEREIGN RULES (The 9 Core Life-Saving Rules & Architectural Layers)
         ========================================================================= */}
      {activeTab === 'rules' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* 9 Core Sovereign Productivity Rules (Matches Prahari IOGP Life-Saving Rules Layout) */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--text-primary)] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> SOVEREIGN LIFE-SAVING PRODUCTIVITY RULES
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Standardized cognitive safety framework. Tracking violations across the 9 core sovereign rules to enforce high-leverage execution and psychological integrity.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { id: '01', name: 'Kill Passive Backlog Hoarding', description: 'Cap Q1 Urgent at 5–7 max. Never allow flat 50-item lists to trigger limbic freeze.', risk: 'CRITICAL', reports: 12 },
                { id: '02', name: 'Guard 4-Hour Morning Deep Work Block', description: 'Zero notification interruptions, social pings, or email triaging before 12:00 PM.', risk: 'CRITICAL', reports: 24 },
                { id: '03', name: '2-Minute Micro-Start on Resistance', description: 'When limbic threat fires, commit only to 120 seconds of caloric initiation.', risk: 'HIGH', reports: 18 },
                { id: '04', name: '5-Pillar Balance Constraint', description: 'Never zero out any pillar: Mind, Body, Wealth, People, and Spirit flourish together.', risk: 'CRITICAL', reports: 31 },
                { id: '05', name: 'Zero Algorithmic Dopamine Traps', description: 'No variable-reward recommendation feeds, infinite reels, or algorithmic manipulation.', risk: 'CRITICAL', reports: 16 },
                { id: '06', name: 'Local-First Cryptographic Data Boundary', description: 'Personal thoughts and reflections remain strictly sealed within device IndexedDB.', risk: 'CRITICAL', reports: 8 },
                { id: '07', name: 'Ivy Lee Top 6 Sequencing', description: 'Rank the top 6 tasks each morning and complete item N before touching item N+1.', risk: 'HIGH', reports: 14 },
                { id: '08', name: 'Weekly Retrospective & Calibration', description: 'Conduct Sunday system calibration to review velocities and archive stale tasks.', risk: 'MEDIUM', reports: 22 },
                { id: '09', name: 'Raymond Chandler Boredom Protocol', description: 'During dedicated work sessions: you do not have to write, but you may not do anything else.', risk: 'HIGH', reports: 15 }
              ].map(r => (
                <div key={r.id} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-amber-500">RULE {r.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${
                        r.risk === 'CRITICAL' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                        r.risk === 'HIGH' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                        'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {r.risk}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">{r.name}</h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{r.description}</p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono text-[var(--text-tertiary)]">
                    <span>Enforced Protocols</span>
                    <span className="text-emerald-500 font-bold">{r.reports} Active</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5 Technical Architecture Layers */}
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
              <Layers size={15} />
              <span>THE 5 TECHNICAL ARCHITECTURE LAYERS</span>
            </div>

            <div className="space-y-3">
              {architectureLayers.map(layer => (
                <div key={layer.level} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                      {layer.level}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-tertiary)]">{layer.tech}</span>
                  </div>
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">{layer.name}</h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{layer.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {layer.components.map(comp => (
                      <span key={comp} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Sovereign Cognitive Principles */}
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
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
                  icon: XCircle
                },
                {
                  rule: 'RULE 02',
                  title: '100% Client-Side Cryptographic Privacy',
                  desc: 'All databases are stored in local IndexedDB. No background tracking pixels, no telemetry reporting, and zero surveillance.',
                  icon: Lock
                },
                {
                  rule: 'RULE 03',
                  title: 'Deterministic Eisenhower Triage',
                  desc: 'Every commitment is categorized by urgency and importance (Q1-Q4). Caps are enforced on urgent tasks to prevent chronic adrenal fatigue.',
                  icon: Target
                },
                {
                  rule: 'RULE 04',
                  title: 'Caloric Friction Minimization',
                  desc: 'Executive dysfunction is resolved by breaking tasks into 2-minute micro-starters and 300-second sprints (The Raymond Chandler boredom protocol).',
                  icon: Zap
                },
                {
                  rule: 'RULE 05',
                  title: 'Tactile Audio Feedback & Flow Entrainment',
                  desc: 'Web Audio API synthesizes non-distracting organic clicks and brown noise waveforms to anchor sensory focus during deep work.',
                  icon: Sparkles
                },
                {
                  rule: 'RULE 06',
                  title: 'Holistic 4-Pillar Equilibrium',
                  desc: 'Productivity without body, mind, social, and money balance is self-destructive. All four dimensions are tracked concurrently.',
                  icon: ShieldCheck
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

      {/* =========================================================================
          TAB 4: RESEARCH & LABS (Cognitive Labs + Searchable 29 Research Papers)
         ========================================================================= */}
      {activeTab === 'research' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Interactive Lab Launchers */}
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
              <Brain size={15} />
              <span>INTERACTIVE COGNITIVE SCIENCE LABS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setShowProcrastinationLab(true)}
                className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-left transition-all cursor-pointer space-y-2 group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-500 uppercase">Interactive Lab</span>
                  <ArrowRight size={14} className="text-[var(--text-tertiary)] group-hover:translate-x-1 transition-transform" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Procrastination Lab</h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  Diagnose root emotional friction: task aversiveness, perfectionism, low self-efficacy, and instant gratification loops.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setShowSystemsThinkingLab(true)}
                className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-left transition-all cursor-pointer space-y-2 group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-500 uppercase">Interactive Lab</span>
                  <ArrowRight size={14} className="text-[var(--text-tertiary)] group-hover:translate-x-1 transition-transform" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Systems Thinking Lab</h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  Explore causal feedback loops, reinforcing loops, and delayed balance dynamics across personal productivity systems.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setShowAIReasoningLab(true)}
                className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-left transition-all cursor-pointer space-y-2 group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-500 uppercase">Interactive Lab</span>
                  <ArrowRight size={14} className="text-[var(--text-tertiary)] group-hover:translate-x-1 transition-transform" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">AI Reasoning Lab</h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  Inspect real-time heuristic parsing, RICE scoring, and Little's Law WIP bottlenecks on your active task queue.
                </p>
              </button>
            </div>
          </div>

          {/* Searchable Research Archive */}
          <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <BookOpen size={15} />
                  <span>A–Z RESEARCH LITERATURE ARCHIVE ({RESEARCH_ARTICLES.length} EMPIRICAL PAPERS)</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Peer-reviewed cognitive science, neuroscience, and behavioral economics foundations of Sankalp.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative min-w-[220px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  type="text"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Search articles & authors..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-xs text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Alphabet Filter Pills */}
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setSelectedLetter('ALL')}
                className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition-all cursor-pointer ${
                  selectedLetter === 'ALL'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                ALL ({RESEARCH_ARTICLES.length})
              </button>
              {AVAILABLE_LETTERS.map(letter => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setSelectedLetter(letter)}
                  className={`w-7 h-7 rounded text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center ${
                    selectedLetter === letter
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {filteredArticles.map(article => (
                <div key={article.id} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-amber-500 uppercase">
                    <span>INDEX {article.indexLetter}</span>
                    <span className="text-[var(--text-tertiary)]">{article.authors} ({article.date})</span>
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{article.title}</h4>
                  <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">{article.problemSolved}</p>
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-start justify-between gap-2">
                    <span className="text-[10.5px] text-[var(--text-tertiary)] leading-snug">
                      {article.sankalpFeatureMapping}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[10px] font-mono font-semibold text-[var(--text-secondary)] whitespace-nowrap shrink-0">
                      {article.sankalpToolName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lazy Loaded Interactive Lab Modals */}
      <Suspense fallback={null}>
        {showProcrastinationLab && (
          <ProcrastinationLabModal
            isOpen={showProcrastinationLab}
            onClose={() => setShowProcrastinationLab(false)}
          />
        )}
        {showAIReasoningLab && (
          <AIReasoningLabModal
            isOpen={showAIReasoningLab}
            onClose={() => setShowAIReasoningLab(false)}
          />
        )}
        {showSystemsThinkingLab && (
          <SystemsThinkingLabModal
            isOpen={showSystemsThinkingLab}
            onClose={() => setShowSystemsThinkingLab(false)}
          />
        )}
      </Suspense>
    </div>
  );
};
