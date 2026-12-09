import React, { useState, useMemo, useEffect, useCallback, Suspense, lazy } from 'react';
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
  FileText, 
  PenTool, 
  StickyNote, 
  ListTodo, 
  ChevronRight,
  BookOpen,
  Star,
  RotateCcw,
  Layers,
  ArrowUpDown,
  Plus,
  CheckCircle2,
  Circle,
  AlertCircle,
  X,
  Zap,
  Activity,
  Calculator,
  Grid3X3,
  ListOrdered,
  Compass,
  Sliders,
  Boxes,
  Workflow,
  TrendingUp,
  Hourglass,
  Brain
} from 'lucide-react';
import { useStore } from '../../store';
import { SankalpLoadingFallback } from '../common/SankalpLoadingFallback';

function lazyUtility(loader: () => Promise<{ default: React.ComponentType }>) {
  return {
    component: lazy(loader),
    loadComponent: async () => (await loader()).default,
  };
}

const DailyJournalUtil = lazyUtility(() => import('./utils/DailyJournalUtil').then(m => ({ default: m.DailyJournalUtil })));
const DailyPlannerUtil = lazyUtility(() => import('./utils/DailyPlannerUtil').then(m => ({ default: m.DailyPlannerUtil })));
const DeadlineBufferPlannerUtil = lazyUtility(() => import('./utils/DeadlineBufferPlannerUtil').then(m => ({ default: m.DeadlineBufferPlannerUtil })));
const EisenhowerUtil = lazyUtility(() => import('./utils/EisenhowerUtil').then(m => ({ default: m.EisenhowerUtil })));
const FocusTimerUtil = lazyUtility(() => import('./utils/FocusTimerUtil').then(m => ({ default: m.FocusTimerUtil })));
const GoalTrackerUtil = lazyUtility(() => import('./utils/GoalTrackerUtil').then(m => ({ default: m.GoalTrackerUtil })));
const HabitTrackerUtil = lazyUtility(() => import('./utils/HabitTrackerUtil').then(m => ({ default: m.HabitTrackerUtil })));
const ImpactEffortUtil = lazyUtility(() => import('./utils/ImpactEffortUtil').then(m => ({ default: m.ImpactEffortUtil })));
const InfiniteWhiteboardUtil = lazyUtility(() => import('./utils/InfiniteWhiteboardUtil').then(m => ({ default: m.InfiniteWhiteboardUtil })));
const KanbanBoardUtil = lazyUtility(() => import('./utils/KanbanBoardUtil').then(m => ({ default: m.KanbanBoardUtil })));
const NoteTakingTemplateUtil = lazyUtility(() => import('./utils/NoteTakingTemplateUtil').then(m => ({ default: m.NoteTakingTemplateUtil })));
const PomodoroUtil = lazyUtility(() => import('./utils/PomodoroUtil').then(m => ({ default: m.PomodoroUtil })));
const RiceScorerUtil = lazyUtility(() => import('./utils/RiceScorerUtil').then(m => ({ default: m.RiceScorerUtil })));
const SignaturePadUtil = lazyUtility(() => import('./utils/SignaturePadUtil').then(m => ({ default: m.SignaturePadUtil })));
const StickyNotesUtil = lazyUtility(() => import('./utils/StickyNotesUtil').then(m => ({ default: m.StickyNotesUtil })));
const TimeTrackerUtil = lazyUtility(() => import('./utils/TimeTrackerUtil').then(m => ({ default: m.TimeTrackerUtil })));
const TodoListUtil = lazyUtility(() => import('./utils/TodoListUtil').then(m => ({ default: m.TodoListUtil })));
const CogniGuideUtil = lazyUtility(() => import('./utils/CogniGuideUtil').then(m => ({ default: m.CogniGuideUtil })));
const ProcrastinationBreakerUtil = lazyUtility(() => import('./utils/ProcrastinationBreakerUtil').then(m => ({ default: m.ProcrastinationBreakerUtil })));

export type { UtilityCategory, UtilityId, ProductivityMethod } from './productivityMethodsData';
import { CATEGORIES, PRODUCTIVITY_METHODS } from './productivityMethodsData';
export { CATEGORIES, PRODUCTIVITY_METHODS };
import type { UtilityCategory, UtilityId } from './productivityMethodsData';

export interface UtilityMeta {
  id: UtilityId;
  name: string;
  category: UtilityCategory;
  description: string;
  useCase?: string;
  problemTag?: 'procrastination' | 'prioritize' | 'time' | 'brainfog' | 'habits' | 'general';
  icon: React.ComponentType<{ size?: number; className?: string }>;
  component: React.ComponentType;
  loadComponent: () => Promise<React.ComponentType>;
  keywords: string[];
}

export const UTILITIES_REGISTRY: UtilityMeta[] = [
  // 1. TASKS & PLANNING (6 tools)
  {
    id: 'todo-list',
    name: 'TODO List',
    category: 'Tasks & Planning',
    description: 'A persistent browser task manager with ABCDE consequence ranking, Ivy Lee Top 6 sequencing, and dependency-driven blocker unblocking.',
    useCase: "When overwhelmed by a chaotic day and you need strict 1-3-5 sequencing, ABCDE consequences, and blocker clarity.",
    problemTag: 'prioritize',
    icon: ListTodo,
    ...TodoListUtil,
    keywords: ['todo', 'checklist', 'tasks', 'priorities', 'reorder', 'complete', '1-3-5', 'ivy lee', 'abcde', 'blockers', 'dependencies']
  },
  {
    id: 'impact-effort',
    name: 'Action Priority Matrix',
    category: 'Tasks & Planning',
    description: 'Plot tasks on Impact vs. Effort to instantly reveal Quick Wins, schedule Major Projects, batch Fill-Ins, and eliminate Time Wasters.',
    useCase: "When you have 10+ competing initiatives and need to immediately isolate low-hanging Quick Wins from time sinks.",
    problemTag: 'prioritize',
    icon: Grid,
    ...ImpactEffortUtil,
    keywords: ['impact', 'effort', 'action priority', 'matrix', 'quick wins', 'major projects', 'fill ins', 'time wasters', 'proofhub', 'roi', 'leverage']
  },
  {
    id: 'rice-scorer',
    name: 'RICE Prioritizer',
    category: 'Tasks & Planning',
    description: 'Mathematically score and rank competing tasks by Reach, Impact, Confidence, and Effort to eliminate urgency bias.',
    useCase: "When deciding objectively which major project or product feature to build next without emotional or recency bias.",
    problemTag: 'prioritize',
    icon: Calculator,
    ...RiceScorerUtil,
    keywords: ['rice', 'score', 'prioritize', 'reach', 'impact', 'confidence', 'effort', 'roi', 'leaderboard', 'franchesca tan']
  },
  {
    id: 'daily-planner',
    name: 'Daily Planner',
    category: 'Tasks & Planning',
    description: 'Hourly time-block agenda (6:00 AM – 10:00 PM) with current-hour highlighting, date navigation, and offline saving.',
    useCase: "When your day keeps slipping away to distractions and you need hourly time-block boundaries (6 AM – 10 PM).",
    problemTag: 'time',
    icon: Calendar,
    ...DailyPlannerUtil,
    keywords: ['hourly', 'time blocking', 'agenda', 'slots', 'schedule', 'routine', 'timeboxing']
  },
  {
    id: 'kanban-board',
    name: 'Kanban Board',
    category: 'Tasks & Planning',
    description: 'Visual workflow management with MoSCoW priority labels, drag-and-drop cards across To Do, In Progress, and Done columns.',
    useCase: "When managing a multi-stage project workflow with WIP limits across Backlog, In Progress, and Done.",
    problemTag: 'time',
    icon: FolderKanban,
    ...KanbanBoardUtil,
    keywords: ['kanban', 'columns', 'cards', 'workflow', 'pipeline', 'scrum', 'wip', 'moscow']
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    category: 'Tasks & Planning',
    description: 'Prioritize tasks across urgency vs. importance with Q1 capacity caps (5–7), raw brain-dump triage, Pareto 80/20 flags, and separate Work vs. Personal matrices.',
    useCase: "When everything feels urgent and you need to separate real importance from noise with strict Q1 caps.",
    problemTag: 'prioritize',
    icon: Grid,
    ...EisenhowerUtil,
    keywords: ['eisenhower', 'urgent', 'important', 'quadrants', 'priority', 'decision', 'covey', 'brain dump', 'pareto', 'proofhub']
  },
  {
    id: 'deadline-buffer-planner',
    name: 'Deadline & Buffer Planner',
    category: 'Tasks & Planning',
    description: 'Work backward from deadlines with mandatory 20–30% safety buffers to defeat Parkinson’s Law and lock in your Daily Top 3 Priorities.',
    useCase: "When Parkinson's Law is inflating your timelines and you need mandatory 20–30% safety buffers.",
    problemTag: 'time',
    icon: Calendar,
    ...DeadlineBufferPlannerUtil,
    keywords: ['deadline', 'buffer', 'backward planning', 'top 3', 'parkinson', 'abdul majid', 'critical path', 'contingency']
  },

  // 2. GOALS & HABITS (2 tools)
  {
    id: 'goal-tracker',
    name: 'Goal Tracker',
    category: 'Goals & Habits',
    description: 'Track long-term goals with target dates, concrete milestones, automatic progress bars, and drag reordering.',
    useCase: "When converting high-level life aspirations into measurable quarterly OKR milestones.",
    problemTag: 'habits',
    icon: Target,
    ...GoalTrackerUtil,
    keywords: ['goals', 'milestones', 'progress', 'okrs', 'horizons', 'objectives', 'rpm', 'pickle jar']
  },
  {
    id: 'habit-tracker',
    name: 'Habit Tracker',
    category: 'Goals & Habits',
    description: 'Track daily habits with weekly and monthly visual grids, streak calculation, and consistency metrics.',
    useCase: "When wiring sustainable automatic habits using Elastic Tiers (Mini/Plus/Elite) and never taking 2 days off.",
    problemTag: 'habits',
    icon: Flame,
    ...HabitTrackerUtil,
    keywords: ['habits', 'streaks', 'grid', 'consistency', 'routines', 'momentum', 'stacking']
  },

  // 3. FOCUS & TIME (4 tools)
  {
    id: 'procrastination-breaker',
    name: 'Anti-Procrastination Engine',
    category: 'Focus & Time',
    description: 'Neural design protocols (Elevated Path): To-Start micro-actions, Temptation Bundling, 5-Minute Rule sprint, Raymond Chandler "Do Nothing" silence, and Social Accountability partner.',
    useCase: "When stuck in limbic paralysis or procrastination loop; breaks cognitive resistance in under 5 minutes with smarter neural design.",
    problemTag: 'procrastination',
    icon: Zap,
    ...ProcrastinationBreakerUtil,
    keywords: ['procrastination', 'elevated path', 'to-start', 'temptation bundling', '5-minute rule', 'do nothing', 'chandler', 'accountability', 'neural design', 'limbic friction', 'sluggish']
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro Timer',
    category: 'Focus & Time',
    description: 'Timed focus and break intervals with cycle tracking, session logs, and daily productivity statistics.',
    useCase: "When procrastinating on starting tough work; breaks resistance into a 25-minute sprint with 5-minute screen-free rests.",
    problemTag: 'procrastination',
    icon: Timer,
    ...PomodoroUtil,
    keywords: ['pomodoro', '25/5', 'intervals', 'cycles', 'deep work', 'chime']
  },
  {
    id: 'focus-timer',
    name: 'Focus Mode Timer',
    category: 'Focus & Time',
    description: 'Distraction-free custom focus sessions (15–120 min), task labeling, audio chimes, and streak tracking.',
    useCase: "When doing 90-minute ultradian deep work blocks or scheduling screen-free digital detox resets.",
    problemTag: 'procrastination',
    icon: Clock,
    ...FocusTimerUtil,
    keywords: ['timer', 'focus', 'break', 'ambient', 'sessions', 'deep work', '52/17', 'eat the frog']
  },
  {
    id: 'time-tracker',
    name: 'Time Tracker',
    category: 'Focus & Time',
    description: 'Start/stop project stopwatch with live elapsed time, daily logs, project share breakdown bars, and CSV export.',
    useCase: "When doing a reality audit to discover where your daily 8 hours are actually leaking away.",
    problemTag: 'time',
    icon: Clock,
    ...TimeTrackerUtil,
    keywords: ['stopwatch', 'projects', 'logs', 'csv export', 'billable', 'timesheet', 'flowtime', 'pareto']
  },

  // 4. NOTES & JOURNAL (3 tools)
  {
    id: 'daily-journal',
    name: 'Daily Journal',
    category: 'Notes & Journal',
    description: 'Dated journal entries with live Markdown preview, quick date picker, full-text search, and JSON export/import.',
    useCase: "When suffering from mental fatigue, evening brain fog, or conducting morning gratitude alignment.",
    problemTag: 'brainfog',
    icon: FileText,
    ...DailyJournalUtil,
    keywords: ['journal', 'markdown', 'search', 'backup', 'reflections', 'diary', 'double-loop']
  },
  {
    id: 'sticky-notes',
    name: 'Sticky Notes',
    category: 'Notes & Journal',
    description: 'Freeform canvas with draggable, resizable colored sticky notes, 6 color themes, and browser persistence.',
    useCase: "When brainstorming or capturing fleeting thoughts during calls without rigid database friction.",
    problemTag: 'brainfog',
    icon: StickyNote,
    ...StickyNotesUtil,
    keywords: ['postit', 'board', 'cards', 'colored', 'freeform', 'canvas', 'ohio', '2-minute']
  },
  {
    id: 'note-taking-template',
    name: 'Note-Taking Template',
    category: 'Notes & Journal',
    description: 'Take structured notes using the Cornell, Outline, Mind Map, or Charting methods with Markdown preview.',
    useCase: "When structuring meeting briefs, book summaries, or technical specs with clean standardized templates.",
    problemTag: 'brainfog',
    icon: BookOpen,
    ...NoteTakingTemplateUtil,
    keywords: ['notes', 'cornell', 'outline', 'mind map', 'charting', 'class', 'markdown']
  },

  // 5. MORE TOOLS (2 tools)
  {
    id: 'infinite-whiteboard',
    name: 'Infinite Whiteboard',
    category: 'More Tools',
    description: 'Endless hand-drawn sketch canvas with rectangles, ellipses, arrows, text, zoom/pan, and PNG/SVG export.',
    useCase: "When mapping complex visual architectures, user flows, and spatial ideas freehand.",
    problemTag: 'brainfog',
    icon: Sparkles,
    ...InfiniteWhiteboardUtil,
    keywords: ['whiteboard', 'sketch', 'diagrams', 'shapes', 'arrows', 'excalidraw', 'mindmap']
  },
  {
    id: 'signature-pad',
    name: 'Signature Pad',
    category: 'More Tools',
    description: 'Draw handwritten signatures with natural-feeling ink smoothing, transparent checkerboard, edge trimming, and PNG export.',
    useCase: "When signing agreements or drawing quick vector signatures directly in the browser with zero external apps.",
    problemTag: 'general',
    icon: PenTool,
    ...SignaturePadUtil,
    keywords: ['signature', 'drawing', 'canvas', 'png', 'contracts', 'transparent']
  },
  {
    id: 'cogniguide-maker',
    name: 'CogniGuide AI Studio',
    category: 'More Tools',
    description: 'Turn notes, documents, and syllabus into interactive mind maps, active recall flashcards, and practice quizzes with spaced repetition.',
    useCase: "When turning raw thoughts or domain concepts into step-by-step interactive learning guides.",
    problemTag: 'brainfog',
    icon: Sparkles,
    ...CogniGuideUtil,
    keywords: ['cogniguide', 'mindmap', 'flashcards', 'quiz', 'active recall', 'spaced repetition', 'anki', 'study', 'concept map', 'ai']
  }
];



const FAVORITES_STORAGE_KEY = 'sankalp_productivity_favorites';
const RECENT_TOOLS_STORAGE_KEY = 'sankalp_productivity_recent_tools';

export const ProductivityUtilsView: React.FC<{
  initialActiveUtil?: UtilityId | null;
  onNavigateBack?: () => void;
  embeddedInNotes?: boolean;
  onAddToolToNotes?: (tool: {
    id: UtilityId;
    name: string;
    category: string;
    description: string;
    useCase?: string;
  }) => void;
}> = ({ initialActiveUtil = null, onNavigateBack, embeddedInNotes = false, onAddToolToNotes }) => {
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

  // Synchronize when initialActiveUtil changes from parent (e.g. embedded inside System Architecture)
  const [prevInitialActiveUtil, setPrevInitialActiveUtil] = useState<UtilityId | null | undefined>(initialActiveUtil);
  if (initialActiveUtil !== prevInitialActiveUtil) {
    setPrevInitialActiveUtil(initialActiveUtil);
    if (initialActiveUtil !== undefined) {
      setActiveUtilId(initialActiveUtil);
    }
  }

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

  // Playbook Modal State
  const [isPlaybookOpen, setIsPlaybookOpen] = useState(false);
  const [playbookCategory, setPlaybookCategory] = useState<string>('all');
  const [playbookSearch, setPlaybookSearch] = useState<string>('');

  const renderMethodIcon = (iconName: string) => {
    switch (iconName) {
      case 'timer': return <Timer size={15} className="text-rose-500" />;
      case 'grid': return <Grid3X3 size={15} className="text-[var(--accent-ink)]" />;
      case 'target': return <Target size={15} className="text-amber-500" />;
      case 'zap': return <Zap size={15} className="text-amber-400" />;
      case 'list': return <ListOrdered size={15} className="text-[var(--accent-ink)]" />;
      case 'clock': return <Clock size={15} className="text-sky-500" />;
      case 'calendar': return <Calendar size={15} className="text-cyan-500" />;
      case 'check': return <CheckCircle2 size={15} className="text-[var(--status-success)]" />;
      case 'compass': return <Compass size={15} className="text-teal-500" />;
      case 'sliders': return <Sliders size={15} className="text-purple-500" />;
      case 'boxes': return <Boxes size={15} className="text-blue-500" />;
      case 'flame': return <Flame size={15} className="text-[var(--accent-ink)]" />;
      case 'workflow': return <Workflow size={15} className="text-[var(--accent-ink)]" />;
      case 'trending': return <TrendingUp size={15} className="text-amber-500" />;
      case 'hourglass': return <Hourglass size={15} className="text-purple-500" />;
      case 'brain': return <Brain size={15} className="text-cyan-500" />;
      default: return <Sparkles size={15} className="text-[var(--accent-ink)]" />;
    }
  };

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

  // Favorite tools list for hub view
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
    <div className="w-full space-y-6 pb-16">
      {/* =========================================================================
          ACTIVE UTILITY VIEW (RUNNER)
         ========================================================================= */}
      {activeUtil ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Breadcrumb Navigation Bar */}
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center flex-wrap gap-3">
              <button
                type="button"
                onClick={() => selectUtil(null)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              >
                <ArrowLeft size={14} />
                <span>{embeddedInNotes ? `Tools Catalog (${UTILITIES_REGISTRY.length})` : 'Tools Catalog'}</span>
              </button>

              {onAddToolToNotes && (
                <button
                  type="button"
                  onClick={() => onAddToolToNotes(activeUtil)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus size={13} />
                  <span>Add to Notes</span>
                </button>
              )}

              <div className="h-4 w-px bg-[var(--border-default)] hidden sm:block" />

              <div className="flex items-center gap-2">
                <activeUtil.icon size={16} className="text-[var(--accent-ink)]" />
                <h1 className="text-sm font-bold text-[var(--text-primary)]">
                  {activeUtil.name}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold ui-badge-accent hidden md:inline-block">
                  {activeUtil.category}
                </span>
              </div>
            </div>

            {/* Quick Switch Dropdown & Favorite Star */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={favorites.includes(activeUtil.id) ? `Remove ${activeUtil.name} from favorites` : `Add ${activeUtil.name} to favorites`}
                onClick={(e) => toggleFavorite(e, activeUtil.id)}
                className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  favorites.includes(activeUtil.id)
                    ? 'ui-badge-accent'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                title={favorites.includes(activeUtil.id) ? 'Favorited' : 'Add to Favorites'}
              >
                <Star size={14} className={favorites.includes(activeUtil.id) ? 'fill-current' : ''} />
              </button>

              <select
                aria-label="Switch productivity utility"
                value={activeUtil.id}
                onChange={(e) => selectUtil(e.target.value as UtilityId)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)] cursor-pointer max-w-[200px] sm:max-w-none"
              >
                {UTILITIES_REGISTRY.map(u => (
                  <option key={u.id} value={u.id} className="bg-[var(--popover)] text-[var(--text-primary)]">
                    {u.name} ({u.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Render Active Tool Component */}
          <div className="pt-2">
            <Suspense fallback={<SankalpLoadingFallback message={`Loading ${activeUtil.name}...`} />}>
              <activeUtil.component />
            </Suspense>
          </div>
        </div>
      ) : activeUtilId ? (
        /* Fallback for invalid or missing utility ID */
        <div className="p-12 text-center rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs space-y-4">
          <Wrench className="w-12 h-12 text-[var(--text-muted)] mx-auto stroke-[1.2]" />
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Tool Not Found</h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            The requested productivity tool &ldquo;{activeUtilId}&rdquo; could not be found or has moved.
          </p>
          <button
            type="button"
            onClick={() => selectUtil(null)}
            className="px-4 py-2 rounded-xl sankalp-btn-primary font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Return to Tools Catalog</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {!embeddedInNotes && (
          <>
          {/* Catalog Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            {/* Subtle Ambient Recessed Light Aura */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--accent-primary)]/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

            <div className="space-y-2 max-w-2xl relative z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ui-badge-accent flex items-center gap-1.5">
                  <Wrench size={12} />
                  Sankalp Productivity Tools • {UTILITIES_REGISTRY.length} Integrated Utilities
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">100% Offline Resilience</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                Productivity Hub
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed font-medium">
                &ldquo;Plan better. Focus deeper. Build habits. Get things done.&rdquo;
              </p>
            </div>

            {/* Quick Actions Cluster */}
            <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5 sm:gap-2 self-start md:self-auto relative z-10 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlaybookOpen(true)}
                className="px-2.5 py-1.5 rounded-xl sankalp-btn-soft font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen size={14} />
                <span>Methods ({PRODUCTIVITY_METHODS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: true, type: 'task', title: '' })}
                className="px-2.5 py-1.5 rounded-xl sankalp-btn-primary font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus size={14} />
                <span>New Task</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: true, type: 'habit', title: '' })}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-[var(--border-default)] whitespace-nowrap shrink-0"
              >
                <Flame size={14} className="text-[var(--accent-ink)]" />
                <span>New Habit</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickActionModal({ isOpen: true, type: 'goal', title: '' })}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-[var(--border-default)] whitespace-nowrap shrink-0"
              >
                <Target size={14} className="text-[var(--accent-ink)]" />
                <span>New Goal</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              1. PRODUCTIVITY DASHBOARD OVERVIEW (LIVE SYNCHRONIZED METRICS)
             ========================================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Today's Tasks */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <ListTodo size={14} className="text-[var(--accent-ink)]" />
                    Today&apos;s Tasks
                  </span>
                  <span className="font-mono text-[var(--status-success)] text-[11px] font-bold">
                    {completedTasksCount} done
                  </span>
                </div>
                <div className="text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                  {pendingTasks.length} <span className="text-xs font-normal text-[var(--text-muted)]">pending</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-[var(--border-default)]">
                {pendingTasks.length === 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)] italic">All caught up! No pending tasks.</p>
                ) : (
                  <div className="space-y-1.5">
                    {pendingTasks.slice(0, 2).map(task => (
                      <div key={task.id} className="flex items-center justify-between text-xs text-[var(--text-secondary)] gap-2">
                        <span className="truncate flex-1 font-medium">{task.title}</span>
                        <button
                          type="button"
                          aria-label={`Mark ${task.title} complete`}
                          onClick={() => toggleTaskStatus(task.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--status-success)] p-0.5 cursor-pointer transition-colors"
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
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Flame size={14} className="text-[var(--accent-ink)]" />
                    Habits Today
                  </span>
                  <span className="font-mono text-[var(--status-success)] text-[11px] font-bold tabular-nums">
                    {habits.length > 0 ? Math.round((habitsDoneToday.length / habits.length) * 100) : 0}%
                  </span>
                </div>
                <div className="text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                  {habitsDoneToday.length} <span className="text-xs font-normal text-[var(--text-muted)]">/ {habits.length} checked</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-[var(--border-default)]">
                <div className="w-full bg-[var(--bg-surface-elevated)] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-[var(--status-success)] h-full rounded-full transition-all duration-300"
                    style={{ width: `${habits.length > 0 ? (habitsDoneToday.length / habits.length) * 100 : 0}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mt-1.5 font-medium">
                  <span>Consistency Streak</span>
                  {habitsDoneToday.length > 0 ? (
                    <span className="text-[var(--status-success)] font-bold flex items-center gap-1">
                      <Zap size={11} className="fill-current" /> Active
                    </span>
                  ) : (
                    <span className="text-[var(--text-tertiary)] font-semibold">Pending Today</span>
                  )}
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <AlertCircle size={14} className="text-[var(--status-danger)]" />
                    Deadlines
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[var(--text-muted)]">
                    {upcomingDeadlines.length} scheduled
                  </span>
                </div>
                <div className="text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                  {upcomingDeadlines.length} <span className="text-xs font-normal text-[var(--text-muted)]">due soon</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-[var(--border-default)]">
                {upcomingDeadlines.length === 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)] italic">No immediate deadlines.</p>
                ) : (
                  <div className="space-y-1">
                    {upcomingDeadlines.slice(0, 2).map(item => (
                      <div key={item.id} className="flex items-center justify-between text-xs text-[var(--text-secondary)] gap-2">
                        <span className="truncate flex-1 font-medium">{item.title}</span>
                        <span className="text-[10px] text-[var(--status-danger)] font-mono font-bold shrink-0">
                          {item.deadline ? new Date(item.deadline).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Goals & Horizons */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Target size={14} className="text-[var(--accent-ink)]" />
                    Goal Horizons
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[var(--accent-ink)]">
                    Active OKRs
                  </span>
                </div>
                <div className="text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                  {goals.length} <span className="text-xs font-normal text-[var(--text-muted)]">goals tracked</span>
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-[var(--border-default)]">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-medium">
                  <span className="flex items-center gap-1">
                    <Activity size={12} className="text-[var(--status-success)]" />
                    Target Horizons
                  </span>
                  <span className="text-[var(--text-primary)] font-bold">{goals.filter(g => g.status === 'done').length} Completed</span>
                </div>
              </div>
            </div>
          </div>
          </>
          )}

          {/* =========================================================================
              2. SEARCH, CATEGORIES, FAVORITES & SORT CONTROLS
             ========================================================================= */}
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Global Tool Search Bar */}
              <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex-1 max-w-lg focus-within:border-[var(--border-focus)]">
                <Search size={15} className="text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tools by name, description, category, or keyword..."
                  className="w-full bg-transparent border-0 outline-none text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear tool search"
                    onClick={() => setSearch('')}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer px-1"
                    title="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Favorites toggle & Sort dropdown */}
              <div className="flex items-center flex-wrap gap-2 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    showFavoritesOnly
                      ? 'sankalp-btn-primary border-transparent shadow-xs'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Star size={13} className={showFavoritesOnly ? 'fill-current' : 'text-[var(--accent-ink)]'} />
                  <span>Favorites ({favorites.length})</span>
                </button>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-muted)]">
                  <ArrowUpDown size={13} />
                  <select
                    aria-label="Sort productivity tools"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as any)}
                    className="bg-transparent text-[var(--text-primary)] font-semibold outline-none cursor-pointer text-xs"
                  >
                    <option value="default" className="bg-[var(--popover)] text-[var(--text-primary)]">Curated Order</option>
                    <option value="alphabetical" className="bg-[var(--popover)] text-[var(--text-primary)]">Alphabetical (A–Z)</option>
                    <option value="recent" className="bg-[var(--popover)] text-[var(--text-primary)]">Recently Used</option>
                  </select>
                </div>

                {isFiltered && (
                  <button
                    type="button"
                    aria-label="Reset all filters"
                    onClick={clearAllFilters}
                    className="p-2 rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:text-rose-500 border border-[var(--border-default)] transition-colors cursor-pointer"
                    title="Reset all filters"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Category Navigation Pills (9 Canonical Categories) */}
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
                        ? 'sankalp-btn-primary shadow-xs'
                        : 'bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FAVORITES SHELF */}
          {!isFiltered && favoriteTools.length > 0 && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Star size={14} className="text-[var(--accent-ink)] fill-current" />
                <span>Favorite Tools</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {favoriteTools.map(tool => (
                  <div
                    key={tool.id}
                    onClick={() => selectUtil(tool.id)}
                    className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs hover:border-[var(--accent-primary)] transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-lg ui-icon-accent flex items-center justify-center shrink-0">
                        <tool.icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[var(--text-primary)] truncate group-hover:text-[var(--accent-ink)] transition-colors">
                          {tool.name}
                        </h4>
                        <span className="text-[10px] text-[var(--text-muted)] block truncate">
                          {tool.category}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-[var(--text-muted)] group-hover:translate-x-0.5 group-hover:text-[var(--accent-ink)] transition-all shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MAIN BROWSE ALL TOOLS GRID */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Layers size={14} className="text-[var(--accent-ink)]" />
                <span>Productivity Tools Catalog ({filteredUtilities.length})</span>
              </div>
              {onNavigateBack && (
                <button
                  type="button"
                  onClick={onNavigateBack}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft size={13} />
                  <span>Back to Dashboard</span>
                </button>
              )}
            </div>

            {filteredUtilities.length === 0 ? (
              /* EMPTY STATE */
              <div className="p-12 text-center rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs space-y-3">
                <Search className="w-10 h-10 text-[var(--text-muted)] mx-auto stroke-[1.2]" />
                <h3 className="text-sm font-bold text-[var(--text-primary)]">No tools matched your criteria</h3>
                <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
                  Try adjusting your search keywords, clearing your category filter, or resetting favorites.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-3.5 py-1.5 rounded-xl sankalp-btn-primary font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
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

                  return (
                    <div
                      key={util.id}
                      onClick={() => selectUtil(util.id)}
                      className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs hover:shadow-md hover:border-[var(--accent-primary)] hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                    >
                      <div>
                        {/* Card Top: Icon, Category Badge & Favorite Star */}
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl ui-icon-accent flex items-center justify-center group-hover:scale-105 transition-transform">
                            <util.icon size={20} />
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)]">
                              {util.category}
                            </span>
                            <button
                              type="button"
                              aria-label={isFavorited ? `Remove ${util.name} from favorites` : `Add ${util.name} to favorites`}
                              onClick={(e) => toggleFavorite(e, util.id)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isFavorited 
                                  ? 'text-[var(--accent-ink)]' 
                                  : 'text-[var(--text-muted)] hover:text-[var(--accent-ink)] hover:bg-[var(--bg-surface-elevated)]'
                              }`}
                              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                            >
                              <Star size={14} className={isFavorited ? 'fill-current' : ''} />
                            </button>
                          </div>
                        </div>

                        {/* Card Title & Description */}
                        <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] transition-colors">
                          {util.name}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-1.5 leading-relaxed font-medium">
                          {util.description}
                        </p>

                        {/* Explicit When to Use Badge */}
                        {util.useCase && (
                          <div className="mt-3 p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[11px] text-[var(--text-secondary)] flex items-start gap-1.5">
                            <Target size={12} className="text-[var(--accent-ink)] shrink-0 mt-0.5" />
                            <span className="leading-snug">
                              <strong className="font-bold text-[var(--accent-ink)]">When to use:</strong> {util.useCase}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Card Bottom: Status, Add to Notes & Launch Action */}
                      <div className="pt-4 mt-4 border-t border-[var(--border-default)] flex items-center justify-between gap-2 text-xs font-semibold text-[var(--accent-ink)]">
                        <span className="flex items-center gap-1.5 text-[var(--status-success)] text-[11px] font-mono font-bold">
                          <CheckCircle2 size={12} /> Functional
                        </span>
                        <div className="flex items-center gap-2">
                          {onAddToolToNotes && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToolToNotes(util);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[var(--accent-bg)] hover:bg-[var(--accent-bg-strong)] text-[var(--accent-ink)] border border-[var(--accent-border)] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                              title={`Add ${util.name} to Notes`}
                            >
                              <Plus size={12} />
                              <span>Add to Notes</span>
                            </button>
                          )}
                          <div className="flex items-center gap-1 font-bold">
                            <span>Open Tool</span>
                            <ChevronRight size={15} className="group-hover:translate-x-1 transition-transform" />
                          </div>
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
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-action-modal-title"
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between p-4 border-b border-[var(--border-default)]">
              <h3 id="quick-action-modal-title" className="text-sm font-bold text-[var(--text-primary)] capitalize flex items-center gap-2">
                <Plus size={16} className="text-[var(--accent-ink)]" />
                <span>Create New {quickActionModal.type}</span>
              </h3>
              <button
                type="button"
                aria-label="Close quick action modal"
                onClick={() => setQuickActionModal({ isOpen: false, type: 'task', title: '' })}
                className="min-w-[32px] min-h-[32px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] p-1 rounded-lg cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateQuickItem} className="p-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5 capitalize">
                  {quickActionModal.type} Title / Name
                </label>
                <input
                  type="text"
                  value={quickActionModal.title}
                  onChange={(e) => setQuickActionModal({ ...quickActionModal, title: e.target.value })}
                  placeholder={`Enter ${quickActionModal.type} title...`}
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickActionModal({ isOpen: false, type: 'task', title: '' })}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!quickActionModal.title.trim()}
                  className="px-4 py-2 rounded-xl sankalp-btn-primary disabled:opacity-40 font-bold text-xs cursor-pointer transition-colors"
                >
                  Create {quickActionModal.type}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCTIVITY METHODS & RULES PLAYBOOK MODAL */}
      {isPlaybookOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="playbook-modal-title"
            className="w-full max-w-4xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col my-auto"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-[var(--border-default)] flex flex-col gap-4 shrink-0 bg-[var(--bg-surface-elevated)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl ui-icon-accent flex items-center justify-center shrink-0">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 id="playbook-modal-title" className="text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center flex-wrap gap-2">
                      <span>15 Methods to Master Your Time</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ui-badge-accent">
                        {playbookCategory === "all" ? `${PRODUCTIVITY_METHODS.length} Frameworks` : playbookCategory === "15-mastery" ? "15 Core Methods" : playbookCategory}
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Curated from cognitive psychology, time-boxing science, and high-performance workflow systems.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close Playbook modal"
                  onClick={() => setIsPlaybookOpen(false)}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] cursor-pointer transition-colors shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              {/* View Filter Switcher & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {[
                    { id: 'all', label: `All (${PRODUCTIVITY_METHODS.length})` },
                    { id: 'Time Mastery', label: '⏱️ Time Mastery' },
                    { id: 'Accelerated Learning', label: '🧠 10x Learning' },
                    { id: 'Stress & Energy', label: '🛡️ Stress & Energy' },
                    { id: 'Anti-Patterns (Wasters)', label: '⚠️ 12 Time Wasters' },
                    { id: 'Execution Flow', label: '🚀 Execution Flow' },
                    { id: '15-mastery', label: '⭐ 15 Core' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPlaybookCategory(tab.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        playbookCategory === tab.id
                          ? "sankalp-btn-primary shadow-xs"
                          : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={playbookSearch}
                    onChange={(e) => setPlaybookSearch(e.target.value)}
                    placeholder="Search 38+ methods, authors, rules..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                  />
                </div>
              </div>
            </div>

            {/* Playbook Cards Grid */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRODUCTIVITY_METHODS.filter(m => {
                  const catMatch = playbookCategory === 'all' ? true : playbookCategory === '15-mastery' ? m.is15Mastery : m.category === playbookCategory;
                  const q = playbookSearch.toLowerCase().trim();
                  const searchMatch = !q ? true : (
                    m.name.toLowerCase().includes(q) ||
                    m.tagline.toLowerCase().includes(q) ||
                    m.origin.toLowerCase().includes(q) ||
                    m.rule.toLowerCase().includes(q) ||
                    (m.category && m.category.toLowerCase().includes(q)) ||
                    m.targetUtilName.toLowerCase().includes(q)
                  );
                  return catMatch && searchMatch;
                }).map((method, index) => (
                  <div
                    key={method.id}
                    className="p-4 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-[var(--accent-primary)] transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center shrink-0 shadow-2xs">
                            {renderMethodIcon(method.icon)}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-[var(--text-muted)] block -mb-0.5">#{index + 1}</span>
                            <h4 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] transition-colors leading-tight">
                              {method.name}
                            </h4>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${method.badgeColor} shrink-0`}>
                          {method.targetUtilName}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-medium">
                        {method.tagline}
                      </p>

                      {/* Infographic Actionable Steps / Micro-Bullets */}
                      {method.steps && method.steps.length > 0 && (
                        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                          {method.steps.map((step, sIdx) => (
                            <div 
                              key={sIdx}
                              className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[10.5px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                              <span className="truncate">{step}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                          <Sparkles size={11} className="text-[var(--accent-ink)]" />
                          <span>Origin: {method.origin}</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] font-mono italic leading-snug">
                          &ldquo;{method.rule}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-[var(--border-default)] flex items-center justify-between gap-2">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Rule #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaybookOpen(false);
                          selectUtil(method.targetUtilId);
                        }}
                        className="px-3 py-1.5 rounded-xl sankalp-btn-primary font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Apply & Open {method.targetUtilName}</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[var(--border-default)] bg-[var(--bg-surface-elevated)] flex items-center justify-between flex-wrap gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono">
                {playbookCategory === "all" ? `${PRODUCTIVITY_METHODS.length} Science-Backed Frameworks` : playbookCategory === "15-mastery" ? "15 Time Mastery Methods" : `${playbookCategory} Frameworks`} • Integrated with {UTILITIES_REGISTRY.length} Offline Utilities
              </span>
              <button
                type="button"
                onClick={() => setIsPlaybookOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-[var(--bg-surface)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold cursor-pointer transition-colors"
              >
                Close Playbook
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
