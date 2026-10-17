import React, { useState } from 'react';
import { Plus, Check, Trash2, Grid } from 'lucide-react';

type QuadrantKey = 'q1_do' | 'q2_schedule' | 'q3_delegate' | 'q4_eliminate';

interface MatrixTask {
  id: string;
  title: string;
  quadrant: QuadrantKey;
  isDone: boolean;
  createdAt: number;
}

const QUADRANTS: { key: QuadrantKey; name: string; subtitle: string; badge: string; color: string }[] = [
  { key: 'q1_do', name: 'DO FIRST', subtitle: 'Urgent & Critical Impact', badge: 'Crisis / Deadlines', color: 'border-red-500/30 bg-red-500/5' },
  { key: 'q2_schedule', name: 'SCHEDULE', subtitle: 'Not Urgent & High Leverage', badge: 'Deep Growth', color: 'border-blue-500/30 bg-blue-500/5' },
  { key: 'q3_delegate', name: 'DELEGATE', subtitle: 'Urgent & Low Strategic Value', badge: 'Distractions', color: 'border-amber-500/30 bg-amber-500/5' },
  { key: 'q4_eliminate', name: 'ELIMINATE', subtitle: 'Neither Urgent Nor Important', badge: 'Time Wasters', color: 'border-slate-500/30 bg-slate-500/5' }
];

const DEFAULT_TASKS: MatrixTask[] = [
  { id: '1', title: 'Submit quarterly compliance filing', quadrant: 'q1_do', isDone: false, createdAt: Date.now() },
  { id: '2', title: 'Read Systems Thinking & Mental Models chapter', quadrant: 'q2_schedule', isDone: false, createdAt: Date.now() },
  { id: '3', title: 'Forward invoice approval to accounting', quadrant: 'q3_delegate', isDone: false, createdAt: Date.now() },
  { id: '4', title: 'Unsubscribe from promotional newsletters', quadrant: 'q4_eliminate', isDone: false, createdAt: Date.now() }
];

export const EisenhowerUtil: React.FC = () => {
  const [tasks, setTasks] = useState<MatrixTask[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_eisenhower_matrix');
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [activeInputQuadrant, setActiveInputQuadrant] = useState<QuadrantKey | null>(null);
  const [inputText, setInputText] = useState('');

  const saveTasks = (newTasks: MatrixTask[]) => {
    setTasks(newTasks);
    localStorage.setItem('sankalp_util_eisenhower_matrix', JSON.stringify(newTasks));
  };

  const handleAddTask = (quadrant: QuadrantKey) => {
    if (!inputText.trim()) return;
    const newTask: MatrixTask = {
      id: Date.now().toString(),
      title: inputText.trim(),
      quadrant,
      isDone: false,
      createdAt: Date.now()
    };
    saveTasks([...tasks, newTask]);
    setInputText('');
    setActiveInputQuadrant(null);
  };

  const toggleTask = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, isDone: !t.isDone } : t));
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const moveQuadrant = (id: string, target: QuadrantKey) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, quadrant: target } : t));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Eisenhower Matrix Prioritization</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Classify every task by Urgency and Importance to maximize leverage</p>
        </div>
        <span className="text-xs font-mono font-bold text-slate-400">
          {tasks.filter(t => !t.isDone).length} active priorities
        </span>
      </div>

      {/* 2x2 Quadrant Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {QUADRANTS.map(q => {
          const qTasks = tasks.filter(t => t.quadrant === q.key);
          const isAddingThis = activeInputQuadrant === q.key;

          return (
            <div
              key={q.key}
              className={`p-5 rounded-2xl border bg-white dark:bg-[#11161D] shadow-sm flex flex-col min-h-[290px] ${q.color}`}
            >
              {/* Quadrant Header */}
              <div className="flex items-start justify-between pb-3 mb-3 border-b border-slate-100 dark:border-white/[0.06]">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-mono">
                    {q.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{q.subtitle}</p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded-full bg-white dark:bg-[#0B0F15] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]">
                  {q.badge}
                </span>
              </div>

              {/* Task Items */}
              <div className="space-y-2 flex-1">
                {qTasks.length === 0 && !isAddingThis && (
                  <p className="text-xs text-slate-400 text-center py-8 italic">No tasks in this quadrant.</p>
                )}

                {qTasks.map(task => (
                  <div
                    key={task.id}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#0B0F15] border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2.5 text-xs group"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className={`w-4 h-4 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        task.isDone
                          ? 'bg-emerald-500 text-white'
                          : 'border border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                      }`}
                    >
                      {task.isDone && <Check size={11} />}
                    </button>

                    <span className={`flex-1 truncate ${
                      task.isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'
                    }`}>
                      {task.title}
                    </span>

                    {/* Move selector */}
                    <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                      <select
                        value={task.quadrant}
                        onChange={(e) => moveQuadrant(task.id, e.target.value as QuadrantKey)}
                        className="text-[10px] bg-slate-100 dark:bg-slate-800 rounded px-1 py-0.5 text-slate-500 outline-none"
                      >
                        <option value="q1_do">Q1 Do</option>
                        <option value="q2_schedule">Q2 Sched</option>
                        <option value="q3_delegate">Q3 Del</option>
                        <option value="q4_eliminate">Q4 Elim</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="p-1 text-slate-300 hover:text-rose-500 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}

                {isAddingThis && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTask(q.key)}
                      placeholder="Add task title & press Enter..."
                      autoFocus
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B0F15] border border-indigo-500 outline-none text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTask(q.key)}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>

              {/* Add button footer */}
              {!isAddingThis && (
                <button
                  type="button"
                  onClick={() => { setActiveInputQuadrant(q.key); setInputText(''); }}
                  className="mt-3 py-1.5 px-2 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white/60 dark:hover:bg-white/[0.04] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={13} />
                  <span>Add to {q.name}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
