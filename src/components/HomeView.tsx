import React, { useMemo, useState } from 'react';
import { Check, Circle, Clock, Plus, Sparkles, ArrowRight, Calendar } from 'lucide-react';
import type { AbcdePriority, TodoItem } from './productivity/utils/TodoListUtil';
import { useStore } from '../store';

const TODOS_STORAGE_KEY = 'sankalp_util_simple_todo';
const PLANNER_STORAGE_KEY = 'sankalp_util_daily_schedule';

const PRIORITY_RANK: Record<AbcdePriority, number> = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  E: 4,
};

export function loadHomeTodos(storage: Storage = window.localStorage): TodoItem[] {
  try {
    const raw = storage.getItem(TODOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHomeTodos(todos: TodoItem[], storage: Storage = window.localStorage): void {
  try {
    storage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // ignore quota errors
  }
}

export function rankTopThreeTodos(todos: TodoItem[]): TodoItem[] {
  return [...todos]
    .filter((t) => !t.isCompleted)
    .sort((a, b) => {
      const rankA = a.priority ? PRIORITY_RANK[a.priority] : 5;
      const rankB = b.priority ? PRIORITY_RANK[b.priority] : 5;
      if (rankA !== rankB) return rankA - rankB;
      return (a.createdAt || 0) - (b.createdAt || 0);
    })
    .slice(0, 3);
}

export function loadTodayPlannerBlocks(
  todayKey: string = new Date().toISOString().slice(0, 10),
  storage: Storage = window.localStorage,
): { slot: string; text: string }[] {
  try {
    const raw = storage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    const dayObj = parsed?.[todayKey];
    if (!dayObj || typeof dayObj !== 'object') return [];
    return Object.entries(dayObj)
      .map(([slot, val]) => ({
        slot,
        text: typeof val === 'string' ? val : String((val as { text?: string })?.text || ''),
      }))
      .filter((entry) => entry.text.trim().length > 0);
  } catch {
    return [];
  }
}

interface HomeViewProps {
  onNavigate?: (section: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const [todos, setTodos] = useState<TodoItem[]>(() => loadHomeTodos());
  const [captureText, setCaptureText] = useState('');
  const [capturePriority, setCapturePriority] = useState<AbcdePriority>('A');
  const storeItems = useStore((s) => s.items);

  const [todayKey] = useState(() => new Date().toISOString().slice(0, 10));
  const topThree = useMemo(() => rankTopThreeTodos(todos), [todos]);
  const completedCount = useMemo(() => todos.filter((t) => t.isCompleted).length, [todos]);
  const plannerBlocks = useMemo(() => loadTodayPlannerBlocks(todayKey), [todayKey]);

  const dueTodayStoreTasks = useMemo(() => {
    return storeItems.filter(
      (item) =>
        item.type === 'task' &&
        !item.deletedAt &&
        item.status !== 'done' &&
        typeof item.deadline === 'number' &&
        new Date(item.deadline).toISOString().slice(0, 10) === todayKey,
    );
  }, [storeItems, todayKey]);

  const handleCaptureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = captureText.trim();
    if (!trimmed) return;

    const nextTodo: TodoItem = {
      id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      isCompleted: false,
      priority: capturePriority,
      createdAt: Date.now(),
    };
    const updated = [nextTodo, ...todos];
    setTodos(updated);
    saveHomeTodos(updated);
    setCaptureText('');
  };

  const toggleTodo = (id: string) => {
    const updated = todos.map((t) =>
      t.id === id ? { ...t, isCompleted: !t.isCompleted } : t,
    );
    setTodos(updated);
    saveHomeTodos(updated);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-5 pb-24 sm:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[var(--accent-ink)] font-semibold">
            Today · {todayKey}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] mt-1">
            Capture anything. Focus on Top 3.
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Sankalp turns incoming thoughts into your Top 3 priorities for today.
          </p>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <span>Open Full Matrix</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Desktop / Top Quick Capture */}
      <form
        onSubmit={handleCaptureSubmit}
        className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 sm:p-4 shadow-[var(--shadow-sm)] flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={captureText}
          onChange={(e) => setCaptureText(e.target.value)}
          placeholder="Capture a task and press Enter..."
          aria-label="Quick capture task"
          data-testid="home-quick-capture-input"
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
        />
        <div className="flex items-center gap-2">
          <select
            aria-label="Priority tier"
            value={capturePriority}
            onChange={(e) => setCapturePriority(e.target.value as AbcdePriority)}
            className="px-3 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-xs font-mono font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <option value="A">A · Must</option>
            <option value="B">B · Should</option>
            <option value="C">C · Nice</option>
          </select>
          <button
            type="submit"
            data-testid="home-quick-capture-submit"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold cursor-pointer transition-colors"
          >
            <Plus size={15} />
            <span>Capture</span>
          </button>
        </div>
      </form>

      {/* Top 3 Today (ABCDE / Ivy Lee) */}
      <section
        aria-labelledby="home-top3-heading"
        className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[var(--accent-ink)]" />
            <h2 id="home-top3-heading" className="text-base font-bold text-[var(--text-primary)]">
              Top 3 Today
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {completedCount}/{todos.length} done
          </span>
        </div>

        {topThree.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-5 text-center text-sm text-[var(--text-secondary)]">
            No active priorities yet. Capture a task above to set your Top 3.
          </div>
        ) : (
          <ul className="space-y-2.5" data-testid="home-top3-list">
            {topThree.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(item.id)}
                  aria-label={`Complete ${item.title}`}
                  className="w-6 h-6 rounded-full border border-[var(--border-strong)] flex items-center justify-center text-[var(--accent-ink)] hover:bg-[var(--accent-bg)] shrink-0 cursor-pointer"
                >
                  {item.isCompleted ? <Check size={14} /> : <Circle size={14} />}
                </button>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-ink)] shrink-0">
                  #{idx + 1} · {item.priority || 'B'}
                </span>
                <span className="text-sm font-medium text-[var(--text-primary)] flex-1 min-w-0 truncate">
                  {item.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Today Strip: Daily Planner Blocks + Due Tasks */}
      <section
        aria-labelledby="home-today-heading"
        className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)]"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-[var(--accent-ink)]" />
            <h2 id="home-today-heading" className="text-base font-bold text-[var(--text-primary)]">
              Today&apos;s Schedule &amp; Due Items
            </h2>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="text-xs font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
            >
              Open Notes &amp; Tools →
            </button>
          )}
        </div>

        {plannerBlocks.length === 0 && dueTodayStoreTasks.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4 text-sm text-[var(--text-secondary)]">
            No time blocks or due tasks scheduled for {todayKey}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {plannerBlocks.map((block) => (
              <div
                key={block.slot}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
              >
                <Clock size={14} className="text-[var(--accent-ink)] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[var(--text-tertiary)]">{block.slot}</div>
                  <div className="text-sm font-medium text-[var(--text-primary)] truncate">{block.text}</div>
                </div>
              </div>
            ))}
            {dueTodayStoreTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
              >
                <Check size={14} className="text-[var(--status-warning-ink)] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[var(--text-tertiary)]">Due Today</div>
                  <div className="text-sm font-medium text-[var(--text-primary)] truncate">{task.title}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mobile Thumb-Reachable Bottom Capture Bar */}
      <form
        onSubmit={handleCaptureSubmit}
        className="sm:hidden fixed bottom-16 left-3 right-20 z-30 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-lg)] flex items-center gap-2"
      >
        <input
          type="text"
          value={captureText}
          onChange={(e) => setCaptureText(e.target.value)}
          placeholder="Quick capture..."
          aria-label="Mobile quick capture"
          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface-elevated)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add task"
          className="px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-bold shrink-0 cursor-pointer"
        >
          Add
        </button>
      </form>
    </div>
  );
};
