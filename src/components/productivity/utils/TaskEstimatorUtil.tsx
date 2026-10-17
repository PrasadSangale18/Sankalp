import React, { useState } from 'react';
import { Calculator, Plus, Trash2 } from 'lucide-react';

interface PertTask {
  id: string;
  name: string;
  optimistic: number; // O
  likely: number;     // M
  pessimistic: number;// P
}

const DEFAULT_PERT_TASKS: PertTask[] = [
  { id: '1', name: 'Database schema migration & indexing', optimistic: 4, likely: 8, pessimistic: 16 },
  { id: '2', name: 'Multi-device sync engine & queue', optimistic: 10, likely: 18, pessimistic: 36 },
  { id: '3', name: 'UI polish & mobile accessibility audit', optimistic: 6, likely: 12, pessimistic: 24 },
  { id: '4', name: 'End-to-end integration tests & CI build', optimistic: 4, likely: 8, pessimistic: 14 }
];

export const TaskEstimatorUtil: React.FC = () => {
  const [tasks, setTasks] = useState<PertTask[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_pert_estimates');
      return saved ? JSON.parse(saved) : DEFAULT_PERT_TASKS;
    } catch {
      return DEFAULT_PERT_TASKS;
    }
  });

  const [unit, setUnit] = useState<'hours' | 'days'>('hours');
  const [nameInput, setNameInput] = useState('');
  const [optInput, setOptInput] = useState<number>(4);
  const [likInput, setLikInput] = useState<number>(8);
  const [pesInput, setPesInput] = useState<number>(16);

  const saveTasks = (newTasks: PertTask[]) => {
    setTasks(newTasks);
    localStorage.setItem('sankalp_util_pert_estimates', JSON.stringify(newTasks));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    const newTask: PertTask = {
      id: Date.now().toString(),
      name: nameInput.trim(),
      optimistic: Math.max(0.1, Number(optInput) || 1),
      likely: Math.max(0.1, Number(likInput) || 1),
      pessimistic: Math.max(0.1, Number(pesInput) || 1)
    };
    saveTasks([...tasks, newTask]);
    setNameInput('');
  };

  const handleDeleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  // PERT Calculations
  // E = (O + 4M + P) / 6
  // Var = ((P - O) / 6)^2
  const calculatedTasks = tasks.map(t => {
    const expected = (t.optimistic + 4 * t.likely + t.pessimistic) / 6;
    const stdDev = (t.pessimistic - t.optimistic) / 6;
    const variance = Math.pow(stdDev, 2);
    return {
      ...t,
      expected,
      stdDev,
      variance
    };
  });

  const totalExpected = calculatedTasks.reduce((acc, t) => acc + t.expected, 0);
  const totalVariance = calculatedTasks.reduce((acc, t) => acc + t.variance, 0);
  const totalStdDev = Math.sqrt(totalVariance);
  const recommendedBuffer = totalStdDev * 2; // 95% confidence interval (2 sigma)
  const bufferedTotal = totalExpected + recommendedBuffer;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>PERT 3-Point Task Estimator</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Statistical project estimation with variance analysis and risk buffer</p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B0F15] rounded-xl self-start sm:self-auto">
          {(['hours', 'days'] as const).map(u => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all capitalize cursor-pointer ${
                unit === u
                  ? 'bg-white dark:bg-[#1E293B] text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">Expected Duration (E)</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1 block">
            {totalExpected.toFixed(1)} <span className="text-sm font-semibold text-slate-400">{unit}</span>
          </span>
          <span className="text-[11px] text-slate-500">Base statistical average</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
          <span className="text-[10px] font-mono font-bold uppercase text-amber-500 block">Risk Buffer (+2σ)</span>
          <span className="text-2xl font-black text-amber-500 font-mono mt-1 block">
            +{recommendedBuffer.toFixed(1)} <span className="text-sm font-semibold text-amber-400/80">{unit}</span>
          </span>
          <span className="text-[11px] text-slate-500">95% confidence variance reserve</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-indigo-500/30 shadow-sm bg-gradient-to-br from-indigo-500/5 to-transparent">
          <span className="text-[10px] font-mono font-bold uppercase text-indigo-600 dark:text-indigo-400 block">
            Safe Commitment Target
          </span>
          <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono mt-1 block">
            {bufferedTotal.toFixed(1)} <span className="text-sm font-semibold text-indigo-400/80">{unit}</span>
          </span>
          <span className="text-[11px] text-slate-500">Client / deadline delivery date</span>
        </div>
      </div>

      {/* Add Task Form */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono mb-3">
          Add Project Task with 3 Estimates
        </h3>
        <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Task Deliverable</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Implement Supabase RLS Security Policies"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-emerald-500 mb-1">Optimistic (O)</label>
            <input
              type="number"
              step="0.5"
              value={optInput}
              onChange={(e) => setOptInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mb-1">Likely (M)</label>
            <input
              type="number"
              step="0.5"
              value={likInput}
              onChange={(e) => setLikInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-rose-500 mb-1">Pessimistic (P)</label>
            <input
              type="number"
              step="0.5"
              value={pesInput}
              onChange={(e) => setPesInput(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-rose-500"
            />
          </div>

          <div className="sm:col-span-1">
            <button
              type="submit"
              disabled={!nameInput.trim()}
              className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer disabled:opacity-50 transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
        </form>
      </div>

      {/* Task Estimates Breakdown Table */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-white/[0.06] text-slate-400 font-mono text-[10px] uppercase">
              <th className="text-left py-2 px-3">Task Name</th>
              <th className="text-center py-2 px-2 text-emerald-500">O (Best)</th>
              <th className="text-center py-2 px-2 text-indigo-500">M (Likely)</th>
              <th className="text-center py-2 px-2 text-rose-500">P (Worst)</th>
              <th className="text-center py-2 px-2 font-bold text-slate-700 dark:text-slate-200">Expected (E)</th>
              <th className="text-center py-2 px-2 text-slate-400">Std Dev (σ)</th>
              <th className="w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            {calculatedTasks.map(t => (
              <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{t.name}</td>
                <td className="py-2.5 px-2 text-center font-mono text-emerald-500">{t.optimistic} {unit}</td>
                <td className="py-2.5 px-2 text-center font-mono text-indigo-500 font-semibold">{t.likely} {unit}</td>
                <td className="py-2.5 px-2 text-center font-mono text-rose-500">{t.pessimistic} {unit}</td>
                <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-white/[0.02]">
                  {t.expected.toFixed(1)} {unit}
                </td>
                <td className="py-2.5 px-2 text-center font-mono text-slate-400">±{t.stdDev.toFixed(1)}</td>
                <td className="py-2.5 pr-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(t.id)}
                    className="text-slate-300 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
