import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  Edit3, 
  Trash2, 
  GripVertical, 
  Plus, 
  Clock, 
  Calendar, 
  Radio,
  Flame,
  Sparkles,
  ChevronDown,
  ChevronRight,
  GitBranch
} from 'lucide-react';
import { useStore } from '../store';
import { soundEngine } from '../utils/soundEngine';
import { hapticSuccess } from '../utils/haptics';
import { QUADRANTS, PILLARS } from '../theme/tokens';
import type { QuadrantId, PillarId } from '../theme/tokens';
import type { Item } from '../types';
import { normalizePillarId } from '../utils/domainHelpers';
import { buildQuadrantTaskTree, getHierarchyProgress, type MatrixTaskNode } from '../utils/matrixHierarchy';
import { useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

interface QuadrantCardProps {
  quadrantId: QuadrantId;
  activePillar: PillarId | 'all';
  isMobile: boolean;
  onAddTaskClick: () => void;
  onEditTask: (task: Item) => void;
  onSelectPillar?: (pillar: PillarId | 'all') => void;
  onStartFocus?: (task: Item) => void;
  onBustResistance?: (task: Item) => void;
}

interface SortableTaskItemProps {
  task: Item;
  childTasks: Item[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleChildTask: (childId: string) => void;
  onEditChildTask: (childTask: Item) => void;
  onTrashChildTask: (childId: string) => void;
  onToggleSubtask: (subId: string) => void;
  onAddSubtask: (title: string) => void;
  qColor: string;
  now: number;
  onToggle: () => void;
  onTrash: () => void;
  onEdit: () => void;
  onSelectPillar?: (pillar: PillarId | 'all') => void;
  onStartFocus?: (task: Item) => void;
  onBustResistance?: (task: Item) => void;
  showPillarBadge?: boolean;
}

const QUADRANT_STYLES: Record<QuadrantId, {
  accent: string;
}> = {
  do: {
    accent: 'var(--status-success)',
  },
  decide: {
    accent: 'var(--status-info)',
  },
  delegate: {
    accent: 'var(--status-warning)',
  },
  delete: {
    accent: 'var(--status-danger)',
  }
};

const SortableTaskItem = ({ 
  task, 
  childTasks,
  isExpanded,
  onToggleExpand,
  onToggleChildTask,
  onEditChildTask,
  onTrashChildTask,
  onToggleSubtask,
  onAddSubtask,
  qColor, 
  now, 
  onToggle, 
  onTrash, 
  onEdit,
  onSelectPillar,
  onStartFocus,
  onBustResistance,
  showPillarBadge
}: SortableTaskItemProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: task.id, 
    data: { type: 'Task', task } 
  });
  
  const [hovered, setHovered] = useState(false);
  const [showXpFloat, setShowXpFloat] = useState(false);
  const [addingSubtask, setAddingSubtask] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const isDone = task.status === 'done';

  const subtasks = task.subtasksList || [];
  const hasChildren = childTasks.length > 0 || subtasks.length > 0;
  const hierarchyProgress = getHierarchyProgress({ task, children: childTasks });

  const style = { 
    transform: CSS.Transform.toString(transform), 
    transition, 
    opacity: isDragging ? 0.35 : (isDone ? 0.55 : 1) 
  };

  const isOverdue = task.deadline && task.deadline < now && !isDone;

  return (
    <motion.div
      ref={setNodeRef}
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      style={{ ...style }}
      className="flex flex-col"
    >
    <div
      className={`group/task relative flex items-start gap-2.5 p-3.5 rounded-2xl transition-all duration-200 cursor-pointer ${
        isDone 
          ? 'bg-[var(--bg-surface-elevated)]/55 border border-[var(--border-subtle)]' 
          : 'bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] hover:-translate-y-[1px]'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onEdit}
    >
      {/* Drag grip */}
      <div 
        {...attributes} 
        {...listeners} 
        onClick={(e) => e.stopPropagation()}
        className="cursor-grab text-[var(--text-muted)] hover:text-[var(--text-secondary)] mt-0.5 touch-none transition-colors"
        title="Drag to move between quadrants"
        aria-label="Drag handle"
      >
        <GripVertical size={13} strokeWidth={1.75} />
      </div>

      {/* Pill status circular checkbox with floating XP celebration */}
      <div className="relative flex items-center justify-center">
        <button 
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isDone) {
              setShowXpFloat(true);
              soundEngine.playTaskDone();
              hapticSuccess();
              setTimeout(() => setShowXpFloat(false), 1200);
            }
            onToggle();
          }} 
          aria-label={isDone ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`}
          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0 transition-all duration-200 cursor-pointer active:scale-90 ${
            isDone 
              ? 'border-transparent shadow-2xs' 
              : 'border-2 border-[var(--border-strong)] hover:border-[var(--accent-primary)] bg-[var(--bg-surface)]'
          }`}
          style={{
            backgroundColor: isDone ? qColor : undefined
          }}
        >
          {isDone && <Check size={10} color="#fff" strokeWidth={3} />}
        </button>

        {/* Floating Dopamine XP Particle */}
        <AnimatePresence>
          {showXpFloat && (
            <motion.span
              initial={{ opacity: 0, y: 0, scale: 0.7 }}
              animate={{ opacity: 1, y: -22, scale: 1 }}
              exit={{ opacity: 0, y: -34, scale: 0.8 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="absolute -top-3 left-0 z-30 px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-md pointer-events-none flex items-center gap-1 whitespace-nowrap"
            >
              <Sparkles size={9} />
              <span>+60 XP</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Title & Micro-Chips */}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <span 
          className={`text-[13px] leading-snug tracking-tight transition-all ${
            isDone 
              ? 'text-[var(--text-muted)] line-through font-normal' 
              : 'text-[var(--text-primary)] font-semibold'
          }`}
          style={{ wordBreak: 'break-word' }}
        >
          {task.title}
        </span>
        
        {/* Meta Chips & Parent Hierarchy Indicator */}
        {(hasChildren || task.difficulty || task.estMinutes || task.deadline || (showPillarBadge && task.pillar)) && (
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            {hasChildren && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExpand();
                }}
                aria-expanded={isExpanded}
                title={isExpanded ? 'Collapse nested child tasks' : 'Expand nested child tasks'}
                className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] cursor-pointer hover:bg-[var(--accent-bg-strong)] transition-colors"
              >
                {isExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                <GitBranch size={10} />
                <span>{hierarchyProgress.done}/{hierarchyProgress.total}</span>
              </button>
            )}

            {showPillarBadge && task.pillar && (
              <span 
                onClick={(e) => { e.stopPropagation(); onSelectPillar?.(task.pillar as PillarId); }}
                className="text-[9.5px] font-bold px-1.5 py-0.2 rounded capitalize cursor-pointer hover:scale-105 active:scale-95 transition-all"
                style={{
                  backgroundColor: `${PILLARS.find(p => p.id === task.pillar)?.color || 'var(--accent-primary)'}15`,
                  color: PILLARS.find(p => p.id === task.pillar)?.color || 'var(--accent-primary)',
                  border: `1px solid ${PILLARS.find(p => p.id === task.pillar)?.color || 'var(--accent-primary)'}35`
                }}
              >
                {task.pillar}
              </span>
            )}

            {task.difficulty && (
              <span 
                onClick={(e) => { e.stopPropagation(); onBustResistance?.(task); }}
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded border cursor-pointer hover:scale-105 active:scale-95 transition-all ${
                  task.difficulty === 'Hard' ? 'status-badge-danger' :
                  task.difficulty === 'Easy' ? 'status-badge-success' :
                  'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)]'
                }`}
              >
                {task.difficulty}
              </span>
            )}

            {task.estMinutes && (
              <span onClick={(e) => { e.stopPropagation(); onStartFocus?.(task); }}
                className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[var(--text-secondary)] px-1.5 py-0.5 rounded bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] tabular-nums cursor-pointer hover:bg-[var(--accent-bg)] hover:text-[var(--accent-ink)] hover:border-[var(--accent-border)] hover:scale-105 active:scale-95 transition-all"
                title={`Launch ${task.estMinutes}m Flow Session for this task`}>
                <Clock size={10} strokeWidth={1.75} className="opacity-70" />
                <span>{task.estMinutes}m</span>
              </span>
            )}

            {task.deadline && (
              <span 
                onClick={(e) => { e.stopPropagation(); onEdit(); }}
                className={`inline-flex items-center gap-1 text-[10.5px] font-mono px-1.5 py-0.5 rounded border tabular-nums cursor-pointer hover:scale-105 active:scale-95 transition-all ${
                  isOverdue 
                    ? 'status-badge-danger' 
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Calendar size={10} strokeWidth={1.75} />
                <span>{new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </span>
            )}

            
          </div>
        )}
      </div>

      {/* Action Buttons on Hover & Mobile */}
      <div 
        className={`flex items-center gap-1 transition-opacity ${
          hovered ? 'opacity-100' : 'opacity-80 sm:opacity-0 group-hover/task:opacity-100 group-focus-within/task:opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {onStartFocus && !isDone && (
          <button
            type="button"
            onClick={() => onStartFocus(task)}
            className="w-7 h-7 rounded-lg flex items-center justify-center ui-icon-accent hover:bg-[var(--accent-bg)] transition-colors cursor-pointer"
            title="Launch Flow Focus Cockpit"
            aria-label={`Start focus timer for ${task.title}`}
          >
            <Radio size={13} strokeWidth={2} />
          </button>
        )}
        {onBustResistance && !isDone && (
          <button
            type="button"
            onClick={() => onBustResistance(task)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-sky-500 hover:bg-sky-500/15 transition-colors cursor-pointer"
            title="Bust Procrastination / 2-Min Action"
            aria-label={`Break resistance for ${task.title}`}
          >
            <Flame size={13} fill="currentColor" strokeWidth={1.5} />
          </button>
        )}
        {!isDone && (
          <button
            type="button"
            onClick={() => setAddingSubtask((prev) => !prev)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--accent-ink)] hover:bg-[var(--accent-bg)] transition-colors cursor-pointer"
            title="Add child step"
            aria-label={`Add child step to ${task.title}`}
          >
            <Plus size={13} strokeWidth={2} />
          </button>
        )}
        <button
          type="button"
          onClick={onEdit}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          title="Edit Task"
          aria-label={`Edit ${task.title}`}
        >
          <Edit3 size={13} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={onTrash}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] transition-colors cursor-pointer"
          title="Trash Task"
          aria-label={`Move ${task.title} to trash`}
        >
          <Trash2 size={13} strokeWidth={1.75} />
        </button>
      </div>
    </div>

    {/* Hierarchical Child Tasks & Subtasks Tree Branch */}
    {((hasChildren && isExpanded) || addingSubtask) && (
      <div
        onClick={(e) => e.stopPropagation()}
        className="ml-5 pl-3 mt-1.5 mb-1 border-l-2 border-[var(--border-strong)] space-y-1.5"
      >
        {childTasks.map((child) => {
          const childDone = child.status === 'done';
          const childOverdue = child.deadline && child.deadline < now && !childDone;
          return (
            <div
              key={child.id}
              onClick={() => onEditChildTask(child)}
              className={`relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                childDone
                  ? 'bg-[var(--bg-surface-elevated)]/40 border-[var(--border-subtle)] opacity-60'
                  : 'bg-[var(--bg-surface-elevated)]/85 border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              {/* Horizontal tree connector tick */}
              <span
                aria-hidden="true"
                className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[var(--border-strong)]"
              />
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleChildTask(child.id);
                  }}
                  aria-label={childDone ? `Mark child ${child.title} incomplete` : `Mark child ${child.title} complete`}
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    childDone
                      ? 'border-transparent'
                      : 'border-2 border-[var(--border-strong)] hover:border-[var(--accent-primary)] bg-[var(--bg-surface)]'
                  }`}
                  style={{ backgroundColor: childDone ? qColor : undefined }}
                >
                  {childDone && <Check size={9} color="#fff" strokeWidth={3} />}
                </button>
                <span className={`truncate ${childDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)] font-medium'}`}>
                  {child.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {child.deadline && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${childOverdue ? 'text-rose-400 bg-rose-500/10' : 'text-[var(--text-muted)]'}`}>
                    {new Date(child.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTrashChildTask(child.id);
                  }}
                  className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                  aria-label={`Trash child ${child.title}`}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          );
        })}

        {subtasks.map((sub) => (
          <div
            key={sub.id}
            className={`relative flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-xs transition-colors ${
              sub.done
                ? 'bg-[var(--bg-surface-elevated)]/35 border-[var(--border-subtle)] opacity-60'
                : 'bg-[var(--bg-surface-elevated)]/70 border-[var(--border-subtle)] hover:border-[var(--border-default)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[var(--border-strong)]"
            />
            <button
              type="button"
              onClick={() => onToggleSubtask(sub.id)}
              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
            >
              <span
                className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 transition-colors ${
                  sub.done
                    ? 'border-transparent'
                    : 'border border-[var(--border-strong)] bg-[var(--bg-surface)]'
                }`}
                style={{ backgroundColor: sub.done ? qColor : undefined }}
              >
                {sub.done && <Check size={9} color="#fff" strokeWidth={3} />}
              </span>
              <span className={`truncate ${sub.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-secondary)] font-medium'}`}>
                {sub.title}
              </span>
            </button>
            {sub.estMinutes && (
              <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                {sub.estMinutes}m
              </span>
            )}
          </div>
        ))}

        {addingSubtask && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newSubtaskTitle.trim()) {
                onAddSubtask(newSubtaskTitle.trim());
                setNewSubtaskTitle('');
                setAddingSubtask(false);
              }
            }}
            className="relative flex items-center gap-1.5 pt-0.5"
          >
            <span
              aria-hidden="true"
              className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[var(--border-strong)]"
            />
            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="Add nested child step..."
              autoFocus
              className="flex-1 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-text)] text-[11px] font-semibold cursor-pointer"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingSubtask(false);
                setNewSubtaskTitle('');
              }}
              className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] text-[var(--text-muted)] text-[11px] border border-[var(--border-subtle)] cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}
      </div>
    )}
    </motion.div>
  );
};

export const QuadrantCard = ({ 
  quadrantId, 
  activePillar, 
  isMobile, 
  onAddTaskClick, 
  onEditTask,
  onSelectPillar,
  onStartFocus,
  onBustResistance
}: QuadrantCardProps) => {
  const q = QUADRANTS.find(x => x.id === quadrantId)!;
  const items = useStore(state => state.items);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);
  const updateItem = useStore(state => state.updateItem);
  const trashItem = useStore(state => state.trashItem);
  const [now] = useState(() => Date.now());
  const [collapsedParents, setCollapsedParents] = useState<Record<string, boolean>>({});

  const { setNodeRef, isOver } = useDroppable({ id: quadrantId, data: { type: 'Quadrant', quadrantId } });
  const themeStyle = QUADRANT_STYLES[quadrantId] || QUADRANT_STYLES.do;

  const qTasks = items.filter(t => 
    t.type === 'task' && 
    !t.deletedAt && 
    !t.isArchived && 
    (activePillar === 'all' || (t.pillar && normalizePillarId(t.pillar) === normalizePillarId(activePillar))) && 
    t.quadrant === quadrantId
  );

  const taskTree: MatrixTaskNode[] = buildQuadrantTaskTree(qTasks);

  const handleToggleExpand = (parentId: string) => {
    setCollapsedParents((prev) => ({
      ...prev,
      [parentId]: !prev[parentId],
    }));
  };

  const handleToggleSubtask = (parentTask: Item, subId: string) => {
    const nextSubs = (parentTask.subtasksList || []).map((s) =>
      s.id === subId ? { ...s, done: !s.done } : s
    );
    void updateItem(parentTask.id, { subtasksList: nextSubs, updatedAt: Date.now() });
  };

  const handleAddSubtask = (parentTask: Item, title: string) => {
    const nextSub = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      done: false,
    };
    const nextSubs = [...(parentTask.subtasksList || []), nextSub];
    setCollapsedParents((prev) => ({ ...prev, [parentTask.id]: false }));
    void updateItem(parentTask.id, { subtasksList: nextSubs, updatedAt: Date.now() });
  };

  const qDone = qTasks.filter(t => t.status === 'done').length;
  const percent = qTasks.length > 0 ? Math.round((qDone / qTasks.length) * 100) : 0;

  return (
    <div 
      ref={setNodeRef} 
      className={`group/quadrant relative flex flex-col arch-alcove rounded-[24px] bg-[var(--bg-surface)] border transition-all duration-300 overflow-hidden ${
        isOver 
          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-border)] shadow-[var(--shadow-lg)]' 
          : 'border-[var(--border-default)] shadow-[var(--shadow-sm)] hover:border-[var(--border-strong)]'
      }`}
      style={{ 
        height: isMobile ? 'auto' : '100%',
        minHeight: isMobile ? 320 : 360,
      }}
    >
      {/* Top Specular Micro-Highlight Line */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--border-strong)]/40 to-transparent pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65">
        <div className="flex items-center gap-2.5">
          {/* Crisp dot indicator */}
          <div 
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ 
              backgroundColor: themeStyle.accent,
            }} 
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
                {q.name}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-tertiary)] font-mono">
                {q.label}
              </span>
            </div>
            <div className="text-xs text-[var(--text-secondary)] tracking-tight mt-0.5">
              {q.hint}
            </div>
          </div>
        </div>

        {/* Counter Badge & Add Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddTaskClick}
            title="Click to add task to this quadrant"
            className="font-mono text-xs px-2.5 py-0.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] tabular-nums transition-all font-semibold shadow-2xs cursor-pointer hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {qTasks.length === 0 ? 'Empty' : `${qDone} done · ${qTasks.length}`}
          </button>
          <button 
            type="button"
            onClick={onAddTaskClick}
            className="w-7 h-7 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-bg)] border border-[var(--border-default)] hover:border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-ink)] transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
            title="Add task to this quadrant"
            aria-label={`Add task to ${q.name}`}
          >
            <Plus size={14} strokeWidth={2} />
          </button>
        </div>

        {/* Quadrant Progress Micro-Bar */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--border-subtle)] overflow-hidden">
          <div 
            className="h-full transition-all duration-500 ease-out" 
            style={{ 
              width: `${percent}%`, 
              backgroundColor: themeStyle.accent,
            }} 
          />
        </div>
      </div>

      {/* Task List / Drop Zone */}
      <div className="relative z-10 flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto">
        {qTasks.length === 0 ? (
          /* Interactive Tactile Dashed Drop Zone */
          <button 
            type="button"
            onClick={onAddTaskClick}
            className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl m-2 p-4 transition-all group cursor-pointer ${
              isOver 
                ? 'border-[var(--accent-primary)] bg-[var(--accent-bg)] scale-[1.01]' 
                : 'border-[var(--border-default)] hover:border-[var(--accent-border)] bg-[var(--bg-surface-elevated)]/40 hover:bg-[var(--accent-bg)]'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all mb-2 ${
              isOver
                ? 'bg-[var(--accent-bg-strong)] text-[var(--accent-ink)] scale-110'
                : 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] group-hover:scale-110'
            }`}>
              <Plus className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <p className={`text-xs font-medium ${isOver ? 'text-[var(--accent-ink)] font-semibold' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'}`}>
              {isOver ? 'Drop task here' : 'No active tasks'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] mt-0.5">
              {isOver ? `Move item to ${q.name}` : 'Click or drag items here'}
            </p>
          </button>
        ) : (
          <AnimatePresence>
            {taskTree.map(({ task, children }) => (
              <SortableTaskItem 
                key={task.id} 
                task={task} 
                childTasks={children}
                isExpanded={!collapsedParents[task.id]}
                onToggleExpand={() => handleToggleExpand(task.id)}
                onToggleChildTask={(childId) => toggleTaskStatus(childId)}
                onEditChildTask={(childTask) => onEditTask(childTask)}
                onTrashChildTask={(childId) => trashItem(childId)}
                onToggleSubtask={(subId) => handleToggleSubtask(task, subId)}
                onAddSubtask={(title) => handleAddSubtask(task, title)}
                qColor={themeStyle.accent}
                now={now}
                onToggle={() => toggleTaskStatus(task.id)}
                onTrash={() => trashItem(task.id)}
                onEdit={() => onEditTask(task)}
                onStartFocus={onStartFocus}
                onBustResistance={onBustResistance}
                showPillarBadge={activePillar === 'all'}
                onSelectPillar={onSelectPillar}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
