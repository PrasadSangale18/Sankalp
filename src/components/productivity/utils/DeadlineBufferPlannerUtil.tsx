import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Check, 
  Download, 
  RotateCcw, 
  Sparkles, 
  Copy, 
  Maximize2, 
  Minimize2, 
  Target,
  ArrowUpRight
} from 'lucide-react';
import { useStore } from '../../../store';
import { useToast } from '../../common/toastContext';

export interface DeadlineTask {
  id: string;
  title: string;
  category: string;
  deadline: string; // ISO date string 'YYYY-MM-DD' or with time
  durationHours: number; // Estimated execution time in hours
  bufferPercent: number; // e.g. 25 for 25% safety buffer
  isTopThree?: boolean; // Daily Top 3 Priority lock (Abdul Majid Step 6)
  isCompleted?: boolean;
  blockedBy?: string; // Dependency task title or ID
  createdAt: number;
}

const STORAGE_KEY = 'sankalp_util_deadline_buffer_planner';

// Default realistic sample items from Abdul Majid's guide
const DEFAULT_TASKS: DeadlineTask[] = [
  {
    id: 'db-1',
    title: 'Client deliverable report & quarterly executive review',
    category: 'Client',
    deadline: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10), // in 3 days
    durationHours: 8,
    bufferPercent: 25,
    isTopThree: true,
    isCompleted: false,
    createdAt: Date.now() - 3000
  },
  {
    id: 'db-2',
    title: 'Finalize enterprise renewal proposal & pricing sheet',
    category: 'Sales',
    deadline: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10), // in 5 days
    durationHours: 6,
    bufferPercent: 25,
    isTopThree: true,
    isCompleted: false,
    createdAt: Date.now() - 2000
  },
  {
    id: 'db-3',
    title: 'Q3 engineering infrastructure budget update',
    category: 'Engineering',
    deadline: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10), // in 7 days
    durationHours: 4,
    bufferPercent: 30,
    isTopThree: false,
    isCompleted: false,
    createdAt: Date.now() - 1000
  }
];

export const calculateBackwardSchedule = (deadlineStr: string, durationHours: number, bufferPercent: number) => {
  const deadlineDate = new Date(deadlineStr).getTime();
  const safeDuration = Math.max(0.5, durationHours);
  const bufferedHours = safeDuration * (1 + bufferPercent / 100);
  const bufferedMs = bufferedHours * 3600000;
  const recommendedStartMs = deadlineDate - bufferedMs;
  const now = Date.now();
  const msUntilDeadline = deadlineDate - now;
  const msUntilRecommendedStart = recommendedStartMs - now;

  let status: 'safe' | 'start_now' | 'buffer_eroding' | 'overdue' = 'safe';
  if (msUntilDeadline < 0) {
    status = 'overdue';
  } else if (msUntilRecommendedStart < 0) {
    status = 'buffer_eroding';
  } else if (msUntilRecommendedStart < 86400000) { // within 24h of start
    status = 'start_now';
  } else {
    status = 'safe';
  }

  return {
    bufferedHours: Math.round(bufferedHours * 10) / 10,
    recommendedStartDate: new Date(recommendedStartMs).toISOString().slice(0, 10),
    daysUntilDeadline: Math.ceil(msUntilDeadline / 86400000),
    daysUntilStart: Math.ceil(msUntilRecommendedStart / 86400000),
    status
  };
};

export const DeadlineBufferPlannerUtil: React.FC = () => {
  const [tasks, setTasks] = useState<DeadlineTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  // UI state
  const [filterMode, setFilterMode] = useState<'all' | 'top3' | 'active' | 'urgent'>('all');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [bridgedIds, setBridgedIds] = useState<Record<string, boolean>>({});

  const { addItem } = useStore();
  const { addToast } = useToast();

  const handleBridgeToMatrix = async (task: DeadlineTask) => {
    try {
      const s = calculateBackwardSchedule(task.deadline, task.durationHours, task.bufferPercent);
      const isUrgent = task.isTopThree || s.status === 'start_now' || s.status === 'buffer_eroding' || s.status === 'overdue';
      const quadrant = isUrgent ? 'do' : 'decide';
      const categoryMap: Record<string, 'financial' | 'mental' | 'physical' | 'relational' | 'spiritual'> = {
        'Work': 'financial',
        'Client': 'financial',
        'Engineering': 'mental',
        'Sales': 'financial',
        'Personal': 'physical'
      };
      const pillar = categoryMap[task.category] || 'mental';
      const deadlineTimestamp = new Date(task.deadline).getTime();

      await addItem({
        title: task.title,
        type: 'task',
        quadrant,
        pillar,
        status: 'todo',
        deadline: isNaN(deadlineTimestamp) ? undefined : deadlineTimestamp,
        estMinutes: Math.round(s.bufferedHours * 60),
        tags: ['deadline-buffer', `buffer-${task.bufferPercent}%`, s.status],
        body: `Target Deadline: ${task.deadline} | Recommended Start: ${s.recommendedStartDate} | Estimated: ${task.durationHours}h (+${task.bufferPercent}% buffer = ${s.bufferedHours}h)${task.blockedBy ? ` | Blocked by: ${task.blockedBy}` : ''}`
      });
      setBridgedIds(prev => ({ ...prev, [task.id]: true }));
      addToast(
        'Bridged to Matrix',
        `Scheduled "${task.title}" to ${quadrant === 'do' ? 'Q1 Urgent' : 'Q2 Strategic'} (Due: ${task.deadline})`,
        'success'
      );
    } catch (err) {
      console.error('Failed to bridge deadline task:', err);
    }
  };

  // Form input state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [deadline, setDeadline] = useState<string>(() => {
    const d = new Date(Date.now() + 4 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [durationHours, setDurationHours] = useState<number>(4);
  const [bufferPercent, setBufferPercent] = useState<number>(25);
  const [isTopThree, setIsTopThree] = useState<boolean>(false);
  const [blockedBy, setBlockedBy] = useState('');

  const saveTasks = (newTasks: DeadlineTask[]) => {
    setTasks(newTasks);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim() || !deadline) return;

    const newTask: DeadlineTask = {
      id: `db-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      title: title.trim(),
      category: category.trim() || 'General',
      deadline,
      durationHours: Math.max(0.5, durationHours),
      bufferPercent,
      isTopThree,
      isCompleted: false,
      blockedBy: blockedBy.trim() || undefined,
      createdAt: Date.now()
    };

    saveTasks([newTask, ...tasks]);
    setTitle('');
    setBlockedBy('');
    setIsTopThree(false);
  };

  const toggleComplete = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const toggleTopThree = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, isTopThree: !t.isTopThree } : t));
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const resetDefaults = () => {
    if (window.confirm('Reset Deadline & Buffer Planner back to default sample tasks?')) {
      saveTasks(DEFAULT_TASKS);
    }
  };

  // Top 3 Count
  const topThreeCount = useMemo(() => {
    return tasks.filter(t => t.isTopThree && !t.isCompleted).length;
  }, [tasks]);

  // Filtered and Sorted Tasks
  const processedTasks = useMemo(() => {
    const list = tasks.map(t => {
      const schedule = calculateBackwardSchedule(t.deadline, t.durationHours, t.bufferPercent);
      return { ...t, schedule };
    });

    // Sorting: Incomplete first, then Top 3 first, then nearest recommended start date
    list.sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      if (a.isTopThree !== b.isTopThree) return a.isTopThree ? -1 : 1;
      return new Date(a.schedule.recommendedStartDate).getTime() - new Date(b.schedule.recommendedStartDate).getTime();
    });

    if (filterMode === 'top3') return list.filter(t => t.isTopThree);
    if (filterMode === 'active') return list.filter(t => !t.isCompleted);
    if (filterMode === 'urgent') return list.filter(t => !t.isCompleted && (t.schedule.status === 'start_now' || t.schedule.status === 'buffer_eroding'));
    return list;
  }, [tasks, filterMode]);

  // Telemetry counts
  const telemetry = useMemo(() => {
    const active = tasks.filter(t => !t.isCompleted);
    let startNowCount = 0;
    let bufferErodingCount = 0;
    let totalBufferedHours = 0;

    active.forEach(t => {
      const sched = calculateBackwardSchedule(t.deadline, t.durationHours, t.bufferPercent);
      totalBufferedHours += sched.bufferedHours;
      if (sched.status === 'start_now') startNowCount++;
      if (sched.status === 'buffer_eroding') bufferErodingCount++;
    });

    return {
      activeCount: active.length,
      startNowCount,
      bufferErodingCount,
      totalBufferedHours: Math.round(totalBufferedHours * 10) / 10
    };
  }, [tasks]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Title', 'Category', 'Deadline', 'Raw Duration (h)', 'Buffer %', 'Buffered Duration (h)', 'Must Start By', 'Top 3 Locked', 'Status', 'Completed'];
    const rows = tasks.map(t => {
      const s = calculateBackwardSchedule(t.deadline, t.durationHours, t.bufferPercent);
      return [
        `"${t.title.replace(/"/g, '""')}"`,
        `"${t.category}"`,
        t.deadline,
        t.durationHours,
        `${t.bufferPercent}%`,
        s.bufferedHours,
        s.recommendedStartDate,
        t.isTopThree ? 'Yes' : 'No',
        s.status,
        t.isCompleted ? 'Yes' : 'No'
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sankalp_Deadline_Buffer_Plan_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy Summary to clipboard
  const handleCopyPlan = () => {
    const topThree = tasks.filter(t => t.isTopThree && !t.isCompleted);
    const text = [
      `=== DAILY TOP 3 PRIORITIES (Abdul Majid Rule) ===`,
      topThree.length === 0 ? '  (No locked Top 3 tasks)' : topThree.map((t, idx) => {
        const s = calculateBackwardSchedule(t.deadline, t.durationHours, t.bufferPercent);
        return `  #${idx + 1} ${t.title} [Due: ${t.deadline} | Must Start By: ${s.recommendedStartDate} (+${t.bufferPercent}% buffer)]`;
      }).join('\n'),
      '',
      `=== ALL DEADLINE-SCHEDULED WORK ===`,
      tasks.filter(t => !t.isCompleted).map(t => {
        const s = calculateBackwardSchedule(t.deadline, t.durationHours, t.bufferPercent);
        return `• ${t.title} | Deadline: ${t.deadline} | Must Start: ${s.recommendedStartDate} | Status: ${s.status.toUpperCase()}`;
      }).join('\n')
    ].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2000);
    });
  };

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 text-[var(--text-primary)] ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[var(--bg-base)] overflow-y-auto max-w-none' : ''
    }`}>
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="ui-icon-accent p-2 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <span>Deadline & Buffer Planner</span>
                <span className="ui-badge-accent text-[10px] font-mono px-2 py-0.5 rounded">
                  WORK-BACKWARD ENGINE
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mt-0.5 font-medium">
                Abdul Majid Framework 4: Instead of sorting by due date, work backward from deadlines, inject a mandatory 20–30% safety buffer to defeat Parkinson’s Law, and lock in your Daily Top 3 Priorities.
              </p>
            </div>
          </div>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCopyPlan}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Copy Daily Top 3 and Schedule to clipboard"
          >
            {copiedNotification ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copiedNotification ? 'Copied' : 'Copy Plan'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export schedule to CSV"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            type="button"
            onClick={resetDefaults}
            className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Reset to default tasks"
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* 2. TELEMETRY STRIP & DAILY TOP 3 CAPACITY BANNER */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
          <span className="text-[10px] text-[var(--text-muted)] uppercase">Daily Top 3 Locked</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`text-base font-bold ${topThreeCount <= 3 ? 'text-[var(--accent-ink)]' : 'text-rose-400'}`}>
              {topThreeCount} / 3
            </span>
            <span className="text-[10px] text-slate-500">
              {topThreeCount <= 3 ? '(Focused)' : '(Overloaded)'}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
          <span className="text-[10px] text-[var(--text-muted)] uppercase">Must Start Today</span>
          <span className={`text-base font-bold mt-1 ${telemetry.startNowCount > 0 ? 'text-sky-400' : 'text-slate-300'}`}>
            {telemetry.startNowCount} Tasks
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
          <span className="text-[10px] text-[var(--text-muted)] uppercase">Buffer Eroding</span>
          <span className={`text-base font-bold mt-1 ${telemetry.bufferErodingCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {telemetry.bufferErodingCount} At Risk
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
          <span className="text-[10px] text-[var(--text-muted)] uppercase">Total Buffered Work</span>
          <span className="text-base font-bold mt-1 text-emerald-400">
            {telemetry.totalBufferedHours} hrs
          </span>
        </div>
      </div>

      {/* 3. TASK INTAKE CARD WITH BACKWARD BUFFER CALCULATOR */}
      <form onSubmit={handleAddTask} className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[var(--accent-ink)]" />
            <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono">
              Schedule Task Backward with Buffer Time
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <span>Buffer Principle:</span>
            <span className="text-[var(--accent-ink)] font-bold">20–30% unplanned delay defense</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              Deliverable Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q4 Executive Proposal, System Security Audit..."
              className="w-full bg-[var(--bg-base)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[var(--bg-base)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans cursor-pointer"
            >
              <option value="Work">🏢 Work</option>
              <option value="Client">🤝 Client</option>
              <option value="Engineering">⚡ Engineering</option>
              <option value="Sales">📈 Sales</option>
              <option value="Personal">🌱 Personal</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              Target Deadline
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-[var(--bg-base)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-mono cursor-pointer"
            />
          </div>
        </div>

        {/* Duration, Buffer & Dependency Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              <span>Estimated Duration</span>
              <span className="text-[var(--accent-ink)] font-bold">{durationHours} Hours</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="40"
              step="0.5"
              value={durationHours}
              onChange={(e) => setDurationHours(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent-primary)] cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              <span>Safety Buffer %</span>
              <span className="text-cyan-400 font-bold">+{bufferPercent}%</span>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              {[15, 20, 25, 30, 35].map(pct => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setBufferPercent(pct)}
                  className={`flex-1 py-1 rounded-lg text-[10px] font-mono cursor-pointer transition-colors ${
                    bufferPercent === pct
                      ? 'status-badge-info font-bold'
                      : 'bg-[var(--bg-base)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              Blocked By / Dependency
            </label>
            <input
              type="text"
              value={blockedBy}
              onChange={(e) => setBlockedBy(e.target.value)}
              placeholder="e.g. Design signoff, API spec..."
              className="w-full bg-[var(--bg-base)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans"
            />
          </div>
        </div>

        {/* Calculated Backward Plan Preview */}
        {deadline && (
          <div className="p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono">
            {(() => {
              const preview = calculateBackwardSchedule(deadline, durationHours, bufferPercent);
              return (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[var(--text-secondary)]">Work-Backward Plan:</span>
                    <span className="text-[var(--text-primary)] font-bold">
                      Must Start By: <span className="text-[var(--accent-ink)] underline">{preview.recommendedStartDate}</span>
                    </span>
                    <span className="text-slate-500">
                      (Total buffered effort: {preview.bufferedHours} hrs)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsTopThree(!isTopThree)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer border ${
                        isTopThree
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-[var(--accent-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Target size={11} />
                      <span>{isTopThree ? '★ Locked as Daily Top 3' : 'Lock as Daily Top 3'}</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="submit"
            disabled={!title.trim() || !deadline}
            className="sankalp-btn-primary px-5 py-2.5 rounded-xl disabled:opacity-40 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <Plus size={16} />
            <span>Add to Critical Path Schedule</span>
          </button>
        </div>
      </form>

      {/* 4. FILTER TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: `All Tasks (${tasks.length})` },
          { id: 'top3', label: `Daily Top 3 (${topThreeCount})` },
          { id: 'urgent', label: `Must Start Today (${telemetry.startNowCount + telemetry.bufferErodingCount})` },
          { id: 'active', label: `Incomplete (${telemetry.activeCount})` }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              filterMode === tab.id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                : 'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 5. SCHEDULED TASKS LIST */}
      <div className="space-y-3">
        {processedTasks.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs sm:text-sm text-[var(--text-muted)] font-mono">
            No tasks found in this view.
          </div>
        ) : (
          processedTasks.map(item => {
            const s = item.schedule;

            const statusBadges = {
              safe: { label: 'Safe Buffer', class: 'status-badge-success' },
              start_now: { label: 'Start Today', class: 'status-badge-info' },
              buffer_eroding: { label: 'Buffer Burning', class: 'status-badge-danger animate-pulse' },
              overdue: { label: 'Past Deadline', class: 'status-badge-danger' }
            };

            const badge = statusBadges[s.status];

            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl bg-[#141A22] border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${
                  item.isCompleted
                    ? 'opacity-50 border-[var(--border-default)]'
                    : item.isTopThree
                    ? 'border-[var(--border-focus)]/50 bg-[var(--accent-soft)]'
                    : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleComplete(item.id)}
                    className={`mt-1 w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      item.isCompleted
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-text)]'
                        : 'border-[var(--border-strong)] hover:border-[var(--border-focus)] bg-transparent'
                    }`}
                    title={item.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {item.isCompleted && <Check size={11} className="stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs sm:text-sm font-bold text-[var(--text-primary)] ${
                        item.isCompleted ? 'line-through text-[var(--text-muted)]' : ''
                      }`}>
                        {item.title}
                      </span>
                      {item.isTopThree && (
                        <span className="ui-badge-accent px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                          ★ Daily Top 3
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${badge.class}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--text-secondary)]">
                      <span>Deadline: <strong className="text-[var(--text-primary)]">{item.deadline}</strong> ({s.daysUntilDeadline}d left)</span>
                      <span>•</span>
                      <span>Must Start: <strong className="text-[var(--accent-ink)]">{s.recommendedStartDate}</strong></span>
                      <span>•</span>
                      <span>Effort: {item.durationHours}h (+{item.bufferPercent}% buffer → {s.bufferedHours}h)</span>
                      {item.blockedBy && (
                        <>
                          <span>•</span>
                          <span className="text-rose-400 font-semibold">Blocked by: {item.blockedBy}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action Controls */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleBridgeToMatrix(item)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer border flex items-center gap-1 ${
                      bridgedIds[item.id]
                        ? 'status-badge-success'
                        : 'sankalp-btn-soft hover:scale-105 active:scale-95'
                    }`}
                    title="Bridge scheduled task directly to Life OS Matrix"
                  >
                    {bridgedIds[item.id] ? (
                      <>
                        <Check size={11} className="stroke-[3]" />
                        <span>In Matrix</span>
                      </>
                    ) : (
                      <>
                        <ArrowUpRight size={11} strokeWidth={2.5} />
                        <span>+ Matrix</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleTopThree(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
                      item.isTopThree
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-base)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                    title="Toggle Daily Top 3 Priority lock"
                  >
                    {item.isTopThree ? 'Top 3 Active' : 'Set Top 3'}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteTask(item.id)}
                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--status-danger)] transition-colors cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    title="Delete task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
