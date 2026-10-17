import React, { useState } from 'react';
import { Plus, Flame, Check, Trash2, Target } from 'lucide-react';

interface HabitItem {
  id: string;
  name: string;
  category: string;
  completedDates: string[]; // YYYY-MM-DD
  createdAt: number;
}

const DEFAULT_HABITS: HabitItem[] = [
  { id: '1', name: 'Morning Deep Meditation & Breathwork', category: 'Spiritual', completedDates: [], createdAt: Date.now() },
  { id: '2', name: '45-Min Zone 2 Cardio / Strength', category: 'Physical', completedDates: [], createdAt: Date.now() },
  { id: '3', name: 'Zero Distraction 90-Min Coding Block', category: 'Mental', completedDates: [], createdAt: Date.now() },
  { id: '4', name: 'Daily Family & Partner Connection', category: 'Relational', completedDates: [], createdAt: Date.now() }
];

export const HabitTrackerUtil: React.FC = () => {
  const [habits, setHabits] = useState<HabitItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_habits');
      return saved ? JSON.parse(saved) : DEFAULT_HABITS;
    } catch {
      return DEFAULT_HABITS;
    }
  });

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState('Mental');
  const [viewDays, setViewDays] = useState<7 | 14 | 30>(7);

  // Generate date list for view
  const dates = React.useMemo(() => {
    const list: { dateStr: string; dayName: string; dayNum: number }[] = [];
    const today = new Date();
    for (let i = viewDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      list.push({
        dateStr,
        dayName: d.toLocaleDateString([], { weekday: 'narrow' }),
        dayNum: d.getDate()
      });
    }
    return list;
  }, [viewDays]);

  const saveHabits = (newHabits: HabitItem[]) => {
    setHabits(newHabits);
    localStorage.setItem('sankalp_util_habits', JSON.stringify(newHabits));
  };

  const toggleCheck = (habitId: string, dateStr: string) => {
    const updated = habits.map(h => {
      if (h.id !== habitId) return h;
      const isCompleted = h.completedDates.includes(dateStr);
      const newDates = isCompleted
        ? h.completedDates.filter(d => d !== dateStr)
        : [...h.completedDates, dateStr];
      return { ...h, completedDates: newDates };
    });
    saveHabits(updated);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    const newHabit: HabitItem = {
      id: Date.now().toString(),
      name: newHabitName.trim(),
      category: newHabitCategory,
      completedDates: [],
      createdAt: Date.now()
    };
    saveHabits([...habits, newHabit]);
    setNewHabitName('');
  };

  const handleDeleteHabit = (id: string) => {
    saveHabits(habits.filter(h => h.id !== id));
  };

  // Calculate current streak
  const calculateStreak = (completedDates: string[]): number => {
    const sorted = [...completedDates].sort().reverse();
    if (sorted.length === 0) return 0;
    
    let streak = 0;
    const checkDate = new Date();
    const todayStr = checkDate.toISOString().slice(0, 10);
    
    // If today is completed, start streak at 1
    if (sorted.includes(todayStr)) {
      streak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // Check if yesterday was completed
      checkDate.setDate(checkDate.getDate() - 1);
      const yesterdayStr = checkDate.toISOString().slice(0, 10);
      if (!sorted.includes(yesterdayStr)) {
        return 0;
      }
    }

    while (true) {
      const dStr = checkDate.toISOString().slice(0, 10);
      if (sorted.includes(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header and Controls */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Habit Streak Tracker</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily check-off grid with streak count and momentum heatmaps</p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B0F15] rounded-xl self-start">
            {[7, 14, 30].map(days => (
              <button
                key={days}
                type="button"
                onClick={() => setViewDays(days as any)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  viewDays === days
                    ? 'bg-white dark:bg-[#1E293B] text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>
        </div>

        {/* Add Habit Form */}
        <form onSubmit={handleAddHabit} className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-6">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Add new atomic habit (e.g. 10 pages reading, 2L water)..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
          <select
            value={newHabitCategory}
            onChange={(e) => setNewHabitCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none"
          >
            <option value="Mental">Mental</option>
            <option value="Physical">Physical</option>
            <option value="Spiritual">Spiritual</option>
            <option value="Financial">Financial</option>
            <option value="Relational">Relational</option>
          </select>
          <button
            type="submit"
            disabled={!newHabitName.trim()}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shrink-0"
          >
            <Plus size={14} />
            <span>Add Habit</span>
          </button>
        </form>

        {/* Habits Matrix Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-white/[0.06]">
                <th className="text-left py-2 px-3 text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Habit
                </th>
                <th className="text-center py-2 px-2 text-xs font-bold text-slate-500 uppercase tracking-wider font-mono w-20">
                  Streak
                </th>
                <th className="py-2 px-2 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {dates.map((d) => (
                      <div key={d.dateStr} className="w-7 text-center">
                        <span className="text-[10px] text-slate-400 block font-mono">{d.dayName}</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">{d.dayNum}</span>
                      </div>
                    ))}
                  </div>
                </th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
              {habits.map(habit => {
                const streak = calculateStreak(habit.completedDates);
                return (
                  <tr key={habit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{habit.name}</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-slate-100 dark:bg-white/[0.04] text-slate-500">
                          {habit.category}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-2 text-center">
                      <span className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
                        streak > 0 ? 'text-amber-500' : 'text-slate-400'
                      }`}>
                        <Flame size={13} className={streak > 0 ? 'fill-amber-500' : ''} />
                        {streak}d
                      </span>
                    </td>

                    <td className="py-3 px-2">
                      <div className="flex items-center justify-end gap-1.5">
                        {dates.map(d => {
                          const isDone = habit.completedDates.includes(d.dateStr);
                          return (
                            <button
                              key={d.dateStr}
                              type="button"
                              onClick={() => toggleCheck(habit.id, d.dateStr)}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                                isDone 
                                  ? 'bg-indigo-600 text-white shadow-xs' 
                                  : 'bg-slate-100 dark:bg-[#0B0F15] text-transparent hover:bg-slate-200 dark:hover:bg-slate-800'
                              }`}
                              title={`${habit.name} on ${d.dateStr}: ${isDone ? 'Completed' : 'Pending'}`}
                            >
                              <Check size={14} className={isDone ? 'opacity-100' : 'opacity-0'} />
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    <td className="py-3 pl-2 pr-1 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteHabit(habit.id)}
                        className="text-slate-300 hover:text-rose-500 p-1 rounded-lg cursor-pointer transition-colors"
                        title="Delete habit"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
