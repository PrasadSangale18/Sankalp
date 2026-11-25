import React, { useState } from 'react';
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-[#F8FAF7] dark:bg-[#121613] border border-slate-200/90 dark:border-white/[0.08] shadow-2xl overflow-hidden font-sans text-slate-800 dark:text-slate-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4 bg-white/70 dark:bg-[#161B17]/70 backdrop-blur-md shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D5B] animate-pulse" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B]">
                Sankalp Life OS Directory
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400">
                Know Every Section Before Entering
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              System Section Intelligence & Capabilities
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Comprehensive preview of every workspace, decision engine, and cognitive tool in Sankalp.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="Close directory"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 sm:px-6 border-b border-slate-200/60 dark:border-white/[0.05] bg-white/40 dark:bg-[#141814]/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search sections, capabilities, or decision tools..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#191F1A] border border-slate-200/90 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#72C68B] transition-colors"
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
                    : 'bg-white dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-200/80 dark:border-white/[0.06]'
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
                className="flex flex-col justify-between rounded-2xl bg-white dark:bg-[#171D18] border border-slate-200/80 dark:border-white/[0.08] hover:border-[#2E7D5B]/50 dark:hover:border-[#72C68B]/40 shadow-xs hover:shadow-md transition-all p-4.5 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-xl ${section.accentBg} ${section.accentColor} border ${section.accentBorder}`}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {section.category}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                          {section.name}
                        </h3>
                      </div>
                    </div>

                    {section.statusBadge && (
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                        {section.statusBadge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 leading-snug">
                    {section.tagline}
                  </p>

                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                    {section.description}
                  </p>

                  <div className="space-y-1.5 mb-3 bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-slate-100 dark:border-white/[0.04]">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400 dark:text-slate-500 block">
                      Core Capabilities:
                    </span>
                    {section.keyFeatures.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                        <span className="text-[#2E7D5B] dark:text-[#72C68B] font-bold leading-none mt-0.5">•</span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-start gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 italic mb-4">
                    <Info size={13} className="shrink-0 text-slate-400 mt-0.5" />
                    <span><strong>When to enter:</strong> {section.bestUsedFor}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateSection(section.id);
                    onClose();
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-900 hover:text-white dark:bg-white/[0.05] dark:hover:bg-white dark:hover:text-black text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer group-hover:bg-[#2E7D5B] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black theme-green-dark:group-hover:bg-[#2E7D5B] theme-green-dark:group-hover:text-white"
                >
                  <span>Enter {section.name.split(' ')[0]}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#161B17]/80 backdrop-blur-md flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="font-mono text-[11px]">9 Autonomous Modules Online</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200/70 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.12] text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
          >
            Close Directory
          </button>
        </div>
      </div>
    </div>
  );
};
