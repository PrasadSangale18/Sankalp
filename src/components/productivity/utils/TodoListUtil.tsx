import React, { useState } from 'react';
import { Plus, Check, Trash2, ArrowUp, ArrowDown, Edit2, ListTodo } from 'lucide-react';

interface SimpleTodoItem {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  isCompleted: boolean;
  createdAt: number;
}

const DEFAULT_TODOS: SimpleTodoItem[] = [
  { id: '1', title: 'Complete architectural specification review', priority: 'high', isCompleted: false, createdAt: Date.now() },
  { id: '2', title: 'Schedule sync with core stakeholders', priority: 'medium', isCompleted: false, createdAt: Date.now() },
  { id: '3', title: 'Refactor state selector caching', priority: 'low', isCompleted: true, createdAt: Date.now() }
];

export const TodoListUtil: React.FC = () => {
  const [todos, setTodos] = useState<SimpleTodoItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_simple_todo');
      return saved ? JSON.parse(saved) : DEFAULT_TODOS;
    } catch {
      return DEFAULT_TODOS;
    }
  });

  const [inputTitle, setInputTitle] = useState('');
  const [inputPriority, setInputPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const saveTodos = (newTodos: SimpleTodoItem[]) => {
    setTodos(newTodos);
    localStorage.setItem('sankalp_util_simple_todo', JSON.stringify(newTodos));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputTitle.trim()) return;
    const newTodo: SimpleTodoItem = {
      id: Date.now().toString(),
      title: inputTitle.trim(),
      priority: inputPriority,
      isCompleted: false,
      createdAt: Date.now()
    };
    saveTodos([newTodo, ...todos]);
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

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.isCompleted;
    if (filter === 'completed') return t.isCompleted;
    return true;
  });

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="p-6 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Lightweight TODO List</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Reorderable task manager with inline editing and local storage</p>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-400">
            {todos.filter(t => !t.isCompleted).length} pending
          </span>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleAdd} className="flex flex-wrap sm:flex-nowrap gap-2 mb-6">
          <input
            type="text"
            value={inputTitle}
            onChange={(e) => setInputTitle(e.target.value)}
            placeholder="What needs to be accomplished?"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
          <select
            value={inputPriority}
            onChange={(e) => setInputPriority(e.target.value as any)}
            className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none"
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <button
            type="submit"
            disabled={!inputTitle.trim()}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shrink-0"
          >
            <Plus size={14} />
            <span>Add Task</span>
          </button>
        </form>

        {/* Filters */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06] mb-4">
          <div className="flex items-center gap-1.5">
            {(['all', 'active', 'completed'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-all ${
                  filter === mode
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {todos.some(t => t.isCompleted) && (
            <button
              type="button"
              onClick={() => saveTodos(todos.filter(t => !t.isCompleted))}
              className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Clear Completed
            </button>
          )}
        </div>

        {/* Todo List Items */}
        <div className="space-y-2">
          {filteredTodos.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">No tasks match this filter.</p>
          ) : (
            filteredTodos.map((todo, idx) => (
              <div
                key={todo.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-100 dark:border-white/[0.04] flex items-center justify-between gap-3 text-xs group"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleComplete(todo.id)}
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      todo.isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'border border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                    }`}
                  >
                    {todo.isCompleted && <Check size={12} />}
                  </button>

                  {editingId === todo.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={() => saveEdit(todo.id)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit(todo.id)}
                      autoFocus
                      className="flex-1 bg-white dark:bg-slate-800 px-2 py-1 rounded border border-indigo-500 outline-none text-xs text-slate-900 dark:text-white"
                    />
                  ) : (
                    <span className={`flex-1 truncate ${
                      todo.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'
                    }`}>
                      {todo.title}
                    </span>
                  )}

                  <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider shrink-0 ${
                    todo.priority === 'high' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                    todo.priority === 'medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    'bg-slate-100 dark:bg-white/[0.04] text-slate-400'
                  }`}>
                    {todo.priority}
                  </span>
                </div>

                {/* Actions & Reordering */}
                <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => moveTodo(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTodo(idx, 'down')}
                    disabled={idx === todos.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(todo)}
                    className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                    title="Edit Title"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(todo.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="Delete Task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
