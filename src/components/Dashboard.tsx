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
  AlertTriangle,
  Play,
  CheckCircle2,
  ChevronRight,
  X
} from 'lucide-react';
import { FlowCockpitModal } from './focus/FlowCockpitModal';
import { ResistanceBusterModal } from './productivity/ResistanceBusterModal';
import { DecisionDuelModal } from './productivity/DecisionDuelModal';
import { PRODUCTIVITY_METHODS, type UtilityId } from './productivity/ProductivityUtilsView';

interface DashboardProps {
  activePillar: PillarId;
  isMobile: boolean;
  onAddTaskClick: (quadrantId: string) => void;
  onEditTask: (task: Item) => void;
  onNavigateToUtils?: (utilId?: UtilityId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  activePillar, 
  isMobile, 
  onAddTaskClick, 
  onEditTask,
  onNavigateToUtils
}) => {
  const items = useStore(state => state.items);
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
        {/* Productivity Telemetry Strip */}
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
          <MetricCard 
            title="Active Queue" 
            value={stats.totalActive} 
            trend={stats.completionRate} 
            trendLabel="done"
            icon={CheckSquare} 
            colorScheme="blue" 
            subtitle="Pending execution"
          />
          <MetricCard 
            title="Q1 Do First" 
            value={stats.q1DoTasks} 
            trend={stats.q1DoTasks > 0 ? 'Urgent' : 'Clear'} 
            icon={Flame} 
            colorScheme="red" 
            subtitle="Urgent & High Impact"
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
            title={`${activePillar} Pillar`} 
            value={stats.pillarActive} 
            icon={Target} 
            colorScheme="purple" 
            subtitle={`Active in ${activePillar}`}
          />
        </div>
 
        {/* Brian Tracy's "Eat That Frog" MIT banner (from Suhail & Upwork articles) */}
        {morningFrog && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 text-base">
                🐸
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Eat That Frog (MIT)
                  </span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    Brian Tracy: Complete your hardest task first
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {morningFrog.title}
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  setFlowTask(morningFrog);
                  setShowFlowCockpit(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Play size={13} className="fill-current" />
                <span>Eat Frog Now</span>
              </button>
              <button
                type="button"
                onClick={() => toggleTaskStatus(morningFrog.id)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-emerald-500/20 text-slate-600 dark:text-slate-300 hover:text-emerald-400 border border-slate-200 dark:border-white/[0.08] cursor-pointer transition-colors"
                title="Mark Frog Done"
              >
                <CheckCircle2 size={16} />
              </button>
            </div>
          </div>
        )}

        {/* HBS Prof. Joseph Fuller Q1 Urgency Bias Warning (from Harvard Business School article) */}
        {stats.q1DoTasks > 6 && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-amber-500 flex items-center gap-2">
                <span>HBS Prioritization Warning: Urgency Bias Detected</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {stats.q1DoTasks} Tasks in Q1
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                Prof. Joseph Fuller (Harvard Business School): <em>&ldquo;When managers learn something new, instinct is to intervene immediately. Cap Q1 at 5–7 tasks to protect strategic Q2 work.&rdquo;</em> Drag non-immediate tasks to <strong>Q2 (Schedule)</strong> or <strong>Q3 (Delegate)</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Action bar with Prioritization Methods, Decision Duel & Hub Shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">
              Eisenhower Action Matrix
            </span>
            <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
              • Drag & drop across 4 decision quadrants
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPlaybook(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-500 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              title="12 Science-Backed Prioritization Frameworks"
            >
              <BookOpen size={13} className="text-amber-400" />
              <span>Methods & Rules ({PRODUCTIVITY_METHODS.length})</span>
            </button>

            {onNavigateToUtils && (
              <button
                type="button"
                onClick={() => onNavigateToUtils()}
                className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-500 dark:text-indigo-400 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                title="Open full 14-tool offline Productivity Hub"
              >
                <Sparkles size={13} className="text-indigo-400" />
                <span>Hub (14 Tools)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowDecisionDuel(true)}
              className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-indigo-500/15 border border-indigo-500/30 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm group cursor-pointer"
              title="When paralyzed by choices, use tournament choice to find your #1 priority"
            >
              <Swords className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Decide For Me</span>
              <span className="sm:hidden">Duel</span>
            </button>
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
        <FlowCockpitModal
          task={flowTask}
          isOpen={showFlowCockpit}
          onClose={() => setShowFlowCockpit(false)}
        />
      )}

      {/* Task Resistance & Procrastination Buster */}
      {showResistanceBuster && resistanceTask && (
        <ResistanceBusterModal
          task={resistanceTask}
          isOpen={showResistanceBuster}
          onClose={() => setShowResistanceBuster(false)}
          onStartFocus={(t) => {
            setFlowTask(t);
            setShowFlowCockpit(true);
          }}
        />
      )}

      {/* Binary Decision Duel Modal */}
      {showDecisionDuel && (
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
      )}

      {/* PRODUCTIVITY METHODS & RULES PLAYBOOK MODAL */}
      {showPlaybook && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col my-auto">
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-[#414441] flex items-center justify-between gap-4 shrink-0 bg-slate-50/50 dark:bg-[#0a0a0a]/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Productivity Methods & Rules Playbook</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                      12 Science-Backed Frameworks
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
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 rounded-xl bg-slate-100 dark:bg-[#191a19] border border-slate-200 dark:border-white/[0.08] cursor-pointer transition-colors shrink-0"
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
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/80 dark:border-white/[0.06] hover:border-indigo-500/40 transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-400 transition-colors">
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

                      <div className="p-2.5 rounded-xl bg-white dark:bg-[#191a19] border border-slate-200/60 dark:border-white/[0.04] space-y-1">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          <Sparkles size={11} className="text-amber-400" />
                          <span>Origin: {method.origin}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 font-mono italic leading-snug">
                          &ldquo;{method.rule}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-white/[0.04] flex items-center justify-between">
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
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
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
              <span className="font-mono">12 Science-Backed Rules • Integrated with 14 Offline Utilities</span>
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
