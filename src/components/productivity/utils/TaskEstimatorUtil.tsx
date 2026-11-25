import React, { useState, useMemo } from 'react';
import { 
  Hourglass, 
  Plus, 
  Zap, 
  X, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star 
} from 'lucide-react';

interface TaskEstimate {
  id: string;
  name: string;
  optimistic: number;
  likely: number;
  pessimistic: number;
}

const EXAMPLE_TASKS: TaskEstimate[] = [
  { id: '1', name: 'Research & planning', optimistic: 2, likely: 4, pessimistic: 8 },
  { id: '2', name: 'Design mockups', optimistic: 3, likely: 6, pessimistic: 10 },
  { id: '3', name: 'Frontend development', optimistic: 8, likely: 14, pessimistic: 24 },
  { id: '4', name: 'Backend development', optimistic: 6, likely: 10, pessimistic: 20 },
  { id: '5', name: 'Testing & QA', optimistic: 2, likely: 4, pessimistic: 8 },
  { id: '6', name: 'Deployment & launch', optimistic: 1, likely: 2, pessimistic: 5 }
];

export interface CfiCapacityCheck {
  totalEstimatedHours: number;
  availableHours: number;
  deficitHours: number;
  isOverCapacity: boolean;
  delegationRecommended: boolean;
}

export const calculateCfiCapacityDeficit = (
  taskEstimatedHours: number[],
  availableHours: number
): CfiCapacityCheck => {
  const totalEstimatedHours = taskEstimatedHours.reduce((sum, h) => sum + h, 0);
  const deficitHours = Math.max(0, Math.round((totalEstimatedHours - availableHours) * 10) / 10);
  const isOverCapacity = totalEstimatedHours > availableHours;
  return {
    totalEstimatedHours: Math.round(totalEstimatedHours * 10) / 10,
    availableHours,
    deficitHours,
    isOverCapacity,
    delegationRecommended: isOverCapacity
  };
};

export const calculatePertExpected = (optimistic: number, likely: number, pessimistic: number): number => {
  return Math.round(((optimistic + 4 * likely + pessimistic) / 6) * 10) / 10;
};

export const TaskEstimatorUtil: React.FC = () => {
  const [tasks, setTasks] = useState<TaskEstimate[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_task_estimates');
      return saved ? JSON.parse(saved) : EXAMPLE_TASKS;
    } catch {
      return EXAMPLE_TASKS;
    }
  });

  const [unit, setUnit] = useState<'Minutes' | 'Hours' | 'Days'>('Hours');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const saveTasks = (newTasks: TaskEstimate[]) => {
    setTasks(newTasks);
    try {
      localStorage.setItem('sankalp_util_task_estimates', JSON.stringify(newTasks));
    } catch (e) {
      console.error(e);
    }
  };

  const updateTask = (id: string, fields: Partial<TaskEstimate>) => {
    const updated = tasks.map(t => t.id === id ? { ...t, ...fields } : t);
    saveTasks(updated);
  };

  const handleAddTask = () => {
    const newTask: TaskEstimate = {
      id: Date.now().toString(),
      name: '',
      optimistic: 1,
      likely: 2,
      pessimistic: 4
    };
    saveTasks([...tasks, newTask]);
  };

  const handleDeleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const handleLoadExample = () => {
    saveTasks(EXAMPLE_TASKS);
  };

  const handleReset = () => {
    saveTasks([]);
  };


  // Calculations
  const calculations = useMemo(() => {
    let bestCase = 0;
    let worstCase = 0;
    let totalPert = 0;
    let sumVariance = 0;

    const taskResults: Array<typeof tasks[0] & { pert: number; stdDev: number }> = [];

    for (const t of tasks) {
      const o = Number(t.optimistic) || 0;
      const m = Number(t.likely) || 0;
      const p = Number(t.pessimistic) || 0;

      bestCase += o;
      worstCase += p;

      // PERT formula: (O + 4M + P) / 6
      const pert = (o + 4 * m + p) / 6;
      totalPert += pert;

      // StdDev: (P - O) / 6
      const stdDev = (p - o) / 6;
      const variance = stdDev * stdDev;
      sumVariance += variance;

      taskResults.push({
        ...t,
        pert,
        stdDev
      });
    }

    const standardDeviation = Math.sqrt(sumVariance);
    const withBuffer20 = totalPert * 1.2;
    const pertPlus2Sigma = totalPert + 2 * standardDeviation;

    return {
      bestCase,
      worstCase,
      totalPert,
      withBuffer20,
      standardDeviation,
      pertPlus2Sigma,
      taskResults
    };
  }, [tasks]);

  const unitShort = unit === 'Minutes' ? 'min' : unit === 'Hours' ? 'h' : 'd';

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <Hourglass className="w-6 h-6 text-slate-200" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Task Time Estimator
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
              <Bookmark size={18} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[#2E7D5B] dark:text-[#72C68B]' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[#2E7D5B] dark:text-[#72C68B]' : ''} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
          Break your project into tasks, estimate optimistic, likely, and pessimistic durations, and get PERT-weighted totals with buffer recommendations.
        </p>
      </div>

      {/* TASKS HEADER & UNIT TOGGLE */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-sm font-semibold text-slate-200">Tasks</h2>
        <div className="flex items-center p-0.5 rounded-lg bg-[#141A22] border border-[#414441]">
          {(['Minutes', 'Hours', 'Days'] as const).map(u => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                unit === u
                  ? 'bg-[#323D4D] text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* TASK TABLE */}
      <div className="space-y-2">
        <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold text-slate-400 px-1">
          <div className="col-span-5">Task Name</div>
          <div className="col-span-2 text-center">Optimistic</div>
          <div className="col-span-2 text-center">Likely</div>
          <div className="col-span-2 text-center">Pessimistic</div>
          <div className="col-span-1 text-center"></div>
        </div>

        <div className="space-y-1.5">
          {tasks.map((task) => (
            <div key={task.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-5">
                <input
                  type="text"
                  value={task.name}
                  onChange={(e) => updateTask(task.id, { name: e.target.value })}
                  placeholder="Task name..."
                  className="w-full bg-[#141A22] border border-[#414441] rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500 font-sans"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={task.optimistic}
                  onChange={(e) => updateTask(task.id, { optimistic: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#141A22] border border-[#414441] rounded-md px-2.5 py-1.5 text-xs text-slate-200 text-center focus:outline-none focus:border-slate-500 font-mono"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={task.likely}
                  onChange={(e) => updateTask(task.id, { likely: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#141A22] border border-[#414441] rounded-md px-2.5 py-1.5 text-xs text-slate-200 text-center focus:outline-none focus:border-slate-500 font-mono"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={task.pessimistic}
                  onChange={(e) => updateTask(task.id, { pessimistic: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#141A22] border border-[#414441] rounded-md px-2.5 py-1.5 text-xs text-slate-200 text-center focus:outline-none focus:border-slate-500 font-mono"
                />
              </div>
              <div className="col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleDeleteTask(task.id)}
                  className="p-1.5 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  title="Remove task"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={handleAddTask}
            className="px-3 py-1.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Task</span>
          </button>
          <button
            type="button"
            onClick={handleLoadExample}
            className="px-3 py-1.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Zap size={14} />
            <span>Load Example</span>
          </button>
        </div>

        {/* Results indicator & Reset */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-3">
          <span>Results update as you type.</span>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1 rounded-md border border-[#414441] hover:bg-slate-800 text-slate-300 text-xs cursor-pointer transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* ESTIMATE SUMMARY */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-slate-200">Estimate Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center">
            <div className="text-2xl font-bold text-[#72C68B] font-mono">
              {calculations.bestCase.toFixed(1)} {unitShort}
            </div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Best Case
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center">
            <div className="text-2xl font-bold text-[#72C68B] font-mono">
              {calculations.totalPert.toFixed(1)} {unitShort}
            </div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              PERT Estimate
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center">
            <div className="text-2xl font-bold text-[#72C68B] font-mono">
              {calculations.worstCase.toFixed(1)} {unitShort}
            </div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Worst Case
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center">
            <div className="text-2xl font-bold text-[#72C68B] font-mono">
              {calculations.withBuffer20.toFixed(1)} {unitShort}
            </div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              With Buffer (+20%)
            </div>
          </div>
        </div>

        {/* Standard Deviation Note */}
        <div className="text-xs text-slate-400 space-y-0.5 pt-1">
          <div className="font-semibold text-slate-300">
            Standard Deviation: {calculations.standardDeviation.toFixed(2)} {unitShort}
          </div>
          <div>
            There is roughly a 95% chance the project will finish within <strong className="text-slate-200 font-mono">{calculations.pertPlus2Sigma.toFixed(1)} {unitShort}</strong> (PERT + 2σ).
          </div>
        </div>
      </div>

      {/* TASK BREAKDOWN BARS */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-slate-200">Task Breakdown</h2>
        <div className="space-y-3">
          {calculations.taskResults.map(task => {
            const maxVal = calculations.worstCase > 0 ? calculations.worstCase : 1;
            const pct = Math.min(100, (task.pert / maxVal) * 100);
            return (
              <div key={task.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-medium truncate">{task.name || 'Untitled task'}</span>
                  <span className="font-mono text-slate-400 shrink-0 ml-2">
                    {task.pert.toFixed(2)} {unitShort} (+{task.stdDev.toFixed(2)})
                  </span>
                </div>
                <div className="w-full h-4 bg-[#141A22] rounded-md overflow-hidden border border-[#414441]">
                  <div 
                    className="h-full bg-[#2E7D5B] dark:bg-[#72C68B] rounded-sm transition-all duration-300" 
                    style={{ width: `${Math.max(4, pct)}%` }} 
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      </div>
  );
};
