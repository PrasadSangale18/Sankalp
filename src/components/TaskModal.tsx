import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { X, Sparkles, Star, Brain, Download, Check, AlertCircle, Plus, GitBranch } from 'lucide-react';
import { QUADRANTS, PILLARS } from '../theme/tokens';
import { useStore } from '../store';
import type { AbcdeGrade, Item, QuadrantId, PillarId, Difficulty, ItemType, TaskStatus, PriorityLevel } from '../types';
import { triggerFileDownload } from '../utils/exportPrompt';

const TaskBreakdownModal = lazy(() => import('./TaskBreakdownModal').then(m => ({ default: m.TaskBreakdownModal })));
const PromptWiseModal = lazy(() => import('./PromptWiseModal').then(m => ({ default: m.PromptWiseModal })));

interface TaskModalProps {
  initialTask?: Item;
  initialType?: ItemType;
  initialProjectId?: string;
  initialGoalId?: string;
  defaultPillar: PillarId;
  defaultQuadrant: QuadrantId;
  defaultToInbox?: boolean;
  onSave: (data: Partial<Item>) => void;
  onClose: () => void;
  isMobile: boolean;
}

const STATUS_OPTIONS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: '#94a3b8' },
  { id: 'doing', label: 'Doing', color: 'var(--accent-primary)' },
  { id: 'waiting', label: 'Waiting', color: '#818cf8' },
  { id: 'done', label: 'Done', color: '#4CAF50' },
  { id: 'dropped', label: 'Dropped', color: '#ef4444' },
];

const PRIORITY_OPTIONS: { id: PriorityLevel; label: string; color: string; hint: string }[] = [
  { id: 'critical', label: 'Critical', color: '#ef4444', hint: 'Urgent blocker' },
  { id: 'high', label: 'High', color: '#818cf8', hint: 'High focus' },
  { id: 'normal', label: 'Normal', color: 'var(--accent-primary)', hint: 'Normal execution' },
  { id: 'low', label: 'Low', color: '#64748b', hint: 'Low / Backlog' },
];

function toLocalDateInputValue(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getLocalOffsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalDateInputValue(d);
}

export const TaskModal = ({
  initialTask,
  initialType,
  initialProjectId,
  initialGoalId,
  defaultPillar,
  defaultQuadrant,
  defaultToInbox: _defaultToInbox = false,
  onSave,
  onClose,
  isMobile: _isMobile
}: TaskModalProps) => {
  const isEdit = !!initialTask;
  const [title, setTitle] = useState(initialTask?.title || '');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [type] = useState<ItemType>(initialTask?.type || initialType || 'task');
  const [quadrant, setQuadrant] = useState<QuadrantId>(initialTask?.quadrant || defaultQuadrant);
  const [pillar, setPillar] = useState<PillarId>(initialTask?.pillar || defaultPillar);
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status || 'todo');
  const [priority, setPriority] = useState<PriorityLevel>(initialTask?.priority || (initialTask?.isPriority ? 'high' : 'normal'));
  const [isPriority, setIsPriority] = useState<boolean>(initialTask?.isPriority || false);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialTask?.difficulty || 'Medium');
  const [estMinutes, setEstMinutes] = useState<string>(initialTask?.estMinutes?.toString() || '');
  const [abcdeGrade, setAbcdeGrade] = useState<AbcdeGrade | undefined>(initialTask?.abcdeGrade);
  const [deadline, setDeadline] = useState<string>(
    initialTask?.deadline ? toLocalDateInputValue(new Date(initialTask.deadline)) : ''
  );
  const [projectId] = useState(initialTask?.projectId || initialProjectId || '');
  const [goalId] = useState(initialTask?.goalId || initialGoalId || '');
  const [parentId, setParentId] = useState(initialTask?.parentId || '');
  const [subtasksList, setSubtasksList] = useState<Array<{ id: string; title: string; done: boolean; estMinutes?: number }>>(
    initialTask?.subtasksList || []
  );
  const [newStepText, setNewStepText] = useState('');

  const [body, setBody] = useState(initialTask?.body || '');
  const [tags] = useState<string[]>(initialTask?.tags || []);
  const [isPrivate] = useState(initialTask?.isPrivate || false);
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [showTaskPromptModal, setShowTaskPromptModal] = useState(false);

  const items = useStore(state => state.items);
  const availableParentTasks = items.filter(
    i => i.type === 'task' && !i.deletedAt && !i.isArchived && i.id !== initialTask?.id
  );

  const titleInputRef = useRef<HTMLInputElement>(null);

  const handleExportCurrentTask = () => {
    const mdContent = `# Task: ${title || 'Untitled'}\n- Type: ${type}\n- Pillar: ${pillar}\n- Quadrant: ${quadrant}\n- Priority: ${priority}\n- Estimated: ${estMinutes ? `${estMinutes}m` : 'None'}\n- Due: ${deadline || 'None'}\n\n## Description\n${body || 'No description provided.'}\n`;
    const dateStr = toLocalDateInputValue(new Date());
    const slug = (title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'task').slice(0, 30);
    triggerFileDownload(mdContent, `${slug}-${dateStr}.md`, 'text/markdown');
  };

  const commitSubtasks = useStore(state => state.commitSubtasks);
  const undoSubtasks = useStore(state => state.undoSubtasks);

  const activePillarObj = PILLARS.find(p => p.id === pillar)! || PILLARS[0];

  const setQuickDeadline = (days: number | null) => {
    if (days === null) {
      setDeadline('');
      return;
    }
    setDeadline(getLocalOffsetDate(days));
  };

  const stateRef = useRef({ title, type, quadrant, pillar, status, priority, isPriority, difficulty, estMinutes, abcdeGrade, deadline, projectId, goalId, parentId, subtasksList, body, tags, isPrivate });
  useEffect(() => {
    stateRef.current = { title, type, quadrant, pillar, status, priority, isPriority, difficulty, estMinutes, abcdeGrade, deadline, projectId, goalId, parentId, subtasksList, body, tags, isPrivate };
  });

  const handleSave = useCallback(() => {
    const s = stateRef.current;
    if (!s.title.trim()) {
      setTitleError('Please enter a title to capture this item.');
      titleInputRef.current?.focus();
      return;
    }
    setTitleError(null);
    const computedIsPriority = s.isPriority || s.priority === 'critical' || s.priority === 'high';
    onSave({
      title: s.title.trim(),
      type: s.type,
      quadrant: s.type === 'task' ? s.quadrant : undefined,
      pillar: s.pillar,
      status: s.status,
      priority: s.priority,
      isPriority: computedIsPriority,
      difficulty: s.type === 'task' ? s.difficulty : undefined,
      estMinutes: s.estMinutes && !isNaN(parseInt(s.estMinutes, 10)) ? parseInt(s.estMinutes, 10) : undefined,
      abcdeGrade: s.type === 'task' ? s.abcdeGrade : undefined,
      deadline: s.deadline && !isNaN(new Date(`${s.deadline}T12:00:00`).getTime()) ? new Date(`${s.deadline}T12:00:00`).getTime() : undefined,
      projectId: s.projectId.trim() || undefined,
      goalId: s.goalId.trim() || undefined,
      parentId: s.parentId.trim() || undefined,
      subtasksList: s.subtasksList.length > 0 ? s.subtasksList : undefined,
      body: s.body.trim() || undefined,
      tags: s.tags,
      isPrivate: s.isPrivate
    });
  }, [onSave]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handleSave]);

  const todayVal = getLocalOffsetDate(0);
  const tomorrowVal = getLocalOffsetDate(1);
  const weekVal = getLocalOffsetDate(7);
  const activePriorityHint = PRIORITY_OPTIONS.find(p => p.id === priority)?.hint || 'Normal execution';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 dark:bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5 transition-opacity"
      aria-label="Modal backdrop — click to close"
    >
      <div
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-t-3xl sm:rounded-2xl shadow-[var(--shadow-modal)] overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Mobile Grabber Handle */}
        <div className="w-12 h-1.5 rounded-full bg-[var(--border-strong)] mx-auto mt-2.5 -mb-1 shrink-0 sm:hidden" />

        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between gap-3 shrink-0 bg-[var(--bg-surface-elevated)]/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <h3 id="task-modal-title" className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {isEdit ? 'Edit Task' : 'Quick Capture'}
            </h3>
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
              style={{
                color: activePillarObj.color,
                border: `1px solid ${activePillarObj.border}`,
                backgroundColor: activePillarObj.bg
              }}
            >
              {activePillarObj.name}
            </span>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-colors cursor-pointer flex items-center justify-center shrink-0"
          >
            <X size={17} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Primary Title Input */}
          <div className="space-y-1.5">
            <label htmlFor="task-title-input" className="sr-only">Task title</label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (titleError && e.target.value.trim()) setTitleError(null);
              }}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSave()}
              placeholder="What's on your mind? Add a task, idea, milestone..."
              autoFocus
              aria-invalid={Boolean(titleError)}
              className={`w-full px-4 py-3.5 bg-[var(--bg-surface-elevated)] border rounded-xl text-[15px] sm:text-base font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 transition-all ${
                titleError
                  ? 'border-rose-500 focus:ring-rose-500/25 focus:border-rose-500'
                  : 'border-[var(--border-default)] focus:ring-[var(--border-focus)]/25 focus:border-[var(--border-focus)]'
              }`}
            />
            {titleError && (
              <p role="alert" className="text-xs font-medium text-rose-500 flex items-center gap-1.5 pl-1">
                <AlertCircle size={13} />
                <span>{titleError}</span>
              </p>
            )}
          </div>

          {/* Section 1: Task Status & Priority Level */}
          <div className="p-4 rounded-2xl bg-[var(--bg-base)]/50 border border-[var(--border-subtle)] space-y-4">
            {/* Task Status */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                  Task Status
                </span>
                <button
                  type="button"
                  aria-pressed={isPriority}
                  onClick={() => setIsPriority(!isPriority)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    isPriority
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35 font-bold'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]'
                  }`}
                >
                  <Star size={12} className={isPriority ? 'fill-amber-500 text-amber-500' : ''} />
                  <span>{isPriority ? 'Top Priority' : 'Mark as Priority'}</span>
                </button>
              </div>
              <div
                role="group"
                aria-label="Task status"
                className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)]"
              >
                {STATUS_OPTIONS.map(st => {
                  const isSel = status === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setStatus(st.id)}
                      className={`h-9 px-2 rounded-lg text-xs font-semibold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isSel
                          ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-2xs border border-[var(--border-strong)] font-bold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]/60 border border-transparent'
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: st.color }}
                      />
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority Level */}
            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                  Priority Level
                </span>
                <span className="text-xs text-[var(--text-tertiary)]">
                  {activePriorityHint}
                </span>
              </div>
              <div role="group" aria-label="Priority level" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRIORITY_OPTIONS.map(po => {
                  const isSel = priority === po.id;
                  return (
                    <button
                      key={po.id}
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => {
                        setPriority(po.id);
                        if (po.id === 'critical' || po.id === 'high') {
                          setIsPriority(true);
                        }
                      }}
                      className={`h-9 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSel
                          ? 'border-transparent text-white shadow-xs font-bold'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                      style={{
                        backgroundColor: isSel ? po.color : undefined
                      }}
                    >
                      {isSel && <Check size={12} strokeWidth={2.8} className="shrink-0" />}
                      <span>{po.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 1st-Principles Breakdown & Export Trigger Buttons */}
          {title.trim().length > 0 && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowBreakdownModal(true)}
                className="w-full h-10 px-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Brain size={14} className="text-purple-500" />
                <span>Break Down Task with 1st-Principles</span>
                <Sparkles size={12} className="text-purple-400" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportCurrentTask}
                  className="h-9 px-3 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Export task to Markdown"
                >
                  <Download size={13} className="ui-icon-accent" />
                  <span>Export Task</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTaskPromptModal(true)}
                  className="h-9 px-3 rounded-xl status-badge-info text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Export structured prompt for AI"
                >
                  <Sparkles size={13} />
                  <span>Prompt-Wise</span>
                </button>
              </div>
            </div>
          )}

          {/* Section 2: Life Pillar & Eisenhower Quadrant */}
          <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-elevated)]/65 border border-[var(--border-subtle)] space-y-3.5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                  Life Pillar
                </span>
                <span className="text-xs text-[var(--text-tertiary)]">
                  {PILLARS.find(p => p.id === pillar)?.subtitle || 'Select domain'}
                </span>
              </div>
              <div role="group" aria-label="Life pillar" className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {PILLARS.map(p => {
                  const isSel = pillar === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setPillar(p.id)}
                      className={`h-9 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isSel
                          ? 'border-transparent text-white shadow-xs font-bold'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                      style={{
                        backgroundColor: isSel ? p.color : undefined
                      }}
                    >
                      {isSel ? (
                        <Check size={12} strokeWidth={2.8} className="shrink-0" />
                      ) : (
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                      )}
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] block">
                Eisenhower Quadrant
              </span>
              <div role="group" aria-label="Eisenhower quadrant" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {QUADRANTS.map(q => {
                  const isSelected = quadrant === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setQuadrant(q.id)}
                      className={`h-9 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isSelected
                          ? 'shadow-2xs text-white'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                      style={{
                        backgroundColor: isSelected ? q.color : undefined,
                        borderColor: isSelected ? q.color : undefined
                      }}
                    >
                      {isSelected && <Check size={12} strokeWidth={2.8} className="shrink-0" />}
                      <span>{q.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 3: Difficulty, Estimated Time & Deadline */}
          <div className="p-4 rounded-2xl bg-[var(--bg-base)]/50 border border-[var(--border-subtle)] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="task-difficulty-select" className="text-xs font-semibold text-[var(--text-secondary)] block">
                  Difficulty
                </label>
                <select
                  id="task-difficulty-select"
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value as Difficulty)}
                  className="w-full h-10 px-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]/25 focus:border-[var(--border-focus)]"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-est-minutes" className="text-xs font-semibold text-[var(--text-secondary)] block">
                  Time Takes (min)
                </label>
                <input
                  id="task-est-minutes"
                  type="number"
                  min={1}
                  placeholder="30"
                  value={estMinutes}
                  onChange={e => setEstMinutes(e.target.value)}
                  className="w-full h-10 px-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]/25 focus:border-[var(--border-focus)]"
                />
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {[
                    { label: '2min', value: '2' },
                    { label: '20min', value: '20' },
                    { label: '2hr', value: '120' },
                    { label: '2day', value: '2880' },
                  ].map(preset => {
                    const isActive = estMinutes === preset.value;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setEstMinutes(isActive ? '' : preset.value)}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all border ${
                          isActive
                            ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/40'
                            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-deadline-input" className="text-xs font-semibold text-[var(--text-secondary)] block">
                  Deadline
                </label>
                <input
                  id="task-deadline-input"
                  type="date"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full h-10 px-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]/25 focus:border-[var(--border-focus)]"
                />
              </div>
            </div>

            {/* Quick Scheduling Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-[var(--text-tertiary)] font-medium">Quick set:</span>
              {[
                { label: 'Today', days: 0, value: todayVal },
                { label: 'Tomorrow', days: 1, value: tomorrowVal },
                { label: '+7d / 1Wk', days: 7, value: weekVal },
              ].map(preset => {
                const isActive = deadline === preset.value;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setQuickDeadline(preset.days)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                        : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] border-[var(--border-default)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              {deadline && (
                <button
                  type="button"
                  onClick={() => setQuickDeadline(null)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* ABCDE Method */}
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  ABCDE Priority Method
                </span>
                {abcdeGrade && (
                  <button
                    type="button"
                    onClick={() => setAbcdeGrade(undefined)}
                    className="text-[11px] font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { grade: 'A' as AbcdeGrade, tag: 'Must do', desc: 'Essential tasks with severe consequences if not completed.' },
                  { grade: 'B' as AbcdeGrade, tag: 'Should do', desc: 'Important tasks with less severe consequences if not done.' },
                  { grade: 'C' as AbcdeGrade, tag: 'Nice to do', desc: 'Nice-to-do tasks with no real impact if left incomplete.' },
                  { grade: 'D' as AbcdeGrade, tag: 'Delegate', desc: 'Tasks that should be delegated to someone else.' },
                  { grade: 'E' as AbcdeGrade, tag: 'Eliminate', desc: 'Tasks that can be eliminated from your to-do list.' },
                ].map(opt => {
                  const selected = abcdeGrade === opt.grade;
                  return (
                    <button
                      key={opt.grade}
                      type="button"
                      title={`${opt.grade} Tasks: ${opt.desc}`}
                      onClick={() => setAbcdeGrade(selected ? undefined : opt.grade)}
                      className={`flex flex-col items-center justify-center py-2 px-1.5 rounded-xl border text-center transition-all ${
                        selected
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)] shadow-sm'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="text-sm font-bold leading-none">{opt.grade}</span>
                      <span className="text-[10px] font-medium mt-1 leading-tight opacity-85">{opt.tag}</span>
                    </button>
                  );
                })}
              </div>
              {abcdeGrade && (
                <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
                  {
                    {
                      A: 'A Tasks: Essential tasks with severe consequences if not completed. (Must do)',
                      B: 'B Tasks: Important tasks with less severe consequences if not done. (Should do)',
                      C: 'C Tasks: Nice-to-do tasks with no real impact if left incomplete. (Nice to do)',
                      D: 'D Tasks: Tasks that should be delegated to someone else. (Delegate)',
                      E: 'E Tasks: Tasks that can be eliminated from your to-do list. (Eliminate)',
                    }[abcdeGrade]
                  }
                </p>
              )}
            </div>
          </div>

          {/* Hierarchy & Nested Subtasks Section (Tasks only) */}
          {type === 'task' && (
            <div className="p-4 rounded-2xl bg-[var(--bg-base)]/50 border border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                  <GitBranch size={13} className="text-[var(--accent-ink)]" />
                  <span>Task Hierarchy &amp; Nested Steps</span>
                </span>
                {subtasksList.length > 0 && (
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {subtasksList.filter(s => s.done).length}/{subtasksList.length} done
                  </span>
                )}
              </div>

              {availableParentTasks.length > 0 && (
                <div className="space-y-1">
                  <label htmlFor="task-parent-select" className="text-[11px] font-medium text-[var(--text-tertiary)] block">
                    Parent Task (optional — nests under parent in Task Matrix)
                  </label>
                  <select
                    id="task-parent-select"
                    value={parentId}
                    onChange={e => setParentId(e.target.value)}
                    className="w-full h-9 px-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)]"
                  >
                    <option value="">None (Top-Level Task)</option>
                    {availableParentTasks.slice(0, 60).map(pt => (
                      <option key={pt.id} value={pt.id}>{pt.title}</option>
                    ))}
                  </select>
                </div>
              )}

              {subtasksList.length > 0 && (
                <div className="space-y-1.5">
                  {subtasksList.map(step => (
                    <div
                      key={step.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSubtasksList(prev =>
                            prev.map(s => (s.id === step.id ? { ...s, done: !s.done } : s))
                          )
                        }
                        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            step.done
                              ? 'bg-[var(--accent-primary)] border-transparent text-white'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]'
                          }`}
                        >
                          {step.done && <Check size={10} strokeWidth={3} />}
                        </span>
                        <span className={`truncate ${step.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)] font-medium'}`}>
                          {step.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubtasksList(prev => prev.filter(s => s.id !== step.id))}
                        className="text-[var(--text-muted)] hover:text-rose-500 p-0.5 cursor-pointer"
                        aria-label={`Remove step ${step.title}`}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newStepText}
                  onChange={e => setNewStepText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newStepText.trim()) {
                      e.preventDefault();
                      e.stopPropagation();
                      setSubtasksList(prev => [
                        ...prev,
                        { id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: newStepText.trim(), done: false },
                      ]);
                      setNewStepText('');
                    }
                  }}
                  placeholder="Add a nested step (press + or Enter)..."
                  className="flex-1 h-9 px-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--border-focus)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newStepText.trim()) return;
                    setSubtasksList(prev => [
                      ...prev,
                      { id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: newStepText.trim(), done: false },
                    ]);
                    setNewStepText('');
                  }}
                  className="h-9 px-3 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--border-default)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={13} />
                  <span>Step</span>
                </button>
              </div>
            </div>
          )}

          {/* Markdown Details / Body */}
          <div className="space-y-1.5">
            <label htmlFor="task-notes-textarea" className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] block">
              Notes &amp; Details <span className="font-normal text-[var(--text-tertiary)]">(Markdown / [[Wiki Link]])</span>
            </label>
            <textarea
              id="task-notes-textarea"
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="Add context, checklists, or link other notes with [[Note Title]]..."
              rows={3}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-xs sm:text-sm font-normal text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] resize-y focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]/25 focus:border-[var(--border-focus)] transition-all leading-relaxed"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] flex items-center justify-between gap-3 bg-[var(--bg-surface-elevated)]/60 shrink-0 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] sm:pb-3.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-all cursor-pointer flex items-center justify-center"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 min-h-[42px] rounded-xl sankalp-btn-primary text-xs font-bold flex items-center justify-center gap-2 shadow-xs hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{isEdit ? 'Save Changes' : 'Create Item'}</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/20 text-current font-mono text-[10px]">⌘↵</kbd>
          </button>
        </div>
      </div>

      {showBreakdownModal && (
        <Suspense fallback={null}>
          <TaskBreakdownModal
            task={{
              id: initialTask?.id,
              type: 'task',
              title: title.trim(),
              body: body.trim(),
              pillar,
              quadrant,
              estMinutes: estMinutes ? parseInt(estMinutes, 10) : undefined,
            }}
            isOpen={showBreakdownModal}
            onClose={() => setShowBreakdownModal(false)}
            onCommitSubtasks={async (subtasksToCommit, batchId) => {
              if (initialTask?.id) {
                await commitSubtasks(initialTask.id, subtasksToCommit, batchId);
              } else {
                const parentId = await useStore.getState().addItem({
                  title: title.trim(),
                  type: 'task',
                  quadrant: quadrant,
                  pillar: pillar,
                  status,
                  priority,
                  isPriority: isPriority || priority === 'critical' || priority === 'high',
                  difficulty,
                  estMinutes: estMinutes ? parseInt(estMinutes, 10) : undefined,
                  abcdeGrade,
                  deadline: deadline ? new Date(`${deadline}T12:00:00`).getTime() : undefined,
                  projectId: projectId.trim() || undefined,
                  goalId: goalId.trim() || undefined,
                  body: body.trim() || undefined,
                  tags,
                  isPrivate
                });
                await commitSubtasks(parentId, subtasksToCommit, batchId);
                onClose();
              }
            }}
            onUndoBatch={undoSubtasks}
          />
        </Suspense>
      )}

      {showTaskPromptModal && (
        <Suspense fallback={null}>
          <PromptWiseModal
            isOpen={showTaskPromptModal}
            onClose={() => setShowTaskPromptModal(false)}
            initialTask={{
              id: initialTask?.id || 'temp-task',
              type,
              title: title.trim(),
              body: body.trim(),
              pillar,
              quadrant,
              priority,
              status,
              createdAt: initialTask?.createdAt || 0,
              updatedAt: initialTask?.updatedAt || 0
            } as Item}
          />
        </Suspense>
      )}
    </div>
  );
};
