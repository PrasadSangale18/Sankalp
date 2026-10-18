import React, { useState, useMemo } from 'react';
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
  Info, 
  Code2, 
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

type GoalFilter = 'All' | 'Active' | 'Completed' | 'Overdue';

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
  const [copiedSnippet, setCopiedSnippet] = useState(false);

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
  const getGoalStatus = (goal: GoalItem): 'Not Started' | 'In Progress' | 'Completed' | 'Overdue' => {
    const todayStr = new Date().toISOString().slice(0, 10);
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
  };

  const filteredGoals = useMemo(() => {
    return goals.filter(g => {
      const status = getGoalStatus(g);
      if (filter === 'Active') return status === 'Not Started' || status === 'In Progress';
      if (filter === 'Completed') return status === 'Completed';
      if (filter === 'Overdue') return status === 'Overdue';
      return true;
    });
  }, [goals, filter]);

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://goal-tracker.utils.com?embed=1" style="width:100%; height:640px; border:1px solid #ccc; border-radius:8px" title="Goal Tracker"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2500);
  };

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
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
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
              <Bookmark size={18} className={isBookmarked ? 'fill-indigo-500 text-indigo-500' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-amber-400 text-amber-400' : ''} />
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
          className="flex-1 bg-[#141A22] border border-[#232B36] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors font-sans min-w-[200px]"
        />

        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141A22] border border-[#232B36] text-xs text-slate-400 font-mono">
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
          className="px-4 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </form>

      {/* FILTERS & STATUS ROW */}
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-1.5">
          {(['All', 'Active', 'Completed', 'Overdue'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-[#1E2632] border border-[#2D3748] text-white shadow-xs'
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

            return (
              <div
                key={goal.id}
                draggable
                onDragStart={() => handleDragStart(goal.id)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(goal.id)}
                className="rounded-xl bg-[#141A22] border border-[#232B36] overflow-hidden transition-all group"
              >
                {/* Goal Header */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="cursor-grab active:cursor-grabbing text-slate-500 hover:text-slate-300">
                      <GripVertical size={16} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-slate-100 truncate">
                          {goal.title}
                        </span>

                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          status === 'In Progress' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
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
                        <div className="flex-1 h-2 bg-[#182029] rounded-full overflow-hidden border border-[#232B36]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              status === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'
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
                      className="px-2.5 py-1 rounded-md border border-[#2D3748] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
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
                  <div className="p-4 bg-[#11161D] border-t border-[#232B36] space-y-3">
                    <div className="space-y-2">
                      {goal.milestones.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-1">
                          No milestones added yet. Add concrete steps toward completing this goal below.
                        </p>
                      ) : (
                        goal.milestones.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-[#141A22] border border-[#232B36] text-xs group"
                          >
                            <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={m.isDone}
                                onChange={() => toggleMilestone(goal.id, m.id)}
                                className="w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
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
                        className="flex-1 bg-[#141A22] border border-[#232B36] rounded-md px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 font-sans"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddMilestone(goal.id)}
                        className="px-3 py-1.5 rounded-md bg-[#323D4D] hover:bg-[#3D4B5D] text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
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

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#232B36] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          The Goal Tracker uses your browser's <strong className="text-slate-200">localStorage</strong> to save goals automatically. No data leaves your machine and no account is required.
        </p>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Creating Goals</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Type a goal name and optionally set a target date, then press <strong className="text-slate-200">Enter</strong> or click <strong className="text-slate-200">Add</strong>. Each goal starts with zero milestones and a "Not Started" status.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Milestones & Progress</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Expand a goal to add milestones — concrete steps toward completing the goal. Check off milestones as you complete them. The progress bar updates automatically based on the fraction of milestones completed.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Status Calculation</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Status is calculated automatically: <strong className="text-slate-300">Not Started</strong> when no milestones are checked, <strong className="text-blue-400">In Progress</strong> when some are checked, <strong className="text-emerald-400">Completed</strong> when all milestones are done, and <strong className="text-rose-400">Overdue</strong> when the target date has passed and the goal isn't complete. Goals with no milestones are marked "Not Started" until you add and check off milestones.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Reordering</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Drag goals by their header to reorder them. Your preferred order is saved automatically.
          </p>
        </div>

        {/* Embed This Util */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
            <Code2 className="w-4 h-4 text-slate-400" />
            <span>Embed This Util</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            You can embed this util on your own site as a widget. Adding <code className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400 font-mono text-xs">?embed=1</code> to the URL loads a compact version with just the tool itself; no header, menu, or documentation. Paste this snippet into your HTML:
          </p>
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#232B36] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://goal-tracker.utils.com?embed=1" style="width:100%; height:640px; border:1px solid #ccc; border-radius:8px" title="Goal Tracker"&gt;&lt;/iframe&gt;
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopySnippet}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              {copiedSnippet ? (
                <>
                  <Check size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied snippet</span>
                </>
              ) : (
                <span>Copy snippet</span>
              )}
            </button>
            <span className="text-xs text-slate-500">Adjust the height to taste.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
