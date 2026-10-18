import React, { useState, useMemo, useEffect, useCallback } from 'react';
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
  BookOpen,
  Star,
  RotateCcw,
  History,
  Layers,
  ArrowUpDown,
  Type,
  Plus,
  CheckCircle2,
  Circle,
  AlertCircle,
  X,
  Zap,
  Activity
} from 'lucide-react';
import { useStore } from '../../store';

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
import { WordCounterUtil } from './utils/WordCounterUtil';

export type UtilityCategory = 
  | 'Tasks and Projects' 
  | 'Planning and Prioritization' 
  | 'Focus and Time Management' 
  | 'Goals and Habits' 
  | 'Notes and Journaling' 
  | 'Decision-Making' 
  | 'Creative and Visual Tools'
  | 'Calculators and Utilities'
  | 'Skill Development';

export type UtilityId =
  | 'todo-list'
  | 'kanban-board'
  | 'task-estimator'
  | 'pomodoro'
  | 'focus-timer'
  | 'time-tracker'
  | 'daily-planner'
  | 'goal-tracker'
  | 'eisenhower-matrix'
  | 'daily-journal'
  | 'scratchpad'
  | 'sticky-notes'
  | 'meeting-notes'
  | 'infinite-whiteboard'
  | 'note-taking-template'
  | 'habit-tracker'
  | 'pros-cons'
  | 'random-decision'
  | 'reading-time'
  | 'typing-speed'
  | 'wpm-estimator'
  | 'meeting-cost'
  | 'signature-pad'
  | 'survey-builder'
  | 'powerpoint-generator'
  | 'word-counter';

export interface UtilityMeta {
  id: UtilityId;
  name: string;
  category: UtilityCategory;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  component: React.ComponentType;
  keywords: string[];
}

export const UTILITIES_REGISTRY: UtilityMeta[] = [
  // 1. TASKS AND PROJECTS
  {
    id: 'todo-list',
    name: 'Todo List',
    category: 'Tasks and Projects',
    description: 'A persistent browser task manager with drag-and-drop reordering, inline editing, and active/completed filtering.',
    icon: ListTodo,
    component: TodoListUtil,
    keywords: ['todo', 'checklist', 'tasks', 'priorities', 'reorder', 'complete']
  },
  {
    id: 'kanban-board',
    name: 'Kanban Board',
    category: 'Tasks and Projects',
    description: 'Visual workflow management with drag-and-drop task cards across To Do, In Progress, and Done columns.',
    icon: FolderKanban,
    component: KanbanBoardUtil,
    keywords: ['kanban', 'columns', 'cards', 'workflow', 'pipeline', 'scrum']
  },
  {
    id: 'task-estimator',
    name: 'Task Estimator',
    category: 'Tasks and Projects',
    description: 'Estimate durations with optimistic, likely, and pessimistic values using PERT calculation and buffer forecasting.',
    icon: Calculator,
    component: TaskEstimatorUtil,
    keywords: ['pert', 'estimates', 'three point', 'standard deviation', 'buffer', 'planning']
  },

  // 2. PLANNING AND PRIORITIZATION
  {
    id: 'daily-planner',
    name: 'Daily Planner',
    category: 'Planning and Prioritization',
    description: 'Hourly time-block agenda (6:00 AM – 10:00 PM) with current-hour highlighting, date navigation, and offline saving.',
    icon: Calendar,
    component: DailyPlannerUtil,
    keywords: ['hourly', 'time blocking', 'agenda', 'slots', 'schedule', 'routine']
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    category: 'Planning and Prioritization',
    description: 'Prioritize tasks across four decision quadrants: Do First, Schedule, Delegate, and Eliminate.',
    icon: Grid,
    component: EisenhowerUtil,
    keywords: ['eisenhower', 'urgent', 'important', 'quadrants', 'priority', 'decision']
  },

  // 3. FOCUS AND TIME MANAGEMENT
  {
    id: 'pomodoro',
    name: 'Pomodoro Timer',
    category: 'Focus and Time Management',
    description: 'Timed focus and break intervals with cycle tracking, session logs, and daily productivity statistics.',
    icon: Timer,
    component: PomodoroUtil,
    keywords: ['pomodoro', '25/5', 'intervals', 'cycles', 'deep work', 'chime']
  },
  {
    id: 'focus-timer',
    name: 'Focus Mode Timer',
    category: 'Focus and Time Management',
    description: 'Distraction-free custom focus sessions (15–120 min), task labeling, audio chimes, and streak tracking.',
    icon: Clock,
    component: FocusTimerUtil,
    keywords: ['timer', 'focus', 'break', 'ambient', 'sessions', 'deep work']
  },
  {
    id: 'time-tracker',
    name: 'Time Tracker',
    category: 'Focus and Time Management',
    description: 'Start/stop project stopwatch with live elapsed time, daily logs, project share breakdown bars, and CSV export.',
    icon: Clock,
    component: TimeTrackerUtil,
    keywords: ['stopwatch', 'projects', 'logs', 'csv export', 'billable', 'timesheet']
  },

  // 4. GOALS AND HABITS
  {
    id: 'goal-tracker',
    name: 'Goal Tracker',
    category: 'Goals and Habits',
    description: 'Track long-term goals with target dates, concrete milestones, automatic progress bars, and drag reordering.',
    icon: Target,
    component: GoalTrackerUtil,
    keywords: ['goals', 'milestones', 'progress', 'okrs', 'horizons', 'objectives']
  },
  {
    id: 'habit-tracker',
    name: 'Habit Tracker',
    category: 'Goals and Habits',
    description: 'Track daily habits with weekly and monthly visual grids, streak calculation, and consistency metrics.',
    icon: Flame,
    component: HabitTrackerUtil,
    keywords: ['habits', 'streaks', 'grid', 'consistency', 'routines', 'momentum']
  },

  // 5. NOTES AND JOURNALING
  {
    id: 'daily-journal',
    name: 'Daily Journal',
    category: 'Notes and Journaling',
    description: 'Dated journal entries with live Markdown preview, quick date picker, full-text search, and JSON export/import.',
    icon: FileText,
    component: DailyJournalUtil,
    keywords: ['journal', 'markdown', 'search', 'backup', 'reflections', 'diary']
  },
  {
    id: 'scratchpad',
    name: 'Scratchpad',
    category: 'Notes and Journaling',
    description: 'Instant scratchpad with word/character counts, live Markdown preview, and one-click TXT/MD export.',
    icon: FileEdit,
    component: ScratchpadUtil,
    keywords: ['scratchpad', 'notes', 'word count', 'autosave', 'buffer', 'draft']
  },
  {
    id: 'sticky-notes',
    name: 'Sticky Notes',
    category: 'Notes and Journaling',
    description: 'Freeform canvas with draggable, resizable colored sticky notes, 6 color themes, and browser persistence.',
    icon: StickyNote,
    component: StickyNotesUtil,
    keywords: ['postit', 'board', 'cards', 'colored', 'freeform', 'canvas']
  },
  {
    id: 'meeting-notes',
    name: 'Meeting Notes Template',
    category: 'Notes and Journaling',
    description: 'Capture structured meeting minutes: title, attendees, agenda, decisions, and action items with Markdown export.',
    icon: FileText,
    component: MeetingNotesUtil,
    keywords: ['minutes', 'attendees', 'action items', 'agenda', 'summary']
  },
  {
    id: 'note-taking-template',
    name: 'Note-Taking Template',
    category: 'Notes and Journaling',
    description: 'Take structured notes using the Cornell, Outline, Mind Map, or Charting methods with Markdown preview.',
    icon: BookOpen,
    component: NoteTakingTemplateUtil,
    keywords: ['notes', 'cornell', 'outline', 'mind map', 'charting', 'class', 'markdown']
  },

  // 6. DECISION-MAKING
  {
    id: 'pros-cons',
    name: 'Pros and Cons List',
    category: 'Decision-Making',
    description: 'Evaluate tough choices with weighted scoring, net score verdict recommendation, and decision comparison.',
    icon: Scale,
    component: ProsConsUtil,
    keywords: ['decisions', 'weighted', 'tradeoffs', 'verdict', 'scoring', 'dilemma']
  },
  {
    id: 'random-decision',
    name: 'Random Decision',
    category: 'Decision-Making',
    description: 'Resolve deadlocks and make fair choices with animated random selection and decision history logs.',
    icon: Shuffle,
    component: RandomDecisionUtil,
    keywords: ['randomizer', 'coin flip', 'dice', 'deadlock', 'pick', 'wheel']
  },

  // 7. CREATIVE AND VISUAL TOOLS
  {
    id: 'infinite-whiteboard',
    name: 'Infinite Whiteboard',
    category: 'Creative and Visual Tools',
    description: 'Endless hand-drawn sketch canvas with rectangles, ellipses, arrows, text, zoom/pan, and PNG/SVG export.',
    icon: Sparkles,
    component: InfiniteWhiteboardUtil,
    keywords: ['whiteboard', 'sketch', 'diagrams', 'shapes', 'arrows', 'excalidraw']
  },
  {
    id: 'powerpoint-generator',
    name: 'PowerPoint Generator',
    category: 'Creative and Visual Tools',
    description: 'Create presentation slides with titles, bullet points, images, and download a valid 16:9 .pptx file in-browser.',
    icon: Presentation,
    component: PowerPointGenUtil,
    keywords: ['powerpoint', 'slides', 'deck', 'presentation', '16:9', 'pptx']
  },

  // 8. CALCULATORS AND UTILITIES
  {
    id: 'reading-time',
    name: 'Reading Time Calculator',
    category: 'Calculators and Utilities',
    description: 'Estimate reading, speaking, and keynote presentation time with adjustable reading speeds and word count breakdown.',
    icon: Clock,
    component: ReadingTimeUtil,
    keywords: ['reading speed', 'wpm', 'keynote', 'speech duration', 'words', 'presentation']
  },
  {
    id: 'meeting-cost',
    name: 'Meeting Cost Calculator',
    category: 'Calculators and Utilities',
    description: 'Calculate live burn rate of meetings based on attendees, hourly rates, and real-time elapsed duration.',
    icon: DollarSign,
    component: MeetingCostUtil,
    keywords: ['meetings', 'burn rate', 'hourly rate', 'currency', 'calculator', 'cost']
  },
  {
    id: 'signature-pad',
    name: 'Signature Pad',
    category: 'Calculators and Utilities',
    description: 'Draw handwritten signatures with natural-feeling ink smoothing, transparent checkerboard, edge trimming, and PNG export.',
    icon: PenTool,
    component: SignaturePadUtil,
    keywords: ['signature', 'drawing', 'canvas', 'png', 'contracts', 'transparent']
  },
  {
    id: 'survey-builder',
    name: 'Survey Builder',
    category: 'Calculators and Utilities',
    description: 'Build custom forms and surveys with multiple question types, required fields, and live interactive preview.',
    icon: FormInput,
    component: SurveyBuilderUtil,
    keywords: ['forms', 'surveys', 'questions', 'rating', 'feedback', 'builder']
  },
  {
    id: 'word-counter',
    name: 'Word Counter & Text Formatter',
    category: 'Calculators and Utilities',
    description: 'Real-time word, character, sentence, and paragraph counts with letter-case conversions and whitespace cleanup.',
    icon: Type,
    component: WordCounterUtil,
    keywords: ['word counter', 'character count', 'formatter', 'case converter', 'cleanup', 'uppercase']
  },

  // 9. SKILL DEVELOPMENT
  {
    id: 'typing-speed',
    name: 'Typing Speed Test',
    category: 'Skill Development',
    description: 'Test typing speed and keystroke accuracy with 30s, 60s, and 120s timer modes and instant benchmark metrics.',
    icon: Keyboard,
    component: TypingSpeedUtil,
    keywords: ['typing', 'speed', 'test', '30s', '60s', 'wpm', 'keystrokes']
  },
  {
    id: 'wpm-estimator',
    name: 'Words Per Minute Estimator',
    category: 'Skill Development',
    description: 'Benchmark your net typing speed, raw WPM, and error rate across customizable practice passages.',
    icon: Gauge,
    component: WpmEstimatorUtil,
    keywords: ['wpm', 'accuracy', 'passages', 'benchmark', 'keystrokes', 'words per minute']
  }
];

export const CATEGORIES: (UtilityCategory | 'All')[] = [
  'All',
  'Tasks and Projects',
  'Planning and Prioritization',
  'Focus and Time Management',
  'Goals and Habits',
  'Notes and Journaling',
  'Decision-Making',
  'Creative and Visual Tools',
  'Calculators and Utilities',
  'Skill Development'
];

const FAVORITES_STORAGE_KEY = 'sankalp_productivity_favorites';
const RECENT_TOOLS_STORAGE_KEY = 'sankalp_productivity_recent_tools';

export const ProductivityUtilsView: React.FC<{
  initialActiveUtil?: UtilityId | null;
  onNavigateBack?: () => void;
}> = ({ initialActiveUtil = null, onNavigateBack }) => {
  // Store integration for live productivity metrics and quick-create
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);

  // Read active utility from URL parameter (?util=id or hash)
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

  // Favorites state
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Recently used tools state: array of tool IDs
  const [recentToolIds, setRecentToolIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_TOOLS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<UtilityCategory | 'All'>('All');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [sortOption, setSortOption] = useState<'default' | 'alphabetical' | 'recent'>('default');

  // Quick Action Modal State
  const [quickActionModal, setQuickActionModal] = useState<{
    isOpen: boolean;
    type: 'task' | 'note' | 'habit' | 'goal';
    title: string;
  }>({
    isOpen: false,
    type: 'task',
    title: ''
  });

  // Toggle favorite
  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = favorites.includes(id)
      ? favorites.filter(fav => fav !== id)
      : [...favorites, id];
    setFavorites(updated);
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save favorites', err);
    }
  };

  // Record tool launch in recent tools
  const recordToolUsage = useCallback((id: UtilityId) => {
    setRecentToolIds(prev => {
      const filtered = prev.filter(item => item !== id);
      const updated = [id, ...filtered].slice(0, 8); // keep latest 8
      try {
        localStorage.setItem(RECENT_TOOLS_STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save recent tools', err);
      }
      return updated;
    });
  }, []);

  // Select active utility and update URL
  const selectUtil = useCallback((id: UtilityId | null) => {
    setActiveUtilId(id);
    if (id) {
      recordToolUsage(id);
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (id) {
        url.searchParams.set('util', id);
      } else {
        url.searchParams.delete('util');
      }
      window.history.pushState({}, '', url.toString());
    }
  }, [recordToolUsage]);

  // Sync browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const u = params.get('util') as UtilityId | null;
      if (u && UTILITIES_REGISTRY.some(x => x.id === u)) {
        setActiveUtilId(u);
      } else {
        setActiveUtilId(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Active Tool metadata
  const activeUtil = useMemo(() => {
    return UTILITIES_REGISTRY.find(u => u.id === activeUtilId) || null;
  }, [activeUtilId]);

  // Live Metrics for Productivity Dashboard
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const todayTasks = useMemo(() => {
    return items.filter(i => i.type === 'task' && !i.deletedAt && !i.isArchived);
  }, [items]);

  const pendingTasks = useMemo(() => {
    return todayTasks.filter(t => t.status !== 'done');
  }, [todayTasks]);

  const completedTasksCount = useMemo(() => {
    return todayTasks.filter(t => t.status === 'done').length;
  }, [todayTasks]);

  const upcomingDeadlines = useMemo(() => {
    const now = Date.now();
    return items
      .filter(i => (i.type === 'task' || i.type === 'goal') && !i.deletedAt && !i.isArchived && i.deadline && i.deadline >= now && i.status !== 'done')
      .sort((a, b) => (a.deadline || 0) - (b.deadline || 0))
      .slice(0, 4);
  }, [items]);

  const habits = useMemo(() => {
    return items.filter(i => i.type === 'habit' && !i.deletedAt && !i.isArchived);
  }, [items]);

  const habitsDoneToday = useMemo(() => {
    return habits.filter(h => h.habitHistory?.[todayStr]);
  }, [habits, todayStr]);

  const goals = useMemo(() => {
    return items.filter(i => i.type === 'goal' && !i.deletedAt && !i.isArchived);
  }, [items]);

  // Quick Action Handler
  const handleCreateQuickItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickActionModal.title.trim()) return;

    try {
      if (quickActionModal.type === 'task') {
        await addItem({
          type: 'task',
          title: quickActionModal.title.trim(),
          status: 'todo',
          quadrant: 'do',
          pillar: 'mental'
        });
      } else if (quickActionModal.type === 'note') {
        await addItem({
          type: 'note',
          title: quickActionModal.title.trim(),
          body: '',
          pillar: 'mental'
        });
      } else if (quickActionModal.type === 'habit') {
        await addItem({
          type: 'habit',
          title: quickActionModal.title.trim(),
          habitStreak: 0,
          habitHistory: {},
          pillar: 'physical'
        });
      } else if (quickActionModal.type === 'goal') {
        await addItem({
          type: 'goal',
          title: quickActionModal.title.trim(),
          status: 'doing',
          pillar: 'financial'
        });
      }

      setQuickActionModal({ isOpen: false, type: 'task', title: '' });
    } catch (err) {
      console.error('Failed to create quick item', err);
    }
  };

  // Filter & Sort Utilities
  const filteredUtilities = useMemo(() => {
    let result = UTILITIES_REGISTRY.filter(u => {
      // Category filter
      if (selectedCategory !== 'All' && u.category !== selectedCategory) {
        return false;
      }
      // Favorites filter
      if (showFavoritesOnly && !favorites.includes(u.id)) {
        return false;
      }
      // Search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = u.name.toLowerCase().includes(q);
        const matchDesc = u.description.toLowerCase().includes(q);
        const matchCat = u.category.toLowerCase().includes(q);
        const matchKeyword = u.keywords.some(k => k.toLowerCase().includes(q));
        return matchName || matchDesc || matchCat || matchKeyword;
      }
      return true;
    });

    // Sorting
    if (sortOption === 'alphabetical') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === 'recent') {
      result = [...result].sort((a, b) => {
        const indexA = recentToolIds.indexOf(a.id);
        const indexB = recentToolIds.indexOf(b.id);
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });
    }

    return result;
  }, [selectedCategory, showFavoritesOnly, search, sortOption, favorites, recentToolIds]);

  // Quick lists for hub view
  const recentTools = useMemo(() => {
    return recentToolIds
      .map(id => UTILITIES_REGISTRY.find(u => u.id === id))
      .filter((u): u is UtilityMeta => !!u)
      .slice(0, 4);
  }, [recentToolIds]);

  const favoriteTools = useMemo(() => {
    return favorites
      .map(id => UTILITIES_REGISTRY.find(u => u.id === id))
      .filter((u): u is UtilityMeta => !!u);
  }, [favorites]);

  const clearAllFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setShowFavoritesOnly(false);
    setSortOption('default');
  };

  const isFiltered = search.trim() !== '' || selectedCategory !== 'All' || showFavoritesOnly || sortOption !== 'default';

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-16">
      {/* =========================================================================
          ACTIVE UTILITY VIEW (RUNNER)
         ========================================================================= */}
      {activeUtil ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Breadcrumb Navigation Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => selectUtil(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 dark:hover:bg-[#2a2b2a] text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              >
                <ArrowLeft size={14} />
                <span>Productivity Hub</span>
              </button>

              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

              <div className="flex items-center gap-2">
                <activeUtil.icon size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h1 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeUtil.name}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hidden md:inline-block">
                  {activeUtil.category}
                </span>
              </div>
            </div>

            {/* Quick Switch Dropdown & Favorite Star */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => toggleFavorite(e, activeUtil.id)}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  favorites.includes(activeUtil.id)
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                    : 'bg-slate-50 dark:bg-[#0a0a0a] border-slate-200 dark:border-white/[0.08] text-slate-400 hover:text-slate-200'
                }`}
                title={favorites.includes(activeUtil.id) ? 'Favorited' : 'Add to Favorites'}
              >
                <Star size={14} className={favorites.includes(activeUtil.id) ? 'fill-current' : ''} />
              </button>

              <select
                value={activeUtil.id}
                onChange={(e) => selectUtil(e.target.value as UtilityId)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none cursor-pointer max-w-[200px] sm:max-w-none"
              >
                {UTILITIES_REGISTRY.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Render Active Tool Component */}
          <div className="pt-2">
            <activeUtil.component />
          </div>
        </div>
      ) : activeUtilId ? (
        /* Fallback for invalid or missing utility ID */
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-4">
          <Wrench className="w-12 h-12 text-slate-400 mx-auto stroke-[1.2]" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tool Not Found</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            The requested productivity tool &ldquo;{activeUtilId}&rdquo; could not be found or has moved.
          </p>
          <button
            type="button"
            onClick={() => selectUtil(null)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Return to Productivity Hub</span>
          </button>
        </div>
      ) : (
        /* =========================================================================
            PRODUCTIVITY HUB (CATALOG & DISCOVERY VIEW)
           ========================================================================= */
        <div className="space-y-6">
          {/* SANKALP PRODUCTIVITY HUB HERO BANNER */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="space-y-2 max-w-2xl relative z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                  <Wrench size={12} />
                  Sankalp Productivity Tools • {UTILITIES_REGISTRY.length} Integrated Utilities
                </span>
                <span className="text-xs text-slate-400 font-mono">100% Offline Resilience</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Productivity Hub
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                &ldquo;Plan better. Focus deeper. Build habits. Get things done.&rdquo;
              </p>
            </div>

            {/* Quick Actions Cluster */}
            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: true, type: 'task', title: '' })}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Plus size={14} />
                <span>New Task</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: true, type: 'habit', title: '' })}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 dark:hover:bg-[#2a2b2a] text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-white/[0.06]"
              >
                <Flame size={14} className="text-amber-500" />
                <span>New Habit</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: true, type: 'goal', title: '' })}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 dark:hover:bg-[#2a2b2a] text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-white/[0.06]"
              >
                <Target size={14} className="text-indigo-400" />
                <span>New Goal</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              1. PRODUCTIVITY DASHBOARD OVERVIEW (LIVE SYNCHRONIZED METRICS)
             ========================================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Today's Tasks */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <ListTodo size={14} className="text-indigo-500" />
                    Today&apos;s Tasks
                  </span>
                  <span className="font-mono text-emerald-500 text-[11px] font-bold">
                    {completedTasksCount} done
                  </span>
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {pendingTasks.length} <span className="text-xs font-normal text-slate-400">pending</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-white/[0.04]">
                {pendingTasks.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">All caught up! No pending tasks.</p>
                ) : (
                  <div className="space-y-1.5">
                    {pendingTasks.slice(0, 2).map(task => (
                      <div key={task.id} className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 gap-2">
                        <span className="truncate flex-1 font-medium">{task.title}</span>
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task.id)}
                          className="text-slate-400 hover:text-emerald-500 p-0.5 cursor-pointer transition-colors"
                          title="Mark complete"
                        >
                          <Circle size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Habit Completion */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Flame size={14} className="text-amber-500" />
                    Habits Today
                  </span>
                  <span className="font-mono text-amber-500 text-[11px] font-bold">
                    {habits.length > 0 ? Math.round((habitsDoneToday.length / habits.length) * 100) : 0}%
                  </span>
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {habitsDoneToday.length} <span className="text-xs font-normal text-slate-400">/ {habits.length} checked</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-white/[0.04]">
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${habits.length > 0 ? (habitsDoneToday.length / habits.length) * 100 : 0}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 font-medium">
                  <span>Consistency Streak</span>
                  <span className="text-amber-500 font-bold flex items-center gap-1">
                    <Zap size={11} className="fill-current" /> Active
                  </span>
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <AlertCircle size={14} className="text-rose-500" />
                    Deadlines
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    {upcomingDeadlines.length} scheduled
                  </span>
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {upcomingDeadlines.length} <span className="text-xs font-normal text-slate-400">due soon</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-white/[0.04]">
                {upcomingDeadlines.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No immediate deadlines.</p>
                ) : (
                  <div className="space-y-1">
                    {upcomingDeadlines.slice(0, 2).map(item => (
                      <div key={item.id} className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 gap-2">
                        <span className="truncate flex-1 font-medium">{item.title}</span>
                        <span className="text-[10px] text-rose-400 font-mono font-bold shrink-0">
                          {item.deadline ? new Date(item.deadline).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Goals & Horizons */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Target size={14} className="text-indigo-400" />
                    Goal Horizons
                  </span>
                  <span className="text-[11px] font-mono font-bold text-indigo-400">
                    Active OKRs
                  </span>
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {goals.length} <span className="text-xs font-normal text-slate-400">goals tracked</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-white/[0.04]">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1">
                    <Activity size={12} className="text-emerald-400" />
                    Target Horizons
                  </span>
                  <span className="text-slate-200 font-bold">{goals.filter(g => g.status === 'done').length} Completed</span>
                </div>
              </div>
            </div>
          </div>

          {/* =========================================================================
              2. SEARCH, CATEGORIES, FAVORITES & SORT CONTROLS
             ========================================================================= */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Global Tool Search Bar */}
              <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] flex-1 max-w-lg">
                <Search size={15} className="text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tools by name, description, category, or keyword..."
                  className="w-full bg-transparent border-0 outline-none text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer px-1"
                    title="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Favorites toggle & Sort dropdown */}
              <div className="flex items-center gap-2 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    showFavoritesOnly
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-[#0a0a0a] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Star size={13} className={showFavoritesOnly ? 'fill-current' : ''} />
                  <span>Favorites ({favorites.length})</span>
                </button>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-400">
                  <ArrowUpDown size={13} />
                  <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as any)}
                    className="bg-transparent text-slate-700 dark:text-slate-300 font-semibold outline-none cursor-pointer text-xs"
                  >
                    <option value="default" className="bg-slate-900 text-white">Curated Order</option>
                    <option value="alphabetical" className="bg-slate-900 text-white">Alphabetical (A–Z)</option>
                    <option value="recent" className="bg-slate-900 text-white">Recently Used</option>
                  </select>
                </div>

                {isFiltered && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] text-slate-400 hover:text-rose-400 border border-slate-200 dark:border-white/[0.08] transition-colors cursor-pointer"
                    title="Reset all filters"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Category Navigation Pills (9 Canonical Categories from Prompt 2) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {CATEGORIES.map(cat => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setShowFavoritesOnly(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected && !showFavoritesOnly
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-[#0a0a0a] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RECENTLY USED SECTION */}
          {!isFiltered && recentTools.length > 0 && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <History size={14} className="text-indigo-500" />
                <span>Recently Used</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {recentTools.map(tool => (
                  <div
                    key={tool.id}
                    onClick={() => selectUtil(tool.id)}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#191a19] border border-slate-200/80 dark:border-[#414441] shadow-xs hover:border-indigo-500/50 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <tool.icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-500 transition-colors">
                          {tool.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {tool.category}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-indigo-500 transition-all shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FAVORITES SHELF */}
          {!isFiltered && favoriteTools.length > 0 && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Star size={14} className="text-amber-500 fill-amber-500" />
                <span>Favorite Tools</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {favoriteTools.map(tool => (
                  <div
                    key={tool.id}
                    onClick={() => selectUtil(tool.id)}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#191a19] border border-amber-500/20 shadow-xs hover:border-amber-500/60 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                        <tool.icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-amber-500 transition-colors">
                          {tool.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {tool.category}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-amber-500 transition-all shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MAIN BROWSE ALL TOOLS GRID */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Layers size={14} className="text-indigo-500" />
                <span>Productivity Tools Catalog ({filteredUtilities.length})</span>
              </div>
              {onNavigateBack && (
                <button
                  type="button"
                  onClick={onNavigateBack}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft size={13} />
                  <span>Back to Dashboard</span>
                </button>
              )}
            </div>

            {filteredUtilities.length === 0 ? (
              /* EMPTY STATE */
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-3">
                <Search className="w-10 h-10 text-slate-400 mx-auto stroke-[1.2]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">No tools matched your criteria</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Try adjusting your search keywords, clearing your category filter, or resetting favorites.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw size={13} />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              /* GRID OF TOOL CARDS */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredUtilities.map(util => {
                  const isFavorited = favorites.includes(util.id);
                  const isRecent = recentToolIds.includes(util.id);

                  return (
                    <div
                      key={util.id}
                      onClick={() => selectUtil(util.id)}
                      className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200/80 dark:border-[#414441] shadow-sm hover:shadow-md hover:border-indigo-500/50 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between group relative"
                    >
                      <div>
                        {/* Card Top: Icon, Category Badge & Favorite Star */}
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-105 transition-transform">
                            <util.icon size={20} />
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isRecent && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                Recent
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono bg-slate-100 dark:bg-[#0a0a0a] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06]">
                              {util.category}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => toggleFavorite(e, util.id)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isFavorited 
                                  ? 'text-amber-400 hover:text-amber-300' 
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2a2b2a]'
                              }`}
                              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                            >
                              <Star size={14} className={isFavorited ? 'fill-current' : ''} />
                            </button>
                          </div>
                        </div>

                        {/* Card Title & Description */}
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {util.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mt-1.5 leading-relaxed">
                          {util.description}
                        </p>
                      </div>

                      {/* Card Bottom: Status & Launch Action */}
                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.04] flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        <span className="flex items-center gap-1.5 text-emerald-500 text-[11px] font-mono font-medium">
                          <CheckCircle2 size={12} /> Functional
                        </span>
                        <div className="flex items-center gap-1">
                          <span>Open Tool</span>
                          <ChevronRight size={15} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* QUICK ADD MODAL (TASK, NOTE, HABIT, GOAL) */}
      {quickActionModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-[#414441]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white capitalize flex items-center gap-2">
                <Plus size={16} className="text-indigo-500" />
                <span>Create New {quickActionModal.type}</span>
              </h3>
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: false, type: 'task', title: '' })}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateQuickItem} className="p-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5 capitalize">
                  {quickActionModal.type} Title / Name
                </label>
                <input
                  type="text"
                  value={quickActionModal.title}
                  onChange={(e) => setQuickActionModal({ ...quickActionModal, title: e.target.value })}
                  placeholder={`Enter ${quickActionModal.type} title...`}
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickActionModal({ isOpen: false, type: 'task', title: '' })}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!quickActionModal.title.trim()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
                >
                  Create {quickActionModal.type}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
