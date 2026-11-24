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
  Flame
} from 'lucide-react';
import { useStore } from '../store';
import { QUADRANTS, PILLARS } from '../theme/tokens';
import type { QuadrantId, PillarId } from '../theme/tokens';
import type { Item } from '../types';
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
  topBorder: string;
  headerBgLight: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  glow: string;
}> = {
  do: {
    accent: '#F43F5E', // Urgent Crimson / Rose
    topBorder: 'border-t-4 border-t-rose-500',
    headerBgLight: 'bg-rose-50/80 border-b border-rose-100',
    badgeBg: '#FFE4E6',
    badgeText: '#BE123C',
    badgeBorder: '#FECDD3',
    glow: 'rgba(244, 63, 94, 0.15)'
  },
  decide: {
    accent: '#4F46E5', // Strategic Precision Indigo
    topBorder: 'border-t-4 border-t-indigo-600 dark:border-t-indigo-500',
    headerBgLight: 'bg-indigo-50/80 border-b border-indigo-100',
    badgeBg: '#EEF2FF',
    badgeText: '#3730A3',
    badgeBorder: '#C7D2FE',
    glow: 'rgba(79, 70, 229, 0.15)'
  },
  delegate: {
    accent: '#0284C7', // Sky Blue / Cyan
    topBorder: 'border-t-4 border-t-sky-500',
    headerBgLight: 'bg-sky-50/80 border-b border-sky-100',
    badgeBg: '#E0F2FE',
    badgeText: '#0369A1',
    badgeBorder: '#BAE6FD',
    glow: 'rgba(2, 132, 199, 0.15)'
  },
  delete: {
    accent: '#64748B', // Muted Slate
    topBorder: 'border-t-4 border-t-slate-400 dark:border-t-slate-600',
    headerBgLight: 'bg-slate-50/80 border-b border-slate-100',
    badgeBg: '#F1F5F9',
    badgeText: '#475569',
    badgeBorder: '#E2E8F0',
    glow: 'rgba(100, 116, 139, 0.12)'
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
          ? 'bg-[#EAF2E8]/60 dark:bg-white/[0.02] border border-[#E1E8DF] dark:border-white/[0.04]' 
          : 'bg-white dark:bg-[#1E2530] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:bg-[#EAF2E8] dark:hover:bg-[#252E3B] hover:border-[#A3B89B] dark:hover:border-white/[0.22] hover:shadow-xs hover:-translate-y-[1px]'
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
        className="cursor-grab text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 mt-0.5 touch-none transition-colors"
        title="Drag to move between quadrants"
      >
        <GripVertical size={13} strokeWidth={1.75} />
      </div>

      {/* Pill status circular checkbox */}
      <button 
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }} 
        aria-label="Toggle task status"
        className={`w-4.5 h-4.5 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0 transition-all duration-200 ${
          isDone 
            ? 'border-transparent shadow-2xs' 
            : 'border-2 border-slate-300 dark:border-white/30 hover:border-indigo-500 dark:hover:border-white bg-white dark:bg-white/[0.03]'
        }`}
        style={{
          backgroundColor: isDone ? qColor : undefined
        }}
      >
        {isDone && <Check size={10} color="#fff" strokeWidth={3} />}
      </button>

      {/* Title & Micro-Chips */}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <span 
          className={`text-[13px] leading-snug tracking-tight transition-all ${
            isDone 
              ? 'text-slate-400 dark:text-slate-500 line-through font-normal' 
              : 'text-slate-900 dark:text-[#F8FAFC] font-semibold'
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
                  backgroundColor: `${PILLARS.find(p => p.id === task.pillar)?.color || '#4F46E5'}15`,
                  color: PILLARS.find(p => p.id === task.pillar)?.color || '#4F46E5',
                  border: `1px solid ${PILLARS.find(p => p.id === task.pillar)?.color || '#4F46E5'}35`
                }}
              >
                {task.pillar}
              </span>
            )}

            {task.difficulty && (
              <span 
                onClick={(e) => { e.stopPropagation(); onBustResistance?.(task); }}
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded border cursor-pointer hover:scale-105 active:scale-95 transition-all ${
                  task.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30' :
                  task.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' :
                  'bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.06]'
                }`}
              >
                {task.difficulty}
              </span>
            )}

            {task.estMinutes && (
              <span onClick={(e) => { e.stopPropagation(); onStartFocus?.(task); }}
                className="inline-flex items-center gap-1 text-[10.5px] font-mono text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.06] tabular-nums cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400 hover:scale-105 active:scale-95 transition-all"
                title={`Launch ${task.estMinutes}m Flow Session for this task`}>
                <Clock size={10} strokeWidth={1.75} className="text-slate-400" />
                <span>{task.estMinutes}m</span>
              </span>
            )}

            {task.deadline && (
              <span 
                onClick={(e) => { e.stopPropagation(); onEdit(); }}
                className={`inline-flex items-center gap-1 text-[10.5px] font-mono px-1.5 py-0.5 rounded border tabular-nums cursor-pointer hover:border-slate-400 hover:scale-105 active:scale-95 transition-all ${
                  isOverdue 
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40 shadow-[0_0_8px_rgba(244,63,94,0.25)]' 
                    : 'bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.06]'
                }`}
              >
                <Calendar size={10} strokeWidth={1.75} className={isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'} />
                <span>{new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </span>
            )}

            
          </div>
        )}
      </div>

      {/* Action Buttons on Hover & Mobile */}
      <div 
        className={`flex items-center gap-1 transition-opacity ${
          hovered ? 'opacity-100' : 'opacity-80 sm:opacity-0 group-hover/task:opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {onStartFocus && !isDone && (
          <button
            type="button"
            onClick={() => onStartFocus(task)}
            className="w-6 h-6 rounded-md flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
            title="Launch Flow Focus Cockpit"
          >
            <Radio size={12} strokeWidth={2} />
          </button>
        )}
        {onBustResistance && !isDone && (
          <button
            type="button"
            onClick={() => onBustResistance(task)}
            className="w-6 h-6 rounded-md flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 transition-colors"
            title="Bust Procrastination / 2-Min Action"
          >
            <Flame size={12} fill="currentColor" strokeWidth={1.5} />
          </button>
        )}
        <button
          type="button"
          onClick={onEdit}
          className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors"
          title="Edit Task"
        >
          <Edit3 size={12} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={onTrash}
          className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
          title="Trash Task"
        >
          <Trash2 size={12} strokeWidth={1.75} />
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
    (activePillar === 'all' || t.pillar === activePillar) && 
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
      className={`group/quadrant relative flex flex-col arch-alcove cove-lighting rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#131822] border transition-all duration-300 overflow-hidden ${
        isOver 
          ? 'border-indigo-500 ring-2 ring-indigo-500/30 shadow-lg' 
          : 'border-slate-200/80 dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)] hover:border-slate-300 dark:hover:border-white/[0.18]'
      }`}
      style={{ 
        height: isMobile ? 'auto' : '100%',
        minHeight: isMobile ? 320 : 360,
      }}
    >
      {/* Top Specular Micro-Highlight Line */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 dark:via-white/10 to-transparent pointer-events-none" />

      {/* Header */}
      <div className={`relative z-10 flex items-center justify-between px-5 py-4 dark:border-b dark:border-white/[0.06] dark:bg-white/[0.01] ${themeStyle.headerBgLight}`}>
        <div className="flex items-center gap-2.5">
          {/* Crisp dot indicator with luminous glow */}
          <div 
            className="w-2.5 h-2.5 rounded-full"
            style={{ 
              backgroundColor: themeStyle.accent,
              color: themeStyle.accent
            }} 
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                {q.name}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                {q.label}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tracking-tight mt-0.5">
              {q.hint}
            </div>
          </div>
        </div>

        {/* Counter Badge & Add Button */}
        <div className="flex items-center gap-2">
          <span 
            onClick={onAddTaskClick}
            title="Click to add task to this quadrant"
            className="font-mono text-xs px-2.5 py-0.5 rounded-full border tabular-nums transition-all font-bold shadow-2xs cursor-pointer hover:scale-105 active:scale-95"
            style={{
              backgroundColor: themeStyle.badgeBg,
              color: themeStyle.badgeText,
              borderColor: themeStyle.badgeBorder
            }}
          >
            {qTasks.length === 0 ? 'Empty' : `${qDone} done · ${qTasks.length}`}
          </span>
          <button 
            type="button"
            onClick={onAddTaskClick}
            className="w-7 h-7 rounded-full bg-white dark:bg-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center text-slate-700 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
            title="Add task to this quadrant"
          >
            <Plus size={14} strokeWidth={2} />
          </button>
        </div>

        {/* Quadrant Progress Micro-Bar */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-200 dark:bg-white/[0.04] overflow-hidden">
          <div 
            className="h-full transition-all duration-500 ease-out" 
            style={{ 
              width: `${percent}%`, 
              backgroundColor: themeStyle.accent,
              boxShadow: percent > 0 ? `0 0 8px ${themeStyle.accent}` : 'none'
            }} 
          />
        </div>
      </div>

      {/* Task List / Drop Zone */}
      <div className="relative z-10 flex-1 flex flex-col p-2.5 gap-2 overflow-y-auto">
        {qTasks.length === 0 ? (
          /* Interactive Tactile Dashed Drop Zone */
          <div 
            onClick={onAddTaskClick}
            className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl m-2 transition-all group cursor-pointer ${
              isOver 
                ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/20 scale-[1.01]' 
                : 'border-slate-200 dark:border-white/[0.06] hover:border-indigo-500/50 dark:hover:border-white/[0.15] bg-slate-50/50 dark:bg-white/[0.01] hover:bg-indigo-50/30 dark:hover:bg-white/[0.02]'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all mb-2 ${
              isOver
                ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 scale-110'
                : 'bg-slate-100 dark:bg-white/[0.04] text-slate-500 dark:text-slate-500 group-hover:scale-110'
            }`}>
              <Plus className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <p className={`text-xs font-medium ${isOver ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'}`}>
              {isOver ? 'Drop task here' : 'No active tasks'}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-600 group-hover:text-slate-500 mt-0.5">
              {isOver ? `Move item to ${q.name}` : 'Click or drag items here'}
            </p>
          </div>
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
