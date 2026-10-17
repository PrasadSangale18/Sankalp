import React, { useState } from 'react';
import { Plus, Target, Check, Trash2, Calendar } from 'lucide-react';

interface Milestone {
  id: string;
  title: string;
  isDone: boolean;
}

interface GoalItem {
  id: string;
  title: string;
  targetDate: string;
  category: string;
  milestones: Milestone[];
  createdAt: number;
}

const DEFAULT_GOALS: GoalItem[] = [
  {
    id: '1',
    title: 'Achieve Production Launch of SANKALP Life OS',
    targetDate: '2026-11-01',
    category: 'Product & Tech',
    milestones: [
      { id: 'm1', title: 'Complete Dexie offline sync engine', isDone: true },
      { id: 'm2', title: 'Implement 24 Productivity Utilities', isDone: true },
      { id: 'm3', title: 'Deploy Vercel production edge bundle', isDone: true },
      { id: 'm4', title: 'Perform 100-user private beta review', isDone: false }
    ],
    createdAt: Date.now()
  },
  {
    id: '2',
    title: 'Run First Half-Marathon (21.1 km under 1h 55m)',
    targetDate: '2026-12-15',
    category: 'Physical Health',
    milestones: [
      { id: 'm5', title: 'Establish 4x weekly training consistency', isDone: true },
      { id: 'm6', title: 'Complete 15km weekend long run', isDone: false },
      { id: 'm7', title: 'Dial in hydration and race nutrition', isDone: false }
    ],
    createdAt: Date.now()
  }
];

export const GoalTrackerUtil: React.FC = () => {
  const [goals, setGoals] = useState<GoalItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_goals');
      return saved ? JSON.parse(saved) : DEFAULT_GOALS;
    } catch {
      return DEFAULT_GOALS;
    }
  });

  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDate, setNewGoalDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [newGoalCategory, setNewGoalCategory] = useState('Career');

  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});

  const saveGoals = (newGoals: GoalItem[]) => {
    setGoals(newGoals);
    localStorage.setItem('sankalp_util_goals', JSON.stringify(newGoals));
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const newGoal: GoalItem = {
      id: Date.now().toString(),
      title: newGoalTitle.trim(),
      targetDate: newGoalDate,
      category: newGoalCategory,
      milestones: [],
      createdAt: Date.now()
    };
    saveGoals([...goals, newGoal]);
    setNewGoalTitle('');
    setIsAddingGoal(false);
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

  const addMilestone = (goalId: string) => {
    const text = (newMilestoneText[goalId] || '').trim();
    if (!text) return;
    const updated = goals.map(g => {
      if (g.id !== goalId) return g;
      const newM: Milestone = {
        id: Date.now().toString(),
        title: text,
        isDone: false
      };
      return { ...g, milestones: [...g.milestones, newM] };
    });
    saveGoals(updated);
    setNewMilestoneText({ ...newMilestoneText, [goalId]: '' });
  };

  const deleteMilestone = (goalId: string, milestoneId: string) => {
    const updated = goals.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        milestones: g.milestones.filter(m => m.id !== milestoneId)
      };
    });
    saveGoals(updated);
  };

  const deleteGoal = (id: string) => {
    saveGoals(goals.filter(g => g.id !== id));
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Milestone Goal Tracker</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Target milestones with automatic progress percentages and status tracking</p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingGoal(!isAddingGoal)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>{isAddingGoal ? 'Cancel' : 'New Goal Horizon'}</span>
        </button>
      </div>

      {/* Add Goal Modal / Form */}
      {isAddingGoal && (
        <form onSubmit={handleCreateGoal} className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-indigo-500/30 shadow-md space-y-3">
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Define your strategic goal objective..."
            autoFocus
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Target Date:</span>
              <input
                type="date"
                value={newGoalDate}
                onChange={(e) => setNewGoalDate(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 outline-none"
              />
            </div>
            <select
              value={newGoalCategory}
              onChange={(e) => setNewGoalCategory(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 outline-none"
            >
              <option value="Career">Career & Business</option>
              <option value="Physical Health">Physical Health</option>
              <option value="Product & Tech">Product & Tech</option>
              <option value="Mind & Mastery">Mind & Mastery</option>
              <option value="Financial Freedom">Financial Freedom</option>
            </select>
            <button
              type="submit"
              disabled={!newGoalTitle.trim()}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              Create Goal
            </button>
          </div>
        </form>
      )}

      {/* Goals List */}
      <div className="space-y-4">
        {goals.map(goal => {
          const totalM = goal.milestones.length;
          const doneM = goal.milestones.filter(m => m.isDone).length;
          const progress = totalM > 0 ? Math.round((doneM / totalM) * 100) : 0;
          const isCompleted = totalM > 0 && doneM === totalM;

          return (
            <div
              key={goal.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-4"
            >
              {/* Goal Title & Metadata Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-white/[0.04] text-slate-500">
                      {goal.category}
                    </span>
                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                      <Calendar size={12} />
                      Due {new Date(goal.targetDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {goal.title}
                  </h3>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                    isCompleted
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                      : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                  }`}>
                    {progress}% Completed
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    className="p-1.5 text-slate-300 hover:text-rose-500 cursor-pointer rounded-lg transition-colors"
                    title="Delete goal"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Milestones Sub-List */}
              <div className="pt-2 border-t border-slate-100 dark:border-white/[0.04] space-y-2">
                <div className="text-[11px] font-bold uppercase font-mono text-slate-400 mb-1">
                  Milestones ({doneM}/{totalM})
                </div>

                <div className="space-y-1.5">
                  {goal.milestones.map(m => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-[#0B0F15] text-xs group"
                    >
                      <button
                        type="button"
                        onClick={() => toggleMilestone(goal.id, m.id)}
                        className={`w-4 h-4 rounded flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                          m.isDone
                            ? 'bg-emerald-500 text-white'
                            : 'border border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                        }`}
                      >
                        {m.isDone && <Check size={11} />}
                      </button>

                      <span className={`flex-1 truncate ${
                        m.isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {m.title}
                      </span>

                      <button
                        type="button"
                        onClick={() => deleteMilestone(goal.id, m.id)}
                        className="text-slate-300 hover:text-rose-500 p-1 cursor-pointer opacity-60 group-hover:opacity-100"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Milestone Input */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={newMilestoneText[goal.id] || ''}
                    onChange={(e) => setNewMilestoneText({ ...newMilestoneText, [goal.id]: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && addMilestone(goal.id)}
                    placeholder="Add step or milestone to this goal..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => addMilestone(goal.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    + Step
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
