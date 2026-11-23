import React, { useState, useMemo } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useStore } from '../store';
import { QUADRANTS } from '../theme/tokens';
import type { PillarId } from '../theme/tokens';
import { QuadrantCard } from './QuadrantCard';
import { MetricCard } from './common/MetricCard';
import { selectDashboardTasks } from '../utils/selectors';
import type { Item } from '../types';
import { 
  CheckSquare, 
  Flame, 
  TrendingUp, 
  Target, 
  BookOpen,
  Sparkles,
  Play,
  Plus,
  CheckCircle2,
  ChevronRight,
  X,
  Timer,
  Grid3X3,
  Zap,
  ListOrdered,
  Clock,
  Calendar,
  Compass,
  Sliders,
  Boxes,
  Workflow,
  Hourglass,
  Brain,
  Layers,
  Search,
  Award,
  Activity,
  DollarSign,
  HeartHandshake
} from 'lucide-react';
import { HUB_TOOL_COUNT, PRODUCTIVITY_METHODS, type UtilityId } from './productivity/productivityMethodsData';
import { DimensionFilter } from './DimensionFilter';
import { Button } from './ui';

const FlowCockpitModal = React.lazy(() => import('./focus/FlowCockpitModal').then(m => ({ default: m.FlowCockpitModal })));
const ResistanceBusterModal = React.lazy(() => import('./productivity/ResistanceBusterModal').then(m => ({ default: m.ResistanceBusterModal })));
const SectionDirectoryModal = React.lazy(() => import('./common/SectionDirectoryModal').then(m => ({ default: m.SectionDirectoryModal })));

interface DashboardProps {
  activePillar: PillarId | 'all';
  onSelectPillar?: (pillar: PillarId | 'all') => void;
  isMobile: boolean;
  onAddTaskClick: (quadrantId: string) => void;
  onEditTask: (task: Item) => void;
  onNavigateToUtils?: (utilId?: UtilityId) => void;
  onOpenDailyBriefing?: () => void;
  onNavigateSection?: (section: string) => void;
  onViewChange?: (view: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  activePillar, 
  onSelectPillar,
  isMobile, 
  onAddTaskClick, 
  onEditTask,
  onNavigateToUtils,
  onOpenDailyBriefing: _onOpenDailyBriefing,
  onNavigateSection,
  onViewChange
}) => {
  const items = useStore(state => state.items);
  const PILLAR_CYCLE: (PillarId | 'all')[] = ['all', 'physical', 'mental', 'relational', 'spiritual', 'financial'];
  const handleCyclePillar = () => {
    if (!onSelectPillar) return;
    const currentIndex = PILLAR_CYCLE.indexOf(activePillar);
    const nextIndex = (currentIndex + 1) % PILLAR_CYCLE.length;
    onSelectPillar(PILLAR_CYCLE[nextIndex]);
  };

  const user = useStore(state => state.user);
  const updateItem = useStore(state => state.updateItem);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [flowTask, setFlowTask] = useState<Item | null>(null);
  const [showFlowCockpit, setShowFlowCockpit] = useState(false);
  const [resistanceTask, setResistanceTask] = useState<Item | null>(null);
  const [showResistanceBuster, setShowResistanceBuster] = useState(false);
  const [showPlaybook, setShowPlaybook] = useState(false);
  const [playbookCategory, setPlaybookCategory] = useState<string>('all');
  const [playbookSearch, setPlaybookSearch] = useState<string>('');
  const [dashboardTab, setDashboardTab] = useState<'matrix' | 'life-overview'>('matrix');
  const [showDoNothingModal, setShowDoNothingModal] = useState<boolean>(false);
  const [showSectionDirectory, setShowSectionDirectory] = useState(false);

  const renderMethodIcon = (iconName: string) => {
    switch (iconName) {
      case 'timer': return <Timer size={15} className="text-rose-500" />;
      case 'grid': return <Grid3X3 size={15} className="text-emerald-500" />;
      case 'target': return <Target size={15} className="text-amber-500" />;
      case 'zap': return <Zap size={15} className="text-amber-400" />;
      case 'list': return <ListOrdered size={15} className="text-indigo-500" />;
      case 'clock': return <Clock size={15} className="text-sky-500" />;
      case 'calendar': return <Calendar size={15} className="text-cyan-500" />;
      case 'check': return <CheckCircle2 size={15} className="text-emerald-500" />;
      case 'compass': return <Compass size={15} className="text-teal-500" />;
      case 'sliders': return <Sliders size={15} className="text-purple-500" />;
      case 'boxes': return <Boxes size={15} className="text-blue-500" />;
      case 'flame': return <Flame size={15} className="text-emerald-500" />;
      case 'workflow': return <Workflow size={15} className="text-indigo-500" />;
      case 'trending': return <TrendingUp size={15} className="text-amber-500" />;
      case 'hourglass': return <Hourglass size={15} className="text-purple-500" />;
      case 'brain': return <Brain size={15} className="text-cyan-500" />;
      default: return <Sparkles size={15} className="text-[#2E7D5B]" />;
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const qTasks = selectDashboardTasks(items, activePillar, true);
  const activeTask = useMemo(() => items.find(i => i.id === activeId), [activeId, items]);

  // Brian Tracy's "Eat That Frog" - Most Important Task (MIT) from Suhail & Upwork
  const q1Tasks = useMemo(() => {
    return qTasks.filter(t => t.quadrant === 'do' && t.status !== 'done' && t.status !== 'dropped');
  }, [qTasks]);
  const morningFrog = q1Tasks[0] || null;

  // First Principles: The Single Most Important Action RIGHT NOW
  const theMainThing = useMemo(() => {
    if (morningFrog) return morningFrog;
    const q2Task = qTasks.find(t => t.quadrant === 'decide' && t.status !== 'done' && t.status !== 'dropped');
    if (q2Task) return q2Task;
    return qTasks.find(t => t.status !== 'done' && t.status !== 'dropped') || null;
  }, [morningFrog, qTasks]);

  const [currentTimestamp] = useState(() => Date.now());

  // Real-time productivity telemetry
  const stats = useMemo(() => {
    const activeTasks = items.filter(i => (i.type === 'task' || !i.type) && !i.deletedAt && !i.isArchived);
    const totalActive = activeTasks.filter(i => i.status !== 'done' && i.status !== 'dropped').length;
    const q1DoTasks = activeTasks.filter(i => i.quadrant === 'do' && i.status !== 'done' && i.status !== 'dropped').length;
    
    // Items completed in last 7 days
    const weekAgo = currentTimestamp - 7 * 24 * 60 * 60 * 1000;
    const doneThisWeek = items.filter(i => 
      (i.type === 'task' || !i.type) && 
      !i.deletedAt && 
      i.status === 'done' && 
      (i.updatedAt || 0) >= weekAgo
    ).length;
    
    // Pillar tasks count
    const pillarActive = activeTasks.filter(i => 
      (activePillar === 'all' || i.pillar === activePillar) && 
      i.status !== 'done' && 
      i.status !== 'dropped'
    ).length;
    
    const completionRate = totalActive + doneThisWeek > 0 
      ? Math.round((doneThisWeek / (totalActive + doneThisWeek)) * 100) 
      : 0;

    const pillarShare = totalActive > 0
      ? Math.round((pillarActive / totalActive) * 100)
      : 0;

    const q1CapPercent = Math.min(100, Math.round((q1DoTasks / 7) * 100));
    const velocityRate = Math.min(100, Math.round((doneThisWeek / Math.max(1, totalActive + doneThisWeek)) * 100));

    return {
      totalActive,
      q1DoTasks,
      doneThisWeek,
      pillarActive,
      completionRate,
      completionRateStr: `${completionRate}%`,
      pillarShare,
      q1CapPercent,
      velocityRate
    };
  }, [items, activePillar, currentTimestamp]);

  // Life Progression Metrics (100% Real Underlying Data from Store)
  const lifeProgression = useMemo(() => {
    const nonDeleted = items.filter(i => !i.deletedAt && !i.isArchived);
    const completedTasks = nonDeleted.filter(i => (i.type === 'task' || !i.type) && i.status === 'done');
    const totalCompleted = completedTasks.length;

    // Notes & Second Brain
    const notes = nonDeleted.filter(i => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea');
    const recentNotes = [...notes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 3);

    // Habits & Streaks
    const habits = nonDeleted.filter(i => i.type === 'habit' || i.habitStreak !== undefined);
    const maxHabitStreak = habits.reduce((max, h) => Math.max(max, h.habitStreak || 0), 0);

    // 5 Life Pillars Real Workload
    const calcPillar = (pillarId: PillarId) => {
      const pTasks = nonDeleted.filter(i => i.pillar === pillarId);
      const active = pTasks.filter(t => t.status !== 'done' && t.status !== 'dropped').length;
      const done = pTasks.filter(t => t.status === 'done').length;
      const total = active + done;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return { active, done, total, pct };
    };

    const physical = calcPillar('physical');
    const mental = calcPillar('mental');
    const relational = calcPillar('relational');
    const spiritual = calcPillar('spiritual');
    const financial = calcPillar('financial');

    // Gamified Level & Character Progress
    const lifeLevel = Math.max(1, Math.floor(totalCompleted / 4) + 1);
    const levelTitle = lifeLevel >= 15 ? 'Grandmaster Sovereign' : lifeLevel >= 10 ? 'Sovereign Architect' : lifeLevel >= 5 ? 'Disciplined Strategist' : 'Initiate of Will';
    const totalXP = (totalCompleted * 60) + (notes.length * 35) + (maxHabitStreak * 25);
    const xpBaseForCurrent = (lifeLevel - 1) * 240;
    const xpInLevel = Math.max(0, totalXP - xpBaseForCurrent);
    const xpNeededInLevel = 240;
    const xpProgress = Math.min(100, Math.round((xpInLevel / xpNeededInLevel) * 100));

    return {
      totalCompleted,
      lifeLevel,
      levelTitle,
      totalXP,
      xpProgress,
      xpInLevel,
      xpNeededInLevel,
      notesCount: notes.length,
      recentNotes,
      habitsCount: habits.length,
      maxHabitStreak,
      physical,
      mental,
      relational,
      spiritual,
      financial
    };
  }, [items]);

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (_event: any) => {};

  const handleDragEnd = (event: any) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeItem = items.find(i => i.id === active.id);
    if (!activeItem) return;

    let targetQuadrant: any = undefined;
    if (QUADRANTS.some(q => q.id === over.id)) {
      targetQuadrant = over.id;
    } else if (over.data?.current?.type === 'Quadrant') {
      targetQuadrant = over.data.current.quadrantId;
    } else {
      const overItem = items.find(i => i.id === over.id);
      if (overItem) {
        targetQuadrant = overItem.quadrant;
      }
    }

    if (targetQuadrant && activeItem.quadrant !== targetQuadrant) {
      updateItem(activeItem.id, { quadrant: targetQuadrant });
    }
  };

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCorners} 
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="w-full py-1 flex flex-col gap-5">
        {/* Executive Hero Greeting — Sankalp Life OS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1 pb-1">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-sans">
              Hello, {user?.name || 'Prasad Sangale'}.
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed font-medium">
              Sankalp Life OS is online. Continuously calibrating 5 Life Pillars (Physical, Mental, Relational, Spiritual, Financial) with automated cognitive load balancing, Eisenhower matrix execution, and circadian flow telemetry.
            </p>
          </div>

          {/* Primary Action Button (Matching Prahari's "Generate AI Toolbox Talk") */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
            {morningFrog ? (
              <button
                type="button"
                onClick={() => {
                  setFlowTask(morningFrog);
                  setShowFlowCockpit(true);
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#2E7D5B] to-[#1E563E] hover:from-[#246348] hover:to-[#174431] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-[0_4px_20px_rgba(46,125,91,0.25)] hover:shadow-[0_6px_24px_rgba(46,125,91,0.35)] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer border border-[#4CAF50]/30"
                title="Launch Flow Cockpit Deep Work Session"
              >
                <Zap size={15} className="fill-current text-emerald-200" />
                <span>Launch Flow Session</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const urgentTask = qTasks.find(t => t.quadrant === 'do' && t.status !== 'done' && !t.completedAt);
                  if (urgentTask) setFlowTask(urgentTask);
                  setShowFlowCockpit(true);
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#2E7D5B] to-[#1E563E] hover:from-[#246348] hover:to-[#174431] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-[0_4px_20px_rgba(46,125,91,0.25)] hover:shadow-[0_6px_24px_rgba(46,125,91,0.35)] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer border border-[#4CAF50]/30"
                title="Start Focused Work Sprint"
              >
                <Zap size={15} className="fill-current text-emerald-200" />
                <span>Start Focus Session</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onAddTaskClick('do')}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-white dark:bg-[#161B22] hover:bg-slate-50 dark:hover:bg-[#20262e] text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border border-slate-200/80 dark:border-white/[0.08] shadow-xs hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
              title="Add task directly to Q1 Do First"
            >
              <Plus size={15} strokeWidth={2.5} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Add Task</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSectionDirectory(true)}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[#2E7D5B]/10 hover:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border border-[#2E7D5B]/30 shadow-xs hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
              title="Section Intelligence: Know every section, capability, and purpose before entering"
            >
              <Compass size={15} strokeWidth={2.5} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Section Intelligence</span>
            </button>
          </div>
        </div>

        {/* 🎯 THE MAIN THING (First Principles of Action: Single Focal Point Right Now) */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-[#181F19]/60 border border-emerald-500/30 dark:border-emerald-500/40 shadow-xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs">
                  <Zap size={11} className="fill-current" />
                  The Main Thing • Right Now
                </span>
                {theMainThing && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20 capitalize">
                    {theMainThing.pillar} • {theMainThing.quadrant === 'do' ? 'Q1 Urgent' : 'Q2 Strategic'}
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                {theMainThing ? theMainThing.title : "All Critical Priorities Cleared! Zero Fires Pending."}
              </h2>

              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                {theMainThing
                  ? "Brain energy economics: Do not multitask. Execute this single objective to build unstoppable execution momentum."
                  : "Queue is clear. Dedicate this block to high-leverage Q2 strategic projects or restorative recovery."}
              </p>
            </div>

            {/* Instant Execution Triggers */}
            {theMainThing && (
              <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => {
                    setResistanceTask(theMainThing);
                    setShowResistanceBuster(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#202A21] hover:bg-slate-100 dark:hover:bg-[#283529] text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-1.5 shadow-2xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  title="Lower caloric resistance: Deconstruct into a 2-minute starter"
                >
                  <Zap size={13} className="text-emerald-500" />
                  <span>Micro-Start (2m)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFlowTask(theMainThing);
                    setShowFlowCockpit(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#2E7D5B]/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  title="Launch focused flow timer"
                >
                  <Play size={13} className="fill-current" />
                  <span>Deep Flow</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDoNothingModal(true)}
                  className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs border border-amber-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Raymond Chandler method: Work or sit in complete boredom"
                >
                  <Clock size={13} />
                  <span>Do Nothing</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await toggleTaskStatus(theMainThing.id);
                  }}
                  className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:scale-105 transition-all cursor-pointer"
                  title="Mark Complete (+100 XP)"
                >
                  <CheckCircle2 size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 🌟 LIFE OS TRIFECTA QUICK-SWITCH (Whiteboard: 2nd Brain • Fitness • Business) */}
        {onSelectPillar && (
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] overflow-x-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-2 shrink-0">
              Life Focus:
            </span>
            {[
              { id: 'all', label: '🌐 All Life Pillars', count: items.filter(i => !i.deletedAt && !i.isArchived).length },
              { id: 'mental', label: '🧠 Second Brain & Mind', count: lifeProgression.notesCount },
              { id: 'physical', label: '⚡ Fitness & Body', count: lifeProgression.habitsCount },
              { id: 'financial', label: '💼 Business & Wealth', count: lifeProgression.financial.total }
            ].map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPillar(p.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  activePillar === p.id
                    ? 'bg-[#2E7D5B] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06]'
                }`}
              >
                <span>{p.label}</span>
                <span className="text-[10px] font-mono opacity-80 px-1 py-0.2 rounded-full bg-black/10 dark:bg-white/10">
                  {p.count}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Game-like Life Progression Banner (100% Real Underlying Store Data) */}
        <div className="relative overflow-hidden p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 dark:border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2E7D5B] to-[#1E563E] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#2E7D5B]/30 border border-emerald-400/30">
              <Award size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Level {lifeProgression.lifeLevel} · {lifeProgression.levelTitle}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  {lifeProgression.totalXP.toLocaleString()} Life XP
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1.5">
                <div className="w-36 sm:w-48 h-2 rounded-full bg-slate-200 dark:bg-white/[0.1] overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" 
                    style={{ width: `${lifeProgression.xpProgress}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {lifeProgression.xpProgress}% to Lv {lifeProgression.lifeLevel + 1}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-[#181F19]/80 border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <Flame size={14} className="text-amber-500" />
              <span>{lifeProgression.maxHabitStreak}d Streak</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-[#181F19]/80 border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <CheckCircle2 size={14} className="text-emerald-500" />
              <span>{lifeProgression.totalCompleted} Done</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-[#181F19]/80 border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <Brain size={14} className="text-sky-500" />
              <span>{lifeProgression.notesCount} Notes</span>
            </span>
          </div>
        </div>

        {/* 5 Life Dimensions Filter Pills (Clean row below Greeting Banner) */}
        {onSelectPillar && (
          <div className="py-0.5">
            <DimensionFilter 
              activeDimension={activePillar} 
              onSelectDimension={onSelectPillar} 
            />
          </div>
        )}

        {/* Productivity Telemetry Strip (Wide Executive Glass Cards) */}
        <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard 
            title="Active Queue" 
            value={stats.totalActive} 
            trend={stats.completionRateStr} 
            trendLabel="done"
            icon={CheckSquare} 
            colorScheme="green" 
            subtitle="Click to switch to active list view"
            progressPercent={stats.completionRate}
            onClick={() => onViewChange ? onViewChange('list') : onAddTaskClick('do')}
          />
          <MetricCard 
            title="Q1 Do First" 
            value={stats.q1DoTasks} 
            trend={stats.q1DoTasks > 6 ? 'Cap Alert' : stats.q1DoTasks > 0 ? 'Urgent' : 'Clear'} 
            trendLabel={stats.q1DoTasks > 6 ? '5–7 max' : undefined}
            icon={Flame} 
            colorScheme={stats.q1DoTasks > 6 ? 'red' : stats.q1DoTasks > 0 ? 'amber' : 'green'} 
            subtitle={stats.q1DoTasks > 6 ? 'Over 5–7 cap · Click to start sprint' : 'Click to launch focus on top Q1 task'}
            progressPercent={stats.q1CapPercent}
            onClick={() => {
              if (morningFrog) {
                setFlowTask(morningFrog);
                setShowFlowCockpit(true);
              } else {
                onAddTaskClick('do');
              }
            }}
          />
          <MetricCard 
            title="7D Velocity" 
            value={stats.doneThisWeek} 
            trend={stats.doneThisWeek > 0 ? `+${stats.doneThisWeek}` : '0'} 
            trendLabel="this week"
            icon={TrendingUp} 
            colorScheme="green" 
            subtitle="Click to view deep telemetry analytics"
            progressPercent={stats.velocityRate}
            onClick={() => onNavigateSection?.('analytics')}
          />
          <MetricCard 
            title={activePillar === 'all' ? 'All Pillars' : `${activePillar.charAt(0).toUpperCase() + activePillar.slice(1)}`} 
            value={stats.pillarActive} 
            trend={`${stats.pillarShare}%`}
            trendLabel="share"
            icon={Target} 
            colorScheme="purple" 
            subtitle={`${stats.pillarActive} active · Click to cycle life pillars`}
            progressPercent={stats.pillarShare}
            onClick={handleCyclePillar}
          />
        </div>
 
        {/* Highest-Leverage Priority Task (Brian Tracy's MIT) - Architectural Spotlight Alcove */}
        {morningFrog && (
          <div className="relative overflow-hidden arch-alcove p-5 sm:p-6 rounded-[28px] sm:rounded-[34px] bg-white dark:bg-[#181F19] border border-[#2E7D5B]/30 dark:border-[#303B30] shadow-[0_4px_20px_rgba(46,125,91,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.35)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
            {/* Top Specular Micro-Highlight Line */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#2E7D5B]/30 dark:via-[#72C68B]/20 to-transparent pointer-events-none" />

            <div className="relative z-10 flex items-center gap-3.5 min-w-0">
              <div className="relative w-11 h-11 rounded-full bg-[#EAF2E8] dark:bg-[#243528] text-[#2E7D5B] dark:text-[#4CAF50] border border-[#A3B89B]/50 dark:border-[#39845A]/40 flex items-center justify-center shrink-0 shadow-xs">
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4CAF50] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2E7D5B]"></span>
                </span>
                <Target size={18} strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#4CAF50] font-mono">
                    Priority Spotlight (MIT)
                  </span>
                  <span className="text-[11px] text-[#667166] dark:text-slate-500 hidden md:inline font-mono">
                    • Complete hardest task first
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#202820] dark:text-white truncate mt-0.5 tracking-tight font-sans">
                  {morningFrog.title}
                </h3>
              </div>
            </div>
            <div className="relative z-10 flex items-center gap-2.5 shrink-0 self-end sm:self-center">
              <Button
                type="button"
                variant="nature"
                size="pill"
                onClick={() => {
                  setFlowTask(morningFrog);
                  setShowFlowCockpit(true);
                }}
                className="font-bold flex items-center gap-2 cursor-pointer shadow-sm shadow-[#2E7D5B]/25"
              >
                <Play size={11} className="fill-current" />
                <span>Launch Flow Session</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => toggleTaskStatus(morningFrog.id)}
                className="rounded-full hover:bg-[#EAF2E8] hover:text-[#2E7D5B] text-[#667166] border-[#E1E8DF] dark:border-white/[0.1] hover:border-[#2E7D5B]/50 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
                title="Mark Done"
              >
                <CheckCircle2 size={16} />
              </Button>
            </div>
          </div>
        )}

        {/* View Switcher: Action Matrix vs Life Dimensions Cockpit */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
            <button
              type="button"
              onClick={() => setDashboardTab('matrix')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                dashboardTab === 'matrix'
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CheckSquare size={13} />
              <span>Eisenhower Action Matrix</span>
            </button>
            <button
              type="button"
              onClick={() => setDashboardTab('life-overview')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                dashboardTab === 'life-overview'
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles size={13} />
              <span>Life Dimensions Cockpit</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="subtle"
              size="pill"
              onClick={() => setShowPlaybook(true)}
              className="text-xs font-bold flex items-center gap-1.5 shadow-2xs"
              title={`${PRODUCTIVITY_METHODS.length} Science-Backed Prioritization Frameworks`}
            >
              <BookOpen size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Methods ({PRODUCTIVITY_METHODS.length})</span>
            </Button>

            {onNavigateToUtils && (
              <Button
                type="button"
                variant="subtle"
                size="pill"
                onClick={() => onNavigateToUtils()}
                className="text-xs font-bold flex items-center gap-1.5 shadow-2xs"
                title={`Open full ${HUB_TOOL_COUNT}-tool offline Productivity Hub`}
              >
                <Sparkles size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                <span>Hub ({HUB_TOOL_COUNT} tools)</span>
              </Button>
            )}
          </div>
        </div>

        {/* Dynamic Display: Matrix or Life Dimensions Cockpit */}
        {dashboardTab === 'matrix' ? (
          /* Symmetrical Eisenhower Matrix Quadrants */
          <div 
            className={`grid gap-4 w-full ${
              isMobile 
                ? 'grid-cols-1 auto-rows-auto' 
                : 'grid-cols-1 md:grid-cols-2 h-[calc(100vh-270px)] min-h-[520px]'
            }`}
          >
            {QUADRANTS.map(q => (
              <SortableContext key={q.id} items={qTasks.filter(t => t.quadrant === q.id).map(t => t.id)}>
                <QuadrantCard 
                  quadrantId={q.id} 
                  activePillar={activePillar} 
                  isMobile={isMobile} 
                  onAddTaskClick={() => onAddTaskClick(q.id)} 
                  onEditTask={onEditTask} 
                  onSelectPillar={onSelectPillar} 
                  onStartFocus={(t) => {
                    setFlowTask(t);
                    setShowFlowCockpit(true);
                  }}
                  onBustResistance={(t) => {
                    setResistanceTask(t);
                    setShowResistanceBuster(true);
                  }}
                />
              </SortableContext>
            ))}
          </div>
        ) : (
          /* =========================================================================
             TRUE DASHBOARD OF LIFE COCKPIT (Second Brain, Health, Wealth & Pillars)
             ========================================================================= */
          <div className="space-y-5 animate-in fade-in duration-200">
            {/* 3 Core Life Dimensions Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 1. Second Brain (Mental Vault) */}
              <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
                        <Brain size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Second Brain</h4>
                        <span className="text-[10px] font-mono text-slate-400">Mental Knowledge Vault</span>
                      </div>
                    </div>
                    <span className="text-xl font-black font-mono text-sky-500">
                      {lifeProgression.notesCount}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Recent Knowledge Items:</span>
                    {lifeProgression.recentNotes.length > 0 ? (
                      <div className="space-y-1.5">
                        {lifeProgression.recentNotes.map(n => (
                          <div 
                            key={n.id}
                            onClick={() => onNavigateSection?.('notes')}
                            className="p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03] hover:bg-sky-50 dark:hover:bg-sky-500/10 border border-slate-200/50 dark:border-white/[0.05] text-xs font-medium text-slate-700 dark:text-slate-300 truncate cursor-pointer transition-colors"
                          >
                            📝 {n.title}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No notes yet. Capture your first thought.</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigateSection?.('notes')}
                    className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Second Brain</span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSection?.('mindmap')}
                    className="text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    Mind Map Graph →
                  </button>
                </div>
              </div>

              {/* 2. Fitness & Physical Health */}
              <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                        <Activity size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Fitness & Health</h4>
                        <span className="text-[10px] font-mono text-slate-400">Physical Vitality</span>
                      </div>
                    </div>
                    <span className="text-xl font-black font-mono text-emerald-500">
                      {lifeProgression.physical.done}/{lifeProgression.physical.total}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Physical Workload Progress</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">{lifeProgression.physical.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-500 to-[#2E7D5B] rounded-full transition-all"
                          style={{ width: `${lifeProgression.physical.pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/15 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Flame size={16} className="text-amber-500" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Daily Habit Streak</span>
                      </div>
                      <span className="font-mono text-xs font-black text-amber-500">
                        {lifeProgression.maxHabitStreak} Days Active
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigateSection?.('habits')}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Habits & Streaks</span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTaskClick('do')}
                    className="text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    + Log Health Task
                  </button>
                </div>
              </div>

              {/* 3. Business & Financial Horizons */}
              <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                        <DollarSign size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Business & Wealth</h4>
                        <span className="text-[10px] font-mono text-slate-400">Financial Execution</span>
                      </div>
                    </div>
                    <span className="text-xl font-black font-mono text-cyan-500">
                      {lifeProgression.financial.done}/{lifeProgression.financial.total}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Deliverables Completion</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">{lifeProgression.financial.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all"
                          style={{ width: `${lifeProgression.financial.pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-cyan-500/5 border border-cyan-500/15 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Active High-Leverage Tasks</span>
                      <span className="font-mono text-xs font-black text-cyan-600 dark:text-cyan-400">
                        {lifeProgression.financial.active} Pending
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelectPillar?.('financial')}
                    className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Filter Financial Matrix</span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewChange?.('projects')}
                    className="text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    Projects Horizon →
                  </button>
                </div>
              </div>
            </div>

            {/* 5 Life Pillars Balance Radar & Comprehensive Health */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200/80 dark:border-white/[0.08] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                    <span>5 Life Pillars Systemic Balance</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Continuous cognitive calibration across all five vital dimensions</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection?.('architecture')}
                  className="text-xs font-bold text-[#2E7D5B] dark:text-[#72C68B] hover:underline cursor-pointer self-start sm:self-auto"
                >
                  System Architecture Blueprint →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
                {[
                  { name: 'Physical', data: lifeProgression.physical, color: 'from-emerald-500 to-green-600', icon: Activity, id: 'physical' as PillarId },
                  { name: 'Mental', data: lifeProgression.mental, color: 'from-sky-500 to-blue-600', icon: Brain, id: 'mental' as PillarId },
                  { name: 'Relational', data: lifeProgression.relational, color: 'from-rose-500 to-pink-600', icon: HeartHandshake, id: 'relational' as PillarId },
                  { name: 'Spiritual', data: lifeProgression.spiritual, color: 'from-purple-500 to-indigo-600', icon: Sparkles, id: 'spiritual' as PillarId },
                  { name: 'Financial', data: lifeProgression.financial, color: 'from-cyan-500 to-teal-600', icon: DollarSign, id: 'financial' as PillarId },
                ].map(p => {
                  const PIcon = p.icon;
                  return (
                    <div 
                      key={p.name}
                      onClick={() => onSelectPillar?.(p.id)}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05] hover:border-[#2E7D5B]/50 transition-all cursor-pointer group space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B]">
                          <PIcon size={13} />
                          {p.name}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">{p.data.done}/{p.data.total}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${p.color} rounded-full transition-all`} 
                          style={{ width: `${p.data.pct}%` }} 
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>{p.data.active} active</span>
                        <span>{p.data.pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="p-3 rounded-xl bg-[#161B22] border border-white/[0.18] shadow-[0_12px_36px_rgba(0,0,0,0.6)] text-[#F8FAFC] text-[13px] font-medium max-w-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{activeTask.title}</span>
          </div>
        ) : null}
      </DragOverlay>

      {/* Deep Work Flow State Cockpit */}
      {showFlowCockpit && flowTask && (
        <React.Suspense fallback={null}>
          <FlowCockpitModal
            task={flowTask}
            isOpen={showFlowCockpit}
            onClose={() => setShowFlowCockpit(false)}
          />
        </React.Suspense>
      )}

      {/* Task Resistance & Procrastination Buster */}
      {showResistanceBuster && resistanceTask && (
        <React.Suspense fallback={null}>
          <ResistanceBusterModal
            task={resistanceTask}
            isOpen={showResistanceBuster}
            onClose={() => setShowResistanceBuster(false)}
            onStartFocus={(t) => {
              setFlowTask(t);
              setShowFlowCockpit(true);
            }}
          />
        </React.Suspense>
      )}

      {/* PRODUCTIVITY METHODS & RULES PLAYBOOK MODAL (Interactive 15 Methods & Frameworks) */}
      {showPlaybook && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col my-auto">
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-[#303B30] flex flex-col gap-4 shrink-0 bg-slate-50/50 dark:bg-[#101510]/50">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center shrink-0">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>15 Methods to Master Your Time</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                        {playbookCategory === "all" ? `${PRODUCTIVITY_METHODS.length} Frameworks` : playbookCategory === "15-mastery" ? "15 Core Methods" : playbookCategory}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Curated from cognitive psychology, time-boxing science, and high-performance workflow systems.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPlaybook(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 rounded-xl bg-slate-100 dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] cursor-pointer transition-colors shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              {/* View Filter Switcher & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {[
                    { id: 'all', label: `All (${PRODUCTIVITY_METHODS.length})` },
                    { id: 'Time Mastery', label: '⏱️ Time Mastery' },
                    { id: 'Accelerated Learning', label: '🧠 10x Learning' },
                    { id: 'Stress & Energy', label: '🛡️ Stress & Energy' },
                    { id: 'Anti-Patterns (Wasters)', label: '⚠️ 12 Time Wasters' },
                    { id: 'Execution Flow', label: '🚀 Execution Flow' },
                    { id: '15-mastery', label: '⭐ 15 Core' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPlaybookCategory(tab.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        playbookCategory === tab.id
                          ? "bg-[#2E7D5B] text-white shadow-xs"
                          : "bg-white dark:bg-[#202A21] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#303B30] hover:border-[#2E7D5B]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={playbookSearch}
                    onChange={(e) => setPlaybookSearch(e.target.value)}
                    placeholder="Search 38+ methods, authors, rules..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs bg-slate-100 dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] text-slate-900 dark:text-white outline-none focus:border-[#2E7D5B]"
                  />
                </div>
              </div>
            </div>

            {/* Playbook Cards Grid */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRODUCTIVITY_METHODS.filter(m => {
                  const catMatch = playbookCategory === 'all' ? true : playbookCategory === '15-mastery' ? m.is15Mastery : m.category === playbookCategory;
                  const q = playbookSearch.toLowerCase().trim();
                  const searchMatch = !q ? true : (
                    m.name.toLowerCase().includes(q) ||
                    m.tagline.toLowerCase().includes(q) ||
                    m.origin.toLowerCase().includes(q) ||
                    m.rule.toLowerCase().includes(q) ||
                    (m.category && m.category.toLowerCase().includes(q)) ||
                    m.targetUtilName.toLowerCase().includes(q)
                  );
                  return catMatch && searchMatch;
                }).map((method, index) => (
                  <div
                    key={method.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-[#202A21] border border-slate-200/80 dark:border-[#303B30] hover:border-[#2E7D5B]/60 transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-white dark:bg-[#181F19] border border-slate-200/70 dark:border-[#303B30] flex items-center justify-center shrink-0 shadow-2xs">
                            {renderMethodIcon(method.icon)}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-slate-400 block -mb-0.5">#{index + 1}</span>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors leading-tight">
                              {method.name}
                            </h4>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${method.badgeColor} shrink-0`}>
                          {method.targetUtilName}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {method.tagline}
                      </p>

                      {/* Infographic Actionable Steps / Micro-Bullets */}
                      {method.steps && method.steps.length > 0 && (
                        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                          {method.steps.map((step, sIdx) => (
                            <div 
                              key={sIdx}
                              className="px-2 py-1 rounded-lg bg-white/80 dark:bg-[#181F19]/80 border border-slate-200/60 dark:border-[#303B30] text-[10.5px] font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B] dark:bg-[#72C68B] shrink-0" />
                              <span className="truncate">{step}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-2.5 rounded-xl bg-white dark:bg-[#181F19] border border-slate-200/60 dark:border-[#303B30] space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          <Sparkles size={11} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                          <span>Origin: {method.origin}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 font-mono italic leading-snug">
                          &ldquo;{method.rule}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-[#303B30] flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Rule #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPlaybook(false);
                          if (onNavigateToUtils) {
                            onNavigateToUtils(method.targetUtilId);
                          } else if (typeof window !== "undefined") {
                            window.location.href = `/productivity?util=${method.targetUtilId}`;
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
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
              <span className="font-mono">
                {playbookCategory === "all" ? `${PRODUCTIVITY_METHODS.length} Science-Backed Frameworks` : playbookCategory === "15-mastery" ? "15 Time Mastery Methods" : `${playbookCategory} Frameworks`} • Integrated with 18 Offline Utilities
              </span>
              <button
                type="button"
                onClick={() => setShowPlaybook(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-[#2a2b2a] hover:bg-slate-300 dark:hover:bg-[#3a3b3a] text-slate-700 dark:text-slate-200 font-semibold cursor-pointer transition-colors"
              >
                Close Playbook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RAYMOND CHANDLER 'DO NOTHING' CHAMBER MODAL */}
      {showDoNothingModal && (
        <div 
          onClick={() => setShowDoNothingModal(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-2xl p-6 text-center space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">The "Do Nothing" Chamber</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Raymond Chandler Principle: You do not have to work, but you cannot do anything else.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#131913] border border-[#E1E8DF] dark:border-[#303B30] space-y-2">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Only 2 choices exist right now:</div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">1. Work on "{theMainThing?.title || 'The Main Thing'}"</div>
              <div className="text-xs text-slate-400 font-medium">2. Sit in complete silence and do NOTHING (literally)</div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDoNothingModal(false);
                  if (theMainThing) {
                    setFlowTask(theMainThing);
                    setShowFlowCockpit(true);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#2E7D5B]/25 transition-all cursor-pointer"
              >
                <Play size={13} className="fill-current" />
                <span>Option 1: Work on Task</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDoNothingModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                Option 2: Boredom
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section Intelligence Directory Modal: Know Every Section Before Entering */}
      {showSectionDirectory && (
        <React.Suspense fallback={null}>
          <SectionDirectoryModal
            isOpen={showSectionDirectory}
            onClose={() => setShowSectionDirectory(false)}
            onNavigateSection={(sec) => {
              onNavigateSection?.(sec);
              setShowSectionDirectory(false);
            }}
          />
        </React.Suspense>
      )}

      </DndContext>
  );
};
