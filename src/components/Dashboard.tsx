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
  Swords,
  BookOpen,
  Sparkles,
  Play,
  CheckCircle2,
  ChevronRight,
  X
} from 'lucide-react';
import { HUB_TOOL_COUNT, PRODUCTIVITY_METHODS, type UtilityId } from './productivity/productivityMethodsData';
import { DimensionFilter } from './DimensionFilter';

const FlowCockpitModal = React.lazy(() => import('./focus/FlowCockpitModal').then(m => ({ default: m.FlowCockpitModal })));
const ResistanceBusterModal = React.lazy(() => import('./productivity/ResistanceBusterModal').then(m => ({ default: m.ResistanceBusterModal })));
const DecisionDuelModal = React.lazy(() => import('./productivity/DecisionDuelModal').then(m => ({ default: m.DecisionDuelModal })));

interface DashboardProps {
  activePillar: PillarId;
  onSelectPillar?: (pillar: PillarId) => void;
  isMobile: boolean;
  onAddTaskClick: (quadrantId: string) => void;
  onEditTask: (task: Item) => void;
  onNavigateToUtils?: (utilId?: UtilityId) => void;
  onOpenDailyBriefing?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  activePillar, 
  onSelectPillar,
  isMobile, 
  onAddTaskClick, 
  onEditTask,
  onNavigateToUtils,
  onOpenDailyBriefing
}) => {
  const items = useStore(state => state.items);
  const user = useStore(state => state.user);
  const updateItem = useStore(state => state.updateItem);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [flowTask, setFlowTask] = useState<Item | null>(null);
  const [showFlowCockpit, setShowFlowCockpit] = useState(false);
  const [resistanceTask, setResistanceTask] = useState<Item | null>(null);
  const [showResistanceBuster, setShowResistanceBuster] = useState(false);
  const [showDecisionDuel, setShowDecisionDuel] = useState(false);
  const [showPlaybook, setShowPlaybook] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const showPrivate = useStore(state => state.showPrivate);
  const qTasks = selectDashboardTasks(items, activePillar, showPrivate);
  const activeTask = useMemo(() => items.find(i => i.id === activeId), [activeId, items]);

  // Brian Tracy's "Eat That Frog" - Most Important Task (MIT) from Suhail & Upwork
  const q1Tasks = useMemo(() => {
    return qTasks.filter(t => t.quadrant === 'do' && t.status !== 'done' && t.status !== 'dropped');
  }, [qTasks]);
  const morningFrog = q1Tasks[0] || null;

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
      i.pillar === activePillar && 
      i.status !== 'done' && 
      i.status !== 'dropped'
    ).length;
    
    const completionRate = totalActive + doneThisWeek > 0 
      ? Math.round((doneThisWeek / (totalActive + doneThisWeek)) * 100) 
      : 0;

    return {
      totalActive,
      q1DoTasks,
      doneThisWeek,
      pillarActive,
      completionRate: `${completionRate}%`
    };
  }, [items, activePillar, currentTimestamp]);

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
      <div className="flex flex-col gap-4 w-full">
        {/* Executive Hero Greeting Banner — Architectural Curved Alcove */}
        <div className="relative overflow-hidden arch-alcove cove-lighting p-5 sm:p-6 md:p-7 bg-gradient-to-br from-[#FFFFFF] via-[#F8FAF7] to-[#EAF2E8] dark:from-[#181F19] dark:to-[#181F19] backdrop-blur-md border border-[#E1E8DF] dark:border-[#303B30] flex flex-col md:flex-row md:items-center justify-between gap-5 group shadow-[0_4px_24px_rgba(46,125,91,0.06)]">
          {/* Subtle Ambient Recessed Light Aura mimicking cove illumination */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#2E7D5B]/20 via-[#4CAF50]/10 to-transparent rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF2E8] dark:bg-white/[0.06] border border-[#DCE5D8] dark:border-white/[0.08] text-[#2E7D5B] dark:text-slate-300 text-xs font-bold mb-2.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#4CAF50] animate-pulse" />
              <span>SANKALP Autonomous OS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#202820] dark:text-white font-sans">
              Hello, {user?.name?.split(' ')[0] || 'there'}.
            </h1>
            <p className="text-xs sm:text-sm text-[#667166] dark:text-slate-400 mt-1 max-w-2xl leading-relaxed font-medium">
              Five life pillars, Eisenhower execution, and a flow session when the hardest task is waiting.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenDailyBriefing ? onOpenDailyBriefing() : onNavigateToUtils ? onNavigateToUtils() : null}
              className="px-5 py-2.5 rounded-full bg-[#2E7D5B] text-white hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm shadow-[#2E7D5B]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Sparkles size={15} />
              <span>Executive Daily Briefing ↗</span>
            </button>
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

        {/* Productivity Telemetry Strip (Boardless Glass Tiles) */}
        <div className={`grid gap-3.5 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
          <MetricCard 
            title="Active Queue" 
            value={stats.totalActive} 
            trend={stats.completionRate} 
            trendLabel="done"
            icon={CheckSquare} 
            colorScheme="green" 
            subtitle="Pending execution"
          />
          <MetricCard 
            title="Q1 Do First" 
            value={stats.q1DoTasks} 
            trend={stats.q1DoTasks > 6 ? 'Cap 5–7' : stats.q1DoTasks > 0 ? 'Urgent' : 'Clear'} 
            trendLabel={stats.q1DoTasks > 6 ? 'alert' : undefined}
            icon={Flame} 
            colorScheme={stats.q1DoTasks > 6 ? 'red' : stats.q1DoTasks > 0 ? 'amber' : 'green'} 
            subtitle={stats.q1DoTasks > 6 ? 'Over the 5–7 Q1 cap' : 'Urgent and high impact'}
          />
          <MetricCard 
            title="7D Velocity" 
            value={stats.doneThisWeek} 
            trend={stats.doneThisWeek > 0 ? `+${stats.doneThisWeek}` : '0'} 
            trendLabel="done"
            icon={TrendingUp} 
            colorScheme="green" 
            subtitle="Completed this week"
          />
          <MetricCard 
            title={`${activePillar.charAt(0).toUpperCase() + activePillar.slice(1)} Stream`} 
            value={stats.pillarActive} 
            icon={Target} 
            colorScheme="purple" 
            subtitle={`${stats.pillarActive} tasks in focus`}
          />
        </div>
 
        {/* Highest-Leverage Priority Task (Brian Tracy's MIT) - Architectural Spotlight Alcove */}
        {morningFrog && (
          <div className="relative overflow-hidden arch-alcove cove-lighting p-5 sm:p-6 rounded-[28px] sm:rounded-[34px] bg-gradient-to-r from-[#FFFFFF] via-[#F8FAF7] to-[#EAF2E8] dark:bg-[#181F19]/95 border-2 border-[#2E7D5B]/30 dark:border-white/[0.08] shadow-[0_6px_24px_rgba(46,125,91,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
            {/* Top Specular Micro-Highlight Line */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#2E7D5B]/30 dark:via-white/10 to-transparent pointer-events-none" />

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
              <button
                type="button"
                onClick={() => {
                  setFlowTask(morningFrog);
                  setShowFlowCockpit(true);
                }}
                className="px-5 py-2.5 rounded-full bg-[#2E7D5B] text-white hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] font-bold text-xs flex items-center gap-2 cursor-pointer shadow-sm shadow-[#2E7D5B]/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Play size={11} className="fill-current" />
                <span>Launch Flow Session</span>
              </button>
              <button
                type="button"
                onClick={() => toggleTaskStatus(morningFrog.id)}
                className="w-9 h-9 rounded-full bg-white dark:bg-[#161B22] hover:bg-[#EAF2E8] hover:text-[#2E7D5B] text-[#667166] border border-[#E1E8DF] dark:border-white/[0.1] hover:border-[#2E7D5B]/50 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
                title="Mark Done"
              >
                <CheckCircle2 size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Action bar with Prioritization Methods, Decision Duel & Hub Shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#202820] dark:text-slate-400 font-mono uppercase tracking-wider">
              Eisenhower Action Matrix
            </span>
            <span className="text-[11px] text-[#667166] dark:text-slate-500 font-mono hidden sm:inline">
              • 4-quadrant decision model
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPlaybook(true)}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#161B22] hover:bg-[#EAF2E8] dark:hover:bg-white/[0.04] border border-[#E1E8DF] dark:border-white/[0.08] text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
              title={`${PRODUCTIVITY_METHODS.length} Science-Backed Prioritization Frameworks`}
            >
              <BookOpen size={13} className="text-[#2E7D5B]" />
              <span>Methods ({PRODUCTIVITY_METHODS.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDecisionDuel(true)}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#161B22] hover:bg-[#EAF2E8] dark:hover:bg-white/[0.04] border border-[#E1E8DF] dark:border-white/[0.08] text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
              title="Compare tasks side-by-side (Duel)"
            >
              <Swords size={13} className="text-[#2E7D5B]" />
              <span>Decision Duel</span>
            </button>

            {onNavigateToUtils && (
              <button
                type="button"
                onClick={() => onNavigateToUtils()}
                className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#161B22] hover:bg-[#EAF2E8] dark:hover:bg-white/[0.04] border border-[#E1E8DF] dark:border-white/[0.08] text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                title={`Open full ${HUB_TOOL_COUNT}-tool offline Productivity Hub`}
              >
                <Sparkles size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                <span>Hub ({HUB_TOOL_COUNT} tools)</span>
              </button>
            )}
          </div>
        </div>

        {/* Symmetrical Eisenhower Matrix Quadrants */}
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

      {/* Binary Decision Duel Modal */}
      {showDecisionDuel && (
        <React.Suspense fallback={null}>
          <DecisionDuelModal
            tasks={items.filter(i => (i.type === 'task' || !i.type) && !i.deletedAt && !i.isArchived)}
            isOpen={showDecisionDuel}
            onClose={() => setShowDecisionDuel(false)}
            onStartFocus={(t) => {
              setFlowTask(t);
              setShowFlowCockpit(true);
            }}
            onBustResistance={(t) => {
              setResistanceTask(t);
              setShowResistanceBuster(true);
            }}
          />
        </React.Suspense>
      )}

      {/* PRODUCTIVITY METHODS & RULES PLAYBOOK MODAL */}
      {showPlaybook && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col my-auto">
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-[#303B30] flex items-center justify-between gap-4 shrink-0 bg-slate-50/50 dark:bg-[#101510]/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#2E7D5B]/10 border border-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center shrink-0">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Productivity Methods & Rules Playbook</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                      {PRODUCTIVITY_METHODS.length} Science-Backed Frameworks
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Grounded in cognitive science, management research, and decision theory. Pick any method to launch its paired utility.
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

            {/* Playbook Cards Grid */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRODUCTIVITY_METHODS.map((method, index) => (
                  <div
                    key={method.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-[#202A21] border border-slate-200/80 dark:border-[#303B30] hover:border-[#2E7D5B]/60 transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-[#181F19] text-slate-600 dark:text-[#A5B0A3] text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors">
                            {method.name}
                          </h4>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${method.badgeColor} shrink-0`}>
                          {method.targetUtilName}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {method.tagline}
                      </p>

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
                          } else if (typeof window !== 'undefined') {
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
              <span className="font-mono">{PRODUCTIVITY_METHODS.length} Science-Backed Rules • Integrated with 15 Offline Utilities</span>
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
    </DndContext>
  );
};
