import React, { useState, useMemo } from 'react';
import { 
  Wrench, 
  Search, 
  ArrowLeft, 
  Clock, 
  Calendar, 
  Grid, 
  Timer, 
  Target, 
  Flame, 
  Sparkles, 
  FolderKanban, 
  DollarSign, 
  FileText, 
  Scale, 
  Shuffle, 
  FileEdit, 
  PenTool, 
  StickyNote, 
  FormInput, 
  Calculator, 
  ListTodo, 
  Keyboard, 
  Gauge, 
  Presentation,
  ChevronRight,
  BookOpen
} from 'lucide-react';

// Import all utilities
import { DailyJournalUtil } from './utils/DailyJournalUtil';
import { DailyPlannerUtil } from './utils/DailyPlannerUtil';
import { EisenhowerUtil } from './utils/EisenhowerUtil';
import { FocusTimerUtil } from './utils/FocusTimerUtil';
import { GoalTrackerUtil } from './utils/GoalTrackerUtil';
import { HabitTrackerUtil } from './utils/HabitTrackerUtil';
import { InfiniteWhiteboardUtil } from './utils/InfiniteWhiteboardUtil';
import { KanbanBoardUtil } from './utils/KanbanBoardUtil';
import { MeetingCostUtil } from './utils/MeetingCostUtil';
import { MeetingNotesUtil } from './utils/MeetingNotesUtil';
import { NoteTakingTemplateUtil } from './utils/NoteTakingTemplateUtil';
import { PomodoroUtil } from './utils/PomodoroUtil';
import { PowerPointGenUtil } from './utils/PowerPointGenUtil';
import { ProsConsUtil } from './utils/ProsConsUtil';
import { RandomDecisionUtil } from './utils/RandomDecisionUtil';
import { ReadingTimeUtil } from './utils/ReadingTimeUtil';
import { ScratchpadUtil } from './utils/ScratchpadUtil';
import { SignaturePadUtil } from './utils/SignaturePadUtil';
import { StickyNotesUtil } from './utils/StickyNotesUtil';
import { SurveyBuilderUtil } from './utils/SurveyBuilderUtil';
import { TaskEstimatorUtil } from './utils/TaskEstimatorUtil';
import { TimeTrackerUtil } from './utils/TimeTrackerUtil';
import { TodoListUtil } from './utils/TodoListUtil';
import { TypingSpeedUtil } from './utils/TypingSpeedUtil';
import { WpmEstimatorUtil } from './utils/WpmEstimatorUtil';

export type UtilityId =
  | 'daily-journal'
  | 'daily-planner'
  | 'eisenhower-matrix'
  | 'focus-timer'
  | 'goal-tracker'
  | 'habit-tracker'
  | 'infinite-whiteboard'
  | 'kanban-board'
  | 'meeting-cost'
  | 'meeting-notes'
  | 'note-taking-template'
  | 'pomodoro'
  | 'powerpoint-generator'
  | 'pros-cons'
  | 'random-decision'
  | 'reading-time'
  | 'scratchpad'
  | 'signature-pad'
  | 'sticky-notes'
  | 'survey-builder'
  | 'task-estimator'
  | 'time-tracker'
  | 'todo-list'
  | 'typing-speed'
  | 'wpm-estimator';

interface UtilityMeta {
  id: UtilityId;
  name: string;
  category: 'Timers & Trackers' | 'Planners & Tasks' | 'Decision & Estimation' | 'Notes & Canvas' | 'Writing & Output';
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  component: React.ComponentType;
  keywords: string[];
}

export const UTILITIES_REGISTRY: UtilityMeta[] = [
  // 1. Timers & Trackers
  {
    id: 'focus-timer',
    name: 'Focus Mode Timer',
    category: 'Timers & Trackers',
    description: 'Set custom focus and break durations, label your tasks, track session history, and stay productive with ambient sound cues.',
    icon: Clock,
    component: FocusTimerUtil,
    keywords: ['timer', 'focus', 'break', 'ambient', 'sessions', 'sounds']
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro Timer',
    category: 'Timers & Trackers',
    description: 'Track your focus and break sessions, view daily totals, and boost productivity with the proven Pomodoro Technique.',
    icon: Timer,
    component: PomodoroUtil,
    keywords: ['pomodoro', '25/5', 'intervals', 'cycles', 'deep work']
  },
  {
    id: 'time-tracker',
    name: 'Time Tracker',
    category: 'Timers & Trackers',
    description: 'Start and stop timers per project, view live elapsed time, track daily logs with totals, and delete individual entries. All data stays in your browser.',
    icon: Clock,
    component: TimeTrackerUtil,
    keywords: ['stopwatch', 'projects', 'logs', 'csv export', 'billable']
  },
  {
    id: 'habit-tracker',
    name: 'Habit Tracker',
    category: 'Timers & Trackers',
    description: 'Free online habit tracker with daily check-off grid, streak counting, weekly and monthly views.',
    icon: Flame,
    component: HabitTrackerUtil,
    keywords: ['habits', 'streaks', 'grid', 'consistency', 'routines']
  },

  // 2. Planners & Tasks
  {
    id: 'daily-planner',
    name: 'Daily Planner',
    category: 'Planners & Tasks',
    description: 'Edit slots, navigate between dates, see the current time highlighted, and persist your schedule in your browser.',
    icon: Calendar,
    component: DailyPlannerUtil,
    keywords: ['hourly', 'time blocking', 'agenda', 'slots', 'schedule']
  },
  {
    id: 'todo-list',
    name: 'Todo List',
    category: 'Planners & Tasks',
    description: 'Free online TODO list with localStorage persistence, drag-and-drop reordering, inline editing, and filtering.',
    icon: ListTodo,
    component: TodoListUtil,
    keywords: ['todo', 'checklist', 'tasks', 'priorities', 'reorder']
  },
  {
    id: 'kanban-board',
    name: 'Kanban Board',
    category: 'Planners & Tasks',
    description: 'Kanban board. Drag-and-drop task cards across To Do, In Progress, and Done columns with labels, editing, and automatic browser saving.',
    icon: FolderKanban,
    component: KanbanBoardUtil,
    keywords: ['kanban', 'columns', 'cards', 'workflow', 'pipeline']
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    category: 'Planners & Tasks',
    description: 'Free online Eisenhower Matrix for prioritizing tasks into Do First, Schedule, Delegate, and Eliminate quadrants.',
    icon: Grid,
    component: EisenhowerUtil,
    keywords: ['eisenhower', 'urgent', 'important', 'quadrants', 'priority']
  },
  {
    id: 'goal-tracker',
    name: 'Goal Tracker',
    category: 'Planners & Tasks',
    description: 'Free online goal tracker with target dates, milestone checkboxes, automatic progress bars, status calculation, and drag-to-reorder.',
    icon: Target,
    component: GoalTrackerUtil,
    keywords: ['goals', 'milestones', 'progress', 'okrs', 'horizons']
  },

  // 3. Decision & Estimation
  {
    id: 'meeting-cost',
    name: 'Meeting Cost',
    category: 'Decision & Estimation',
    description: 'See the live cost of your meeting based on number of attendees, hourly rates, and duration. Includes presets and currency selection.',
    icon: DollarSign,
    component: MeetingCostUtil,
    keywords: ['meetings', 'burn rate', 'hourly rate', 'currency', 'calculator']
  },
  {
    id: 'pros-cons',
    name: 'Pros and Cons List',
    category: 'Decision & Estimation',
    description: 'Free online pros and cons list with weighted scoring, net recommendation, multiple saved decisions, and export.',
    icon: Scale,
    component: ProsConsUtil,
    keywords: ['decisions', 'weighted', 'tradeoffs', 'verdict', 'scoring']
  },
  {
    id: 'random-decision',
    name: 'Random Decision',
    category: 'Decision & Estimation',
    description: 'Add options, watch a shuffle animation, get a random pick reveal, and track your decision history. Great for breaking deadlocks and choosing fairly.',
    icon: Shuffle,
    component: RandomDecisionUtil,
    keywords: ['randomizer', 'coin flip', 'dice', 'deadlock', 'pick']
  },
  {
    id: 'task-estimator',
    name: 'Task Estimator',
    category: 'Decision & Estimation',
    description: 'Break projects into tasks, estimate durations with optimistic, likely, and pessimistic values, and get PERT-weighted totals with buffer...',
    icon: Calculator,
    component: TaskEstimatorUtil,
    keywords: ['pert', 'estimates', 'three point', 'standard deviation', 'buffer']
  },

  // 4. Notes & Canvas
  {
    id: 'daily-journal',
    name: 'Daily Journal',
    category: 'Notes & Canvas',
    description: 'daily journal with dated entries, Markdown support, full-text search, and JSON export/import.',
    icon: FileText,
    component: DailyJournalUtil,
    keywords: ['journal', 'markdown', 'search', 'backup', 'reflections']
  },
  {
    id: 'meeting-notes',
    name: 'Meeting Notes Template',
    category: 'Notes & Canvas',
    description: 'structured meeting notes template. Capture attendees, agenda, decisions, and action items, then export clean Markdown or save as PDF. Everything stays in...',
    icon: FileText,
    component: MeetingNotesUtil,
    keywords: ['minutes', 'attendees', 'action items', 'pdf', 'agenda']
  },
  {
    id: 'scratchpad',
    name: 'Scratchpad',
    category: 'Notes & Canvas',
    description: 'Free online scratchpad with localStorage persistence, Markdown preview, word count, and export to TXT or MD.',
    icon: FileEdit,
    component: ScratchpadUtil,
    keywords: ['scratchpad', 'notes', 'word count', 'autosave', 'buffer']
  },
  {
    id: 'signature-pad',
    name: 'Signature Pad',
    category: 'Notes & Canvas',
    description: 'signature pad. Draw a handwritten signature with natural-feeling ink and export it as a transparent PNG for documents, contracts, and forms.',
    icon: PenTool,
    component: SignaturePadUtil,
    keywords: ['signature', 'drawing', 'canvas', 'png', 'contracts']
  },
  {
    id: 'sticky-notes',
    name: 'Sticky Notes',
    category: 'Notes & Canvas',
    description: 'Free online sticky notes board with draggable, resizable, colored note cards on a freeform canvas.',
    icon: StickyNote,
    component: StickyNotesUtil,
    keywords: ['postit', 'board', 'cards', 'colored', 'freeform']
  },
  {
    id: 'infinite-whiteboard',
    name: 'Infinite Whiteboard',
    category: 'Notes & Canvas',
    description: 'infinite-canvas whiteboard for sketching, diagrams, and brainstorming with a hand-drawn style. Draw shapes, arrows, and text, then export as PNG or SVG....',
    icon: Sparkles,
    component: InfiniteWhiteboardUtil,
    keywords: ['whiteboard', 'sketch', 'diagrams', 'shapes', 'arrows']
  },
  {
    id: 'note-taking-template',
    name: 'Note-Taking Template',
    category: 'Notes & Canvas',
    description: 'Take structured notes with the Cornell, outline, mind map or charting method; write in Markdown and see a live preview. Notes save automatically per class in your browser.',
    icon: BookOpen,
    component: NoteTakingTemplateUtil,
    keywords: ['notes', 'cornell', 'outline', 'mind map', 'charting', 'class', 'markdown']
  },

  // 5. Writing & Output
  {
    id: 'reading-time',
    name: 'Reading Time',
    category: 'Writing & Output',
    description: 'Paste any text or enter a word count to estimate how long it takes to read, speak aloud, or present. Adjust reading speed for accurate results.',
    icon: Clock,
    component: ReadingTimeUtil,
    keywords: ['reading speed', 'wpm', 'keynote', 'speech duration', 'words']
  },
  {
    id: 'typing-speed',
    name: 'Typing Speed Test',
    category: 'Writing & Output',
    description: 'Free timed typing speed test with 30, 60, and 120 second modes.',
    icon: Keyboard,
    component: TypingSpeedUtil,
    keywords: ['typing', 'speed', 'test', '30s', '60s', 'wpm']
  },
  {
    id: 'wpm-estimator',
    name: 'Words Per Minute',
    category: 'Writing & Output',
    description: 'Measure your words per minute (WPM) and accuracy with customizable passages. Track your typing performance and improve your speed.',
    icon: Gauge,
    component: WpmEstimatorUtil,
    keywords: ['wpm', 'accuracy', 'passages', 'benchmark', 'keystrokes']
  },
  {
    id: 'powerpoint-generator',
    name: 'PowerPoint Generator',
    category: 'Writing & Output',
    description: 'PowerPoint generator. Build slides with text, images and charts using a simple form, then download a .pptx file created entirely in your browser.',
    icon: Presentation,
    component: PowerPointGenUtil,
    keywords: ['powerpoint', 'slides', 'deck', 'presentation', '16:9']
  },
  {
    id: 'survey-builder',
    name: 'Survey Builder',
    category: 'Writing & Output',
    description: 'free online survey builder. Design forms and surveys with a drag-and-drop interface, conditional logic/branching, multiple ques...',
    icon: FormInput,
    component: SurveyBuilderUtil,
    keywords: ['forms', 'surveys', 'questions', 'rating', 'feedback']
  }
];

const CATEGORIES = [
  'All',
  'Timers & Trackers',
  'Planners & Tasks',
  'Decision & Estimation',
  'Notes & Canvas',
  'Writing & Output'
] as const;

export const ProductivityUtilsView: React.FC<{
  initialActiveUtil?: UtilityId | null;
  onNavigateBack?: () => void;
}> = ({ initialActiveUtil = null, onNavigateBack: _onNavigateBack }) => {
  const [activeUtilId, setActiveUtilId] = useState<UtilityId | null>(() => {
    if (initialActiveUtil) return initialActiveUtil;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const u = params.get('util') as UtilityId | null;
      if (u && UTILITIES_REGISTRY.some(x => x.id === u)) return u;
      const hash = window.location.hash.replace('#', '') as UtilityId;
      if (hash && UTILITIES_REGISTRY.some(x => x.id === hash)) return hash;
    }
    return null;
  });

  const selectUtil = (id: UtilityId | null) => {
    setActiveUtilId(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (id) {
        url.searchParams.set('util', id);
      } else {
        url.searchParams.delete('util');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeUtil = useMemo(() => {
    return UTILITIES_REGISTRY.find(u => u.id === activeUtilId) || null;
  }, [activeUtilId]);

  const filteredUtilities = useMemo(() => {
    return UTILITIES_REGISTRY.filter(u => {
      // Category filter
      if (selectedCategory !== 'All' && u.category !== selectedCategory) {
        return false;
      }
      // Search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = u.name.toLowerCase().includes(q);
        const matchDesc = u.description.toLowerCase().includes(q);
        const matchKeyword = u.keywords.some(k => k.toLowerCase().includes(q));
        return matchName || matchDesc || matchKeyword;
      }
      return true;
    });
  }, [selectedCategory, search]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-16">
      {/* If an active utility is chosen, render the runner with header bar */}
      {activeUtil ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Active Utility Breadcrumb Navigation Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => selectUtil(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft size={14} />
                <span>All Utilities ({UTILITIES_REGISTRY.length})</span>
              </button>

              <div className="flex items-center gap-2">
                <activeUtil.icon size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h1 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeUtil.name}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  {activeUtil.category}
                </span>
              </div>
            </div>

            {/* Quick Switch Dropdown */}
            <div className="flex items-center gap-2">
              <select
                value={activeUtil.id}
                onChange={(e) => selectUtil(e.target.value as UtilityId)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
              >
                {UTILITIES_REGISTRY.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Render Active Component */}
          <div className="pt-2">
            <activeUtil.component />
          </div>
        </div>
      ) : (
        /* HUB DIRECTORY CATALOG VIEW */
        <div className="space-y-6">
          {/* Executive Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="space-y-2 max-w-2xl relative z-10">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                  <Wrench size={12} />
                  Productivity Suite • {UTILITIES_REGISTRY.length} Local-First Tools
                </span>
                <span className="text-xs text-slate-400 font-mono">100% Offline Resilience</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Productivity &amp; Planning Utilities
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Task managers, timers, trackers, planners, and decision-making aids — all with instant localStorage browser persistence and zero external dependencies.
              </p>
            </div>

            {/* Quick Stats Pill */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-100 dark:border-white/[0.04] shrink-0 self-start md:self-auto">
              <div className="text-center pr-3 border-r border-slate-200 dark:border-white/[0.08]">
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono block">{UTILITIES_REGISTRY.length}</span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Utilities</span>
              </div>
              <div className="text-center pr-3 border-r border-slate-200 dark:border-white/[0.08]">
                <span className="text-2xl font-black text-emerald-500 font-mono block">5</span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Categories</span>
              </div>
              <div className="text-center">
                <span className="text-2xl font-black text-amber-500 font-mono block">0ms</span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Latency</span>
              </div>
            </div>
          </div>

          {/* Search Bar & Category Filter Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] flex-1 max-w-md">
              <Search size={15} className="text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all 24 tools by name, category, or keyword..."
                className="w-full bg-transparent border-0 outline-none text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  ×
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-[#0B0F15] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 24 Utilities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredUtilities.map(util => (
              <div
                key={util.id}
                onClick={() => selectUtil(util.id)}
                className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200/80 dark:border-[#1E293B] shadow-sm hover:shadow-md hover:border-indigo-500/50 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-105 transition-transform">
                      <util.icon size={20} />
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono bg-slate-100 dark:bg-[#0B0F15] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06]">
                      {util.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {util.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mt-1.5 leading-relaxed">
                    {util.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.04] flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Launch Tool</span>
                  <ChevronRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
