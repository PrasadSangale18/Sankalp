import React, { useState, useMemo, useCallback } from 'react';
import { 
  Plus, 
  Check, 
  Trash2, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  GripVertical 
} from 'lucide-react';

export interface Milestone {
  id: string;
  title: string;
  isDone: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  milestones: Milestone[];
  createdAt: number;
}

type GoalFilter = 'All' | 'Active' | 'Completed' | 'Overdue' | 'Buffett 5/25';

export const GoalTrackerUtil: React.FC = () => {
  const [goals, setGoals] = useState<GoalItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_goals');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((g: any) => ({
            id: g.id || Date.now().toString(),
            title: g.title || '',
            targetDate: g.targetDate || '',
            milestones: Array.isArray(g.milestones) ? g.milestones : [],
            createdAt: g.createdAt || Date.now()
          }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [inputTitle, setInputTitle] = useState('');
  const [inputDate, setInputDate] = useState('');
  const [filter, setFilter] = useState<GoalFilter>('All');
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});
  const [draggedGoalId, setDraggedGoalId] = useState<string | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [todayStr] = useState(() => new Date().toISOString().slice(0, 10));

  const saveGoals = (newGoals: GoalItem[]) => {
    setGoals(newGoals);
    try {
      localStorage.setItem('sankalp_util_goals', JSON.stringify(newGoals));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddGoal = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputTitle.trim()) return;
    const newGoal: GoalItem = {
      id: Date.now().toString(),
      title: inputTitle.trim(),
      targetDate: inputDate,
      milestones: [],
      createdAt: Date.now()
    };
    saveGoals([...goals, newGoal]);
    setInputTitle('');
    setInputDate('');
    setExpandedGoalId(newGoal.id);
  };

  const handleDeleteGoal = (id: string) => {
    saveGoals(goals.filter(g => g.id !== id));
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    const updated = goals.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        milestones: g.milestones.map(m => m.id === milestoneId ? { ...m, isDone: !m.isDone } : m)
      };
    });
    saveGoals(updated);
  };

  const handleAddMilestone = (goalId: string) => {
    const text = (milestoneInputs[goalId] || '').trim();
    if (!text) return;
    const updated = goals.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        milestones: [...g.milestones, { id: Date.now().toString(), title: text, isDone: false }]
      };
    });
    saveGoals(updated);
    setMilestoneInputs(prev => ({ ...prev, [goalId]: '' }));
  };

  const handleDeleteMilestone = (goalId: string, milestoneId: string) => {
    const updated = goals.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        milestones: g.milestones.filter(m => m.id !== milestoneId)
      };
    });
    saveGoals(updated);
  };

  // Drag and drop reordering
  const handleDragStart = (id: string) => {
    setDraggedGoalId(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetGoalId: string) => {
    if (!draggedGoalId || draggedGoalId === targetGoalId) return;
    const sourceIndex = goals.findIndex(g => g.id === draggedGoalId);
    const targetIndex = goals.findIndex(g => g.id === targetGoalId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const copy = [...goals];
    const [moved] = copy.splice(sourceIndex, 1);
    copy.splice(targetIndex, 0, moved);
    saveGoals(copy);
    setDraggedGoalId(null);
  };

  // Status calculation logic according to specification:
  // "Not Started when no milestones are checked, In Progress when some are checked,
  // Completed when all milestones are done, and Overdue when target date has passed and goal isn't complete."
  const getGoalStatus = useCallback((goal: GoalItem): 'Not Started' | 'In Progress' | 'Completed' | 'Overdue' => {
    const isDatePast = goal.targetDate ? goal.targetDate < todayStr : false;
    const total = goal.milestones.length;
    const done = goal.milestones.filter(m => m.isDone).length;

    if (total > 0 && done === total) {
      return 'Completed';
    }
    if (isDatePast) {
      return 'Overdue';
    }
    if (done > 0 && done < total) {
      return 'In Progress';
    }
    return 'Not Started';
  }, [todayStr]);

  const filteredGoals = useMemo(() => {
    return goals.filter((g, idx) => {
      if (filter === 'Buffett 5/25') {
        // Under Buffett 5/25, show only top 5 active goals
        const status = getGoalStatus(g);
        if (status === 'Completed') return false;
        return idx < 5;
      }
      const status = getGoalStatus(g);
      if (filter === 'Active') return status === 'Not Started' || status === 'In Progress';
      if (filter === 'Completed') return status === 'Completed';
      if (filter === 'Overdue') return status === 'Overdue';
      return true;
    });
  }, [goals, filter, getGoalStatus]);


  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Bullseye Icon */}
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <svg className="w-6 h-6 text-slate-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Goal Tracker
            </h1>
          </div>

          <div className="flex items-center gap-3 text-slate-400">
            <button 
              type="button" 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Split view"
            >
              <Columns2 size={18} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsFullscreen(f => !f)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button 
              type="button" 
              onClick={() => setIsBookmarked(b => !b)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Bookmark tool"
            >
              <Bookmark size={18} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[var(--accent-ink)]' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[var(--accent-ink)]' : ''} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
          Track goals with target dates, milestone checkboxes, and automatic progress bars. Drag to reorder. Everything is saved in your browser — no account needed.
        </p>
      </div>

      {/* INPUT BAR */}
      <form onSubmit={handleAddGoal} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
        <input
          type="text"
          value={inputTitle}
          onChange={(e) => setInputTitle(e.target.value)}
          placeholder="New goal..."
          className="flex-1 bg-[#141A22] border border-[#414441] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors font-sans min-w-[200px]"
        />

        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141A22] border border-[#414441] text-xs text-slate-400 font-mono">
          <Calendar size={14} className="text-slate-500" />
          <input
            type="date"
            value={inputDate}
            onChange={(e) => setInputDate(e.target.value)}
            className="bg-transparent border-0 outline-none text-slate-200 cursor-pointer font-mono"
            title="Target Date"
          />
        </div>

        <button
          type="submit"
          disabled={!inputTitle.trim()}
          className="px-4 py-2.5 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </form>

      {/* WARREN BUFFETT 5/25 GUARDRAIL BANNER */}
      {goals.length >= 5 && (
        <div className="p-3.5 rounded-2xl bg-amber-500/[0.04] dark:bg-amber-500/[0.02] border border-amber-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
              <Star size={16} />
            </div>
            <div>
              <span className="font-bold text-amber-500 font-mono text-[11px] uppercase tracking-wider block">
                Warren Buffett 5/25 Rule Invariant
              </span>
              <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                Focus strictly on your <strong>Top 5 Priorities</strong>. Goals #6–#{goals.length} become your <em>Avoid-At-All-Costs List</em> to prevent decision fatigue.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilter(f => f === 'Buffett 5/25' ? 'All' : 'Buffett 5/25')}
            className={`px-3 py-1.5 rounded-xl font-bold font-mono text-[11px] transition-all cursor-pointer shrink-0 border ${
              filter === 'Buffett 5/25'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                : 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-amber-500/30'
            }`}
          >
            {filter === 'Buffett 5/25' ? '✓ Showing Top 5 Only' : 'Filter Top 5 Only'}
          </button>
        </div>
      )}

      {/* FILTERS & STATUS ROW */}
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {(['All', 'Active', 'Completed', 'Overdue', 'Buffett 5/25'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                filter === tab
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] border border-[var(--accent-primary)] dark:border-[#39845A] text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 text-xs text-emerald-400 font-sans">
          <Check size={13} className="stroke-[2.5]" />
          <span>Saved</span>
        </div>
      </div>

      {/* GOALS LIST OR EMPTY STATE */}
      {filteredGoals.length === 0 ? (
        <div className="text-center py-10 text-xs sm:text-sm text-slate-500">
          No goals yet. Add one above.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredGoals.map((goal) => {
            const status = getGoalStatus(goal);
            const totalMilestones = goal.milestones.length;
            const doneMilestones = goal.milestones.filter(m => m.isDone).length;
            const pct = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;
            const isExpanded = expandedGoalId === goal.id;
            const globalIndex = goals.findIndex(g => g.id === goal.id);

            return (
              <div
                key={goal.id}
                draggable
                onDragStart={() => handleDragStart(goal.id)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(goal.id)}
                className="rounded-xl bg-[#141A22] border border-[#414441] overflow-hidden transition-all group"
              >
                {/* Goal Header */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="cursor-grab active:cursor-grabbing text-slate-500 hover:text-slate-300">
                      <GripVertical size={16} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {globalIndex !== -1 && (
                          <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold ${
                            globalIndex < 5
                              ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {globalIndex < 5 ? `#${globalIndex + 1} Top 5 Must-Win` : `#${globalIndex + 1} Avoid-At-All-Costs`}
                          </span>
                        )}

                        <span className="font-semibold text-sm text-slate-100 truncate">
                          {goal.title}
                        </span>

                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          status === 'Completed' ? 'bg-[#39845A]/15 text-[#39845A] dark:text-[#72C68B] border border-[#39845A]/30' :
                          status === 'In Progress' ? 'bg-[#2E7D5B]/15 text-[var(--accent-ink)] border border-[var(--accent-primary)]/30' :
                          status === 'Overdue' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                          'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                        }`}>
                          {status}
                        </span>

                        {goal.targetDate && (
                          <span className="text-[11px] font-mono text-slate-400">
                            Due {goal.targetDate}
                          </span>
                        )}
                      </div>

                      {/* Progress Bar */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex-1 h-2 bg-[#2a2b2a] rounded-full overflow-hidden border border-[#414441]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              status === 'Completed' ? 'bg-[#39845A]' : 'bg-[#2E7D5B]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-slate-400 shrink-0">
                          {pct}% ({doneMilestones}/{totalMilestones})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                      className="px-2.5 py-1 rounded-md border border-[#414441] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Milestones</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-1.5 rounded-md hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Delete Goal"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Expanded Milestones Section */}
                {isExpanded && (
                  <div className="p-4 bg-[#191a19] border-t border-[#414441] space-y-3">
                    <div className="space-y-2">
                      {goal.milestones.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-1">
                          No milestones added yet. Add concrete steps toward completing this goal below.
                        </p>
                      ) : (
                        goal.milestones.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-[#141A22] border border-[#414441] text-xs group"
                          >
                            <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={m.isDone}
                                onChange={() => toggleMilestone(goal.id, m.id)}
                                className="w-4 h-4 rounded accent-[#2E7D5B] dark:accent-[#72C68B] cursor-pointer shrink-0"
                              />
                              <span className={`truncate ${m.isDone ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                                {m.title}
                              </span>
                            </label>

                            <button
                              type="button"
                              onClick={() => handleDeleteMilestone(goal.id, m.id)}
                              className="p-1 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Delete milestone"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add Milestone Input */}
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={milestoneInputs[goal.id] || ''}
                        onChange={(e) => setMilestoneInputs(prev => ({ ...prev, [goal.id]: e.target.value }))}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddMilestone(goal.id)}
                        placeholder="Add milestone step..."
                        className="flex-1 bg-[#141A22] border border-[#414441] rounded-md px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 font-sans"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddMilestone(goal.id)}
                        className="px-3 py-1.5 rounded-md bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus size={13} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      </div>
  );
};
