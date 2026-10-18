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
  FileText, 
  PenTool, 
  StickyNote, 
  ListTodo, 
  ChevronRight,
  BookOpen,
  Star,
  RotateCcw,
  History,
  Layers,
  ArrowUpDown,
  Plus,
  CheckCircle2,
  Circle,
  AlertCircle,
  X,
  Zap,
  Activity,
  Calculator
} from 'lucide-react';
import { useStore } from '../../store';

// Import all 17 core utilities
import { DailyJournalUtil } from './utils/DailyJournalUtil';
import { DailyPlannerUtil } from './utils/DailyPlannerUtil';
import { DeadlineBufferPlannerUtil } from './utils/DeadlineBufferPlannerUtil';
import { EisenhowerUtil } from './utils/EisenhowerUtil';
import { FocusTimerUtil } from './utils/FocusTimerUtil';
import { GoalTrackerUtil } from './utils/GoalTrackerUtil';
import { HabitTrackerUtil } from './utils/HabitTrackerUtil';
import { ImpactEffortUtil } from './utils/ImpactEffortUtil';
import { InfiniteWhiteboardUtil } from './utils/InfiniteWhiteboardUtil';
import { KanbanBoardUtil } from './utils/KanbanBoardUtil';
import { NoteTakingTemplateUtil } from './utils/NoteTakingTemplateUtil';
import { PomodoroUtil } from './utils/PomodoroUtil';
import { RiceScorerUtil } from './utils/RiceScorerUtil';
import { SignaturePadUtil } from './utils/SignaturePadUtil';
import { StickyNotesUtil } from './utils/StickyNotesUtil';
import { TimeTrackerUtil } from './utils/TimeTrackerUtil';
import { TodoListUtil } from './utils/TodoListUtil';

export type UtilityCategory = 
  | 'Tasks & Planning' 
  | 'Goals & Habits' 
  | 'Focus & Time' 
  | 'Notes & Journal' 
  | 'More Tools';

export type UtilityId =
  | 'daily-journal'
  | 'daily-planner'
  | 'deadline-buffer-planner'
  | 'eisenhower-matrix'
  | 'focus-timer'
  | 'goal-tracker'
  | 'habit-tracker'
  | 'impact-effort'
  | 'infinite-whiteboard'
  | 'kanban-board'
  | 'note-taking-template'
  | 'pomodoro'
  | 'rice-scorer'
  | 'signature-pad'
  | 'sticky-notes'
  | 'time-tracker'
  | 'todo-list';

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
  // 1. TASKS & PLANNING (6 tools)
  {
    id: 'todo-list',
    name: 'TODO List',
    category: 'Tasks & Planning',
    description: 'A persistent browser task manager with ABCDE consequence ranking, Ivy Lee Top 6 sequencing, and dependency-driven blocker unblocking.',
    icon: ListTodo,
    component: TodoListUtil,
    keywords: ['todo', 'checklist', 'tasks', 'priorities', 'reorder', 'complete', '1-3-5', 'ivy lee', 'abcde', 'blockers', 'dependencies']
  },
  {
    id: 'impact-effort',
    name: 'Action Priority Matrix',
    category: 'Tasks & Planning',
    description: 'Plot tasks on Impact vs. Effort to instantly reveal Quick Wins, schedule Major Projects, batch Fill-Ins, and eliminate Time Wasters.',
    icon: Grid,
    component: ImpactEffortUtil,
    keywords: ['impact', 'effort', 'action priority', 'matrix', 'quick wins', 'major projects', 'fill ins', 'time wasters', 'proofhub', 'roi', 'leverage']
  },
  {
    id: 'rice-scorer',
    name: 'RICE Prioritizer',
    category: 'Tasks & Planning',
    description: 'Mathematically score and rank competing tasks by Reach, Impact, Confidence, and Effort to eliminate urgency bias.',
    icon: Calculator,
    component: RiceScorerUtil,
    keywords: ['rice', 'score', 'prioritize', 'reach', 'impact', 'confidence', 'effort', 'roi', 'leaderboard', 'franchesca tan']
  },
  {
    id: 'daily-planner',
    name: 'Daily Planner',
    category: 'Tasks & Planning',
    description: 'Hourly time-block agenda (6:00 AM – 10:00 PM) with current-hour highlighting, date navigation, and offline saving.',
    icon: Calendar,
    component: DailyPlannerUtil,
    keywords: ['hourly', 'time blocking', 'agenda', 'slots', 'schedule', 'routine', 'timeboxing']
  },
  {
    id: 'kanban-board',
    name: 'Kanban Board',
    category: 'Tasks & Planning',
    description: 'Visual workflow management with MoSCoW priority labels, drag-and-drop cards across To Do, In Progress, and Done columns.',
    icon: FolderKanban,
    component: KanbanBoardUtil,
    keywords: ['kanban', 'columns', 'cards', 'workflow', 'pipeline', 'scrum', 'wip', 'moscow']
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    category: 'Tasks & Planning',
    description: 'Prioritize tasks across urgency vs. importance with Q1 capacity caps (5–7), raw brain-dump triage, Pareto 80/20 flags, and separate Work vs. Personal matrices.',
    icon: Grid,
    component: EisenhowerUtil,
    keywords: ['eisenhower', 'urgent', 'important', 'quadrants', 'priority', 'decision', 'covey', 'brain dump', 'pareto', 'proofhub']
  },
  {
    id: 'deadline-buffer-planner',
    name: 'Deadline & Buffer Planner',
    category: 'Tasks & Planning',
    description: 'Work backward from deadlines with mandatory 20–30% safety buffers to defeat Parkinson’s Law and lock in your Daily Top 3 Priorities.',
    icon: Calendar,
    component: DeadlineBufferPlannerUtil,
    keywords: ['deadline', 'buffer', 'backward planning', 'top 3', 'parkinson', 'abdul majid', 'critical path', 'contingency']
  },

  // 2. GOALS & HABITS (2 tools)
  {
    id: 'goal-tracker',
    name: 'Goal Tracker',
    category: 'Goals & Habits',
    description: 'Track long-term goals with target dates, concrete milestones, automatic progress bars, and drag reordering.',
    icon: Target,
    component: GoalTrackerUtil,
    keywords: ['goals', 'milestones', 'progress', 'okrs', 'horizons', 'objectives', 'rpm', 'pickle jar']
  },
  {
    id: 'habit-tracker',
    name: 'Habit Tracker',
    category: 'Goals & Habits',
    description: 'Track daily habits with weekly and monthly visual grids, streak calculation, and consistency metrics.',
    icon: Flame,
    component: HabitTrackerUtil,
    keywords: ['habits', 'streaks', 'grid', 'consistency', 'routines', 'momentum', 'stacking']
  },

  // 3. FOCUS & TIME (3 tools)
  {
    id: 'pomodoro',
    name: 'Pomodoro Timer',
    category: 'Focus & Time',
    description: 'Timed focus and break intervals with cycle tracking, session logs, and daily productivity statistics.',
    icon: Timer,
    component: PomodoroUtil,
    keywords: ['pomodoro', '25/5', 'intervals', 'cycles', 'deep work', 'chime']
  },
  {
    id: 'focus-timer',
    name: 'Focus Mode Timer',
    category: 'Focus & Time',
    description: 'Distraction-free custom focus sessions (15–120 min), task labeling, audio chimes, and streak tracking.',
    icon: Clock,
    component: FocusTimerUtil,
    keywords: ['timer', 'focus', 'break', 'ambient', 'sessions', 'deep work', '52/17', 'eat the frog']
  },
  {
    id: 'time-tracker',
    name: 'Time Tracker',
    category: 'Focus & Time',
    description: 'Start/stop project stopwatch with live elapsed time, daily logs, project share breakdown bars, and CSV export.',
    icon: Clock,
    component: TimeTrackerUtil,
    keywords: ['stopwatch', 'projects', 'logs', 'csv export', 'billable', 'timesheet', 'flowtime', 'pareto']
  },

  // 4. NOTES & JOURNAL (3 tools)
  {
    id: 'daily-journal',
    name: 'Daily Journal',
    category: 'Notes & Journal',
    description: 'Dated journal entries with live Markdown preview, quick date picker, full-text search, and JSON export/import.',
    icon: FileText,
    component: DailyJournalUtil,
    keywords: ['journal', 'markdown', 'search', 'backup', 'reflections', 'diary', 'double-loop']
  },
  {
    id: 'sticky-notes',
    name: 'Sticky Notes',
    category: 'Notes & Journal',
    description: 'Freeform canvas with draggable, resizable colored sticky notes, 6 color themes, and browser persistence.',
    icon: StickyNote,
    component: StickyNotesUtil,
    keywords: ['postit', 'board', 'cards', 'colored', 'freeform', 'canvas', 'ohio', '2-minute']
  },
  {
    id: 'note-taking-template',
    name: 'Note-Taking Template',
    category: 'Notes & Journal',
    description: 'Take structured notes using the Cornell, Outline, Mind Map, or Charting methods with Markdown preview.',
    icon: BookOpen,
    component: NoteTakingTemplateUtil,
    keywords: ['notes', 'cornell', 'outline', 'mind map', 'charting', 'class', 'markdown']
  },

  // 5. MORE TOOLS (2 tools)
  {
    id: 'infinite-whiteboard',
    name: 'Infinite Whiteboard',
    category: 'More Tools',
    description: 'Endless hand-drawn sketch canvas with rectangles, ellipses, arrows, text, zoom/pan, and PNG/SVG export.',
    icon: Sparkles,
    component: InfiniteWhiteboardUtil,
    keywords: ['whiteboard', 'sketch', 'diagrams', 'shapes', 'arrows', 'excalidraw', 'mindmap']
  },
  {
    id: 'signature-pad',
    name: 'Signature Pad',
    category: 'More Tools',
    description: 'Draw handwritten signatures with natural-feeling ink smoothing, transparent checkerboard, edge trimming, and PNG export.',
    icon: PenTool,
    component: SignaturePadUtil,
    keywords: ['signature', 'drawing', 'canvas', 'png', 'contracts', 'transparent']
  }
];

export const CATEGORIES: (UtilityCategory | 'All')[] = [
  'All',
  'Tasks & Planning',
  'Goals & Habits',
  'Focus & Time',
  'Notes & Journal',
  'More Tools'
];

export interface ProductivityMethod {
  id: string;
  name: string;
  tagline: string;
  origin: string;
  rule: string;
  targetUtilId: UtilityId;
  targetUtilName: string;
  badgeColor: string;
}

export const PRODUCTIVITY_METHODS: ProductivityMethod[] = [
  {
    id: 'eat-the-frog',
    name: 'Eat That Frog',
    tagline: 'Tackle the single hardest, most intimidating task first thing in the morning.',
    origin: 'Brian Tracy / Mark Twain',
    rule: 'Never check email or chat before eating your morning frog.',
    targetUtilId: 'focus-timer',
    targetUtilName: 'Focus Mode Timer',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'eisenhower-matrix',
    name: 'Eisenhower Matrix',
    tagline: 'Separate urgent from important across 4 action quadrants.',
    origin: 'Dwight D. Eisenhower / Stephen Covey',
    rule: 'Cap Q1 (Do First) at 5–7 tasks. Protect Q2 (Schedule) as non-negotiable.',
    targetUtilId: 'eisenhower-matrix',
    targetUtilName: 'Eisenhower Matrix',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  },
  {
    id: 'timeboxing',
    name: 'Timeboxing & Time-Blocking',
    tagline: 'Assign fixed, unmovable time windows to beat Parkinson\'s Law.',
    origin: 'Agile DSDM / Cal Newport',
    rule: 'Work stops when the countdown timer rings. Constrain work duration.',
    targetUtilId: 'daily-planner',
    targetUtilName: 'Daily Planner',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30'
  },
  {
    id: '1-3-5-rule',
    name: 'The 1-3-5 Rule & ABCDE',
    tagline: '1 Big Thing + 3 Medium Things + 5 Small Things daily ceiling.',
    origin: 'Betty Liu / Brian Tracy',
    rule: 'Never work on a B or C task while an A task remains unfinished.',
    targetUtilId: 'todo-list',
    targetUtilName: 'TODO List',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'ivy-lee',
    name: 'The Ivy Lee Method',
    tagline: 'Select strictly 6 tasks every evening; execute in single-task order.',
    origin: 'Ivy Lee (1918) / Bethlehem Steel',
    rule: 'Complete Task #1 fully before even looking at Task #2.',
    targetUtilId: 'todo-list',
    targetUtilName: 'TODO List',
    badgeColor: 'bg-violet-500/10 text-violet-400 border-violet-500/30'
  },
  {
    id: 'kanban-flow',
    name: 'Kanban Flow & WIP Limits',
    tagline: 'Visual 3-column pipeline governed by Little\'s Law.',
    origin: 'Taiichi Ohno (Toyota) / David Anderson',
    rule: 'Strict WIP limit: Max 1–2 items in \'In Progress\' at any time.',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro & 52/17 Cycles',
    tagline: 'Structured 25/5 or 52/17 work/rest cycles boosting output by 34%.',
    origin: 'Francesco Cirillo / Draugiem Group',
    rule: 'Mandatory physical movement or stretch during every 5-minute break.',
    targetUtilId: 'pomodoro',
    targetUtilName: 'Pomodoro Timer',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  },
  {
    id: 'flowtime-pareto',
    name: 'Flowtime & Pareto 80/20',
    tagline: 'Organic stopwatch tracking & auditing 20% high-leverage outputs.',
    origin: 'Dionne Lew / Vilfredo Pareto',
    rule: 'Work until natural fatigue; audit time logs to prune the bottom 80% busywork.',
    targetUtilId: 'time-tracker',
    targetUtilName: 'Time Tracker',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
  },
  {
    id: 'pickle-jar-rpm',
    name: 'The Pickle Jar Theory & RPM',
    tagline: 'Fit Big Rocks into your jar before sand and pebbles consume capacity.',
    origin: 'Jeremy Wright / Tony Robbins',
    rule: 'Anchor work to Result & Purpose before scheduling daily actions.',
    targetUtilId: 'goal-tracker',
    targetUtilName: 'Goal Tracker',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'habit-stacking',
    name: '66-Day Habit Stacking',
    tagline: 'Build unbroken momentum through visual consistency grids.',
    origin: 'Dr. Phillippa Lally / James Clear',
    rule: 'Takes 66 days to form automatic habits; never break the streak twice.',
    targetUtilId: 'habit-tracker',
    targetUtilName: 'Habit Tracker',
    badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/30'
  },
  {
    id: 'ohio-2min',
    name: 'OHIO & The 2-Minute Rule',
    tagline: 'Only Handle It Once. If under 120 seconds, execute immediately.',
    origin: 'David Allen (GTD)',
    rule: 'Never re-read an email or ticket 5 times. Act, slot, delegate, or discard.',
    targetUtilId: 'sticky-notes',
    targetUtilName: 'Sticky Notes',
    badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30'
  },
  {
    id: 'double-loop-journal',
    name: 'Double-Loop Learning & Retro',
    tagline: 'Experience -> Reflection -> Insight -> Systemic Process Improvement.',
    origin: 'Prof. Joseph Fuller (Harvard Business School)',
    rule: 'Conduct 5-minute end-of-day shutdown: What worked? What didn\'t? What needs to change?',
    targetUtilId: 'daily-journal',
    targetUtilName: 'Daily Journal',
    badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30'
  },
  {
    id: 'rice-scoring',
    name: 'RICE Scoring Model',
    tagline: 'Prioritize competing ideas by calculated ROI (Reach × Impact × Confidence ÷ Effort).',
    origin: 'Franchesca Tan / Intercom',
    rule: 'Never greenlight a major task or feature without calculating its RICE score against existing backlog.',
    targetUtilId: 'rice-scorer',
    targetUtilName: 'RICE Prioritizer',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'moscow-method',
    name: 'MoSCoW Prioritization',
    tagline: 'Divide sprint scope into Must have, Should have, Could have, Won\'t have.',
    origin: 'Dai Clegg / Agile DSDM Consortium',
    rule: 'Must-Haves cannot exceed 60% of capacity; explicitly prune Won\'t-Haves to protect focus.',
    targetUtilId: 'kanban-board',
    targetUtilName: 'Kanban Board',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'impact-effort-matrix',
    name: 'Action Priority Matrix (Impact vs. Effort)',
    tagline: 'Plot tasks on a 2x2 grid of Impact vs. Effort to instantly separate Quick Wins from Time Wasters.',
    origin: 'ProofHub Manager Guide (2026) / HBS',
    rule: 'Prioritize Quick Wins (High Impact, Low Effort) first for high ROI momentum; schedule Major Projects; decline Time Wasters.',
    targetUtilId: 'impact-effort',
    targetUtilName: 'Action Priority Matrix',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'dependency-unblocking',
    name: 'Dependency-Driven Unblocking',
    tagline: 'Treat tasks that unblock others as critical team multipliers over isolated individual tasks.',
    origin: 'ProofHub Manager Guide (2026)',
    rule: 'Never rank tasks by urgency alone. A 10-minute task unblocking 3 teammates takes immediate precedence.',
    targetUtilId: 'todo-list',
    targetUtilName: 'TODO List',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'deadline-buffer-planning',
    name: 'Deadline Backward Planning & Buffer Time',
    tagline: 'Calculate backward start dates from final deadlines with a mandatory 20–30% delay buffer.',
    origin: 'Abdul Majid (Desklog 2026)',
    rule: 'Never plan work up to the deadline. Schedule backward with 20–30% buffer and lock strictly 3 daily priorities.',
    targetUtilId: 'deadline-buffer-planner',
    targetUtilName: 'Deadline & Buffer Planner',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
  }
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

  // Playbook Modal State
  const [isPlaybookOpen, setIsPlaybookOpen] = useState(false);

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
                    ? 'bg-yellow-400/10 border-yellow-400/30 text-yellow-400'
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
                onClick={() => setIsPlaybookOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-indigo-500/30 shadow-xs"
              >
                <BookOpen size={14} className="text-indigo-500" />
                <span>Methods & Rules ({PRODUCTIVITY_METHODS.length})</span>
              </button>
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
                <Flame size={14} className="text-emerald-500" />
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
                    <Flame size={14} className="text-emerald-500" />
                    Habits Today
                  </span>
                  <span className="font-mono text-emerald-500 text-[11px] font-bold">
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
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${habits.length > 0 ? (habitsDoneToday.length / habits.length) * 100 : 0}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 font-medium">
                  <span>Consistency Streak</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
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
              METHODS & RULES PLAYBOOK BANNER STRIP (12 Science-Backed Frameworks)
             ========================================================================= */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-500/15 via-blue-500/10 to-emerald-500/10 border border-indigo-500/20 dark:border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/30">
                <BookOpen size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Productivity Methods & Rules Playbook</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                    {PRODUCTIVITY_METHODS.length} Frameworks
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                  Cognitive science & management frameworks (Eat The Frog, RICE Scoring, MoSCoW, Eisenhower, ABCDE, Ivy Lee, Pomodoro, Flowtime, Kanban, HBS Double-Loop) paired with our {UTILITIES_REGISTRY.length} offline utilities.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPlaybookOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <Sparkles size={14} />
              <span>Browse {PRODUCTIVITY_METHODS.length} Methods</span>
            </button>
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
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-[#0a0a0a] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Star size={13} className={showFavoritesOnly ? 'fill-current' : 'text-yellow-400 fill-yellow-400/20'} />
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
                <Star size={14} className="text-yellow-400 fill-yellow-400" />
                <span>Favorite Tools</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {favoriteTools.map(tool => (
                  <div
                    key={tool.id}
                    onClick={() => selectUtil(tool.id)}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-xs hover:border-indigo-500/50 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                        <tool.icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-400 transition-colors">
                          {tool.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {tool.category}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-indigo-400 transition-all shrink-0" />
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
                                  ? 'text-yellow-400 hover:text-yellow-300' 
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

      {/* PRODUCTIVITY METHODS & RULES PLAYBOOK MODAL */}
      {isPlaybookOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col my-auto">
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-[#414441] flex items-center justify-between gap-4 shrink-0 bg-slate-50/50 dark:bg-[#0a0a0a]/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-500 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Productivity Methods & Rules Playbook</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20">
                      {PRODUCTIVITY_METHODS.length} Science-Backed Frameworks
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Grounded in cognitive science, management research, and decision theory. Pick any method to launch its paired utility.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPlaybookOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 rounded-xl bg-slate-100 dark:bg-[#191a19] border border-slate-200 dark:border-white/[0.08] cursor-pointer transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Playbook Cards Grid */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRODUCTIVITY_METHODS.map((method, index) => (
                  <div
                    key={method.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/80 dark:border-white/[0.06] hover:border-indigo-500/40 transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-400 transition-colors">
                            {method.name}
                          </h4>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${method.badgeColor} shrink-0`}>
                          {method.targetUtilName}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {method.tagline}
                      </p>

                      <div className="p-2.5 rounded-xl bg-white dark:bg-[#191a19] border border-slate-200/60 dark:border-white/[0.04] space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          <Sparkles size={11} className="text-indigo-400" />
                          <span>Origin: {method.origin}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 font-mono italic leading-snug">
                          &ldquo;{method.rule}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Rule #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaybookOpen(false);
                          selectUtil(method.targetUtilId);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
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
            <div className="p-4 border-t border-slate-200 dark:border-[#414441] bg-slate-50/50 dark:bg-[#0a0a0a]/50 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono">{PRODUCTIVITY_METHODS.length} Science-Backed Rules • Integrated with {UTILITIES_REGISTRY.length} Offline Utilities</span>
              <button
                type="button"
                onClick={() => setIsPlaybookOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-[#2a2b2a] hover:bg-slate-300 dark:hover:bg-[#3a3b3a] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer transition-colors"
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
