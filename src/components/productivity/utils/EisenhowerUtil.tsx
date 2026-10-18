import React, { useState } from 'react';
import { 
  Grid, 
  Plus, 
  Check, 
  Trash2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Info, 
  Code2 
} from 'lucide-react';

export type MatrixQuadrantId = 'q1' | 'q2' | 'q3' | 'q4';

interface MatrixTask {
  id: string;
  title: string;
  quadrant: MatrixQuadrantId;
  isCompleted: boolean;
  createdAt: number;
}

const QUADRANT_DEFS: { id: MatrixQuadrantId; label: string; sub: string; borderColor: string; textColor: string }[] = [
  { id: 'q1', label: 'Q1 · DO FIRST', sub: 'Urgent & Important', borderColor: 'border-red-500/70', textColor: 'text-red-400' },
  { id: 'q2', label: 'Q2 · SCHEDULE', sub: 'Not Urgent & Important', borderColor: 'border-blue-500/70', textColor: 'text-blue-400' },
  { id: 'q3', label: 'Q3 · DELEGATE', sub: 'Urgent & Not Important', borderColor: 'border-amber-500/70', textColor: 'text-amber-400' },
  { id: 'q4', label: 'Q4 · ELIMINATE', sub: 'Not Urgent & Not Important', borderColor: 'border-slate-500/70', textColor: 'text-slate-400' }
];

export const EisenhowerUtil: React.FC = () => {
  const [tasks, setTasks] = useState<MatrixTask[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_eisenhower_matrix');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((t: any) => ({
            id: t.id || Date.now().toString(),
            title: t.title || '',
            quadrant: (t.quadrant === 'q1_do' ? 'q1' : t.quadrant === 'q2_schedule' ? 'q2' : t.quadrant === 'q3_delegate' ? 'q3' : t.quadrant === 'q4_eliminate' ? 'q4' : t.quadrant) || 'q1',
            isCompleted: t.isCompleted ?? t.isDone ?? false,
            createdAt: t.createdAt || Date.now()
          }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [inputTitle, setInputTitle] = useState('');
  const [selectedQuadrant, setSelectedQuadrant] = useState<MatrixQuadrantId>('q1');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const saveTasks = (newTasks: MatrixTask[]) => {
    setTasks(newTasks);
    try {
      localStorage.setItem('sankalp_util_eisenhower_matrix', JSON.stringify(newTasks));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputTitle.trim()) return;
    const newTask: MatrixTask = {
      id: Date.now().toString(),
      title: inputTitle.trim(),
      quadrant: selectedQuadrant,
      isCompleted: false,
      createdAt: Date.now()
    };
    saveTasks([...tasks, newTask]);
    setInputTitle('');
  };

  const toggleTask = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const startEdit = (task: MatrixTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      saveTasks(tasks.map(t => t.id === id ? { ...t, title: editTitle.trim() } : t));
    }
    setEditingTaskId(null);
  };

  const handleDragStart = (id: string) => {
    setDraggedTaskId(id);
  };

  const handleDrop = (targetQuadrant: MatrixQuadrantId) => {
    if (!draggedTaskId) return;
    saveTasks(tasks.map(t => t.id === draggedTaskId ? { ...t, quadrant: targetQuadrant } : t));
    setDraggedTaskId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://eisenhower-matrix.utils.com?embed=1" style="width:100%; height:680px; border:1px solid #ccc; border-radius:8px" title="Eisenhower Matrix"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2500);
  };

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <Grid className="w-6 h-6 text-slate-200" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Eisenhower Matrix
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
          Prioritize tasks using the Eisenhower Decision Matrix. Organize tasks into four quadrants based on urgency and importance, then focus on what matters most.
        </p>
      </div>

      {/* INPUT LINE */}
      <form onSubmit={handleAddTask} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
        <input
          type="text"
          value={inputTitle}
          onChange={(e) => setInputTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 bg-[#141A22] border border-[#414441] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors font-sans min-w-[200px]"
        />

        <select
          value={selectedQuadrant}
          onChange={(e) => setSelectedQuadrant(e.target.value as MatrixQuadrantId)}
          className="bg-[#141A22] border border-[#414441] rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500 font-sans cursor-pointer"
        >
          <option value="q1">Q1 · Do First</option>
          <option value="q2">Q2 · Schedule</option>
          <option value="q3">Q3 · Delegate</option>
          <option value="q4">Q4 · Eliminate</option>
        </select>

        <button
          type="submit"
          disabled={!inputTitle.trim()}
          className="px-4 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </form>

      {/* 2X2 QUADRANTS WITH AXES */}
      <div className="space-y-1 pt-1">
        {/* Horizontal Axis: URGENCY */}
        <div className="text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest pb-1 select-none">
          Urgency →
        </div>

        <div className="flex gap-2">
          {/* Vertical Axis: IMPORTANCE */}
          <div className="hidden sm:flex flex-col items-center justify-center pr-1 text-[11px] font-bold text-slate-400 uppercase tracking-widest select-none [writing-mode:vertical-lr] rotate-180">
            Importance →
          </div>

          {/* Quadrant Grid */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
            {QUADRANT_DEFS.map((quadrant) => {
              const quadTasks = tasks.filter(t => t.quadrant === quadrant.id);

              return (
                <div
                  key={quadrant.id}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(quadrant.id)}
                  className={`rounded-xl bg-[#141A22] border ${quadrant.borderColor} p-4 flex flex-col min-h-[220px] transition-colors`}
                >
                  {/* Top Bar of Quadrant */}
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#414441]">
                    <span className="text-xs font-bold text-slate-200">
                      {quadrant.label}
                    </span>
                    <span className={`text-[11px] font-medium ${quadrant.textColor}`}>
                      {quadrant.sub}
                    </span>
                  </div>

                  {/* Tasks or Empty State */}
                  {quadTasks.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-xs text-slate-500 py-10 select-none">
                      Drop tasks here
                    </div>
                  ) : (
                    <div className="space-y-1.5 flex-1 overflow-y-auto max-h-60">
                      {quadTasks.map((t) => (
                        <div
                          key={t.id}
                          draggable
                          onDragStart={() => handleDragStart(t.id)}
                          onDoubleClick={() => startEdit(t)}
                          className="p-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] flex items-center justify-between gap-2.5 text-xs group cursor-grab active:cursor-grabbing hover:border-slate-600 transition-colors"
                          title="Double-click to edit title, drag to move quadrant"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleTask(t.id)}
                              className={`w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                t.isCompleted
                                  ? 'bg-indigo-600 border-indigo-600 text-white'
                                  : 'border-slate-600 hover:border-slate-400 bg-transparent'
                              }`}
                            >
                              {t.isCompleted && <Check size={11} className="stroke-[3]" />}
                            </button>

                            {editingTaskId === t.id ? (
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                onBlur={() => saveEdit(t.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEdit(t.id);
                                  if (e.key === 'Escape') setEditingTaskId(null);
                                }}
                                autoFocus
                                className="flex-1 bg-[#141A22] px-2 py-0.5 rounded border border-indigo-500 outline-none text-xs text-white"
                              />
                            ) : (
                              <span className={`truncate flex-1 select-none ${t.isCompleted ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                                {t.title}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteTask(t.id)}
                            className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                            title="Delete task"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#414441] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          The <strong className="text-slate-200">Eisenhower Matrix</strong>, named after President Dwight D. Eisenhower, is a time management framework that divides tasks into four quadrants based on two axes: <strong className="text-slate-200">urgency</strong> and <strong className="text-slate-200">importance</strong>.
        </p>

        <div className="space-y-2.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">The Four Quadrants</h3>
          <ul className="text-xs sm:text-sm text-slate-400 leading-relaxed space-y-2">
            <li>
              <strong className="text-red-400">Q1 — Do First (Urgent & Important):</strong> Crises, deadlines, and problems that demand immediate attention. Handle these right away.
            </li>
            <li>
              <strong className="text-blue-400">Q2 — Schedule (Not Urgent & Important):</strong> Long-term goals, planning, and personal development. Block dedicated time for these tasks — they drive meaningful progress.
            </li>
            <li>
              <strong className="text-amber-400">Q3 — Delegate (Urgent & Not Important):</strong> Interruptions, some emails, and meetings that feel pressing but don't contribute to your goals. Hand these off when possible.
            </li>
            <li>
              <strong className="text-slate-400">Q4 — Eliminate (Not Urgent & Not Important):</strong> Time-wasters and distractions. Reduce or remove these from your day.
            </li>
          </ul>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Using This Tool</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Type a task and select its quadrant, then press <strong className="text-slate-200">Enter</strong> or click <strong className="text-slate-200">Add</strong>. Drag tasks between quadrants to re-prioritize. Double-click a task to edit it inline. Click the checkbox to mark a task as done. All data is saved automatically in your browser's <strong className="text-slate-200">localStorage</strong> — no account needed.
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
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#414441] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://eisenhower-matrix.utils.com?embed=1" style="width:100%; height:680px; border:1px solid #ccc; border-radius:8px" title="Eisenhower Matrix"&gt;&lt;/iframe&gt;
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
