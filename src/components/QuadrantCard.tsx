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
  Sparkles
} from 'lucide-react';
import { useStore } from '../store';
import { soundEngine } from '../utils/soundEngine';
import { hapticSuccess } from '../utils/haptics';
import { QUADRANTS, PILLARS } from '../theme/tokens';
import type { QuadrantId, PillarId } from '../theme/tokens';
import type { Item } from '../types';
import { normalizePillarId } from '../utils/domainHelpers';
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
  const isDone = task.status === 'done';

  const style = { 
    transform: CSS.Transform.toString(transform), 
    transition, 
    opacity: isDragging ? 0.35 : (isDone ? 0.45 : 1) 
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
        
        {/* Meta Chips */}
        {(task.difficulty || task.estMinutes || task.deadline || (showPillarBadge && task.pillar)) && (
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">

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
  const trashItem = useStore(state => state.trashItem);
  const [now] = useState(() => Date.now());

  const { setNodeRef, isOver } = useDroppable({ id: quadrantId, data: { type: 'Quadrant', quadrantId } });
  const themeStyle = QUADRANT_STYLES[quadrantId] || QUADRANT_STYLES.do;

  const qTasks = items.filter(t => 
    t.type === 'task' && 
    !t.deletedAt && 
    !t.isArchived && 
    (activePillar === 'all' || (t.pillar && normalizePillarId(t.pillar) === normalizePillarId(activePillar))) && 
    t.quadrant === quadrantId
  );
  
  qTasks.sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;

    const diffMap: Record<string, number> = { 'Easy': 1, 'Medium': 2, 'Hard': 3 };
    const aDiff = diffMap[a.difficulty || 'Medium'] || 2;
    const bDiff = diffMap[b.difficulty || 'Medium'] || 2;
    if (aDiff !== bDiff) return aDiff - bDiff;

    const aMin = a.estMinutes || 30;
    const bMin = b.estMinutes || 30;
    if (aMin !== bMin) return aMin - bMin;

    if (a.deadline && b.deadline) return a.deadline - b.deadline;
    if (a.deadline) return -1;
    if (b.deadline) return 1;

    return 0;
  });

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
            {qTasks.map((task: Item) => (
              <SortableTaskItem 
                key={task.id} 
                task={task} 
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
