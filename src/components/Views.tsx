import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { PILLARS } from '../theme/tokens';
import { Check, Edit3, Trash2, ArrowUpCircle, Search, Clock, Calendar, Hash, AlertCircle, X, CheckSquare, ChevronDown, ChevronRight, GitBranch, Zap, Flame } from 'lucide-react';
import type { Item } from '../types';

import { filterAndSortTasks } from '../utils/filterSort';
import { buildQuadrantTaskTree, getHierarchyProgress } from '../utils/matrixHierarchy';

export const ListView = ({ onEditTask, onBackToMatrix }: { onEditTask: (item: Item) => void; onBackToMatrix?: () => void }) => {
  const items = useStore(state => state.items);
  const showPrivate = useStore(state => state.showPrivate);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);
  const updateItem = useStore(state => state.updateItem);
  const trashItem = useStore(state => state.trashItem);
  
  const [search, setSearch] = useState('');
  const [filterPillar, setFilterPillar] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterDeadline, setFilterDeadline] = useState<string>('all');
  const [frameworkFilter, setFrameworkFilter] = useState<'all' | 'two-min' | 'frog'>('all');
  const [sortOption, setSortOption] = useState<'easy-short' | 'hard-long' | 'deadline' | 'newest'>('newest');
  const [collapsedParents, setCollapsedParents] = useState<Record<string, boolean>>({});
  const [now] = useState(() => Date.now());

  const tasks = useMemo(() => items.filter(t => t.type === 'task' && !t.deletedAt && !t.isArchived && t.pillar && t.quadrant), [items]);

  const displayTasks = useMemo(() => {
    const filtered = filterAndSortTasks(
      tasks, 
      { search, pillar: filterPillar, status: filterStatus, difficulty: filterDifficulty, deadline: filterDeadline, showPrivate },
      sortOption
    );
    if (frameworkFilter === 'two-min') {
      return filtered.filter(t => typeof t.estMinutes === 'number' && t.estMinutes <= 5);
    }
    if (frameworkFilter === 'frog') {
      return filtered.filter(t => t.status !== 'done' && (t.difficulty === 'Hard' || t.priority === 'critical' || t.quadrant === 'do'));
    }
    return filtered;
  }, [tasks, search, filterPillar, filterStatus, filterDifficulty, filterDeadline, frameworkFilter, sortOption]);

  const taskTree = useMemo(() => buildQuadrantTaskTree(displayTasks), [displayTasks]);

  const toggleSubtaskDone = (parentTask: Item, subId: string) => {
    const nextSubs = (parentTask.subtasksList || []).map(s =>
      s.id === subId ? { ...s, done: !s.done } : s
    );
    void updateItem(parentTask.id, { subtasksList: nextSubs, updatedAt: Date.now() });
  };

  return (
    <div className="w-full px-1" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Search & Filters Toolbar */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "14px 16px", 
          display: "flex", 
          flexDirection: "column", 
          gap: 12,
          background: "var(--bg-surface)"
        }}
      >
        {/* Navigation breadcrumb back to Matrix */}
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            {onBackToMatrix && (
              <button
                type="button"
                onClick={onBackToMatrix}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <span>← Back to Matrix</span>
              </button>
            )}
            <span className="text-xs font-bold text-[var(--text-primary)] font-mono">
              List View ({displayTasks.length} tasks)
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--bg-surface-elevated)", padding: "7px 12px", borderRadius: 8, border: "1px solid var(--border-default)" }}>
          <Search size={15} color="var(--text-tertiary)" />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search tasks by title or body..." 
            style={{ flex: 1, background: "transparent", border: "none", color: "var(--text-primary)", outline: "none", fontSize: 13 }} 
          />
          {search && (
            <button onClick={() => setSearch('')} className="btn-ghost" style={{ padding: 2, color: "var(--text-tertiary)" }}>
              <X size={14} />
            </button>
          )}
        </div>
        
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select value={filterPillar} onChange={e => setFilterPillar(e.target.value)} className="ui-select">
            <option value="all">All Pillars</option>
            {PILLARS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="ui-select">
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="doing">Doing</option>
            <option value="waiting">Waiting</option>
            <option value="done">Done</option>
            <option value="dropped">Dropped</option>
          </select>
          <select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)} className="ui-select">
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select value={filterDeadline} onChange={e => setFilterDeadline(e.target.value)} className="ui-select">
            <option value="all">All Deadlines</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due Today</option>
            <option value="this-week">Due This Week</option>
            <option value="none">No Deadline</option>
          </select>
          <select value={sortOption} onChange={e => setSortOption(e.target.value as any)} className="ui-select" style={{ marginLeft: "auto", border: "1px solid var(--border-strong)" }}>
            <option value="newest">Sort: Newest</option>
            <option value="easy-short">Sort: Easy/Short First</option>
            <option value="hard-long">Sort: Hard/Long First</option>
            <option value="deadline">Sort: Deadline</option>
          </select>
        </div>

        {/* Interactive Framework Filters */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[var(--border-subtle)]">
          <span className="text-[11px] font-mono text-[var(--text-muted)] mr-1">Frameworks:</span>
          <button
            type="button"
            onClick={() => setFrameworkFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
              frameworkFilter === 'all'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent'
                : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Active
          </button>
          <button
            type="button"
            onClick={() => setFrameworkFilter(prev => prev === 'two-min' ? 'all' : 'two-min')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
              frameworkFilter === 'two-min'
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
                : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Zap size={11} />
            <span>2-Min Rule (≤ 5m)</span>
          </button>
          <button
            type="button"
            onClick={() => setFrameworkFilter(prev => prev === 'frog' ? 'all' : 'frog')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
              frameworkFilter === 'frog'
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
                : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Flame size={11} />
            <span>Eat That Frog (High Impact)</span>
          </button>
        </div>
      </div>

      {/* Hierarchical Task List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {taskTree.map(node => {
          const task = node.task;
          const pObj = PILLARS.find(p => p.id === task.pillar);
          const pillarColor = pObj?.color || "var(--accent-primary)";
          const isDone = task.status === 'done';
          const isOverdue = task.deadline && task.deadline < now && !isDone;
          const subtasks = task.subtasksList || [];
          const hasChildren = node.children.length > 0 || subtasks.length > 0;
          const isExpanded = !collapsedParents[task.id];
          const hierarchyProgress = getHierarchyProgress(node);

          return (
            <div key={task.id} className="flex flex-col gap-1">
            <div 
              className="glass-panel" 
              style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: 12, 
                padding: "10px 14px", 
                borderRadius: 10, 
                background: isDone ? "var(--bg-surface-elevated)" : "var(--bg-surface)" 
              }}
            >
              {/* Checkbox */}
              <button 
                onClick={() => toggleTaskStatus(task.id)} 
                aria-label="Toggle task"
                style={{ 
                  width: 18, 
                  height: 18, 
                  borderRadius: 5, 
                  border: `1.5px solid ${isDone ? pillarColor : "var(--border-strong)"}`, 
                  background: isDone ? pillarColor : "transparent", 
                  flexShrink: 0, 
                  cursor: "pointer", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center", 
                  transition: "all 0.15s ease",
                  padding: 0
                }}
              >
                {isDone && <Check size={11} color="#000" strokeWidth={3} />}
              </button>

              {/* Title & Metadata */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div 
                  style={{ 
                    fontSize: 14.5, 
                    fontWeight: isDone ? 400 : 550, 
                    color: isDone ? "var(--text-muted)" : "var(--text-primary)", 
                    textDecoration: isDone ? "line-through" : "none",
                    letterSpacing: "-0.01em",
                    lineHeight: 1.4
                  }}
                >
                  {task.title}
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
                  {hasChildren && (
                    <button
                      type="button"
                      onClick={() => setCollapsedParents(prev => ({ ...prev, [task.id]: !prev[task.id] }))}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] cursor-pointer"
                    >
                      {isExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                      <GitBranch size={10} />
                      <span>{hierarchyProgress.done}/{hierarchyProgress.total}</span>
                    </button>
                  )}
                  {task.pillar && (
                    <span className="ui-pill" style={{ color: pillarColor, borderColor: `${pillarColor}33`, fontSize: 11, fontWeight: 600 }}>
                      {task.pillar.toUpperCase()}
                    </span>
                  )}
                  {task.quadrant && (
                    <span className="ui-pill" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                      {task.quadrant.toUpperCase()}
                    </span>
                  )}
                  {task.difficulty && (
                    <span className="ui-pill" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                      {task.difficulty}
                    </span>
                  )}
                  {task.estMinutes && (
                    <span className="ui-pill" style={{ fontSize: 11, gap: 4, color: "var(--text-tertiary)" }}>
                      <Clock size={11} />
                      <span className="tabular-nums">{task.estMinutes}m</span>
                    </span>
                  )}
                  {task.deadline && (
                    <span 
                      className={`ui-pill ${isOverdue ? 'status-badge-danger' : ''}`}
                      style={{ 
                        fontSize: 11, 
                        fontWeight: isOverdue ? 600 : 500,
                        gap: 4, 
                        ...(isOverdue ? {} : { color: "var(--text-secondary)", borderColor: "var(--border-subtle)" })
                      }}
                    >
                      {isOverdue ? <AlertCircle size={11} /> : <Calendar size={11} />}
                      <span className="tabular-nums">
                        {isOverdue ? 'Overdue · ' : ''}
                        {new Date(task.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </span>
                  )}
                  {task.projectId && (
                    <span className="ui-pill" style={{ fontSize: 11, gap: 2, color: "var(--accent-ink)" }}>
                      <Hash size={10} />
                      <span>{task.projectId}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button 
                type="button"
                aria-label={`Edit ${task.title}`}
                onClick={() => onEditTask(task)} 
                className="btn-ghost" 
                style={{ padding: 6, minWidth: 32, minHeight: 32, borderRadius: 6, color: "var(--text-secondary)" }}
                title="Edit task"
              >
                <Edit3 size={14} aria-hidden="true" />
              </button>
              <button 
                type="button"
                aria-label={`Delete ${task.title}`}
                onClick={() => trashItem(task.id)} 
                className="btn-ghost hover:text-rose-500" 
                style={{ padding: 6, minWidth: 32, minHeight: 32, borderRadius: 6, color: "var(--text-secondary)" }}
                  title="Move to trash"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {hasChildren && isExpanded && (
              <div className="ml-6 pl-3 border-l-2 border-[var(--border-strong)] space-y-1.5 py-1">
                {node.children.map(child => {
                  const childDone = child.status === 'done';
                  return (
                    <div
                      key={child.id}
                      onClick={() => onEditTask(child)}
                      className="relative flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)]/75 hover:bg-[var(--bg-surface-hover)] text-xs cursor-pointer"
                    >
                      <span aria-hidden="true" className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[var(--border-strong)]" />
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskStatus(child.id);
                          }}
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border cursor-pointer ${
                            childDone ? 'bg-[var(--accent-primary)] border-transparent text-white' : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          }`}
                          aria-label={`Toggle child task ${child.title}`}
                        >
                          {childDone && <Check size={10} strokeWidth={3} />}
                        </button>
                        <span className={`truncate ${childDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)] font-medium'}`}>
                          {child.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trashItem(child.id);
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                        aria-label={`Trash child task ${child.title}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  );
                })}
                {subtasks.map(sub => (
                  <div
                    key={sub.id}
                    className="relative flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 text-xs"
                  >
                    <span aria-hidden="true" className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[var(--border-strong)]" />
                    <button
                      type="button"
                      onClick={() => toggleSubtaskDone(task, sub.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                          sub.done ? 'bg-[var(--accent-primary)] border-transparent text-white' : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {sub.done && <Check size={9} strokeWidth={3} />}
                      </span>
                      <span className={`truncate ${sub.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-secondary)] font-medium'}`}>
                        {sub.title}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
            </div>
          );
        })}

        {displayTasks.length === 0 && (
          <div className="p-12 text-center rounded-2xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] flex flex-col items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/[0.04] text-slate-400 dark:text-slate-500 flex items-center justify-center mb-1">
              <CheckSquare size={20} />
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">No tasks match criteria</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Adjust your search keywords, pillar filters, or status toggles to surface your tasks.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const TrashView = () => {
  const items = useStore(state => state.items);
  const restoreItem = useStore(state => state.restoreItem);
  const unarchiveItem = useStore(state => state.unarchiveItem);
  const hardDeleteItem = useStore(state => state.hardDeleteItem);

  const [tab, setTab] = useState<'trash' | 'archive'>('trash');

  const trashed = items.filter(t => t.deletedAt);
  const archived = items.filter(t => t.isArchived && !t.deletedAt);

  const handleEmptyTrash = async () => {
    if (!window.confirm(`Permanently delete all ${trashed.length} items from trash? This action cannot be undone.`)) return;
    for (const item of trashed) {
      await hardDeleteItem(item.id);
    }
  };

  return (
    <div className="w-full px-1" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Tab Switcher & Banner */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "14px 18px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          background: "var(--bg-surface)"
        }}
      >
        <div className="segmented-nav">
          <button 
            onClick={() => setTab('trash')} 
            className={`segmented-nav-btn ${tab === 'trash' ? 'active' : ''}`}
          >
            <span>Trash</span>
            <span className="tabular-nums" style={{ fontSize: 10, opacity: 0.7 }}>({trashed.length})</span>
          </button>
          <button 
            onClick={() => setTab('archive')} 
            className={`segmented-nav-btn ${tab === 'archive' ? 'active' : ''}`}
          >
            <span>Archive</span>
            <span className="tabular-nums" style={{ fontSize: 10, opacity: 0.7 }}>({archived.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {tab === 'trash' && trashed.length > 0 && (
            <button
              type="button"
              onClick={handleEmptyTrash}
              className="btn-danger flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer shadow-xs active:scale-95"
            >
              <Trash2 size={13} />
              <span>Empty Trash</span>
            </button>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-tertiary)" }}>
            <AlertCircle size={14} />
            <span>Trash items older than 30 days are automatically purged on launch.</span>
          </div>
        </div>
      </div>

      {/* Items list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {tab === 'trash' && trashed.map(item => (
          <div 
            key={item.id} 
            className="glass-panel" 
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: 12, 
              padding: "12px 16px", 
              background: "var(--bg-surface)" 
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, color: "var(--text-tertiary)", textDecoration: "line-through" }}>{item.title}</div>
              <div className="text-meta" style={{ fontSize: 11, marginTop: 4 }}>
                Deleted: {new Date(item.deletedAt!).toLocaleString()}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button 
                type="button"
                onClick={() => restoreItem(item.id)} 
                className="btn-secondary"
                style={{ fontSize: 12, padding: "6px 10px", gap: 4, color: "var(--status-success)", borderColor: "var(--status-success-border, rgba(16,185,129,0.35))" }}
              >
                <ArrowUpCircle size={13} />
                <span>Restore</span>
              </button>
              <button 
                type="button"
                onClick={() => hardDeleteItem(item.id)} 
                className="btn-danger"
                style={{ fontSize: 12, padding: "6px 10px", gap: 4 }}
              >
                <Trash2 size={13} />
                <span>Delete Forever</span>
              </button>
            </div>
          </div>
        ))}
        {tab === 'trash' && trashed.length === 0 && (
          <div className="p-10 sm:p-12 text-center rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-muted)] flex items-center justify-center mb-1">
              <Trash2 size={20} />
            </div>
            <h4 className="text-sm font-bold text-[var(--text-primary)]">Trash is pristine</h4>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm">
              Zero discarded tasks or drafts. Discarded items stay here safely until permanently purged.
            </p>
          </div>
        )}

        {tab === 'archive' && archived.map(item => (
          <div 
            key={item.id} 
            className="glass-panel" 
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: 12, 
              padding: "12px 16px", 
              background: "var(--bg-surface)" 
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, color: "var(--text-primary)" }}>{item.title}</div>
              <div className="text-meta" style={{ fontSize: 11, marginTop: 4 }}>Type: {item.type.toUpperCase()}</div>
            </div>
            <button 
              onClick={() => unarchiveItem(item.id)} 
              className="btn-secondary"
              style={{ fontSize: 12, padding: "5px 10px", gap: 4, color: "var(--accent-hover)", borderColor: "var(--accent-border)" }}
            >
              <ArrowUpCircle size={13} />
              <span>Unarchive</span>
            </button>
          </div>
        ))}
        {tab === 'archive' && archived.length === 0 && (
          <div className="p-12 text-center rounded-2xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] flex flex-col items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/[0.04] text-slate-400 dark:text-slate-500 flex items-center justify-center mb-1">
              <ArrowUpCircle size={20} />
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Archive is empty</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Tasks preserved for historical record without active priority will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
