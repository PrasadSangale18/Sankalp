import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Check, 
  Trash2, 
  GripVertical, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Info, 
  Code2 
} from 'lucide-react';

export interface TodoItem {
  id: string;
  title: string;
  isCompleted: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'sankalp_util_simple_todo';

export const TodoListUtil: React.FC = () => {
  // Check if loaded in embed mode (?embed=1)
  const isEmbed = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('embed') === '1';
  }, []);

  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((t, idx) => ({
            id: t.id || `todo-${idx}`,
            title: typeof t.title === 'string' ? t.title : '',
            isCompleted: !!t.isCompleted,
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
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const saveTodos = (newTodos: TodoItem[]) => {
    setTodos(newTodos);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
    } catch (e) {
      console.error('Failed to save todos to localStorage', e);
    }
  };

  const handleAdd = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputTitle.trim()) return;
    const newTodo: TodoItem = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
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

  const startEdit = (todo: TodoItem) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      saveTodos(todos.map(t => t.id === id ? { ...t, title: editTitle.trim() } : t));
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Transparent or native ghost
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newTodos = [...todos];
    const draggedItem = newTodos[draggedIndex];
    newTodos.splice(draggedIndex, 1);
    newTodos.splice(index, 0, draggedItem);

    setDraggedIndex(index);
    saveTodos(newTodos);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://todo.utils.com?embed=1" style="width:100%; height:620px; border:1px solid #ccc; border-radius:8px" title="TODO List"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const filteredTodos = useMemo(() => {
    return todos.filter(t => {
      if (filter === 'active') return !t.isCompleted;
      if (filter === 'completed') return t.isCompleted;
      return true;
    });
  }, [todos, filter]);

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''
    }`}>
      {/* HEADER SECTION (Hidden in Embed Mode) */}
      {!isEmbed && (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <CheckSquare className="w-7 h-7 text-slate-200" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                TODO List
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              A persistent browser task manager. Add, edit, reorder, and filter your tasks. Everything is saved automatically in your browser — no account needed.
            </p>
          </div>

          {/* Action icon buttons */}
          <div className="flex items-center gap-1 shrink-0 self-start sm:self-auto text-slate-400">
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title="Split View"
            >
              <Columns2 size={16} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isBookmarked ? 'text-amber-400' : 'hover:text-slate-200'
              }`}
              title="Bookmark"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isStarred ? 'text-amber-400' : 'hover:text-slate-200'
              }`}
              title="Star"
            >
              <Star size={16} className={isStarred ? 'fill-current' : ''} />
            </button>
          </div>
        </div>
      )}

      {/* ADD TASK INPUT ROW */}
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
          className="px-4 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] disabled:opacity-40 text-slate-100 font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </form>

      {/* FILTER TABS & STATUS ROW */}
      <div className="flex items-center justify-between gap-4">
        {/* Tabs: All, Active, Completed */}
        <div className="flex items-center gap-1.5">
          {(['all', 'active', 'completed'] as const).map((mode) => {
            const isActive = filter === mode;
            const label = mode.charAt(0).toUpperCase() + mode.slice(1);
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#E2E8F0] text-slate-900 font-semibold shadow-xs'
                    : 'bg-[#182029] border border-[#2D3748] text-slate-300 hover:bg-[#232B36]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Status: Saved indicator */}
        <div className="flex items-center gap-2 text-xs text-slate-400 select-none">
          <span className="text-emerald-400 font-medium flex items-center gap-1">
            <Check size={13} className="stroke-[2.5]" />
            Saved
          </span>
          {todos.length > 0 && (
            <>
              <span className="text-slate-600">•</span>
              <span>{todos.length} {todos.length === 1 ? 'task' : 'tasks'}</span>
            </>
          )}
        </div>
      </div>

      {/* TASKS LIST OR EMPTY STATE */}
      <div className="min-h-[180px] flex flex-col justify-center">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-16 text-xs sm:text-sm text-slate-500 select-none">
            No tasks yet. Add one above.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTodos.map((todo, idx) => (
              <div
                key={todo.id}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                className={`p-3 rounded-lg bg-[#141A22] border border-[#232B36] flex items-center justify-between gap-3 text-xs sm:text-sm transition-all group ${
                  draggedIndex === idx ? 'opacity-50 ring-1 ring-blue-500' : 'hover:border-[#2D3748]'
                }`}
              >
                {/* Drag Handle & Checkbox & Title */}
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div 
                    className="text-slate-600 hover:text-slate-400 cursor-grab active:cursor-grabbing p-0.5 rounded touch-none"
                    title="Drag to reorder"
                  >
                    <GripVertical size={14} />
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleComplete(todo.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      todo.isCompleted
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-600 hover:border-slate-400 bg-transparent'
                    }`}
                    title={todo.isCompleted ? 'Mark incomplete' : 'Mark complete'}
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
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      autoFocus
                      className="flex-1 bg-[#1A222D] px-2.5 py-1 rounded border border-blue-500 outline-none text-xs sm:text-sm text-white"
                    />
                  ) : (
                    <span 
                      onClick={() => startEdit(todo)}
                      className={`flex-1 truncate cursor-pointer transition-colors ${
                        todo.isCompleted 
                          ? 'line-through text-slate-500' 
                          : 'text-slate-200 hover:text-white'
                      }`}
                      title="Click text to edit inline"
                    >
                      {todo.title}
                    </span>
                  )}
                </div>

                {/* Delete button */}
                <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Delete task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) - Hidden in embed mode */}
      {!isEmbed && (
        <div className="pt-8 border-t border-[#232B36] space-y-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
            <Info className="w-5 h-5 text-slate-400" />
            <span>How It Works</span>
          </div>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            The TODO List uses your browser&apos;s <strong className="text-slate-200">localStorage</strong> to save tasks automatically. No data leaves your machine and no account is required — your tasks persist even after closing the browser tab.
          </p>

          <div className="space-y-1.5">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Managing Tasks</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Type a task and press <strong className="text-slate-200">Enter</strong> or click <strong className="text-slate-200">Add</strong>. Click the checkbox to mark a task as complete. Click a task&apos;s text to edit it inline. Drag tasks to reorder them. Use the filter tabs to view all, active, or completed tasks.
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
            <div className="p-3 rounded-lg bg-[#0D1217] border border-[#2D3748] text-xs font-mono text-slate-300 overflow-x-auto select-all">
              &lt;iframe src=&quot;https://todo.utils.com?embed=1&quot; style=&quot;width:100%; height:620px; border:1px solid #ccc; border-radius:8px&quot; title=&quot;TODO List&quot;&gt;&lt;/iframe&gt;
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
      )}
    </div>
  );
};
