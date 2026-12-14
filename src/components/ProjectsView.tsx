import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { PILLARS } from '../theme/tokens';
import type { Item } from '../types';
import { useToast } from './common/toastContext';
import { soundEngine } from '../utils/soundEngine';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import { 
  Target, 
  FolderKanban, 
  Plus, 
  ChevronRight, 
  ChevronDown, 
  Check, 
  Edit3, 
  Trash2, 
  Flame, 
  Brain, 
  Heart, 
  Star, 
  TrendingUp,
  AlertTriangle,
  Clock,
  Scissors,
  RefreshCw,
  Calendar,
  Circle,
  Trophy,
  Layers
} from 'lucide-react';

interface ProjectsViewProps {
  onEditTask: (item: Item) => void;
  onNewGoal: () => void;
  onNewProject: (goalId?: string) => void;
  onNewTaskInProject: (projectId: string, pillar?: string) => void;
  onBackToMatrix?: () => void;
}

const PILLAR_ICONS: Record<string, any> = {
  physical: Flame,
  mental: Brain,
  relational: Heart,
  spiritual: Star,
  financial: TrendingUp,
};

export const ProjectsView = ({ 
  onEditTask, 
  onNewGoal, 
  onNewProject, 
  onNewTaskInProject,
  onBackToMatrix
}: ProjectsViewProps) => {
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);
  const updateItem = useStore(state => state.updateItem);
  const trashItem = useStore(state => state.trashItem);
  const { addToast } = useToast();

  const [viewTab, setViewTab] = useState<'projects' | 'goals' | 'principles'>('projects');
  const [goalFocusFilter, setGoalFocusFilter] = useState<'all' | 'top5' | 'avoid'>('all');
  const [goalHorizonFilter, setGoalHorizonFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
  const [goalRefTime] = useState(() => Date.now());
  const [newPrincipleTitle, setNewPrincipleTitle] = useState('');
  const [newPrincipleBody, setNewPrincipleBody] = useState('');
  const [newPrinciplePillar, setNewPrinciplePillar] = useState<'physical' | 'mental' | 'relational' | 'spiritual' | 'financial'>('mental');
  const [filterPillar, setFilterPillar] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [expandedGoals, setExpandedGoals] = useState<Record<string, boolean>>({});
  const [newMilestoneTexts, setNewMilestoneTexts] = useState<Record<string, string>>({});

  const toggleExpand = (id: string) => {
    setExpandedProjects(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpandGoal = (id: string) => {
    setExpandedGoals(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleGoalMilestone = async (goal: Item, milestoneIndex: number) => {
    const currentList = goal.subtasksList || [];
    const updated = currentList.map((m, idx) => idx === milestoneIndex ? { ...m, done: !m.done } : m);
    await updateItem(goal.id, { subtasksList: updated });
    soundEngine.playTaskDone();
    hapticSuccess();
    addToast('Milestone Updated', `Progress updated for "${goal.title}"`, 'success');
  };

  const handleAddGoalMilestone = async (goal: Item) => {
    const text = (newMilestoneTexts[goal.id] || '').trim();
    if (!text) return;
    const currentList = goal.subtasksList || [];
    const updated = [...currentList, { id: `m-${Date.now()}`, title: text, done: false }];
    await updateItem(goal.id, { subtasksList: updated });
    setNewMilestoneTexts(prev => ({ ...prev, [goal.id]: '' }));
    soundEngine.playClick();
    hapticTap();
    addToast('Milestone Added', `Added milestone to "${goal.title}"`, 'info');
  };

  const handleToggleGoalStatus = async (goal: Item) => {
    const nextStatus = goal.status === 'done' ? 'todo' : 'done';
    await updateItem(goal.id, { 
      status: nextStatus,
      completedAt: nextStatus === 'done' ? Date.now() : undefined 
    });
    if (nextStatus === 'done') {
      soundEngine.playLevelUp();
      hapticSuccess();
      addToast('Goal Conquered! 🏆 +200 XP', `Achieved major life goal: "${goal.title}"!`, 'success');
    } else {
      soundEngine.playClick();
      addToast('Goal Reactivated', `Goal "${goal.title}" returned to active missions.`, 'info');
    }
  };

  const activeItems = useMemo(() => {
    return items.filter(i => !i.deletedAt && !i.isArchived);
  }, [items]);

  const goals = useMemo(() => {
    return activeItems.filter(i => i.type === 'goal');
  }, [activeItems]);

  const projects = useMemo(() => {
    return activeItems.filter(i => i.type === 'project');
  }, [activeItems]);

  const tasks = useMemo(() => {
    return activeItems.filter(i => i.type === 'task');
  }, [activeItems]);

  // Map tasks to project (by projectId matching project.id or project.title)
  const tasksByProject = useMemo(() => {
    const map = new Map<string, Item[]>();
    projects.forEach(p => map.set(p.id, []));

    tasks.forEach(t => {
      if (!t.projectId) return;
      // Match by ID
      if (map.has(t.projectId)) {
        map.get(t.projectId)!.push(t);
        return;
      }
      // Match by Title (backward-compatibility for legacy string tags)
      const matchingProj = projects.find(p => p.title.toLowerCase() === t.projectId?.toLowerCase());
      if (matchingProj) {
        map.get(matchingProj.id)?.push(t);
      }
    });
    return map;
  }, [projects, tasks]);

  // Rolling 14-day daily velocity (minutes/day) per pillar
  const rollingVelocityByPillar = useMemo(() => {
    const fourteenDaysAgo = Date.now() - 14 * 86400 * 1000;
    const completedTasks = items.filter(i => 
      !i.deletedAt && 
      i.type === 'task' && 
      i.status === 'done' && 
      (i.updatedAt >= fourteenDaysAgo)
    );

    const minutesMap: Record<string, number> = {
      physical: 0,
      mental: 0,
      relational: 0,
      spiritual: 0,
      financial: 0
    };

    completedTasks.forEach(t => {
      const p = t.pillar || 'mental';
      const mins = t.estMinutes || 30;
      minutesMap[p] = (minutesMap[p] || 0) + mins;
    });

    const dailyVelocity: Record<string, number> = {};
    Object.keys(minutesMap).forEach(p => {
      dailyVelocity[p] = Math.round(minutesMap[p] / 14);
    });

    return dailyVelocity;
  }, [items]);

  const handlePruneToMvp = (projectId: string, projectTasks: Item[]) => {
    const pending = projectTasks.filter(t => t.status !== 'done');
    if (pending.length === 0) return;

    let prunedCount = 0;
    pending.forEach(t => {
      if (t.quadrant && t.quadrant !== 'do') {
        updateItem(t.id, { 
          status: 'waiting', 
          priority: 'low',
          isMvpPruned: true,
          body: (t.body || '') + '\n[Pruned to MVP Phase 2]' 
        });
        prunedCount++;
      }
    });

    if (prunedCount === 0 && pending.length > 2) {
      const toPrune = pending.slice(Math.ceil(pending.length * 0.6));
      toPrune.forEach(t => {
        updateItem(t.id, { 
          status: 'waiting', 
          priority: 'low',
          isMvpPruned: true,
          body: (t.body || '') + '\n[Pruned to MVP Phase 2]' 
        });
        prunedCount++;
      });
    }

    updateItem(projectId, { isMvpPruned: true });
  };

  const handleRecalibrateDate = (projectId: string, daysNeeded: number) => {
    const realisticDate = Date.now() + daysNeeded * 86400 * 1000;
    updateItem(projectId, { 
      targetDate: realisticDate, 
      deadline: realisticDate,
      isMvpPruned: false 
    });
  };

  // Overall metric stats
  const stats = useMemo(() => {
    let totalTasksInProjects = 0;
    let completedTasksInProjects = 0;

    projects.forEach(p => {
      const pTasks = tasksByProject.get(p.id) || [];
      totalTasksInProjects += pTasks.length;
      completedTasksInProjects += pTasks.filter(t => t.status === 'done').length;
    });

    const completionRate = totalTasksInProjects > 0 
      ? Math.round((completedTasksInProjects / totalTasksInProjects) * 100) 
      : 0;

    const velocities = Object.values(rollingVelocityByPillar);
    const avgVelocity = Math.round(velocities.reduce((a, b) => a + b, 0) / velocities.length);

    return {
      totalGoals: goals.length,
      totalProjects: projects.length,
      totalTasks: totalTasksInProjects,
      completedTasks: completedTasksInProjects,
      completionRate,
      avgVelocity
    };
  }, [goals, projects, tasksByProject, rollingVelocityByPillar]);

  // Filtered lists
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      if (filterPillar !== 'all' && p.pillar !== filterPillar) return false;
      const pTasks = tasksByProject.get(p.id) || [];
      const isCompleted = p.status === 'done' || (pTasks.length > 0 && pTasks.every(t => t.status === 'done'));
      if (filterStatus === 'active' && isCompleted) return false;
      if (filterStatus === 'completed' && !isCompleted) return false;
      return true;
    });
  }, [projects, filterPillar, filterStatus, tasksByProject]);

  const top5Stats = useMemo(() => {
    const activeGoals = goals.filter(g => g.status !== 'done');
    const pinnedCount = activeGoals.filter(g => g.isPriority).length;
    const avoidCount = activeGoals.length - pinnedCount;
    return { activeTotal: activeGoals.length, pinnedCount, avoidCount };
  }, [goals]);

  const handleToggleGoalTop5 = async (goal: Item) => {
    if (goal.status === 'done') return;
    if (!goal.isPriority && top5Stats.pinnedCount >= 5) {
      hapticTap();
      addToast(
        'Top 5 Focus Locked',
        'Unpin one goal before adding another (Warren Buffett 25/5 Rule).',
        'warning'
      );
      return;
    }
    const nextPinned = !goal.isPriority;
    await updateItem(goal.id, { isPriority: nextPinned });
    hapticTap();
    if (nextPinned) {
      soundEngine.playClick('sharp');
      addToast('Added to Top 5', `"${goal.title}" is now locked in your Top 5 Focus.`, 'success');
    } else {
      soundEngine.playClick('subtle');
      addToast('Moved to Avoid List', `"${goal.title}" removed from Top 5 Focus.`, 'info');
    }
  };

  const classifyGoalHorizon = (goal: Item): 'short' | 'medium' | 'long' => {
    const targetTs = goal.targetDate || goal.deadline;
    if (!targetTs) return 'long';
    const diffDays = Math.ceil((targetTs - goalRefTime) / 86400000);
    if (diffDays <= 90) return 'short';
    if (diffDays <= 365) return 'medium';
    return 'long';
  };

  const filteredGoals = useMemo(() => {
    return goals
      .filter(g => {
        if (filterPillar !== 'all' && g.pillar !== filterPillar) return false;
        const isCompleted = g.status === 'done';
        if (filterStatus === 'active' && isCompleted) return false;
        if (filterStatus === 'completed' && !isCompleted) return false;
        if (goalFocusFilter === 'top5' && (!g.isPriority || isCompleted)) return false;
        if (goalFocusFilter === 'avoid' && (g.isPriority || isCompleted)) return false;
        if (goalHorizonFilter !== 'all') {
          const targetTs = g.targetDate || g.deadline;
          const horizon = !targetTs
            ? 'long'
            : (targetTs - goalRefTime) / 86400000 <= 90
            ? 'short'
            : (targetTs - goalRefTime) / 86400000 <= 365
            ? 'medium'
            : 'long';
          if (horizon !== goalHorizonFilter) return false;
        }
        return true;
      })
      .sort((a, b) => Number(Boolean(b.isPriority)) - Number(Boolean(a.isPriority)));
  }, [goals, filterPillar, filterStatus, goalFocusFilter, goalHorizonFilter, goalRefTime]);

  return (
    <div className="w-full px-1 sm:px-2" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Header bar */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "16px 20px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between", 
          flexWrap: "wrap", 
          gap: 12,
          background: "var(--bg-surface)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {onBackToMatrix && (
            <button
              type="button"
              onClick={onBackToMatrix}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <span>← Matrix</span>
            </button>
          )}
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(99,102,241,0.12)", color: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FolderKanban size={16} />
          </div>
          <div>
            <div className="card-title" style={{ fontSize: 16 }}>Goals & Projects</div>
            <div className="text-secondary" style={{ fontSize: 12 }}>
              Hierarchical milestone tracking: Pillars → Goals → Projects → Actionable Tasks.
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button 
            type="button"
            onClick={onNewGoal} 
            className="btn-secondary inline-flex items-center flex-row gap-1.5 whitespace-nowrap cursor-pointer" 
            style={{ fontSize: 12, padding: "7px 12px" }}
          >
            <Target size={13} color="#8b5cf6" />
            <span>New Goal</span>
          </button>
          <button 
            type="button"
            onClick={() => onNewProject()} 
            className="btn-primary inline-flex items-center flex-row gap-1.5 whitespace-nowrap cursor-pointer" 
            style={{ fontSize: 12, padding: "7px 14px" }}
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Progress & Overview summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
        <div className="glass-panel" style={{ padding: "14px 16px" }}>
          <div className="text-meta" style={{ fontSize: 11 }}>Active Goals</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>
            {stats.totalGoals}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "14px 16px" }}>
          <div className="text-meta" style={{ fontSize: 11 }}>Active Projects</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent-primary)", marginTop: 4 }}>
            {stats.totalProjects}
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "14px 16px" }}>
          <div className="text-meta" style={{ fontSize: 11 }}>Execution Rate</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#10b981", marginTop: 4 }}>
            {stats.completionRate}%
          </div>
          <div className="text-meta" style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>
            {stats.completedTasks} of {stats.totalTasks} child tasks done
          </div>
        </div>
        <div className="glass-panel" style={{ padding: "14px 16px" }}>
          <div className="text-meta" style={{ fontSize: 11 }}>Rolling Daily Velocity</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#06b6d4", marginTop: 4 }}>
            {stats.avgVelocity}m/d
          </div>
          <div className="text-meta" style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>
            14-day historical completion pace
          </div>
        </div>
      </div>

      {/* View Tab Switcher: Projects vs Goals */}
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] w-fit">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewTab('projects');
            soundEngine.playClick();
            hapticTap();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewTab === 'projects'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <FolderKanban size={14} />
          <span>Projects ({filteredProjects.length})</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewTab('goals');
            soundEngine.playClick();
            hapticTap();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewTab === 'goals'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Target size={14} />
          <span>Goals & Milestones ({filteredGoals.length})</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewTab('principles');
            soundEngine.playClick();
            hapticTap();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewTab === 'principles'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Layers size={14} />
          <span>Principles ({items.filter(i => i.type === 'principle' && !i.deletedAt && !i.isArchived).length})</span>
        </button>
      </div>

      {/* Filter toolbar */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "10px 16px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between", 
          flexWrap: "wrap", 
          gap: 10,
          background: "var(--bg-surface)"
        }}
      >
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
          <button 
            onClick={() => setFilterPillar('all')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
              filterPillar === 'all'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Pillars
          </button>
          {PILLARS.map(p => {
            const Icon = PILLAR_ICONS[p.id] || Flame;
            const isSel = filterPillar === p.id;
            return (
              <button 
                key={p.id}
                onClick={() => setFilterPillar(p.id)}
                style={{ 
                  display: "inline-flex", 
                  alignItems: "center", 
                  gap: 5, 
                  fontSize: 12, 
                  padding: "4px 10px", 
                  borderRadius: 6, 
                  background: isSel ? p.bg : "transparent",
                  color: isSel ? p.color : "var(--text-secondary)",
                  border: `1px solid ${isSel ? p.border : "transparent"}`,
                  cursor: "pointer"
                }}
              >
                <Icon size={12} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 6 }}>
          {(['all', 'active', 'completed'] as const).map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer transition-colors ${
                filterStatus === st
                  ? 'bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white font-bold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Projects List Tab */}
      {viewTab === 'projects' && (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filteredProjects.map(project => {
          const pTasks = tasksByProject.get(project.id) || [];
          const doneTasks = pTasks.filter(t => t.status === 'done').length;
          const pendingTasks = pTasks.filter(t => t.status !== 'done');
          const pct = pTasks.length > 0 ? Math.round((doneTasks / pTasks.length) * 100) : 0;
          const isExpanded = !!expandedProjects[project.id];
          const pillarObj = PILLARS.find(p => p.id === project.pillar);
          const parentGoal = goals.find(g => g.id === project.goalId || g.title === project.goalId);

          // Velocity & Feasibility Metrics
          const totalPendingMinutes = pendingTasks.reduce((sum, t) => sum + (t.estMinutes || 40), 0);
          const pillarVelocity = rollingVelocityByPillar[project.pillar || 'mental'] || 45;
          const daysNeeded = Math.max(1, Math.ceil(totalPendingMinutes / pillarVelocity));
          const targetTimestamp = project.targetDate || project.deadline;
          const daysRemaining = targetTimestamp 
            ? Math.ceil((targetTimestamp - Date.now()) / (86400 * 1000)) 
            : null;
          const isOverdueOrUnrealistic = daysRemaining !== null && daysRemaining < daysNeeded && pendingTasks.length > 0;

          return (
            <div 
              key={project.id}
              className="glass-panel"
              style={{
                padding: "16px 18px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                borderRadius: 10,
                border: `1px solid ${pillarObj ? pillarObj.border : "var(--border-default)"}`,
                background: "var(--bg-surface)"
              }}
            >
              {/* Project Card Header */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, flex: 1, minWidth: 0 }}>
                  <button 
                    onClick={() => toggleExpand(project.id)}
                    className="btn-ghost"
                    style={{ padding: 4, borderRadius: 4, marginTop: 1, color: "var(--text-secondary)" }}
                    title={isExpanded ? "Collapse tasks" : "Expand tasks"}
                  >
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)" }}>
                        {project.title}
                      </span>
                      {pillarObj && (
                        <span 
                          className="ui-pill" 
                          style={{ 
                            fontSize: 10, 
                            color: pillarObj.color, 
                            borderColor: pillarObj.border, 
                            background: pillarObj.bg 
                          }}
                        >
                          {pillarObj.name}
                        </span>
                      )}
                      {parentGoal && (
                        <span 
                          className="ui-pill" 
                          style={{ 
                            fontSize: 10, 
                            color: "#8b5cf6", 
                            borderColor: "rgba(139,92,246,0.3)", 
                            background: "rgba(139,92,246,0.08)",
                            gap: 4
                          }}
                        >
                          <Target size={10} />
                          <span>Goal: {parentGoal.title}</span>
                        </span>
                      )}
                      {project.isMvpPruned && (
                        <span 
                          className="ui-pill" 
                          style={{ 
                            fontSize: 10, 
                            color: "#10b981", 
                            borderColor: "rgba(16,185,129,0.3)", 
                            background: "rgba(16,185,129,0.08)",
                            gap: 4
                          }}
                        >
                          <Scissors size={10} />
                          <span>MVP Streamlined</span>
                        </span>
                      )}
                      {targetTimestamp ? (
                        <span 
                          className="ui-pill" 
                          style={{ 
                            fontSize: 10, 
                            color: isOverdueOrUnrealistic ? "#f43f5e" : "var(--text-secondary)", 
                            borderColor: isOverdueOrUnrealistic ? "rgba(244,63,94,0.4)" : "var(--border-subtle)", 
                            background: isOverdueOrUnrealistic ? "rgba(244,63,94,0.1)" : "transparent", 
                            gap: 4 
                          }}
                        >
                          <Calendar size={10} />
                          <span>Due: {new Date(targetTimestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleRecalibrateDate(project.id, daysNeeded)}
                          className="btn-ghost" 
                          style={{ 
                            fontSize: 10, 
                            padding: "2px 6px", 
                            borderRadius: 4, 
                            color: "var(--text-tertiary)", 
                            gap: 4, 
                            display: "inline-flex", 
                            alignItems: "center" 
                          }} 
                          title="Click to set realistic target date based on velocity"
                        >
                          <Clock size={10} />
                          <span>Pace ETA: ~{daysNeeded}d</span>
                        </button>
                      )}
                    </div>
                    {project.body && (
                      <div className="text-secondary" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.45 }}>
                        {project.body}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    onClick={() => onEditTask(project)}
                    className="btn-ghost"
                    style={{ padding: 5, borderRadius: 5, color: "var(--text-secondary)" }}
                    title="Edit project"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => trashItem(project.id)}
                    className="btn-ghost"
                    style={{ padding: 5, borderRadius: 5, color: "var(--text-secondary)" }}
                    title="Move project to trash"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Velocity Reality Check Alert */}
              {isOverdueOrUnrealistic && (
                <div 
                  style={{
                    padding: "10px 14px",
                    borderRadius: 8,
                    background: "rgba(244, 63, 94, 0.08)",
                    border: "1px solid rgba(244, 63, 94, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 10
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 240 }}>
                    <AlertTriangle size={15} color="#f43f5e" style={{ flexShrink: 0 }} />
                    <div style={{ fontSize: 12 }}>
                      <span style={{ fontWeight: 600, color: "#f43f5e" }}>Velocity Reality Check: </span>
                      <span style={{ color: "var(--text-secondary)" }}>
                        {Math.round(totalPendingMinutes / 60)}h remaining work requires ~{daysNeeded}d at your {pillarVelocity}m/d pace in {pillarObj?.name || 'this pillar'}, but only {daysRemaining !== null ? (daysRemaining <= 0 ? '0d (Overdue)' : `${daysRemaining}d`) : 'N/A'} left.
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <button
                      onClick={() => handlePruneToMvp(project.id, pTasks)}
                      className="btn-ghost"
                      style={{
                        fontSize: 11,
                        padding: "4px 8px",
                        borderRadius: 6,
                        background: "rgba(99, 102, 241, 0.15)",
                        color: "#6366f1",
                        border: "1px solid rgba(99, 102, 241, 0.3)",
                        display: "flex",
                        alignItems: "center",
                        gap: 4
                      }}
                      title="Defer secondary tasks to Phase 2 to meet deadline"
                    >
                      <Scissors size={11} />
                      <span>Prune to MVP</span>
                    </button>
                    <button
                      onClick={() => handleRecalibrateDate(project.id, daysNeeded)}
                      className="btn-ghost"
                      style={{
                        fontSize: 11,
                        padding: "4px 8px",
                        borderRadius: 6,
                        background: "rgba(59, 130, 246, 0.15)",
                        color: "#60a5fa",
                        border: "1px solid rgba(59, 130, 246, 0.3)",
                        display: "flex",
                        alignItems: "center",
                        gap: 4
                      }}
                      title="Extend target date based on real historical speed"
                    >
                      <RefreshCw size={11} />
                      <span>Recalibrate Date</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Progress bar */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <span className="text-meta" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                    Progress ({doneTasks}/{pTasks.length} tasks)
                  </span>
                  <span className="tabular-nums" style={{ fontSize: 11, fontWeight: 600, color: pct === 100 ? "#10b981" : "var(--text-primary)" }}>
                    {pct}%
                  </span>
                </div>
                <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 9999, overflow: "hidden" }}>
                  <div 
                    style={{ 
                      height: "100%", 
                      width: `${pct}%`, 
                      background: pct === 100 ? "#4CAF50" : "linear-gradient(90deg, #2E7D5B, #4CAF50)", 
                      borderRadius: 9999, 
                      transition: "width 0.3s ease" 
                    }} 
                  />
                </div>
              </div>

              {/* Expanded Child Task List */}
              {isExpanded && (
                <div style={{ marginTop: 4, paddingTop: 10, borderTop: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: 6 }}>
                  {pTasks.map(task => {
                    const isDone = task.status === 'done';
                    return (
                      <div 
                        key={task.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "6px 10px",
                          borderRadius: 6,
                          background: isDone ? "var(--bg-surface-elevated)" : "var(--bg-surface)",
                          border: "1px solid var(--border-subtle)",
                          gap: 10
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
                          <button
                            onClick={() => toggleTaskStatus(task.id)}
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: 4,
                              border: `1.5px solid ${isDone ? "#10b981" : "var(--border-strong)"}`,
                              background: isDone ? "#10b981" : "transparent",
                              color: "#000",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              padding: 0,
                              flexShrink: 0
                            }}
                          >
                            {isDone && <Check size={11} strokeWidth={3} />}
                          </button>
                          <span 
                            style={{ 
                              fontSize: 13, 
                              color: isDone ? "var(--text-muted)" : "var(--text-primary)",
                              textDecoration: isDone ? "line-through" : "none"
                            }}
                          >
                            {task.title}
                          </span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <button
                            onClick={() => onEditTask(task)}
                            className="btn-ghost"
                            style={{ padding: 4, borderRadius: 4, color: "var(--text-secondary)" }}
                            title="Edit task"
                          >
                            <Edit3 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div style={{ display: "flex", justifyContent: "flex-start", marginTop: 4 }}>
                    <button
                      onClick={() => onNewTaskInProject(project.id, project.pillar)}
                      className="btn-ghost"
                      style={{ fontSize: 12, gap: 5, color: "var(--accent-hover)", padding: "4px 8px" }}
                    >
                      <Plus size={13} />
                      <span>Add Task to this project</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="glass-panel" style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-tertiary)", fontSize: 13 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(99,102,241,0.1)", color: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
              <FolderKanban size={20} />
            </div>
            <div style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
              No Projects Found
            </div>
            <p style={{ maxWidth: 360, margin: "0 auto 14px", lineHeight: 1.5 }}>
              Group related tasks into a Project and align them with your Life Pillars and long-term Goals.
            </p>
            <button onClick={() => onNewProject()} className="btn-primary inline-flex items-center justify-center flex-row gap-2 whitespace-nowrap cursor-pointer" style={{ padding: "8px 16px" }}>
              <Plus size={14} strokeWidth={2.5} />
              <span>Create Your First Project</span>
            </button>
          </div>
        )}
      </div>
      )}

      {/* Goals & Milestones Tab */}
      {viewTab === 'goals' && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Warren Buffett 25/5 Interactive Focus Filter */}
          <div
            className="glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              background: "var(--bg-surface)",
              border: "1px solid var(--border-default)",
            }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                <Target size={14} className="text-[var(--accent-ink)] shrink-0" />
                <span>25/5 Focus Filter</span>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                  {top5Stats.pinnedCount}/5 Locked
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                Lock up to 5 active goals. Everything else stays on the Avoid-At-All-Cost list until one is done.
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap shrink-0" role="tablist" aria-label="25/5 goal focus filter">
              {([
                { id: 'all', label: `All (${top5Stats.activeTotal})` },
                { id: 'top5', label: `Top 5 Focus (${top5Stats.pinnedCount}/5)` },
                { id: 'avoid', label: `Avoid List (${top5Stats.avoidCount})` },
              ] as const).map(opt => {
                const active = goalFocusFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      hapticTap();
                      setGoalFocusFilter(opt.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizon Execution Tier Filter (Short <=90d / Medium 3-12m / Long 1yr+) */}
          <div className="flex items-center justify-between flex-wrap gap-2 px-1">
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Hierarchy: Vision Goal → Milestones → Projects → Tasks → Results
            </span>
            <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Goal time horizon filter">
              {([
                { id: 'all', label: 'All Horizons' },
                { id: 'short', label: 'Short (≤90d)' },
                { id: 'medium', label: 'Medium (3–12m)' },
                { id: 'long', label: 'Long / Vision' },
              ] as const).map(h => (
                <button
                  key={h.id}
                  type="button"
                  role="tab"
                  aria-selected={goalHorizonFilter === h.id}
                  onClick={() => setGoalHorizonFilter(h.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                    goalHorizonFilter === h.id
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {filteredGoals.map(goal => {
            const goalHorizon = classifyGoalHorizon(goal);
            const childProjects = projects.filter(p => p.goalId === goal.id || p.goalId === goal.title);
            const childTasks = childProjects.flatMap(p => tasksByProject.get(p.id) || []);
            const milestones = goal.subtasksList || [];
            
            const doneProjects = childProjects.filter(p => p.status === 'done').length;
            const doneTasks = childTasks.filter(t => t.status === 'done').length;
            const doneMilestones = milestones.filter(m => m.done).length;

            const totalCount = childProjects.length + childTasks.length + milestones.length;
            const totalDone = doneProjects + doneTasks + doneMilestones;
            const pct = totalCount > 0 ? Math.round((totalDone / totalCount) * 100) : (goal.status === 'done' ? 100 : 0);
            
            const isCompleted = goal.status === 'done';
            const isExpanded = !!expandedGoals[goal.id];
            const pillarObj = PILLARS.find(p => p.id === goal.pillar);
            const targetDateStr = goal.targetDate || goal.deadline 
              ? new Date(goal.targetDate || goal.deadline!).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
              : 'Continuous Mission';

            return (
              <div 
                key={goal.id}
                className="glass-panel"
                style={{
                  padding: "18px 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  borderRadius: 12,
                  border: `1px solid ${isCompleted ? 'var(--status-success-border)' : (pillarObj ? pillarObj.border : "var(--border-default)")}`,
                  background: isCompleted ? 'rgba(16, 185, 129, 0.03)' : "var(--bg-surface)"
                }}
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleGoalStatus(goal)}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                        isCompleted 
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs' 
                          : 'border-[var(--border-default)] hover:border-emerald-500 text-[var(--text-tertiary)] hover:text-emerald-500'
                      }`}
                      title={isCompleted ? "Mark Goal Incomplete" : "Mark Goal Accomplished (+200 XP)"}
                    >
                      {isCompleted ? <Check size={16} strokeWidth={3} /> : <Circle size={16} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {pillarObj && (
                          <span 
                            className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"
                            style={{ background: pillarObj.bg, color: pillarObj.color, border: `1px solid ${pillarObj.border}` }}
                          >
                            <span>{pillarObj.name}</span>
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-[var(--text-tertiary)] flex items-center gap-1">
                          <Calendar size={11} />
                          <span>Target: {targetDateStr}</span>
                        </span>
                        <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                          {goalHorizon === 'short' ? 'Short-Term' : goalHorizon === 'medium' ? 'Medium-Term' : 'Long-Term'}
                        </span>
                        {isCompleted && (
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Trophy size={11} />
                            <span>Accomplished (+200 XP)</span>
                          </span>
                        )}
                        {!isCompleted && goal.isPriority && (
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                            <Star size={10} fill="currentColor" />
                            <span>Top 5 Focus</span>
                          </span>
                        )}
                        {!isCompleted && !goal.isPriority && top5Stats.pinnedCount > 0 && (
                          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-tertiary)] border border-[var(--border-subtle)]">
                            Avoid List
                          </span>
                        )}
                      </div>
                      <h3 className={`text-base font-bold text-[var(--text-primary)] leading-snug ${isCompleted ? 'line-through opacity-75' : ''}`}>
                        {goal.title}
                      </h3>
                      {goal.body && (
                        <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                          {goal.body}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {!isCompleted && (
                      <button
                        type="button"
                        onClick={() => handleToggleGoalTop5(goal)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                          goal.isPriority
                            ? 'bg-[var(--accent-bg)] border-[var(--accent-border)] text-[var(--accent-ink)] hover:opacity-90'
                            : 'bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                        title={goal.isPriority ? 'Remove from Top 5 Focus' : 'Lock into Top 5 Focus (25/5 Rule)'}
                      >
                        <Star size={13} fill={goal.isPriority ? 'currentColor' : 'none'} />
                        <span>{goal.isPriority ? 'Top 5' : 'Pin Top 5'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNewProject(goal.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1 transition-all cursor-pointer"
                      title="Add a linked project to this goal"
                    >
                      <Plus size={12} />
                      <span>Project</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTask(goal)}
                      className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-all cursor-pointer"
                      title="Edit Goal"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => trashItem(goal.id)}
                      className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
                      title="Delete Goal"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Breakdown */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Target size={12} className="text-[var(--accent-ink)]" />
                      <span>Goal Momentum: {pct}%</span>
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-tertiary)]">
                      {totalDone} of {totalCount} initiatives complete
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${pct}%`, 
                        backgroundColor: isCompleted ? '#10b981' : (pillarObj?.color || 'var(--accent-primary)') 
                      }} 
                    />
                  </div>
                </div>

                {/* Connected Projects */}
                {childProjects.length > 0 && (
                  <div className="pt-1">
                    <span className="text-[11px] font-mono text-[var(--text-tertiary)] uppercase font-bold block mb-1.5">
                      Connected Projects ({childProjects.length})
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {childProjects.map(cp => {
                        const cpTasks = tasksByProject.get(cp.id) || [];
                        const cpDone = cpTasks.filter(t => t.status === 'done').length;
                        const cpPct = cpTasks.length > 0 ? Math.round((cpDone / cpTasks.length) * 100) : 0;
                        return (
                          <div 
                            key={cp.id}
                            onClick={() => {
                              setViewTab('projects');
                              toggleExpand(cp.id);
                            }}
                            className="px-2.5 py-1 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center gap-2 text-xs font-medium cursor-pointer transition-all"
                          >
                            <FolderKanban size={12} className="text-indigo-500" />
                            <span>{cp.title}</span>
                            <span className="font-mono text-[10px] text-[var(--text-tertiary)]">({cpPct}%)</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Milestones Accordion */}
                <div className="pt-2 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => toggleExpandGoal(goal.id)}
                    className="flex items-center justify-between w-full text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer py-1"
                  >
                    <span className="flex items-center gap-1.5">
                      <Layers size={13} className="text-purple-500" />
                      <span>Milestones Checklist ({doneMilestones}/{milestones.length})</span>
                    </span>
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>

                  {isExpanded && (
                    <div className="pt-2 space-y-2">
                      {milestones.map((m, idx) => (
                        <div key={m.id || idx} className="flex items-center gap-2 text-xs group">
                          <button
                            type="button"
                            onClick={() => handleToggleGoalMilestone(goal, idx)}
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border cursor-pointer ${
                              m.done 
                                ? 'bg-emerald-500 border-emerald-500 text-white' 
                                : 'border-[var(--border-default)] hover:border-emerald-500'
                            }`}
                          >
                            {m.done && <Check size={11} strokeWidth={3} />}
                          </button>
                          <span className={`flex-1 min-w-0 ${m.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                            {m.title}
                          </span>
                        </div>
                      ))}

                      {/* Add Milestone Inline */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Add concrete milestone / checkpoint..."
                          value={newMilestoneTexts[goal.id] || ''}
                          onChange={e => setNewMilestoneTexts(prev => ({ ...prev, [goal.id]: e.target.value }))}
                          onKeyDown={e => e.key === 'Enter' && handleAddGoalMilestone(goal)}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddGoalMilestone(goal)}
                          className="px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-semibold shadow-xs cursor-pointer active:scale-95 transition-all"
                        >
                          + Milestone
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {filteredGoals.length === 0 && (
            <div className="glass-panel" style={{ textAlign: "center", padding: "48px 24px", color: "var(--text-tertiary)", fontSize: 13 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(139,92,246,0.12)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                <Target size={22} />
              </div>
              <div style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 16, marginBottom: 4 }}>
                No Goals Found
              </div>
              <p style={{ maxWidth: 380, margin: "0 auto 16px", lineHeight: 1.5 }}>
                Define high-leverage Life Goals. Break them into milestone checkpoints and connect your operational projects.
              </p>
              <button onClick={onNewGoal} className="btn-primary inline-flex items-center justify-center flex-row gap-2 whitespace-nowrap cursor-pointer" style={{ padding: "8px 18px" }}>
                <Target size={14} />
                <span>Create Your First Life Goal</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Core Principles Tab */}
      {viewTab === 'principles' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newPrincipleTitle.trim()) return;
              await addItem({
                type: 'principle',
                title: newPrincipleTitle.trim(),
                body: newPrincipleBody.trim() || undefined,
                pillar: newPrinciplePillar,
                quadrant: 'decide',
              });
              setNewPrincipleTitle('');
              setNewPrincipleBody('');
              soundEngine.playTaskDone();
              addToast('Principle Saved', 'Added to your Life Operating Principles', 'success');
            }}
            className="glass-panel p-4 space-y-3"
            style={{ background: 'var(--bg-surface)' }}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
              Add Personal Operating Principle
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                value={newPrincipleTitle}
                onChange={(e) => setNewPrincipleTitle(e.target.value)}
                placeholder="Principle rule (e.g. Action before overthinking)"
                className="ui-input sm:col-span-3 h-9 text-xs"
              />
              <select
                value={newPrinciplePillar}
                onChange={(e) => setNewPrinciplePillar(e.target.value as any)}
                className="ui-input h-9 text-xs"
              >
                <option value="physical">Body</option>
                <option value="mental">Mind</option>
                <option value="relational">Social</option>
                <option value="spiritual">Spirit</option>
                <option value="financial">Money</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                value={newPrincipleBody}
                onChange={(e) => setNewPrincipleBody(e.target.value)}
                placeholder="Why this principle matters & how you apply it daily..."
                className="ui-input flex-1 h-9 text-xs"
              />
              <button
                type="submit"
                disabled={!newPrincipleTitle.trim()}
                className="px-4 h-9 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold cursor-pointer"
              >
                + Save Principle
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items
              .filter(i => i.type === 'principle' && !i.deletedAt && !i.isArchived && (filterPillar === 'all' || i.pillar === filterPillar))
              .map(p => (
                <div
                  key={p.id}
                  className="glass-panel p-4 flex flex-col justify-between gap-2"
                  style={{ background: 'var(--bg-surface)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-sans uppercase px-2 py-0.5 rounded bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] font-bold">
                        {p.pillar === 'physical' ? 'Body' : p.pillar === 'mental' ? 'Mind' : p.pillar === 'relational' ? 'Social' : p.pillar === 'spiritual' ? 'Spirit' : p.pillar === 'financial' ? 'Money' : p.pillar}
                      </span>
                      <h4 className="text-sm font-bold text-[var(--text-primary)] mt-1.5">{p.title}</h4>
                      {p.body && <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{p.body}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => trashItem(p.id)}
                      className="p-1 text-[var(--text-tertiary)] hover:text-rose-400 cursor-pointer"
                      title="Delete principle"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
