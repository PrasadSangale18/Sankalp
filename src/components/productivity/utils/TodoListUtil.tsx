import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Check, 
  Trash2, 
  GripVertical, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Award,
  Zap
} from 'lucide-react';

export type AbcdePriority = 'A' | 'B' | 'C' | 'D' | 'E';

export interface TodoItem {
  id: string;
  title: string;
  isCompleted: boolean;
  priority?: AbcdePriority;
  isBlocker?: boolean;
  createdAt: number;
}

export interface OneThreeNineCapacity {
  critical: number;  // max 1
  important: number; // max 3
  minor: number;     // max 9
  total: number;     // max 13
  isCriticalExceeded: boolean;
  isImportantExceeded: boolean;
  isMinorExceeded: boolean;
  isTotalExceeded: boolean;
}

export const calculateOneThreeNineCapacity = (items: { tier?: 'critical' | 'important' | 'minor' | string }[]): OneThreeNineCapacity => {
  let critical = 0;
  let important = 0;
  let minor = 0;

  items.forEach(item => {
    if (item.tier === 'critical') critical++;
    else if (item.tier === 'important') important++;
    else if (item.tier === 'minor') minor++;
  });

  return {
    critical,
    important,
    minor,
    total: critical + important + minor,
    isCriticalExceeded: critical > 1,
    isImportantExceeded: important > 3,
    isMinorExceeded: minor > 9,
    isTotalExceeded: (critical + important + minor) > 13
  };
};

export interface OneThreeFiveCapacity {
  bigCount: number;
  mediumCount: number;
  smallCount: number;
  total: number;
  isOverloaded: boolean;
  message: string;
}

export const calculateOneThreeFiveCapacity = (
  bigCount: number,
  mediumCount: number,
  smallCount: number
): OneThreeFiveCapacity => {
  const isOverloaded = bigCount > 1 || mediumCount > 3 || smallCount > 5;
  const total = bigCount + mediumCount + smallCount;
  let message = 'Optimal 1-3-5 daily load (1 Big, ≤3 Medium, ≤5 Small). Balanced focus maintained.';
  if (total === 0) {
    message = 'Daily task queue is empty. Choose 1 Big goal to anchor the day.';
  } else if (isOverloaded) {
    message = `Overloaded capacity: 1-3-5 limits exceeded (Max 1 Big, 3 Medium, 5 Small; current: ${bigCount}B / ${mediumCount}M / ${smallCount}S).`;
  }
  return {
    bigCount,
    mediumCount,
    smallCount,
    total,
    isOverloaded,
    message
  };
};

export const bubbleSortTasks = <T extends { priorityWeight: number }>(tasks: T[]): T[] => {
  const arr = [...tasks];
  let n = arr.length;
  let swapped: boolean;
  do {
    swapped = false;
    for (let i = 0; i < n - 1; i++) {
      if (arr[i].priorityWeight < arr[i + 1].priorityWeight) {
        const temp = arr[i];
        arr[i] = arr[i + 1];
        arr[i + 1] = temp;
        swapped = true;
      }
    }
    n--;
  } while (swapped);
  return arr;
};

export interface TimeMultiplierImpact {
  delegationHoursSaved: number;
  automationHoursSaved: number;
  batchingHoursSaved: number;
  totalHoursMultiplied: number;
  cognitiveLoadReliefPercent: number;
}

export const calculateTimeMultiplierImpact = (
  delegatedHours: number,
  automatedHours: number,
  batchedHours: number,
  totalWorkHours: number = 8
): TimeMultiplierImpact => {
  const totalHoursMultiplied = Math.round((delegatedHours + automatedHours + batchedHours * 0.25) * 10) / 10;
  const reliefPercent = Math.min(100, Math.round((totalHoursMultiplied / Math.max(1, totalWorkHours)) * 100));
  return {
    delegationHoursSaved: delegatedHours,
    automationHoursSaved: automatedHours,
    batchingHoursSaved: Math.round(batchedHours * 0.25 * 10) / 10,
    totalHoursMultiplied,
    cognitiveLoadReliefPercent: reliefPercent
  };
};

export interface DailyChecklistCapacity {
  highImpactCount: number;
  isOverloaded: boolean;
  decisionTimeSavedMinutes: number;
  multitaskingLossMitigatedPercent: number;
  recommendation: string;
}

export const evaluateDailyChecklistCapacity = (
  highImpactCount: number,
  isPrioritized: boolean = true,
  isSingleTasking: boolean = true
): DailyChecklistCapacity => {
  const isOverloaded = highImpactCount > 5;
  const decisionTimeSavedMinutes = isPrioritized ? 55 : 0;
  const multitaskingLossMitigatedPercent = isSingleTasking ? 40 : 0;

  let recommendation = 'Optimal daily checklist volume (3–5 high-impact tasks). Peak cognitive execution enabled.';
  if (highImpactCount < 3) {
    recommendation = 'Checklist under capacity (< 3 high-impact tasks). Consider promoting strategic initiatives.';
  } else if (isOverloaded) {
    recommendation = `Checklist overloaded (${highImpactCount} tasks). Daily Checklist™ mandates capping high-impact tasks at ≤ 5 to prevent executive fatigue.`;
  }

  return {
    highImpactCount,
    isOverloaded,
    decisionTimeSavedMinutes,
    multitaskingLossMitigatedPercent,
    recommendation
  };
};

export interface CookThreeThreeThreeTriage {
  completeCount: number;
  delegateCount: number;
  eliminateCount: number;
  totalTriaged: number;
  isBalanced: boolean;
  recommendation: string;
}

export const evaluateCookThreeThreeThree = (
  completeCount: number,
  delegateCount: number,
  eliminateCount: number
): CookThreeThreeThreeTriage => {
  const totalTriaged = completeCount + delegateCount + eliminateCount;
  const isOverCapacity = completeCount > 3 || delegateCount > 3 || eliminateCount > 3;
  const missingElimination = eliminateCount === 0 && totalTriaged >= 5;
  const isBalanced = !isOverCapacity && !missingElimination && totalTriaged > 0;

  let recommendation = 'Optimal John Cook 3-3-3 workload triage (capped at 3 Complete, 3 Delegate, 3 Eliminate).';
  if (completeCount > 3) {
    recommendation = `Execution overload: ${completeCount} tasks selected for completion (cap is 3). Delegate or eliminate surplus tasks.`;
  } else if (missingElimination) {
    recommendation = 'Zero tasks eliminated. John Cook’s 3-3-3 mandates cutting at least 1–3 low-leverage tasks to protect executive bandwidth.';
  } else if (totalTriaged === 0) {
    recommendation = 'Empty triage. Select up to 3 to complete, 3 to delegate, and 3 to eliminate for today.';
  }

  return {
    completeCount,
    delegateCount,
    eliminateCount,
    totalTriaged,
    isBalanced,
    recommendation
  };
};

export const evaluateTwoMinuteRule = (estMinutes: number): { executeImmediately: boolean; recommendation: string } => {
  if (estMinutes <= 2) {
    return {
      executeImmediately: true,
      recommendation: 'David Allen & John Cook Two-Minute Rule: Execute immediately. Do not log, schedule, or defer micro-tasks ≤ 2 minutes.'
    };
  }
  return {
    executeImmediately: false,
    recommendation: 'Task exceeds 2 minutes. Prioritize via Eisenhower Matrix or ABC Method and schedule dedicated time block.'
  };
};

export interface AsanaMasterTaskMetadata {
  hasEstimatedTime: boolean;
  hasDueDate: boolean;
  hasPriorityLevel: boolean;
  isDeconstructed: boolean;
}

export interface AsanaMasterListReadiness {
  totalTasks: number;
  fullyQualifiedCount: number;
  readinessScore: number; // 0 to 100%
  recommendation: string;
}

export const evaluateAsanaMasterListReadiness = (
  tasks: AsanaMasterTaskMetadata[]
): AsanaMasterListReadiness => {
  if (tasks.length === 0) {
    return {
      totalTasks: 0,
      fullyQualifiedCount: 0,
      readinessScore: 0,
      recommendation: 'Master list is empty. Do a comprehensive brain dump of all daily, weekly, and long-term responsibilities.'
    };
  }

  let fullyQualified = 0;
  tasks.forEach(t => {
    if (t.hasEstimatedTime && t.hasDueDate && t.hasPriorityLevel && t.isDeconstructed) {
      fullyQualified++;
    }
  });

  const readinessScore = Math.round((fullyQualified / tasks.length) * 100);
  let recommendation = 'Master list is fully qualified with estimates, due dates, priority tier, and subtask decomposition.';
  if (readinessScore < 50) {
    recommendation = `Low metadata fidelity (${readinessScore}%). Asana guide mandates that all master list tasks specify estimated time, deadline, priority, and subtasks.`;
  } else if (readinessScore < 85) {
    recommendation = `Moderate metadata fidelity (${readinessScore}%). Fill in missing time estimates or break down large tasks into subtasks before scheduling.`;
  }

  return {
    totalTasks: tasks.length,
    fullyQualifiedCount: fullyQualified,
    readinessScore,
    recommendation
  };
};

const STORAGE_KEY = 'sankalp_util_simple_todo';

export const TodoListUtil: React.FC = () => {

  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((t, idx) => ({
            id: t.id || `todo-${idx}`,
            title: typeof t.title === 'string' ? t.title : '',
            isCompleted: !!t.isCompleted,
            priority: (t.priority && ['A', 'B', 'C', 'D', 'E'].includes(t.priority)) ? t.priority : 'A',
            isBlocker: !!t.isBlocker,
            createdAt: t.createdAt || Date.now()
          }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [inputTitle, setInputTitle] = useState('');
  const [inputPriority, setInputPriority] = useState<AbcdePriority>('A');
  const [inputIsBlocker, setInputIsBlocker] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'abcde' | 'blockers'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const saveTodos = (newTodos: TodoItem[]) => {
    setTodos(newTodos);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
    } catch (e) {
      console.error('Failed to save todos to localStorage', e);
    }
  };

  const cyclePriority = (id: string) => {
    const order: AbcdePriority[] = ['A', 'B', 'C', 'D', 'E'];
    saveTodos(todos.map(t => {
      if (t.id !== id) return t;
      const current = t.priority || 'A';
      const nextIndex = (order.indexOf(current) + 1) % order.length;
      return { ...t, priority: order[nextIndex] };
    }));
  };

  const toggleBlocker = (id: string) => {
    saveTodos(todos.map(t => t.id === id ? { ...t, isBlocker: !t.isBlocker } : t));
  };

  const handleAdd = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputTitle.trim()) return;
    const newTodo: TodoItem = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      title: inputTitle.trim(),
      isCompleted: false,
      priority: inputPriority,
      isBlocker: inputIsBlocker,
      createdAt: Date.now()
    };
    saveTodos([...todos, newTodo]);
    setInputTitle('');
    setInputIsBlocker(false);
  };

  const toggleComplete = (id: string) => {
    saveTodos(todos.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const handleDelete = (id: string) => {
    saveTodos(todos.filter(t => t.id !== id));
  };

  const startEdit = (todo: TodoItem) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      saveTodos(todos.map(t => t.id === id ? { ...t, title: editTitle.trim() } : t));
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Transparent or native ghost
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newTodos = [...todos];
    const draggedItem = newTodos[draggedIndex];
    newTodos.splice(draggedIndex, 1);
    newTodos.splice(index, 0, draggedItem);

    setDraggedIndex(index);
    saveTodos(newTodos);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };


  const filteredTodos = useMemo(() => {
    if (filter === 'active') return todos.filter(t => !t.isCompleted);
    if (filter === 'completed') return todos.filter(t => t.isCompleted);
    if (filter === 'blockers') return todos.filter(t => t.isBlocker && !t.isCompleted);
    if (filter === 'abcde') {
      const priorityOrder: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, E: 5 };
      return [...todos].sort((a, b) => {
        if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        // Prioritize blockers first within active tasks
        if (a.isBlocker !== b.isBlocker) return a.isBlocker ? -1 : 1;
        const pa = priorityOrder[a.priority || 'A'] || 99;
        const pb = priorityOrder[b.priority || 'A'] || 99;
        return pa - pb;
      });
    }
    return todos;
  }, [todos, filter]);

  const activeTodosCount = useMemo(() => todos.filter(t => !t.isCompleted).length, [todos]);
  const activeBlockersCount = useMemo(() => todos.filter(t => !t.isCompleted && t.isBlocker).length, [todos]);

  const getPriorityBadgeClass = (priority?: AbcdePriority) => {
    switch (priority) {
      case 'A': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'B': return 'bg-[#2E7D5B]/20 text-[var(--accent-ink)] border-[var(--accent-primary)]/30 dark:border-[#39845A]/30';
      case 'C': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'D': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'E': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      default: return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    }
  };

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-900 dark:text-slate-100 ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-white dark:bg-[#0E1318] overflow-y-auto max-w-none' : ''
    }`}>
      {/* HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <CheckSquare className="w-7 h-7 text-slate-200" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                TODO List
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              A persistent browser task manager with ABCDE consequence ranking, Ivy Lee Top 6 sequencing, and ProofHub dependency-driven blocker unblocking.
            </p>
          </div>

          {/* Action icon buttons */}
          <div className="flex items-center gap-1 shrink-0 self-start sm:self-auto text-slate-400">
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title="Split View"
            >
              <Columns2 size={16} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isBookmarked ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'
              }`}
              title="Bookmark"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isStarred ? 'text-cyan-400' : 'hover:text-slate-200'
              }`}
              title="Star"
            >
              <Star size={16} className={isStarred ? 'fill-current' : ''} />
            </button>
          </div>
        </div>

      {/* IVY LEE PROTOCOL & DEPENDENCY BANNER */}
      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-[#414441] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Award size={16} className="text-[var(--accent-ink)] shrink-0" />
          <span className="text-xs font-semibold text-slate-300">
            Ivy Lee Protocol: Execute Task #1 fully before looking at #2. Daily limit: strictly 6 tasks.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] shrink-0 self-start sm:self-auto">
          {activeBlockersCount > 0 && (
            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold flex items-center gap-1">
              <Zap size={10} className="fill-current" />
              {activeBlockersCount} Unblocking Team
            </span>
          )}
          <span className="text-slate-400">Daily Active:</span>
          <span className={`font-bold px-2 py-0.5 rounded ${
            activeTodosCount <= 6 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}>
            {activeTodosCount} / 6 {activeTodosCount <= 6 ? '(Balanced)' : '(Overloaded)'}
          </span>
        </div>
      </div>

      {/* ADD TASK INPUT ROW WITH ABCDE & BLOCKER SELECTOR */}
      <form onSubmit={handleAdd} className="p-3 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-2.5">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputTitle}
            onChange={(e) => setInputTitle(e.target.value)}
            placeholder="Add a new task (e.g. Unblock staging environment, Review PR)..."
            className="flex-1 bg-slate-50 dark:bg-[#101318] border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A] transition-colors font-sans"
          />
          <button
            type="submit"
            disabled={!inputTitle.trim()}
            className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] disabled:opacity-40 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
          >
            <Plus size={15} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Priority & Blocker Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.04]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-slate-400 font-mono font-semibold uppercase tracking-wider mr-1">
              ABCDE:
            </span>
            {([
              { id: 'A', label: 'A · Must Do', desc: 'Critical consequence' },
              { id: 'B', label: 'B · Should Do', desc: 'Mild consequence' },
              { id: 'C', label: 'C · Nice To Do', desc: 'No consequence' },
              { id: 'D', label: 'D · Delegate', desc: 'Hand off' },
              { id: 'E', label: 'E · Eliminate', desc: 'Prune / Drop' },
            ] as const).map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setInputPriority(item.id)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer border ${
                  inputPriority === item.id
                    ? getPriorityBadgeClass(item.id) + ' ring-1 ring-white/20'
                    : 'bg-white/[0.03] text-slate-400 border-transparent hover:text-slate-200'
                }`}
                title={item.desc}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Unblocks Team Blocker Toggle */}
          <button
            type="button"
            onClick={() => setInputIsBlocker(!inputIsBlocker)}
            className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
              inputIsBlocker
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 ring-1 ring-rose-500/30'
                : 'bg-white/[0.03] text-slate-400 border-transparent hover:text-slate-200'
            }`}
            title="ProofHub Dependency Rule: Prioritize tasks that unblock others on the team"
          >
            <Zap size={11} className={inputIsBlocker ? 'fill-current text-rose-400' : ''} />
            <span>{inputIsBlocker ? 'Unblocks Team (Active)' : 'Flag as Blocker'}</span>
          </button>
        </div>
      </form>

      {/* FILTER TABS & STATUS ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Tabs: All, Active, Completed, ABCDE Ranked, Blockers */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'active', 'completed', 'abcde', 'blockers'] as const).map((mode) => {
            const isActive = filter === mode;
            const labels = {
              all: 'All Tasks',
              active: 'Active',
              completed: 'Completed',
              abcde: 'ABCDE Ranked',
              blockers: `Blockers (${activeBlockersCount})`
            };
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white font-semibold shadow-xs'
                    : 'bg-white dark:bg-[#1E2530] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#26303E]'
                }`}
              >
                {labels[mode]}
              </button>
            );
          })}
        </div>

        {/* Status: Saved indicator */}
        <div className="flex items-center gap-2 text-xs text-slate-400 select-none">
          <span className="text-emerald-400 font-medium flex items-center gap-1">
            <Check size={13} className="stroke-[2.5]" />
            Saved
          </span>
          {todos.length > 0 && (
            <>
              <span className="text-slate-600">•</span>
              <span>{todos.length} {todos.length === 1 ? 'task' : 'tasks'}</span>
            </>
          )}
        </div>
      </div>

      {/* TASKS LIST OR EMPTY STATE */}
      <div className="min-h-[180px] flex flex-col justify-center">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-16 text-xs sm:text-sm text-slate-500 select-none font-mono">
            {filter === 'blockers' ? 'No active blocker tasks found.' : 'No tasks yet. Add one above.'}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTodos.map((todo, idx) => (
              <div
                key={todo.id}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                className={`p-3 rounded-lg bg-white dark:bg-[#161B22] border ${
                  todo.isBlocker ? 'border-rose-500/40 bg-rose-50 dark:bg-rose-950/20' : 'border-slate-200 dark:border-white/[0.08]'
                } shadow-2xs flex items-center justify-between gap-3 text-xs sm:text-sm transition-all group ${
                  draggedIndex === idx ? 'opacity-50 ring-1 ring-[#2E7D5B]' : 'hover:border-slate-300 dark:hover:border-white/[0.18]'
                }`}
              >
                {/* Drag Handle & Checkbox & Title */}
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div 
                    className="text-slate-600 hover:text-slate-400 cursor-grab active:cursor-grabbing p-0.5 rounded touch-none"
                    title="Drag to reorder"
                  >
                    <GripVertical size={14} />
                  </div>

                  {/* Ivy Lee Sequence Pill (for top 6 active tasks) */}
                  {!todo.isCompleted && (
                    <span 
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 border ${
                        idx === 0 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                          : idx < 6
                          ? 'bg-[#2E7D5B]/20 text-[var(--accent-ink)] border-[var(--accent-primary)]/30 dark:border-[#39845A]/30'
                          : 'bg-slate-800 text-slate-500 border-slate-700'
                      }`}
                      title={idx === 0 ? 'Ivy Lee Focus #1 (Execute First)' : `Ivy Lee #${idx + 1}`}
                    >
                      #{idx + 1}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleComplete(todo.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      todo.isCompleted
                        ? 'bg-[#2E7D5B] dark:bg-[#39845A] border-[var(--accent-primary)] dark:border-[#39845A] text-white'
                        : 'border-slate-600 hover:border-slate-400 bg-transparent'
                    }`}
                    title={todo.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {todo.isCompleted && <Check size={11} className="stroke-[3]" />}
                  </button>

                  {editingId === todo.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => saveEdit(todo.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(todo.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      autoFocus
                      className="flex-1 bg-white dark:bg-[#1A222D] px-2.5 py-1 rounded border border-[var(--accent-primary)] dark:border-[#39845A] outline-none text-xs sm:text-sm text-slate-900 dark:text-white"
                    />
                  ) : (
                    <span 
                      onClick={() => startEdit(todo)}
                      className={`flex-1 truncate cursor-pointer transition-colors ${
                        todo.isCompleted 
                          ? 'line-through text-slate-400 dark:text-slate-500' 
                          : 'text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                      }`}
                      title="Click text to edit inline"
                    >
                      {todo.title}
                    </span>
                  )}
                </div>

                {/* Priority Badge, Blocker Pill & Delete button */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Blocker indicator toggle */}
                  <button
                    type="button"
                    onClick={() => toggleBlocker(todo.id)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer transition-all border flex items-center gap-1 ${
                      todo.isBlocker
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-transparent text-slate-600 border-transparent hover:text-slate-400 opacity-0 group-hover:opacity-100'
                    }`}
                    title="Click to toggle: Blocks team / dependency"
                  >
                    <Zap size={10} className={todo.isBlocker ? 'fill-current text-rose-400' : ''} />
                    <span>{todo.isBlocker ? 'BLOCKS TEAM' : '+ Blocker'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => cyclePriority(todo.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer transition-all border ${getPriorityBadgeClass(todo.priority)}`}
                    title={`ABCDE Priority: ${todo.priority || 'A'} (Click to cycle)`}
                  >
                    {todo.priority || 'A'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                    title="Delete task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      </div>
  );
};
