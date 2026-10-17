import React, { useState } from 'react';
import { Plus, ArrowRight, ArrowLeft, Trash2, FolderKanban } from 'lucide-react';

type ColumnId = 'todo' | 'in_progress' | 'done';

interface KanbanCard {
  id: string;
  title: string;
  column: ColumnId;
  label: string;
  priority: 'low' | 'medium' | 'high';
}

const COLUMNS: { id: ColumnId; title: string; color: string }[] = [
  { id: 'todo', title: 'To Do', color: 'border-slate-300 dark:border-slate-700' },
  { id: 'in_progress', title: 'In Progress', color: 'border-indigo-500' },
  { id: 'done', title: 'Done', color: 'border-emerald-500' }
];

const DEFAULT_CARDS: KanbanCard[] = [
  { id: '1', title: 'Audit IndexDB offline sync engine', column: 'done', label: 'Architecture', priority: 'high' },
  { id: '2', title: 'Refactor Tailwind color palette to Indigo', column: 'done', label: 'Design', priority: 'high' },
  { id: '3', title: 'Implement Productivity Utilities Suite', column: 'in_progress', label: 'Feature', priority: 'high' },
  { id: '4', title: 'Benchmark client-side search latency', column: 'todo', label: 'Performance', priority: 'medium' }
];

export const KanbanBoardUtil: React.FC = () => {
  const [cards, setCards] = useState<KanbanCard[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_kanban_cards');
      return saved ? JSON.parse(saved) : DEFAULT_CARDS;
    } catch {
      return DEFAULT_CARDS;
    }
  });

  const [newTitle, setNewTitle] = useState('');
  const [newColumn, setNewColumn] = useState<ColumnId>('todo');
  const [newLabel, setNewLabel] = useState('Deep Work');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [isAdding, setIsAdding] = useState(false);

  const saveCards = (newCards: KanbanCard[]) => {
    setCards(newCards);
    localStorage.setItem('sankalp_util_kanban_cards', JSON.stringify(newCards));
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const newCard: KanbanCard = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      column: newColumn,
      label: newLabel,
      priority: newPriority
    };
    saveCards([...cards, newCard]);
    setNewTitle('');
    setIsAdding(false);
  };

  const moveCard = (id: string, targetCol: ColumnId) => {
    saveCards(cards.map(c => c.id === id ? { ...c, column: targetCol } : c));
  };

  const deleteCard = (id: string) => {
    saveCards(cards.filter(c => c.id !== id));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Interactive Kanban Board</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Streamlined workflow pipeline across To Do, In Progress, and Done</p>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>{isAdding ? 'Cancel' : 'New Task Card'}</span>
        </button>
      </div>

      {/* New Card Modal / Bar */}
      {isAdding && (
        <form onSubmit={handleAddCard} className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-indigo-500/30 shadow-md space-y-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Card task title..."
            autoFocus
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <select
              value={newColumn}
              onChange={(e) => setNewColumn(e.target.value as ColumnId)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Tag / Label"
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 outline-none"
            />
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as any)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 outline-none"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              Add Card
            </button>
          </div>
        </form>
      )}

      {/* 3 Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COLUMNS.map(col => {
          const colCards = cards.filter(c => c.column === col.id);
          return (
            <div
              key={col.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col min-h-[380px]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    col.id === 'todo' ? 'bg-slate-400' : col.id === 'in_progress' ? 'bg-indigo-500' : 'bg-emerald-500'
                  }`} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono">
                    {col.title}
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-slate-400 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0B0F15]">
                  {colCards.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1">
                {colCards.length === 0 ? (
                  <div className="h-32 border-2 border-dashed border-slate-100 dark:border-white/[0.04] rounded-xl flex items-center justify-center text-xs text-slate-400">
                    Empty column
                  </div>
                ) : (
                  colCards.map(card => (
                    <div
                      key={card.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200/60 dark:border-white/[0.06] hover:shadow-sm transition-all space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                          {card.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteCard(card.id)}
                          className="text-slate-300 hover:text-rose-500 p-1 rounded cursor-pointer transition-colors shrink-0"
                          title="Delete card"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded font-mono font-semibold bg-slate-200/60 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                            {card.label}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                            card.priority === 'high' ? 'text-red-500 bg-red-500/10' :
                            card.priority === 'medium' ? 'text-amber-500 bg-amber-500/10' :
                            'text-slate-400 bg-slate-100 dark:bg-white/[0.04]'
                          }`}>
                            {card.priority}
                          </span>
                        </div>

                        {/* Move Actions */}
                        <div className="flex items-center gap-1">
                          {col.id !== 'todo' && (
                            <button
                              type="button"
                              onClick={() => moveCard(card.id, col.id === 'done' ? 'in_progress' : 'todo')}
                              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                              title="Move Left"
                            >
                              <ArrowLeft size={12} />
                            </button>
                          )}
                          {col.id !== 'done' && (
                            <button
                              type="button"
                              onClick={() => moveCard(card.id, col.id === 'todo' ? 'in_progress' : 'done')}
                              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                              title="Move Right"
                            >
                              <ArrowRight size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
