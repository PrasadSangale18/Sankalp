import React, { useState, useRef } from 'react';
import { 
  Kanban, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Download, 
  Upload, 
  Trash2, 
  Plus, 
  Pencil, 
  Info, 
  Code2, 
  Check, 
  X,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';

export type KanbanColumnId = 'todo' | 'in_progress' | 'done';

export interface KanbanCardItem {
  id: string;
  column: KanbanColumnId;
  text: string;
  label?: string; // e.g. "Low", "Medium", "High", "Feature", etc.
  createdAt: number;
}

const DEFAULT_CARDS: KanbanCardItem[] = [
  {
    id: '1',
    column: 'todo',
    text: 'Welcome! Drag this card to another column.',
    label: 'Low',
    createdAt: Date.now() - 2000
  },
  {
    id: '2',
    column: 'todo',
    text: 'Click "Add card" to create a task.',
    createdAt: Date.now() - 1000
  }
];

const COLUMNS: { id: KanbanColumnId; title: string; dotColor: string }[] = [
  { id: 'todo', title: 'To Do', dotColor: 'bg-slate-400' },
  { id: 'in_progress', title: 'In Progress', dotColor: 'bg-blue-500' },
  { id: 'done', title: 'Done', dotColor: 'bg-emerald-500' }
];

export const KanbanBoardUtil: React.FC = () => {
  const [cards, setCards] = useState<KanbanCardItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_kanban_cards');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((c: any) => ({
            id: c.id || Date.now().toString() + Math.random(),
            column: c.column || 'todo',
            text: c.text || c.title || '',
            label: c.label || undefined,
            createdAt: c.createdAt || Date.now()
          }));
        }
      }
      return DEFAULT_CARDS;
    } catch {
      return DEFAULT_CARDS;
    }
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Adding card state
  const [addingColumn, setAddingColumn] = useState<KanbanColumnId | null>(null);
  const [newCardText, setNewCardText] = useState('');
  const [newCardLabel, setNewCardLabel] = useState('');

  // Editing card state
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editingLabel, setEditingLabel] = useState('');

  // Drag and drop state
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<KanbanColumnId | null>(null);

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const saveCards = (newCards: KanbanCardItem[]) => {
    setCards(newCards);
    try {
      localStorage.setItem('sankalp_util_kanban_cards', JSON.stringify(newCards));
    } catch (e) {
      console.error(e);
    }
  };

  // Add Card
  const handleAddCard = (colId: KanbanColumnId) => {
    if (!newCardText.trim()) {
      setAddingColumn(null);
      return;
    }
    const newCard: KanbanCardItem = {
      id: Date.now().toString(),
      column: colId,
      text: newCardText.trim(),
      label: newCardLabel.trim() || undefined,
      createdAt: Date.now()
    };
    saveCards([...cards, newCard]);
    setNewCardText('');
    setNewCardLabel('');
    setAddingColumn(null);
  };

  // Start Edit Card
  const handleStartEdit = (card: KanbanCardItem) => {
    setEditingCardId(card.id);
    setEditingText(card.text);
    setEditingLabel(card.label || '');
  };

  // Save Edit Card
  const handleSaveEdit = (id: string) => {
    if (!editingText.trim()) {
      handleDeleteCard(id);
      return;
    }
    const updated = cards.map(c => c.id === id ? {
      ...c,
      text: editingText.trim(),
      label: editingLabel.trim() || undefined
    } : c);
    saveCards(updated);
    setEditingCardId(null);
    setEditingText('');
    setEditingLabel('');
  };

  // Delete Card
  const handleDeleteCard = (id: string) => {
    saveCards(cards.filter(c => c.id !== id));
  };

  // Move Card to Column
  const handleMoveCard = (cardId: string, targetCol: KanbanColumnId) => {
    const updated = cards.map(c => c.id === cardId ? { ...c, column: targetCol } : c);
    saveCards(updated);
  };

  // Drag Handlers
  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    e.dataTransfer.setData('text/plain', cardId);
    setDraggedCardId(cardId);
  };

  const handleDragOver = (e: React.DragEvent, colId: KanbanColumnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colId) {
      setDragOverCol(colId);
    }
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e: React.DragEvent, targetCol: KanbanColumnId) => {
    e.preventDefault();
    setDragOverCol(null);
    const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
    if (!cardId) return;

    handleMoveCard(cardId, targetCol);
    setDraggedCardId(null);
  };

  // Export JSON
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(cards, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kanban_board_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Import JSON
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          const validated: KanbanCardItem[] = parsed.map((c: any) => ({
            id: c.id || Date.now().toString() + Math.random(),
            column: ['todo', 'in_progress', 'done'].includes(c.column) ? c.column : 'todo',
            text: c.text || c.title || '',
            label: c.label || undefined,
            createdAt: c.createdAt || Date.now()
          })).filter(c => c.text);
          saveCards(validated);
        }
      } catch (err) {
        console.error('Failed to parse Kanban JSON:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Clear Board
  const handleClearBoard = () => {
    if (window.confirm('Are you sure you want to clear all cards from the board?')) {
      saveCards([]);
    }
  };

  const handleCopySnippet = () => {
    const snippet = '<iframe src="https://kanban-board.utils.com?embed=1" style="width:100%; height:680px; border:1px solid #ccc; border-radius:8px" title="Kanban Board"></iframe>';
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  // Label badge styling helper
  const renderLabelBadge = (label: string) => {
    const lower = label.toLowerCase();
    if (lower === 'low') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500 text-slate-950 inline-block">
          Low
        </span>
      );
    }
    if (lower === 'medium') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 inline-block">
          Medium
        </span>
      );
    }
    if (lower === 'high') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white inline-block">
          High
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-700 text-slate-200 border border-slate-600 inline-block">
        {label}
      </span>
    );
  };

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#141A22] p-6 overflow-y-auto max-w-none' : ''}`}>
      {/* Hidden file input for importing JSON */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImportFile}
      />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Kanban className="w-8 h-8 text-slate-300 shrink-0" strokeWidth={1.8} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Kanban Board
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Organize tasks visually with drag-and-drop cards across To Do, In Progress, and Done columns. Everything is saved in your browser automatically.
          </p>
        </div>

        {/* Top-right utility action icons */}
        <div className="flex items-center gap-1 text-slate-400 self-end sm:self-start">
          <button 
            type="button"
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title="Split view"
          >
            <Columns2 size={16} />
          </button>
          <button 
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button 
            type="button"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isBookmarked ? 'text-amber-400' : 'hover:text-slate-200'}`}
            title="Bookmark"
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-amber-400' : ''} />
          </button>
          <button 
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isStarred ? 'text-amber-400' : 'hover:text-slate-200'}`}
            title="Star"
          >
            <Star size={16} className={isStarred ? 'fill-amber-400' : ''} />
          </button>
        </div>
      </div>

      {/* BOARD SECTION BAR & ACTIONS */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-100">
          Board
        </h2>

        <div className="flex items-center gap-2">
          {/* Export */}
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Export</span>
          </button>

          {/* Import */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload size={13} />
            <span>Import</span>
          </button>

          {/* Clear */}
          <button
            type="button"
            onClick={handleClearBoard}
            className="px-3 py-1.5 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* KANBAN 3-COLUMNS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map(col => {
          const colCards = cards.filter(c => c.column === col.id);
          const isOver = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`rounded-xl border bg-[#141A22] p-3 flex flex-col min-h-[460px] transition-colors ${
                isOver ? 'border-blue-500/80 bg-[#172230]' : 'border-[#414441]'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#414441]">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                  <h3 className="text-sm font-semibold text-slate-100">
                    {col.title}
                  </h3>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#1E2530] text-slate-400 text-xs flex items-center justify-center font-mono font-medium">
                  {colCards.length}
                </span>
              </div>

              {/* Cards List / Drop Target */}
              <div className="space-y-2.5 flex-1 flex flex-col">
                {colCards.length === 0 ? (
                  <div className="flex-1 border border-dashed border-[#414441]/70 rounded-lg flex items-center justify-center text-xs text-slate-500 italic min-h-[160px] select-none">
                    Drop cards here
                  </div>
                ) : (
                  colCards.map(card => {
                    const isEditing = editingCardId === card.id;

                    return (
                      <div
                        key={card.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, card.id)}
                        className="rounded-lg border border-[#414441] bg-[#1A222C] p-3 shadow-xs space-y-2 group transition-all cursor-grab active:cursor-grabbing hover:border-slate-500"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              placeholder="Task text..."
                              autoFocus
                              className="w-full px-2.5 py-1.5 rounded bg-[#12161A] border border-[#414441] text-xs text-slate-100 outline-none focus:border-blue-500"
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editingLabel}
                                onChange={(e) => setEditingLabel(e.target.value)}
                                placeholder="Label (e.g. Low, High)..."
                                className="flex-1 px-2 py-1 rounded bg-[#12161A] border border-[#414441] text-[11px] text-slate-100 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(card.id)}
                                className="p-1 rounded bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                                title="Save"
                              >
                                <Check size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCardId(null)}
                                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                                title="Cancel"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* Card Tag / Label */}
                            {card.label && (
                              <div className="flex items-center">
                                {renderLabelBadge(card.label)}
                              </div>
                            )}

                            {/* Task Content */}
                            <p className="text-xs sm:text-sm text-slate-200 leading-snug break-words">
                              {card.text}
                            </p>

                            {/* Bottom Card Actions */}
                            <div className="flex items-center justify-between pt-1">
                              {/* Mobile / Keyboard Move Arrows */}
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 sm:opacity-0 transition-opacity">
                                {col.id !== 'todo' && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCard(card.id, col.id === 'done' ? 'in_progress' : 'todo')}
                                    className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 rounded cursor-pointer"
                                    title="Move Left"
                                  >
                                    <ArrowLeft size={11} />
                                  </button>
                                )}
                                {col.id !== 'done' && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCard(card.id, col.id === 'todo' ? 'in_progress' : 'done')}
                                    className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 rounded cursor-pointer"
                                    title="Move Right"
                                  >
                                    <ArrowRight size={11} />
                                  </button>
                                )}
                              </div>

                              {/* Edit & Delete Buttons */}
                              <div className="flex items-center gap-1 ml-auto">
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(card)}
                                  className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 rounded transition-colors cursor-pointer"
                                  title="Edit card"
                                >
                                  <Pencil size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCard(card.id)}
                                  className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 rounded transition-colors cursor-pointer"
                                  title="Delete card"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add Card Form or Button */}
              {addingColumn === col.id ? (
                <div className="mt-2 p-2.5 rounded-lg bg-[#1A222C] border border-[#414441] space-y-2">
                  <input
                    type="text"
                    value={newCardText}
                    onChange={(e) => setNewCardText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCard(col.id);
                      if (e.key === 'Escape') setAddingColumn(null);
                    }}
                    placeholder="Task description..."
                    autoFocus
                    className="w-full px-2.5 py-1.5 rounded bg-[#12161A] border border-[#414441] text-xs text-slate-100 outline-none focus:border-blue-500"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCardLabel}
                      onChange={(e) => setNewCardLabel(e.target.value)}
                      placeholder="Label (e.g. Low, Bug)..."
                      className="flex-1 px-2 py-1 rounded bg-[#12161A] border border-[#414441] text-[11px] text-slate-100 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCard(col.id)}
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingColumn(null)}
                      className="px-2 py-1 rounded text-slate-400 hover:text-white text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAddingColumn(col.id);
                    setNewCardText('');
                    setNewCardLabel('');
                  }}
                  className="mt-2 border border-dashed border-[#414441] hover:border-slate-500 rounded-lg py-2 text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1 transition-colors w-full cursor-pointer"
                >
                  <Plus size={13} />
                  <span>Add card</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#414441] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">What is a Kanban Board?</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            A Kanban board is a visual workflow tool that represents work as cards moving through stages. Originating from lean manufacturing at Toyota, it is now widely used for personal task management and software development to visualize progress and limit work in progress.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Using This Board</h3>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed pl-1">
            <li><strong className="text-slate-200">Add a card:</strong> Click "Add card" at the bottom of any column, type a task, and assign labels.</li>
            <li><strong className="text-slate-200">Move a card:</strong> Drag any card and drop it onto another column to change its status.</li>
            <li><strong className="text-slate-200">Edit a card:</strong> Click the pencil icon to change the text or labels.</li>
            <li><strong className="text-slate-200">Delete a card:</strong> Click the trash icon to remove it.</li>
            <li><strong className="text-slate-200">Labels:</strong> Colored tags help group cards by priority, type, or context.</li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">The Three Columns</h3>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed pl-1">
            <li><strong className="text-slate-200">To Do:</strong> Tasks that are planned but not yet started.</li>
            <li><strong className="text-slate-200">In Progress:</strong> Tasks you are actively working on.</li>
            <li><strong className="text-slate-200">Done:</strong> Completed tasks.</li>
          </ul>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Privacy &amp; Storage</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Your board is stored entirely in your browser using <strong className="text-slate-200">localStorage</strong>. No data is sent to any server, and the board persists when you return. Use <strong className="text-slate-200">Export</strong> to keep a JSON backup, or <strong className="text-slate-200">Import</strong> to restore one on another device.
          </p>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          <strong className="text-slate-200">Tip:</strong> Keep the "In Progress" column short. Limiting work in progress helps you finish tasks faster and reduces context switching.
        </p>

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
            &lt;iframe src="https://kanban-board.utils.com?embed=1" style="width:100%; height:680px; border:1px solid #ccc; border-radius:8px" title="Kanban Board"&gt;&lt;/iframe&gt;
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
