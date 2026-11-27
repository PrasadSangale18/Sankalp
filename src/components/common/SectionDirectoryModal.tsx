import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  CheckSquare, 
  Cpu, 
  Compass, 
  Wrench, 
  BookOpen, 
  Clock, 
  Trophy, 
  Flame, 
  Layers, 
  ArrowRight, 
  Search,
  Info
} from 'lucide-react';
import { useStore } from '../../store';

interface SectionDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
}

interface SectionItem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  icon: any;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  description: string;
  keyFeatures: string[];
  bestUsedFor: string;
  statusBadge?: string;
}

export const SectionDirectoryModal: React.FC<SectionDirectoryModalProps> = ({
  isOpen,
  onClose,
  onNavigateSection
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const items = useStore(s => s.items);

  if (!isOpen) return null;

  const totalActive = items.filter(i => i.type === 'task' && i.status !== 'done' && !i.completedAt).length;
  const q1Count = items.filter(i => i.type === 'task' && i.quadrant === 'do' && i.status !== 'done' && !i.completedAt).length;

  const sections: SectionItem[] = [
    {
      id: 'tasks',
      name: 'Dashboard',
      category: 'Execution',
      tagline: 'High-leverage 4-quadrant triage, circadian morning frog, and daily execution.',
      icon: CheckSquare,
      accentColor: 'text-emerald-500',
      accentBg: 'bg-emerald-500/10',
      accentBorder: 'border-emerald-500/30',
      description: 'The operational command center of Sankalp. Categorizes workload into Q1 (Do First), Q2 (Decide/Schedule), Q3 (Delegate), and Q4 (Delete) to eliminate urgency bias.',
      keyFeatures: [
        'Eisenhower Action Matrix with drag-and-drop quadrant reordering',
        'Daily Morning Frog auto-selection based on highest cognitive impact',
        'Circadian biological prime time alignment and velocity telemetry',
        '5-Pillar workload filtering (Physical, Mental, Relational, Spiritual, Financial)'
      ],
      bestUsedFor: 'Starting your morning, triaging new requests, and executing your 3-5 MITs without overwhelm.',
      statusBadge: `${totalActive} Active (${q1Count} Q1 Urgent)`
    },
    {
      id: 'organizer',
      name: 'Smart Organizer',
      category: 'Ingestion',
      tagline: 'Transforms raw text dumps, transcripts, and notes into structured tasks.',
      icon: Cpu,
      accentColor: 'text-sky-500',
      accentBg: 'bg-sky-500/10',
      accentBorder: 'border-sky-500/30',
      description: 'Automated cognitive intake engine that digests meeting notes, unformatted brain dumps, voice transcripts, and email forwards into calibrated action items.',
      keyFeatures: [
        'Heuristic NLP parser extracting action items, difficulty, and duration',
        'Automatic Pillar attribution and quadrant classification',
        'Single-click bulk intake queue with inline editing before commit',
        'Lossless deduplication and historical ingest snapshot tracking'
      ],
      bestUsedFor: 'Brain dumping after long meetings, clearing messy inboxes, and rapid project kickoff.'
    },
    {
      id: 'mindmap',
      name: 'Mind Map',
      category: 'Visual Thinking',
      tagline: 'Interactive concept mapping, first-principles deconstruction, and systems loops.',
      icon: Compass,
      accentColor: 'text-cyan-500',
      accentBg: 'bg-cyan-500/10',
      accentBorder: 'border-cyan-500/30',
      description: 'Dynamic canvas for visual synthesis. Includes pre-engineered templates for Elevated Path Mastery, First Principles Physics, Systems Archetypes, and Project Roadmaps.',
      keyFeatures: [
        'Elevated Path Master Template with 6 integrated scientific branches',
        'First Principles Deconstruction (Molecule -> Atom -> Nucleus -> Proton -> Quark)',
        'Node expansion, bidirectional branching, color coding, and export to JSON/PNG',
        'Synchronized linking to tasks and markdown knowledge wiki'
      ],
      bestUsedFor: 'Deconstructing complex problems, architecting products, and studying large academic modules.'
    },
    {
      id: 'utils',
      name: 'Productivity Hub',
      category: 'Decision Engines',
      tagline: 'Quantitative decision tools, anti-procrastination breakers, and behavioral models.',
      icon: Wrench,
      accentColor: 'text-amber-500',
      accentBg: 'bg-amber-500/10',
      accentBorder: 'border-amber-500/30',
      description: 'Comprehensive laboratory containing 18 standalone micro-tools and 25 scientific productivity methods (Feynman, Elastic Habits, 5x5 Rule, 12 Time Wasters, RICE Scorer).',
      keyFeatures: [
        'Procrastination Lab: To-Start List, Temptation Bundling, 5-Min Rule, Chandler "Do Nothing"',
        'Véronique Barrot 12 Time Wasters Clock with interactive leakage diagnostic',
        'Quantitative RICE & Action Priority ($10K Leverage) scoring engines',
        'Dr. Huberman Brain Energy & Guise Elastic Habit Tier (Mini/Plus/Elite) systems'
      ],
      bestUsedFor: 'Breaking severe procrastination, evaluating high-stakes decisions, and diagnosing time wasters.',
      statusBadge: '19 Interactive Tools · 17 Frameworks'
    },
    {
      id: 'notes',
      name: 'Notes & Knowledge',
      category: 'Second Brain',
      tagline: 'Bidirectional wiki-links, Cornell structure, and 4-step Feynman Test & Archive.',
      icon: BookOpen,
      accentColor: 'text-violet-500',
      accentBg: 'bg-violet-500/10',
      accentBorder: 'border-violet-500/30',
      description: 'High-speed Markdown knowledge vault with bidirectional [[wiki-links]], Cornell note-taking layouts, and the Richard Feynman Accelerated Learning Studio.',
      keyFeatures: [
        'Richard Feynman 4-Step Engine: Concept Dump, 10-Yr-Old Teach, Fill Gaps, No-Notes Test',
        'Full Markdown editing with live preview, code highlighting, and tags',
        'Automatic backlink discovery and knowledge network traversal',
        'Application tags: Book Chapters, Exam Prep, Complex Systems, Skill Mastery'
      ],
      bestUsedFor: 'Studying dense material, writing technical documentation, and archiving mental models.'
    },
    {
      id: 'focus',
      name: 'Focus Timer',
      category: 'Deep Work',
      tagline: '25/50m Pomodoro sprints, 40Hz gamma audio, and Raymond Chandler "Do Nothing" mode.',
      icon: Clock,
      accentColor: 'text-rose-500',
      accentBg: 'bg-rose-500/10',
      accentBorder: 'border-rose-500/30',
      description: 'Single-task immersive cockpit designed to defeat dopamine distraction. Integrates 40Hz gamma auditory entrainment and the Raymond Chandler principle.',
      keyFeatures: [
        'Customizable Pomodoro, 52/17, and 90-minute Ultradian deep work cycles',
        'Raymond Chandler Zen Silence mode: Do the work or literally do nothing',
        'Sub-second keyboard distraction logger to preserve train of thought',
        'Circadian biological prime time recommendation curve'
      ],
      bestUsedFor: 'Powering through your hardest Q1 task without phone checks or browser tab jumping.'
    },
    {
      id: 'analytics',
      name: 'Productivity Analytics',
      category: 'Diagnostics',
      tagline: 'RPG level & XP progression, 2nd Brain, Fitness & Business scorecards, and action latency reduction.',
      icon: Trophy,
      accentColor: 'text-indigo-500',
      accentBg: 'bg-indigo-500/10',
      accentBorder: 'border-indigo-500/30',
      description: 'Empirical velocity diagnostics that measure real output rather than illusory busywork. Tracks pillar distribution and cognitive exhaustion risks.',
      keyFeatures: [
        'Pillar Balance Radar (Physical, Mental, Relational, Spiritual, Financial)',
        '7-Day rolling completion velocity and throughput tracking',
        'Estimation calibration ratio: Estimated time vs Actual elapsed time',
        'Prefrontal cortex cognitive load and decision fatigue index'
      ],
      bestUsedFor: 'Weekly shutdowns, monthly self-reviews, and keeping life pillars in equilibrium.'
    },
    {
      id: 'habits',
      name: 'Habits & Routines',
      category: 'Behavioral Systems',
      tagline: 'Elastic Habit Tiers (Mini/Plus/Elite) and Huberman resting energy conservation.',
      icon: Flame,
      accentColor: 'text-orange-500',
      accentBg: 'bg-orange-500/10',
      accentBorder: 'border-orange-500/30',
      description: 'Neuroscience-grounded habit tracker designed to bypass the threat response. Allows participating at Mini (20s baseline), Plus (standard), or Elite (stretch) levels.',
      keyFeatures: [
        'Elastic Habits 3-Level Tiering (Never break streak on low-energy days)',
        'Dr. Huberman Brain Energy (1.9% mass vs 21% resting calories) telemetry',
        'Automated cue control and friction reduction recommendations',
        'Streak maintenance with zero guilt during sick or travel days'
      ],
      bestUsedFor: 'Building durable workout, meditation, reading, and deep work routines that never fail.'
    },
    {
      id: 'architecture',
      name: 'System Architecture',
      category: 'Scientific Blueprint',
      tagline: '10-layer autonomous blueprint and A-Z archive of 29 foundational papers.',
      icon: Layers,
      accentColor: 'text-teal-500',
      accentBg: 'bg-teal-500/10',
      accentBorder: 'border-teal-500/30',
      description: 'The academic foundation of Sankalp. Contains complete architectural layer blueprints, mathematical formulas, and peer-reviewed literature across 29 research publications.',
      keyFeatures: [
        '10-Layer Autonomous OS Blueprint mapping hardware, persistence, and intelligence',
        'A-Z Empirical Literature Archive covering 29 foundational productivity studies',
        'Formulas for RICE, WSJF, $10K Leverage, and Backward Buffers',
        'Cross-reference index to verify scientific rigor of every tool'
      ],
      bestUsedFor: 'Auditing why Sankalp is designed this way and mastering peer-reviewed productivity science.'
    }
  ];

  const categories = ['All', 'Execution', 'Ingestion', 'Visual Thinking', 'Decision Engines', 'Second Brain', 'Deep Work', 'Diagnostics', 'Behavioral Systems', 'Scientific Blueprint'];

  const filteredSections = sections.filter(sec => {
    const matchesSearch = 
      sec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sec.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sec.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sec.keyFeatures.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'All' || sec.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const content = (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--bg-base)] border border-[var(--border-default)] shadow-2xl overflow-hidden font-sans text-[var(--text-primary)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="section-directory-title"
      >
        {/* Mobile Tactile Grabber Handle */}
        <div className="w-12 h-1.5 rounded-full bg-[var(--border-default)] mx-auto mt-2.5 -mb-1 shrink-0 sm:hidden" />
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-default)] flex items-start justify-between gap-4 bg-[var(--bg-surface)] shrink-0">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] animate-pulse" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent-ink)]">
                Sankalp Life OS Directory
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)]">
                Know Every Section Before Entering
              </span>
            </div>
            <h2 id="section-directory-title" className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)]">
              System Section Intelligence & Capabilities
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Comprehensive preview of every workspace, decision engine, and cognitive tool in Sankalp.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
            aria-label="Close directory"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 sm:px-6 border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search sections, capabilities, or decision tools..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none]">
            {categories.slice(0, 5).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'sankalp-btn-primary shadow-xs'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] border border-[var(--border-default)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 custom-scrollbar">
          {filteredSections.map(section => {
            const Icon = section.icon;
            return (
              <div
                key={section.id}
                className="flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-md transition-all p-4.5 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-xl ${section.accentBg} ${section.accentColor} border ${section.accentBorder}`}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          {section.category}
                        </span>
                        <h3 className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                          {section.name}
                        </h3>
                      </div>
                    </div>

                    {section.statusBadge && (
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ui-badge-accent whitespace-nowrap">
                        {section.statusBadge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-[var(--text-primary)] mb-2 leading-snug">
                    {section.tagline}
                  </p>

                  <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed mb-3">
                    {section.description}
                  </p>

                  <div className="space-y-1.5 mb-3 bg-[var(--bg-surface-elevated)] p-2.5 rounded-xl border border-[var(--border-default)]">
                    <span className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)] block">
                      Core Capabilities:
                    </span>
                    {section.keyFeatures.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-[11px] text-[var(--text-secondary)]">
                        <span className="text-[var(--accent-ink)] font-bold leading-none mt-0.5">•</span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-start gap-1.5 text-[10.5px] text-[var(--text-secondary)] italic mb-4">
                    <Info size={13} className="shrink-0 text-[var(--text-muted)] mt-0.5" />
                    <span><strong>When to enter:</strong> {section.bestUsedFor}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateSection(section.id);
                    onClose();
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text)] group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-text)] group-hover:border-transparent text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Enter {section.name.split(' ')[0]}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center justify-between text-xs text-[var(--text-secondary)] shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)]" />
            <span className="font-mono text-[11px]">9 Autonomous Modules Online</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-bold transition-colors cursor-pointer"
          >
            Close Directory
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
};
