import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { X, Sparkles, Star, Brain, Download } from 'lucide-react';
import { QUADRANTS, PILLARS } from '../theme/tokens';
import { useStore } from '../store';
import type { Item, QuadrantId, PillarId, Difficulty, ItemType, TaskStatus, PriorityLevel } from '../types';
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

const PRIORITY_OPTIONS: { id: PriorityLevel; label: string; color: string }[] = [
  { id: 'critical', label: 'Critical', color: '#ef4444' },
  { id: 'high', label: 'High', color: '#818cf8' },
  { id: 'normal', label: 'Normal', color: 'var(--accent-primary)' },
  { id: 'low', label: 'Low', color: '#64748b' },
];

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
  const [type] = useState<ItemType>(initialTask?.type || initialType || 'task');
  const [quadrant, setQuadrant] = useState<QuadrantId>(initialTask?.quadrant || defaultQuadrant);
  const [pillar, setPillar] = useState<PillarId>(initialTask?.pillar || defaultPillar);
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status || 'todo');
  const [priority, setPriority] = useState<PriorityLevel>(initialTask?.priority || (initialTask?.isPriority ? 'high' : 'normal'));
  const [isPriority, setIsPriority] = useState<boolean>(initialTask?.isPriority || false);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialTask?.difficulty || 'Medium');
  const [estMinutes, setEstMinutes] = useState<string>(initialTask?.estMinutes?.toString() || '');
  const [deadline, setDeadline] = useState<string>(initialTask?.deadline ? new Date(initialTask.deadline).toISOString().split('T')[0] : '');
  const [projectId] = useState(initialTask?.projectId || initialProjectId || '');
  const [goalId] = useState(initialTask?.goalId || initialGoalId || '');
  
  const [body, setBody] = useState(initialTask?.body || '');
  const [tags] = useState<string[]>(initialTask?.tags || []);
  const [isPrivate] = useState(initialTask?.isPrivate || false);
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [showTaskPromptModal, setShowTaskPromptModal] = useState(false);

  const handleExportCurrentTask = () => {
    const mdContent = `# Task: ${title || 'Untitled'}\n- Type: ${type}\n- Pillar: ${pillar}\n- Quadrant: ${quadrant}\n- Priority: ${priority}\n- Estimated: ${estMinutes ? `${estMinutes}m` : 'None'}\n- Due: ${deadline || 'None'}\n\n## Description\n${body || 'No description provided.'}\n`;
    const dateStr = new Date().toISOString().split('T')[0];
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
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDeadline(d.toISOString().split('T')[0]);
  };

  const stateRef = useRef({ title, type, quadrant, pillar, status, priority, isPriority, difficulty, estMinutes, deadline, projectId, goalId, body, tags, isPrivate });
  useEffect(() => {
    stateRef.current = { title, type, quadrant, pillar, status, priority, isPriority, difficulty, estMinutes, deadline, projectId, goalId, body, tags, isPrivate };
  });

  const handleSave = useCallback(() => {
    const s = stateRef.current;
    if (!s.title.trim()) return;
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
      deadline: s.deadline && !isNaN(new Date(s.deadline).getTime()) ? new Date(s.deadline).getTime() : undefined,
      projectId: s.projectId.trim() || undefined,
      goalId: s.goalId.trim() || undefined,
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

  return (
    <div 
      onClick={onClose} 
      className="fixed inset-0 z-50 bg-black/60 dark:bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity"
      aria-label="Modal backdrop — click to close"
    >
      <div 
        onClick={e => e.stopPropagation()} 
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-t-3xl sm:rounded-2xl shadow-[var(--shadow-modal)] overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Mobile Grabber Handle */}
        <div className="w-12 h-1.5 rounded-full bg-[var(--border-default)] mx-auto mt-2.5 -mb-1 shrink-0 sm:hidden" />

        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between shrink-0 bg-[var(--bg-surface-elevated)]/60">
          <div className="flex items-center gap-2.5">
            <h3 id="task-modal-title" className="text-base font-bold text-[var(--text-primary)]">
              {isEdit ? 'Edit Task' : 'Quick Capture'}
            </h3>
            <span 
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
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
            className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        
        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Title Input */}
          <label htmlFor="task-title-input" className="sr-only">Task title</label>
          <input 
            id="task-title-input"
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSave()} 
            placeholder="What's on your mind? (Task, idea, milestone...)" 
            autoFocus 
            className="w-full px-4 py-3 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-base font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]/25 focus:border-[var(--border-focus)] transition-all"
          />

          {/* Task Status & Priority Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                Task Status
              </span>
              <button
                type="button"
                onClick={() => setIsPriority(!isPriority)}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isPriority 
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Star size={11} className={isPriority ? 'fill-amber-500 text-amber-500' : ''} />
                <span>{isPriority ? 'Top Priority' : 'Mark as Priority'}</span>
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)]">
              {STATUS_OPTIONS.map(st => {
                const isSel = status === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatus(st.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                      isSel 
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-2xs border border-[var(--border-default)]' 
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority Level Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                Priority Level
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                {priority === 'critical' ? 'Urgent blocker' : priority === 'high' ? 'High focus' : priority === 'low' ? 'Low / Backlog' : 'Normal execution'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {PRIORITY_OPTIONS.map(po => {
                const isSel = priority === po.id;
                return (
                  <button
                    key={po.id}
                    type="button"
                    onClick={() => {
                      setPriority(po.id);
                      if (po.id === 'critical' || po.id === 'high') {
                        setIsPriority(true);
                      }
                    }}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                      isSel
                        ? 'border-transparent text-white shadow-xs'
                        : 'border-[var(--border-default)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]'
                    }`}
                    style={{
                      backgroundColor: isSel ? po.color : undefined
                    }}
                  >
                    {po.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1st-Principles Breakdown & Export Trigger Buttons */}
          {title.trim().length > 0 && (
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => setShowBreakdownModal(true)}
                className="w-full py-2 px-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Brain size={14} className="text-purple-500" />
                <span>Break Down Task with 1st-Principles</span>
                <Sparkles size={12} className="text-purple-400" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportCurrentTask}
                  className="py-1.5 px-3 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Export task to Markdown"
                >
                  <Download size={13} className="ui-icon-accent" />
                  <span>Export Task</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTaskPromptModal(true)}
                  className="py-1.5 px-3 rounded-xl status-badge-info text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Export structured prompt for AI"
                >
                  <Sparkles size={13} />
                  <span>Prompt-Wise</span>
                </button>
              </div>
            </div>
          )}

          {/* Pillar & Eisenhower Quadrant in 2 Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-tertiary)] block mb-1.5">
                Pillar
              </label>
              <select 
                value={pillar} 
                onChange={e => setPillar(e.target.value as PillarId)} 
                className="w-full px-3 py-2 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)]"
              >
                {PILLARS.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-tertiary)] block mb-1.5">
                Eisenhower Quadrant
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {QUADRANTS.map(q => {
                  const isSelected = quadrant === q.id;
                  return (
                    <button 
                      key={q.id} 
                      type="button"
                      onClick={() => setQuadrant(q.id)} 
                      className={`py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all cursor-pointer text-center whitespace-nowrap ${
                        isSelected
                          ? 'shadow-2xs text-white'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                      style={{
                        backgroundColor: isSelected ? q.color : undefined,
                        borderColor: isSelected ? q.color : undefined
                      }}
                    >
                      {q.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Difficulty, Minutes, Deadline */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-tertiary)] block mb-1.5">
                Difficulty
              </label>
              <select 
                value={difficulty} 
                onChange={e => setDifficulty(e.target.value as Difficulty)} 
                className="w-full px-2.5 py-1.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)]"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-tertiary)] block mb-1.5">
                Est. Mins
              </label>
              <input 
                type="number" 
                placeholder="30" 
                value={estMinutes} 
                onChange={e => setEstMinutes(e.target.value)} 
                className="w-full px-2.5 py-1.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] text-center focus:outline-none focus:border-[var(--border-focus)]"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-tertiary)] block mb-1.5">
                Deadline
              </label>
              <input 
                type="date" 
                value={deadline} 
                onChange={e => setDeadline(e.target.value)} 
                className="w-full px-2.5 py-1.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)]"
              />
            </div>
          </div>

          {/* Quick Scheduling Presets */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <span className="text-[11px] font-mono text-[var(--text-muted)]">Quick set:</span>
            <button 
              type="button" 
              onClick={() => setQuickDeadline(0)} 
              className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] border border-[var(--border-subtle)] cursor-pointer transition-colors"
            >
              Today
            </button>
            <button 
              type="button" 
              onClick={() => setQuickDeadline(1)} 
              className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] border border-[var(--border-subtle)] cursor-pointer transition-colors"
            >
              Tomorrow
            </button>
            <button 
              type="button" 
              onClick={() => setQuickDeadline(7)} 
              className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] border border-[var(--border-subtle)] cursor-pointer transition-colors"
            >
              +7d 1 Wk
            </button>
            {deadline && (
              <button 
                type="button" 
                onClick={() => setQuickDeadline(null)} 
                className="px-2 py-0.5 rounded-md text-[11px] font-semibold text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] cursor-pointer transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          
          {/* Markdown Details / Body */}
          <div>
            <label className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-tertiary)] block mb-1.5">
              Notes & Details (Markdown / [[Wiki Link]])
            </label>
            <textarea 
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="Add context, checklists, or link other notes with [[Note Title]]..."
              rows={3}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-xs font-normal text-[var(--text-primary)] placeholder:text-[var(--text-muted)] resize-y focus:outline-none focus:border-[var(--border-focus)] transition-all leading-relaxed"
            />
          </div>
        </div>
        
        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] flex items-center justify-between gap-3 bg-[var(--bg-surface-elevated)]/60 shrink-0 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] sm:pb-3.5">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-all cursor-pointer flex items-center justify-center"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={handleSave} 
            className="px-5 py-2.5 min-h-[44px] rounded-xl sankalp-btn-primary text-xs font-bold flex items-center justify-center gap-2 shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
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
                  deadline: deadline ? new Date(deadline).getTime() : undefined,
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
