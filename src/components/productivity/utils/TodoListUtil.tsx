import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Check, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Edit2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Info, 
  Code2 
} from 'lucide-react';

interface SimpleTodoItem {
  id: string;
  title: string;
  isCompleted: boolean;
  createdAt: number;
}

export const TodoListUtil: React.FC = () => {
  const [todos, setTodos] = useState<SimpleTodoItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_simple_todo');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [inputTitle, setInputTitle] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const saveTodos = (newTodos: SimpleTodoItem[]) => {
    setTodos(newTodos);
    try {
      localStorage.setItem('sankalp_util_simple_todo', JSON.stringify(newTodos));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdd = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputTitle.trim()) return;
    const newTodo: SimpleTodoItem = {
      id: Date.now().toString(),
      title: inputTitle.trim(),
      isCompleted: false,
      createdAt: Date.now()
    };
    saveTodos([...todos, newTodo]);
    setInputTitle('');
  };

  const toggleComplete = (id: string) => {
    saveTodos(todos.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const handleDelete = (id: string) => {
    saveTodos(todos.filter(t => t.id !== id));
  };

  const moveTodo = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= todos.length) return;
    const copy = [...todos];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    saveTodos(copy);
  };

  const startEdit = (todo: SimpleTodoItem) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      saveTodos(todos.map(t => t.id === id ? { ...t, title: editTitle.trim() } : t));
    }
    setEditingId(null);
  };

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://todo-list.utils.com?embed=1" style="width:100%; height:480px; border:1px solid #ccc; border-radius:8px" title="TODO List"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2500);
  };

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.isCompleted;
    if (filter === 'completed') return t.isCompleted;
    return true;
  });

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <CheckSquare className="w-6 h-6 text-slate-200" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              TODO List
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
          A persistent browser task manager. Add, edit, reorder, and filter your tasks. Everything is saved automatically in your browser — no account needed.
        </p>
      </div>

      {/* INPUT LINE */}
      <form onSubmit={handleAdd} className="flex items-center gap-2">
        <input
          type="text"
          value={inputTitle}
          onChange={(e) => setInputTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 bg-[#141A22] border border-[#232B36] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors font-sans"
        />
        <button
          type="submit"
          disabled={!inputTitle.trim()}
          className="px-4 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </form>

      {/* FILTER TABS */}
      <div className="flex items-center gap-1.5">
        {(['all', 'active', 'completed'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setFilter(mode)}
            className={`px-3 py-1 rounded-md text-xs font-medium capitalize cursor-pointer transition-colors ${
              filter === mode
                ? 'bg-[#1E2632] border border-[#2D3748] text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* TASKS LIST OR EMPTY STATE */}
      <div className="min-h-[140px] flex flex-col justify-center">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-8 text-xs sm:text-sm text-slate-500">
            No tasks yet. Add one above.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTodos.map((todo, idx) => (
              <div
                key={todo.id}
                className="p-3 rounded-lg bg-[#141A22] border border-[#232B36] flex items-center justify-between gap-3 text-xs sm:text-sm group"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleComplete(todo.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      todo.isCompleted
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-slate-600 hover:border-slate-400 bg-transparent'
                    }`}
                  >
                    {todo.isCompleted && <Check size={11} className="stroke-[3]" />}
                  </button>

                  {editingId === todo.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => saveEdit(todo.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(todo.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      autoFocus
                      className="flex-1 bg-[#1A222D] px-2 py-1 rounded border border-indigo-500 outline-none text-xs text-white"
                    />
                  ) : (
                    <span 
                      onClick={() => startEdit(todo)}
                      className={`flex-1 truncate cursor-pointer ${
                        todo.isCompleted ? 'line-through text-slate-500' : 'text-slate-200'
                      }`}
                      title="Click to edit inline"
                    >
                      {todo.title}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => moveTodo(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTodo(idx, 'down')}
                    disabled={idx === todos.length - 1}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(todo)}
                    className="p-1 text-slate-400 hover:text-indigo-400 cursor-pointer"
                    title="Edit Title"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Delete Task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#232B36] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          The TODO List uses your browser's <strong className="text-slate-200">localStorage</strong> to save tasks automatically. No data leaves your machine and no account is required — your tasks persist even after closing the browser tab.
        </p>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Managing Tasks</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Type a task and press <strong className="text-slate-200">Enter</strong> or click <strong className="text-slate-200">Add</strong>. Click the checkbox to mark a task as complete. Click a task's text to edit it inline. Drag tasks to reorder them. Use the filter tabs to view all, active, or completed tasks.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Keyboard Shortcuts</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Press <strong className="text-slate-200">Enter</strong> in the input to add a task. Press <strong className="text-slate-200">Enter</strong> or <strong className="text-slate-200">Escape</strong> while editing a task to save changes.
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
            &lt;iframe src="https://todo-list.utils.com?embed=1" style="width:100%; height:480px; border:1px solid #ccc; border-radius:8px" title="TODO List"&gt;&lt;/iframe&gt;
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
