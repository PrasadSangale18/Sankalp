import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { calculateGamificationProfile } from '../utils/gamification';
import { rankActiveTasks } from '../utils/prioritization';
import { normalizePillarId } from '../utils/domainHelpers';
import type { Item } from '../types';
import { 
  Globe, 
  Briefcase, 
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
  ChevronDown,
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
  AlertTriangle,
  Brain,
  Layers,
  RotateCcw,
  BarChart2,
  Table2,
  Search,
  Activity,
  DollarSign,
  HeartHandshake,
  FileText,
  Star,
  ShieldAlert,
  Eye,
  EyeOff,
  ListTodo
} from 'lucide-react';
import { PRODUCTIVITY_METHODS, type UtilityId } from './productivity/productivityMethodsData';
import {
  DECISION_FRAMEWORKS_COUNT,
  DECISION_FRAMEWORKS_LABEL,
  REGISTERED_UTILITIES_COUNT,
  REGISTERED_UTILITIES_LABEL,
} from '../data/stats';
import { Button } from './ui';
import { MobileExecutiveDashboard } from './dashboard/MobileExecutiveDashboard';
import { PrahariVisualAnalytics } from './dashboard/PrahariVisualAnalytics';
import { NextBestActionCockpit } from './focus/NextBestActionCockpit';
import { useToast } from './common/toastContext';
import { soundEngine } from '../utils/soundEngine';

const FlowCockpitModal = React.lazy(() => import('./focus/FlowCockpitModal').then(m => ({ default: m.FlowCockpitModal })));
const ResistanceBusterModal = React.lazy(() => import('./productivity/ResistanceBusterModal').then(m => ({ default: m.ResistanceBusterModal })));
const SectionDirectoryModal = React.lazy(() => import('./common/SectionDirectoryModal').then(m => ({ default: m.SectionDirectoryModal })));
const ProductivityAnalyticsView = React.lazy(() => import('./ProductivityAnalyticsView').then(m => ({ default: m.ProductivityAnalyticsView })));
const DataSheetView = React.lazy(() => import('./views/DataSheetView').then(m => ({ default: m.DataSheetView })));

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
  initialTab?: 'matrix' | 'life-overview';
  standaloneMatrix?: boolean;
}

const DEFAULT_FALLBACK_GOALS = [
  {
    id: 'goal-gsoc-career',
    type: 'goal' as const,
    title: 'Complete GSoC 2027 Acceptance & Open Source Mastery',
    pillar: 'financial' as PillarId,
    createdAt: 0,
    updatedAt: 0,
  },
  {
    id: 'goal-health-vitality',
    type: 'goal' as const,
    title: 'Peak Biological Energy & Athletic Vitality',
    pillar: 'physical' as PillarId,
    createdAt: 0,
    updatedAt: 0,
  },
  {
    id: 'goal-mind-engineering',
    type: 'goal' as const,
    title: 'Master Distributed Systems & High-Velocity AI Architecture',
    pillar: 'mental' as PillarId,
    createdAt: 0,
    updatedAt: 0,
  }
];

export const Dashboard: React.FC<DashboardProps> = ({ 
  activePillar, 
  onSelectPillar,
  isMobile, 
  onAddTaskClick, 
  onEditTask,
  onNavigateToUtils,
  onOpenDailyBriefing: _onOpenDailyBriefing,
  onNavigateSection,
  onViewChange,
  initialTab = 'life-overview',
  standaloneMatrix = false,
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
  const addItem = useStore(state => state.addItem);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);
  const { addToast } = useToast();
  const [overrideFocusTaskId, setOverrideFocusTaskId] = useState<string | null>(null);
  const [lastCompletedTask, setLastCompletedTask] = useState<{
    id: string;
    title: string;
    previousStatus: Item['status'];
  } | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [flowTask, setFlowTask] = useState<Item | null>(null);
  const [showFlowCockpit, setShowFlowCockpit] = useState(false);
  const [resistanceTask, setResistanceTask] = useState<Item | null>(null);
  const [showResistanceBuster, setShowResistanceBuster] = useState(false);
  const [showPlaybook, setShowPlaybook] = useState(false);
  const [playbookCategory, setPlaybookCategory] = useState<string>('all');
  const [playbookSearch, setPlaybookSearch] = useState<string>('');
  const dashboardTab: 'matrix' | 'life-overview' = standaloneMatrix ? 'matrix' : initialTab;
  const [showDoNothingModal, setShowDoNothingModal] = useState<boolean>(false);
  const [showFiveMinModal, setShowFiveMinModal] = useState<boolean>(false);
  const [fiveMinSecs, setFiveMinSecs] = useState<number>(300);
  const [isFiveMinRunning, setIsFiveMinRunning] = useState<boolean>(false);
  useEffect(() => {
    let interval: any = null;
    if (showFiveMinModal && isFiveMinRunning && fiveMinSecs > 0) {
      interval = setInterval(() => {
        setFiveMinSecs(prev => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showFiveMinModal, isFiveMinRunning, fiveMinSecs]);

  const [showSectionDirectory, setShowSectionDirectory] = useState(false);
  const [showAnalyticsPanel, setShowAnalyticsPanel] = useState<boolean>(() => {
    try { return localStorage.getItem('sankalp_dash_analytics_open') === 'true'; } catch { return false; }
  });
  const [showDataSheetPanel, setShowDataSheetPanel] = useState<boolean>(() => {
    try { return localStorage.getItem('sankalp_dash_sheet_open') === 'true'; } catch { return false; }
  });
  const toggleAnalyticsPanel = () => {
    setShowAnalyticsPanel(prev => {
      const next = !prev;
      try { localStorage.setItem('sankalp_dash_analytics_open', String(next)); } catch {}
      return next;
    });
  };
  const toggleDataSheetPanel = () => {
    setShowDataSheetPanel(prev => {
      const next = !prev;
      try { localStorage.setItem('sankalp_dash_sheet_open', String(next)); } catch {}
      return next;
    });
  };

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
      default: return <Sparkles size={15} style={{ color: 'var(--accent-ink)' }} />;
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const [currentTimestamp] = useState(() => Date.now());
  const qTasks = selectDashboardTasks(items, activePillar, true);
  const activeTask = useMemo(() => items.find(i => i.id === activeId), [activeId, items]);

  const rankedActiveTasks = useMemo(() => {
    return rankActiveTasks(qTasks, currentTimestamp);
  }, [qTasks, currentTimestamp]);

  // Deterministic Action Horizon: Overdue earliest -> Upcoming 48h -> Q1/Q2 -> Priority -> Oldest
  const q1Tasks = useMemo(() => {
    return rankedActiveTasks.filter(t => t.quadrant === 'do');
  }, [rankedActiveTasks]);
  const morningFrog = q1Tasks[0] || null;

  const theMainThing = rankedActiveTasks[0] || null;

  // Dynamic user-selected focus override or deterministically ranked #1 Next Best Action
  const currentFocusTask = useMemo(() => {
    if (overrideFocusTaskId) {
      const found = items.find(i => i.id === overrideFocusTaskId && i.status !== 'done' && i.status !== 'dropped' && !i.deletedAt && !i.isArchived);
      if (found) return found;
    }
    return theMainThing;
  }, [overrideFocusTaskId, items, theMainThing]);

  // Today's Top 3 Priorities (Deterministic ranking from Action Horizon)
  const top3Tasks = useMemo(() => {
    const list: Item[] = [];
    if (currentFocusTask) list.push(currentFocusTask);

    for (const t of rankedActiveTasks) {
      if (list.some(x => x.id === t.id)) continue;
      list.push(t);
      if (list.length >= 3) break;
    }

    return list;
  }, [currentFocusTask, rankedActiveTasks]);

  // Active Goals for Goal-to-Action Bridge
  const goals = useMemo(() => {
    const list = items.filter(i => i.type === 'goal' && !i.deletedAt && !i.isArchived);
    return list.length > 0 ? list : DEFAULT_FALLBACK_GOALS;
  }, [items]);

  const handleSelectActiveTask = (t: Item) => {
    setOverrideFocusTaskId(t.id);
  };

  const handleSkipTask = () => {
    const currentIndex = top3Tasks.findIndex(t => t.id === currentFocusTask?.id);
    if (currentIndex >= 0 && currentIndex < top3Tasks.length - 1) {
      setOverrideFocusTaskId(top3Tasks[currentIndex + 1].id);
    } else {
      const remaining = qTasks.find(t => t.id !== currentFocusTask?.id && t.status !== 'done' && t.status !== 'dropped');
      if (remaining) {
        setOverrideFocusTaskId(remaining.id);
      }
    }
  };

  const handleCompleteTask = (taskId: string) => {
    const completedTarget = items.find(i => i.id === taskId);
    toggleTaskStatus(taskId);
    if (overrideFocusTaskId === taskId) {
      setOverrideFocusTaskId(null);
    }
    if (completedTarget && completedTarget.status !== 'done') {
      setLastCompletedTask({
        id: completedTarget.id,
        title: completedTarget.title,
        previousStatus: completedTarget.status || 'todo',
      });
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      undoTimerRef.current = window.setTimeout(() => {
        setLastCompletedTask(null);
      }, 10000);
    }
  };

  const handleUndoCompleteTask = async () => {
    if (!lastCompletedTask) return;
    const { id, previousStatus } = lastCompletedTask;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setLastCompletedTask(null);
    await updateItem(id, {
      status: previousStatus === 'done' ? 'todo' : previousStatus,
      completedAt: undefined,
    });
    setOverrideFocusTaskId(id);
    soundEngine.playClick();
  };

  const handleAddParkingLotItem = (text: string) => {
    addItem({
      title: text,
      type: 'task',
      quadrant: 'delete',
      status: 'todo',
      pillar: activePillar === 'all' ? 'mental' : activePillar,
      tags: ['distraction-parking'],
    });
  };

  const handleGenerateActionsForGoal = (goal: Item) => {
    const p = goal.pillar || 'mental';
    const goalTitle = goal.title;
    addItem({
      title: `Scope deliverables & definition of done for "${goalTitle}"`,
      type: 'task',
      quadrant: 'decide',
      pillar: p,
      goalId: goal.id,
      estMinutes: 25,
      microStarter: 'Open notes & write 3 clear bullet requirements',
    });
    addItem({
      title: `Execute initial sprint / MVP draft for "${goalTitle}"`,
      type: 'task',
      quadrant: 'decide',
      pillar: p,
      goalId: goal.id,
      estMinutes: 45,
      microStarter: 'Start deep work timer and create working artifact',
    });
    addItem({
      title: `Review progress, verify outcomes & close loop on "${goalTitle}"`,
      type: 'task',
      quadrant: 'decide',
      pillar: p,
      goalId: goal.id,
      estMinutes: 15,
      microStarter: 'Check output against acceptance criteria',
    });
    soundEngine.playLevelUp();
    addToast('3 Actions Created', `Generated 3 high-leverage steps for "${goalTitle}" in Q2 Strategic!`, 'success');
  };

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
      ((i.completedAt || i.updatedAt || 0) >= weekAgo)
    ).length;
    
    // Pillar tasks count
    const pillarActive = activeTasks.filter(i => 
      (activePillar === 'all' || (i.pillar && normalizePillarId(i.pillar) === normalizePillarId(activePillar))) && 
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
    const doneTasks = activeTasks.filter(i => i.status === 'done').length;
    const totalTasks = activeTasks.length;
    const overdueCount = activeTasks.filter(i => i.status !== 'done' && i.status !== 'dropped' && Boolean(i.deadline) && (i.deadline as number) < currentTimestamp).length;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const approachingCount = activeTasks.filter(i => i.status !== 'done' && i.status !== 'dropped' && Boolean(i.deadline) && (i.deadline as number) >= currentTimestamp && (i.deadline as number) <= currentTimestamp + sevenDaysMs).length;

    return {
      totalActive,
      q1DoTasks,
      doneThisWeek,
      pillarActive,
      completionRate,
      completionRateStr: `${completionRate}%`,
      pillarShare,
      q1CapPercent,
      velocityRate,
      doneTasks,
      totalTasks,
      overdueCount,
      approachingCount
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

    // Gamified Level & Character Progress (Deterministic & 100% ground in database)
    const gamification = calculateGamificationProfile(items);
    const lifeLevel = gamification.level;
    const levelTitle = gamification.levelTitle;
    const totalXP = gamification.totalXP;
    const xpInLevel = gamification.xpInCurrentLevel;
    const xpNeededInLevel = 250;
    const xpProgress = gamification.progressPercent;

    return {
      totalCompleted,
      lifeLevel,
      levelTitle,
      totalXP,
      xpProgress,
      xpInLevel,
      xpNeededInLevel,
      gamificationBreakdown: gamification.breakdown,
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

  if (isMobile) {
    return (
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCorners} 
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="w-full max-w-full min-w-0 py-2 flex flex-col gap-5 sm:gap-6 overflow-x-hidden">
          {/* 📱 SANKALP MOBILE EXECUTIVE DASHBOARD (Clean Focus-First Hierarchy) */}
          <MobileExecutiveDashboard
            user={user}
            items={items}
            activePillar={activePillar}
            onSelectPillar={onSelectPillar}
            onAddTaskClick={(qid) => onAddTaskClick(qid || 'do')}
            onEditTask={onEditTask}
            onOpenFlowCockpit={(task) => {
              setFlowTask(task);
              setShowFlowCockpit(true);
            }}
            onNavigateSection={onNavigateSection}
            onViewChange={onViewChange}
            onNavigateToUtils={onNavigateToUtils}
            initialTab={standaloneMatrix || initialTab === 'matrix' ? 'matrix' : 'focus'}
            theMainThing={theMainThing}
            lifeProgression={lifeProgression}
            stats={stats}
            renderMatrixContent={() => (
              <div className="grid gap-4 w-full grid-cols-1 auto-rows-auto pb-4">
                {QUADRANTS.map(q => (
                  <QuadrantCard
                    key={q.id}
                    quadrantId={q.id}
                    activePillar={activePillar}
                    isMobile={true}
                    onAddTaskClick={() => onAddTaskClick(q.id)}
                    onEditTask={onEditTask}
                    onSelectPillar={onSelectPillar}
                    onStartFocus={(task) => {
                      setFlowTask(task);
                      setShowFlowCockpit(true);
                    }}
                    onBustResistance={(task) => {
                      setResistanceTask(task);
                      setShowResistanceBuster(true);
                    }}
                  />
                ))}
              </div>
            )}
            renderTelemetryContent={() => (
              <div className="flex flex-col gap-3 pb-4">
                <div className="grid gap-2.5 grid-cols-2">
                  <MetricCard 
                    title="Active Queue" 
                    value={stats.totalActive} 
                    trend={stats.completionRateStr} 
                    trendLabel="done"
                    icon={CheckSquare} 
                    colorScheme="green" 
                    subtitle="Active queue"
                    progressPercent={stats.completionRate}
                    onClick={() => onViewChange ? onViewChange('list') : onAddTaskClick('do')}
                  />
                  <MetricCard 
                    title="Q1 Do First" 
                    value={stats.q1DoTasks} 
                    trend={stats.q1DoTasks > 6 ? 'Cap Alert' : stats.q1DoTasks > 0 ? 'Urgent' : 'Clear'} 
                    icon={Flame} 
                    colorScheme={stats.q1DoTasks > 6 ? 'red' : stats.q1DoTasks > 0 ? 'amber' : 'green'} 
                    subtitle="Top urgency"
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
                    trendLabel="this wk"
                    icon={TrendingUp} 
                    colorScheme="green" 
                    subtitle="Velocity"
                    progressPercent={stats.velocityRate}
                    onClick={() => document.getElementById('action-scoreboard')?.scrollIntoView({ behavior: 'smooth' })}
                  />
                  <MetricCard 
                    title="Pillar Share" 
                    value={`${stats.pillarShare}%`} 
                    trend={`${stats.pillarActive} active`}
                    icon={Target} 
                    colorScheme="purple" 
                    subtitle="Distribution"
                    progressPercent={stats.pillarShare}
                    onClick={handleCyclePillar}
                  />
                </div>

                {/* 5 Pillars Balance Bars */}
                <div 
                  className="p-3.5 rounded-2xl border flex flex-col gap-2.5 shadow-xs"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-default)',
                  }}
                >
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] font-bold flex items-center gap-1.5">
                    <Sparkles size={12} />
                    <span>5 Pillars Balance</span>
                  </span>
                  <div className="space-y-2">
                    {[
                      { label: 'Body (Physical)', data: lifeProgression.physical, color: '#00d97e' },
                      { label: 'Mind (Mental)', data: lifeProgression.mental, color: '#4d9eff' },
                      { label: 'Social (Relational)', data: lifeProgression.relational, color: '#ff4d7e' },
                      { label: 'Spirit (Spiritual)', data: lifeProgression.spiritual, color: '#b57bff' },
                      { label: 'Money (Financial)', data: lifeProgression.financial, color: '#06b6d4' },
                    ].map(p => (
                      <div key={p.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--text-secondary)]">{p.label}</span>
                          <span className="font-mono text-[11px] text-[var(--text-tertiary)]">{p.data.done}/{p.data.total} ({p.data.pct}%)</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${p.data.pct}%`, backgroundColor: p.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          />

          {/* Drag Overlay */}
          <DragOverlay>
            {activeTask ? (
              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-elevated)] border-2 border-[var(--accent-primary)] shadow-2xl opacity-90 scale-105 pointer-events-none">
                <span className="font-semibold text-sm text-[var(--text-primary)]">{activeTask.title}</span>
              </div>
            ) : null}
          </DragOverlay>

          {/* Lazy Modals */}
          <React.Suspense fallback={null}>
            {showFlowCockpit && flowTask && (
              <FlowCockpitModal
                isOpen={showFlowCockpit}
                task={flowTask}
                onClose={() => setShowFlowCockpit(false)}
              />
            )}
            {showResistanceBuster && resistanceTask && (
              <ResistanceBusterModal
                isOpen={showResistanceBuster}
                task={resistanceTask}
                onClose={() => setShowResistanceBuster(false)}
              />
            )}
            {showSectionDirectory && (
              <SectionDirectoryModal
                isOpen={showSectionDirectory}
                onClose={() => setShowSectionDirectory(false)}
                onNavigateSection={(sec) => {
                  onNavigateSection?.(sec);
                  setShowSectionDirectory(false);
                }}
              />
            )}
          </React.Suspense>
        </div>
      </DndContext>
    );
  }

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCorners} 
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="w-full min-w-0 py-1 sm:py-3 flex flex-col gap-4 sm:gap-5">
        {/* Prahari Executive Hero Banner */}
        {standaloneMatrix ? (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1 pb-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
                <Grid3X3 size={22} className="text-[var(--accent-ink)]" />
                <span>Eisenhower Action Matrix</span>
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
                Drag tasks across Q1 Do, Q2 Decide, Q3 Delegate, and Q4 Delete to prioritize execution.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onViewChange && (
                <div
                  role="tablist"
                  aria-label="Tasks & Matrix views"
                  className="inline-flex items-center gap-1 p-1 rounded-xl border bg-[var(--bg-surface)] border-[var(--border-default)] shadow-[var(--shadow-sm)] select-none"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={true}
                    data-testid="workspace-tab-matrix"
                    onClick={() => onViewChange('matrix')}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]"
                  >
                    <Grid3X3 size={13} className="shrink-0" />
                    <span>Matrix</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={false}
                    data-testid="workspace-tab-list"
                    onClick={() => onViewChange('list')}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <ListTodo size={13} className="shrink-0" />
                    <span>List</span>
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => onAddTaskClick('do')}
                className="h-9 px-3.5 rounded-xl text-xs font-bold sankalp-btn-primary active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap"
              >
                <Plus size={14} strokeWidth={2.5} />
                <span>Add Task</span>
              </button>
              {onNavigateSection && (
                <button
                  type="button"
                  onClick={() => onNavigateSection('tasks')}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-all cursor-pointer whitespace-nowrap"
                >
                  Back to Dashboard
                </button>
              )}
            </div>
          </div>
        ) : (
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-1 pb-2">
          <div className="space-y-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Execution Command Center
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed font-normal max-w-3xl">
              Prioritizing high-leverage execution, cognitive clarity, and deep work flows.
            </p>
          </div>

          {/* Right Hero Action */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (currentFocusTask) {
                  setFlowTask(currentFocusTask);
                  setShowFlowCockpit(true);
                } else if (items.length > 0) {
                  setFlowTask(items[0]);
                  setShowFlowCockpit(true);
                } else {
                  onAddTaskClick('do');
                }
              }}
              className="h-10 px-3.5 rounded-xl text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] hover:border-[var(--border-strong)] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs select-none whitespace-nowrap"
              title="Open full Deep Work Flow Studio & Pomodoro timer"
            >
              <Timer size={14} strokeWidth={2.2} className="text-[var(--accent-ink)]" />
              <span>Flow Studio</span>
            </button>

            {/* Zen Focus Mode Button */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsFocusMode(prev => !prev);
              }}
              className={`h-10 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer select-none border whitespace-nowrap ${
                isFocusMode
                  ? 'bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/20'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-default)] hover:border-[var(--border-strong)]'
              }`}
              title="Toggle distraction-free Zen Focus mode"
            >
              {isFocusMode ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{isFocusMode ? 'Exit Zen' : 'Zen Focus'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAddTaskClick('do')}
              className="h-10 px-3.5 rounded-xl text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] hover:border-[var(--border-strong)] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer select-none bg-[var(--bg-surface)] shadow-2xs whitespace-nowrap"
              title="Add a high-leverage task to your priority queue"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Add Task</span>
            </button>

            {!isFocusMode && onViewChange && (
              <button
                type="button"
                onClick={() => onViewChange('matrix')}
                className="h-9 px-3.5 rounded-xl text-xs font-semibold bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap"
                title="Open dedicated Eisenhower Action Matrix"
              >
                <Grid3X3 size={13} />
                <span>Open Matrix</span>
              </button>
            )}
          </div>
        </div>
        )}

        {/* Action Horizon Signal Strip (Dashboard only) */}
        {!standaloneMatrix && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {stats.overdueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 font-bold border border-rose-500/30">
                <AlertTriangle size={12} />
                <span>{stats.overdueCount} Overdue</span>
              </span>
            )}
            {stats.approachingCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigateSection?.('calendar')}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-800 dark:text-amber-300 font-bold border border-amber-500/30 hover:opacity-90 cursor-pointer"
                title="View upcoming 7-day deadlines in Calendar"
              >
                <Clock size={12} />
                <span>{stats.approachingCount} Due 7d</span>
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] font-semibold">
              <Zap size={12} className="text-[var(--accent-ink)]" />
              <span>{stats.q1DoTasks} Urgent (Q1)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
              <CheckCircle2 size={12} className="text-emerald-600 dark:text-emerald-300" />
              <span>{stats.doneThisWeek} Done This Week • {stats.totalActive} Active</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-20 h-1.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round(stats.completionRate))}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-semibold text-[var(--text-secondary)]">
              {stats.completionRateStr}
            </span>
          </div>
        </div>
        )}

        {/* Immediate Undo Bar after Task Completion (User Control & Freedom) */}
        {!standaloneMatrix && lastCompletedTask && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 px-4 py-2.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 size={16} className="text-emerald-500 shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)] truncate">
                Completed &ldquo;{lastCompletedTask.title}&rdquo;
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleUndoCompleteTask}
                className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-emerald-500/40 transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={() => setLastCompletedTask(null)}
                className="w-8 h-8 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Dismiss completion notice"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            SANKALP INTENTION-TO-ACTION COCKPIT (THE "ONE THING" COMMAND CENTER)
            Surfaces: Next Best Action, 2-Min Micro-Starter, Today's Top 3, 
            Stalled Goals Bridge, and Distraction Parking Lot.
            ========================================================================= */}
        {!standaloneMatrix && (
        <NextBestActionCockpit
          task={currentFocusTask}
          top3Tasks={top3Tasks}
          onStartFocus={(t) => {
            setFlowTask(t);
            setShowFlowCockpit(true);
          }}
          onCompleteTask={handleCompleteTask}
          onSelectActiveTask={handleSelectActiveTask}
          onSkipTask={handleSkipTask}
          onAddParkingLotItem={handleAddParkingLotItem}
          isFocusMode={isFocusMode}
          onToggleFocusMode={() => setIsFocusMode(prev => !prev)}
          goals={goals}
          allItems={items}
          onGenerateActionsForGoal={handleGenerateActionsForGoal}
          onAddTaskClick={onAddTaskClick}
        />
        )}

        {!isFocusMode ? (
          <>
            {/* Prahari Spacious 3-Card Operational Metric Grid (Dashboard only) */}
        {!standaloneMatrix && (
        <div className="grid gap-4 sm:gap-5 grid-cols-1 md:grid-cols-3">
          {/* Card 1: Q1 CRITICAL (Matching Prahari SIF Potential) */}
          <button
            type="button"
            onClick={() => {
              if (morningFrog) {
                setFlowTask(morningFrog);
                setShowFlowCockpit(true);
              } else {
                onAddTaskClick('do');
              }
            }}
            className="text-left p-5 rounded-2xl border bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border-[var(--border-default)] hover:border-red-500/50 transition-all cursor-pointer shadow-xs group select-none flex flex-col justify-between min-h-[124px]"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] group-hover:text-red-700 dark:group-hover:text-red-300 transition-colors">
                CRITICAL DO FIRST (Q1)
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-sans font-bold uppercase flex items-center gap-1 ${
                stats.q1DoTasks > 0 ? 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
              }`}>
                <ShieldAlert size={10} />
                <span>{stats.q1DoTasks > 0 ? 'Urgent Focus' : 'Clear'}</span>
              </span>
            </div>
            <div className="my-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-mono tabular-nums">
                {stats.q1DoTasks}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                Precursors with high friction & deadline urgency
              </span>
            </div>
            <div className="w-full bg-[var(--border-subtle)] h-1 rounded-full overflow-hidden">
              <div 
                className="bg-red-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (stats.q1DoTasks / 7) * 100)}%` }} 
              />
            </div>
          </button>

          {/* Card 2: Q2 STRATEGIC FOCUS (Matching Prahari Non-SIF) */}
          <button
            type="button"
            onClick={() => onAddTaskClick('decide')}
            className="text-left p-5 rounded-2xl border bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border-[var(--border-default)] hover:border-emerald-500/50 transition-all cursor-pointer shadow-xs group select-none flex flex-col justify-between min-h-[124px]"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                STRATEGIC FOCUS (Q2)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <Target size={10} />
                <span>High Leverage</span>
              </span>
            </div>
            <div className="my-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-mono tabular-nums">
                {items.filter(i => i.quadrant === 'decide' && !i.deletedAt && !i.isArchived).length}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                Compounding growth, deep learning & system investments
              </span>
            </div>
            <div className="w-full bg-[var(--border-subtle)] h-1 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `78%` }} 
              />
            </div>
          </button>

          {/* Card 3: COMPLETED VELOCITY (Matching Prahari Total Reports) */}
          <button
            type="button"
            onClick={() => {
              if (!showAnalyticsPanel) toggleAnalyticsPanel();
              window.setTimeout(() => {
                document.getElementById('action-scoreboard')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
            className="text-left p-5 rounded-2xl border bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border-[var(--border-default)] hover:border-blue-500/50 transition-all cursor-pointer shadow-xs group select-none flex flex-col justify-between min-h-[124px]"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                ACTIVE QUEUE & VELOCITY
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-bold uppercase bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 flex items-center gap-1 tabular-nums">
                <TrendingUp size={10} />
                <span>+{stats.doneThisWeek} this wk</span>
              </span>
            </div>
            <div className="my-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-mono tabular-nums">
                {stats.totalActive}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                Processed by Sovereign Eisenhower Engine
              </span>
            </div>
            <div className="w-full bg-[var(--border-subtle)] h-1 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, stats.completionRate)}%` }} 
              />
            </div>
          </button>
        </div>
        )}

        {/* Progressive Disclosure 1: Analytics & Action Scoreboard */}
        {!standaloneMatrix && (
        <section id="action-scoreboard" aria-labelledby="analytics-disclosure-heading" className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={toggleAnalyticsPanel}
            aria-expanded={showAnalyticsPanel}
            className="w-full px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BarChart2 size={17} className="text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <h2 id="analytics-disclosure-heading" className="text-sm font-bold text-[var(--text-primary)]">
                Visual Analytics &amp; Action Scoreboard
              </h2>
              <span className="hidden sm:inline-flex text-xs font-mono text-[var(--text-secondary)]">
                · {stats.doneThisWeek} done this wk · {stats.completionRateStr} completion
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)] shrink-0">
              <span>{showAnalyticsPanel ? 'Collapse' : 'Expand Charts'}</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${showAnalyticsPanel ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </button>

          {showAnalyticsPanel && (
            <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[var(--border-subtle)] space-y-5">
              <PrahariVisualAnalytics
                items={items}
                lifeProgression={lifeProgression}
                stats={stats}
                onNavigateSection={onNavigateSection}
              />
              <React.Suspense fallback={<div className="p-6 text-center text-xs text-[var(--text-secondary)]">Loading Action Scoreboard...</div>}>
                <ProductivityAnalyticsView onNavigate={onNavigateSection} headingLevel="h3" />
              </React.Suspense>
            </div>
          )}
        </section>
        )}

        {/* Progressive Disclosure 2: Integrated Data Sheet (XLSX / CSV / Export) */}
        {!standaloneMatrix && (
        <section id="dashboard-datasheet" aria-labelledby="datasheet-disclosure-heading" className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={toggleDataSheetPanel}
            aria-expanded={showDataSheetPanel}
            className="w-full px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Table2 size={17} className="text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <h2 id="datasheet-disclosure-heading" className="text-sm font-bold text-[var(--text-primary)]">
                Integrated Data Sheet &amp; CSV Ledger
              </h2>
              <span className="hidden sm:inline-flex text-xs font-mono text-[var(--text-secondary)]">
                · {items.filter(i => !i.deletedAt).length} workspace records
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)] shrink-0">
              <span>{showDataSheetPanel ? 'Collapse' : 'Open Table'}</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${showDataSheetPanel ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </button>

          {showDataSheetPanel && (
            <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[var(--border-subtle)]">
              <React.Suspense fallback={<div className="p-6 text-center text-xs text-[var(--text-secondary)]">Loading Data Sheet...</div>}>
                <DataSheetView onEditTask={onEditTask} />
              </React.Suspense>
            </div>
          )}
        </section>
        )}

        {/* Life Pillars Filter & Quick Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 pb-1">
          {onSelectPillar && (
            <div
              className="flex items-center gap-1 p-0.5 rounded-xl border overflow-x-auto scrollbar-none"
              style={{
                background: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
              }}
            >
              {[
                {
                  id: 'all',
                  label: 'All',
                  icon: Globe,
                  count:
                    lifeProgression.physical.total +
                    lifeProgression.mental.total +
                    lifeProgression.relational.total +
                    lifeProgression.spiritual.total +
                    lifeProgression.financial.total,
                },
                { id: 'physical', label: 'Body', icon: Flame, count: lifeProgression.physical.total },
                { id: 'mental', label: 'Mind', icon: Brain, count: lifeProgression.mental.total },
                { id: 'relational', label: 'Social', icon: HeartHandshake, count: lifeProgression.relational.total },
                { id: 'spiritual', label: 'Spirit', icon: Sparkles, count: lifeProgression.spiritual.total },
                { id: 'financial', label: 'Money', icon: Briefcase, count: lifeProgression.financial.total }
              ].map(p => {
                const PIcon = p.icon;
                const isActive = activePillar === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPillar(p.id as any)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0"
                    style={{
                      background: isActive ? 'var(--accent-primary)' : 'transparent',
                      color: isActive ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }}
                  >
                    <PIcon size={13} className="opacity-85" />
                    <span>{p.label}</span>
                    <span
                      className="text-[11px] font-mono px-1.5 py-0.2 rounded-full tabular-nums"
                      style={{
                        background: isActive ? 'rgba(255,255,255,0.2)' : 'var(--bg-surface-elevated)',
                        color: isActive ? 'var(--accent-text)' : 'var(--text-tertiary)',
                      }}
                    >
                      {p.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="pill"
              onClick={() => setShowPlaybook(true)}
              className="text-xs font-semibold flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-surface)]/80"
              title={DECISION_FRAMEWORKS_LABEL}
            >
              <BookOpen size={13} className="text-[var(--text-tertiary)]" />
              <span>Methods ({DECISION_FRAMEWORKS_COUNT})</span>
            </Button>

            {onNavigateToUtils && (
              <Button
                type="button"
                variant="ghost"
                size="pill"
                onClick={() => onNavigateToUtils()}
                className="text-xs font-semibold flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--bg-surface)]/80"
                title={`Open ${REGISTERED_UTILITIES_LABEL}`}
              >
                <Sparkles size={13} className="text-[var(--text-tertiary)]" />
                <span>Hub ({REGISTERED_UTILITIES_COUNT} tools)</span>
              </Button>
            )}
          </div>
        </div>

        {/* Dynamic Display: Matrix or Life Dimensions Cockpit */}
        <AnimatePresence mode="popLayout" initial={false}>
          {(standaloneMatrix || dashboardTab === 'matrix') ? (
            /* Symmetrical Eisenhower Matrix Quadrants */
            <motion.div 
              key="matrix"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className={`grid gap-4 w-full ${
                isMobile 
                  ? 'grid-cols-1 auto-rows-auto' 
                  : 'grid-cols-1 md:grid-cols-2 min-h-[560px] pb-6'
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
            </motion.div>
          ) : (
            /* =========================================================================
               TRUE DASHBOARD OF LIFE COCKPIT (Second Brain, Health, Wealth & Pillars)
               ========================================================================= */
            <motion.div
              key="life-overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="space-y-5"
            >
            {/* 3 Core Life Dimensions Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 1. Second Brain (Mental Vault) */}
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl status-badge-info flex items-center justify-center">
                        <Brain size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">Second Brain</h4>
                        <span className="text-[10px] font-mono text-[var(--text-tertiary)]">Mental Knowledge Vault</span>
                      </div>
                    </div>
                    <span className="text-xl font-black font-mono text-[var(--status-info-ink)]">
                      {lifeProgression.notesCount}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)] block">Recent Knowledge Items:</span>
                    {lifeProgression.recentNotes.length > 0 ? (
                      <div className="space-y-1.5">
                        {lifeProgression.recentNotes.map(n => (
                          <div 
                            key={n.id}
                            onClick={() => onNavigateSection?.('notes')}
                            className="p-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <FileText size={12} className="text-[var(--status-info-ink)] shrink-0" />
                            <span className="truncate">{n.title}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)] italic">No notes yet. Capture your first thought.</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigateSection?.('notes')}
                    className="text-xs font-bold text-[var(--status-info-ink)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Second Brain</span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSection?.('mindmap')}
                    className="text-xs font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Mind Map Graph →
                  </button>
                </div>
              </div>

              {/* 2. Fitness & Physical Health */}
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl status-badge-success flex items-center justify-center">
                        <Activity size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">Fitness & Health</h4>
                        <span className="text-[10px] font-mono text-[var(--text-tertiary)]">Physical Vitality</span>
                      </div>
                    </div>
                    <span className="text-xl font-black font-mono text-[var(--status-success-ink)]">
                      {lifeProgression.physical.done}/{lifeProgression.physical.total}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[var(--text-secondary)] font-medium">Physical Workload Progress</span>
                        <span className="font-mono font-bold text-[var(--text-primary)]">{lifeProgression.physical.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                        <div 
                          className="h-full bg-[var(--status-success)] rounded-full transition-all"
                          style={{ width: `${lifeProgression.physical.pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Flame size={16} className="text-amber-500" />
                        <span className="text-xs font-bold text-[var(--text-primary)]">Daily Habit Streak</span>
                      </div>
                      <span className="font-mono text-xs font-black text-amber-500">
                        {lifeProgression.maxHabitStreak} Days Active
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigateSection?.('habits')}
                    className="text-xs font-bold ui-icon-accent hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Habits & Streaks</span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTaskClick('do')}
                    className="text-xs font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    + Log Health Task
                  </button>
                </div>
              </div>

              {/* 3. Business & Financial Horizons */}
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
                        <DollarSign size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">Business & Wealth</h4>
                        <span className="text-[10px] font-mono text-[var(--text-tertiary)]">Financial Execution</span>
                      </div>
                    </div>
                    <span className="text-xl font-black font-mono text-cyan-600 dark:text-cyan-400">
                      {lifeProgression.financial.done}/{lifeProgression.financial.total}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[var(--text-secondary)] font-medium">Deliverables Completion</span>
                        <span className="font-mono font-bold text-[var(--text-primary)]">{lifeProgression.financial.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                        <div 
                          className="h-full bg-cyan-500 rounded-full transition-all"
                          style={{ width: `${lifeProgression.financial.pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-cyan-500/5 border border-cyan-500/15 flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">Active High-Leverage Tasks</span>
                      <span className="font-mono text-xs font-black text-cyan-600 dark:text-cyan-400">
                        {lifeProgression.financial.active} Pending
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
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
                    className="text-xs font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Projects Horizon →
                  </button>
                </div>
              </div>
            </div>

            {/* 5 Life Pillars Balance Radar & Comprehensive Health */}
            <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <Layers size={16} className="ui-icon-accent" />
                    <span>5 Life Pillars Systemic Balance</span>
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)]">Continuous cognitive calibration across all five vital dimensions</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection?.('architecture')}
                  className="text-xs font-bold ui-icon-accent hover:underline cursor-pointer self-start sm:self-auto"
                >
                  System Architecture Blueprint →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
                {[
                  { name: 'Body', data: lifeProgression.physical, color: 'from-emerald-500 to-green-600', icon: Activity, id: 'physical' as PillarId },
                  { name: 'Mind', data: lifeProgression.mental, color: 'from-sky-500 to-blue-600', icon: Brain, id: 'mental' as PillarId },
                  { name: 'Social', data: lifeProgression.relational, color: 'from-rose-500 to-pink-600', icon: HeartHandshake, id: 'relational' as PillarId },
                  { name: 'Spirit', data: lifeProgression.spiritual, color: 'from-purple-500 to-indigo-600', icon: Sparkles, id: 'spiritual' as PillarId },
                  { name: 'Money', data: lifeProgression.financial, color: 'from-cyan-500 to-teal-600', icon: DollarSign, id: 'financial' as PillarId },
                ].map(p => {
                  const PIcon = p.icon;
                  return (
                    <div 
                      key={p.name}
                      onClick={() => onSelectPillar?.(p.id)}
                      className="p-3.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-[var(--accent-primary)]/50 transition-all cursor-pointer group space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text-primary)]">
                          <PIcon size={13} />
                          {p.name}
                        </span>
                        <span className="text-meta">{p.data.done}/{p.data.total}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${p.color} rounded-full transition-all`} 
                          style={{ width: `${p.data.pct}%` }} 
                        />
                      </div>
                      <div className="flex items-center justify-between text-meta">
                        <span>{p.data.active} active</span>
                        <span>{p.data.pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
          </>
        ) : (
          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/25 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs my-2">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <Eye size={16} className="shrink-0" />
              <span>Zen Focus Mode active. Matrices, charts, and backlogs are collapsed to protect your attention.</span>
            </div>
            <button 
              type="button" 
              onClick={() => setIsFocusMode(false)} 
              className="px-3.5 py-1.5 rounded-xl font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 transition-colors cursor-pointer select-none shrink-0"
            >
              Exit Zen (Show All)
            </button>
          </div>
        )}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-modal)] text-[var(--text-primary)] text-[13px] font-medium max-w-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" />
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
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto" onClick={() => setShowPlaybook(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Productivity Methods Playbook"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl shadow-[var(--shadow-modal)] overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col my-auto"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-[var(--border-default)] flex flex-col gap-4 shrink-0 bg-[var(--bg-surface-elevated)]/60">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl ui-badge-accent flex items-center justify-center shrink-0">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                      <span>15 Methods to Master Your Time</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ui-badge-accent">
                        {playbookCategory === "all" ? `${PRODUCTIVITY_METHODS.length} Frameworks` : playbookCategory === "15-mastery" ? "15 Core Methods" : playbookCategory}
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Curated from cognitive psychology, time-boxing science, and high-performance workflow systems.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPlaybook(false)}
                  aria-label="Close playbook modal"
                  className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] cursor-pointer transition-colors shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              {/* View Filter Switcher & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                  {[
                    { id: 'all', label: `All (${PRODUCTIVITY_METHODS.length})`, icon: Sparkles },
                    { id: 'Time Mastery', label: 'Time Mastery', icon: Timer },
                    { id: 'Accelerated Learning', label: '10x Learning', icon: Brain },
                    { id: 'Stress & Energy', label: 'Stress & Energy', icon: Activity },
                    { id: 'Anti-Patterns (Wasters)', label: '12 Time Wasters', icon: ShieldAlert },
                    { id: 'Execution Flow', label: 'Execution Flow', icon: Workflow },
                    { id: '15-mastery', label: '15 Core', icon: Star }
                  ].map(tab => {
                    const TIcon = tab.icon;
                    const isSel = playbookCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPlaybookCategory(tab.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          isSel
                            ? "sankalp-btn-primary shadow-xs"
                            : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <TIcon size={12} className={isSel ? 'text-current' : 'opacity-70'} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={playbookSearch}
                    onChange={(e) => setPlaybookSearch(e.target.value)}
                    placeholder="Search methods, authors, rules..."
                    aria-label="Search productivity methods"
                    className="w-full pl-8 pr-3 py-1.5 rounded-full text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)]"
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
                    className="p-4 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center shrink-0 shadow-2xs">
                            {renderMethodIcon(method.icon)}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-[var(--text-muted)] block -mb-0.5">#{index + 1}</span>
                            <h4 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] transition-colors leading-tight">
                              {method.name}
                            </h4>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${method.badgeColor} shrink-0`}>
                          {method.targetUtilName}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-medium">
                        {method.tagline}
                      </p>

                      {/* Infographic Actionable Steps / Micro-Bullets */}
                      {method.steps && method.steps.length > 0 && (
                        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                          {method.steps.map((step, sIdx) => (
                            <div 
                              key={sIdx}
                              className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[10.5px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                              <span className="truncate">{step}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
                          <Sparkles size={11} className="ui-icon-accent" />
                          <span>Origin: {method.origin}</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] font-mono italic leading-snug">
                          &ldquo;{method.rule}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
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
                        className="px-3 py-1.5 rounded-xl sankalp-btn-primary font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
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
            <div className="p-4 border-t border-[var(--border-default)] bg-[var(--bg-surface-elevated)]/60 flex items-center justify-between text-xs text-[var(--text-tertiary)]">
              <span className="font-mono">
                {playbookCategory === "all" ? DECISION_FRAMEWORKS_LABEL : playbookCategory === "15-mastery" ? "15 Time Mastery Methods" : `${playbookCategory} Frameworks`} • {REGISTERED_UTILITIES_LABEL}
              </span>
              <button
                type="button"
                onClick={() => setShowPlaybook(false)}
                className="px-4 py-1.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold cursor-pointer transition-colors"
              >
                Close Playbook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-MINUTE RULE SPRINT MODAL (Elevated Path #3) */}
      {showFiveMinModal && (
        <div 
          onClick={() => setShowFiveMinModal(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div 
            role="dialog"
            aria-modal="true"
            aria-label="5-Minute Rule Sprint"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-modal)] p-6 text-center space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="w-12 h-12 rounded-2xl status-badge-info mx-auto flex items-center justify-center">
              <Timer size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">The 5-Minute Rule Sprint</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Elevated Path Principle: Starting is the hardest part. Commit to 300 seconds; you can stop if you want.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-2">
              <div className="text-3xl font-mono font-black text-[var(--status-info-ink)] tabular-nums">
                {Math.floor(fiveMinSecs / 60).toString().padStart(2, '0')}:{(fiveMinSecs % 60).toString().padStart(2, '0')}
              </div>
              <div className="text-xs text-[var(--text-primary)] font-semibold truncate">
                Active: "{theMainThing?.title || 'The Main Thing'}"
              </div>
              <p className="text-[11px] text-[var(--text-tertiary)] italic">
                95% of the time, once you start, momentum carries you forward.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setIsFiveMinRunning(!isFiveMinRunning)}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition-all cursor-pointer"
              >
                {isFiveMinRunning ? 'Pause' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => setFiveMinSecs(300)}
                className="px-3 py-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] font-bold text-xs cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFiveMinSecs(prev => prev + 300)}
                className="px-3 py-2 rounded-xl status-badge-info font-bold text-xs cursor-pointer"
              >
                +5m
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFiveMinModal(false);
                  if (theMainThing) {
                    setFlowTask(theMainThing);
                    setShowFlowCockpit(true);
                  }
                }}
                className="px-4 py-2 rounded-xl sankalp-btn-primary font-bold text-xs cursor-pointer"
              >
                Full Flow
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
            role="dialog"
            aria-modal="true"
            aria-label="Do Nothing Chamber"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-modal)] p-6 text-center space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="w-12 h-12 rounded-2xl status-badge-warning mx-auto flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">The "Do Nothing" Chamber</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Raymond Chandler Principle: You do not have to work, but you cannot do anything else.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-2">
              <div className="text-xs font-bold text-[var(--text-primary)]">Only 2 choices exist right now:</div>
              <div className="text-xs ui-icon-accent font-semibold">1. Work on "{theMainThing?.title || 'The Main Thing'}"</div>
              <div className="text-xs text-[var(--text-tertiary)] font-medium">2. Sit in complete silence and do NOTHING (literally)</div>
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
                className="flex-1 py-2.5 rounded-xl sankalp-btn-primary font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Play size={13} className="fill-current" />
                <span>Option 1: Work on Task</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDoNothingModal(false)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] font-bold text-xs transition-colors cursor-pointer"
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
