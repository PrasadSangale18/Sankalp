import React, { useState, useRef, useMemo, useCallback } from 'react';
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
  { id: 'in_progress', title: 'In Progress', dotColor: 'bg-[var(--accent-ink)]' },
  { id: 'done', title: 'Done', dotColor: 'bg-[var(--status-success)]' }
];

export const calculateMoscowCapacity = (cards: Array<{ column: string; label?: string }>) => {
  const activeCards = cards.filter(c => c.column !== 'done');
  const totalActive = activeCards.length;
  if (totalActive === 0) return { totalActive: 0, mustCount: 0, mustPercent: 0, isOverloaded: false };

  const mustCount = activeCards.filter(c => {
    const lower = (c.label || '').toLowerCase().trim();
    return lower === 'must' || lower === 'must have';
  }).length;

  const mustPercent = Math.round((mustCount / totalActive) * 100);
  const isOverloaded = mustPercent > 60;

  return { totalActive, mustCount, mustPercent, isOverloaded };
};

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

  // MoSCoW Prioritization Capacity Telemetry (≤60% Must-Have Cap Rule)
  const moscowStats = useMemo(() => calculateMoscowCapacity(cards), [cards]);

  const saveCards = useCallback((newCards: KanbanCardItem[]) => {
    setCards(newCards);
    try {
      localStorage.setItem('sankalp_util_kanban_cards', JSON.stringify(newCards));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Add Card
  const handleAddCard = useCallback((colId: KanbanColumnId) => {
    if (!newCardText.trim()) {
      setAddingColumn(null);
      return;
    }
    const timestamp = Date.now();
    const newCard: KanbanCardItem = {
      id: timestamp.toString(),
      column: colId,
      text: newCardText.trim(),
      label: newCardLabel.trim() || undefined,
      createdAt: timestamp
    };
    saveCards([...cards, newCard]);
    setNewCardText('');
    setNewCardLabel('');
    setAddingColumn(null);
  }, [cards, newCardLabel, newCardText, saveCards]);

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


  // Label badge styling helper (supports standard priority + MoSCoW method)
  const renderLabelBadge = (label: string) => {
    const lower = label.toLowerCase().trim();
    if (lower === 'must' || lower === 'must have') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 inline-block font-mono">
          Must Have
        </span>
      );
    }
    if (lower === 'should' || lower === 'should have') {
      return (
        <span className="ui-badge-accent px-2 py-0.5 rounded-full text-[10px] font-bold inline-block font-mono">
          Should Have
        </span>
      );
    }
    if (lower === 'could' || lower === 'could have') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 inline-block font-mono">
          Could Have
        </span>
      );
    }
    if (lower === "won't" || lower === "won't have" || lower === 'wont have') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)] inline-block font-mono">
          Won&apos;t Have
        </span>
      );
    }
    if (lower === 'low') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 inline-block">
          Low
        </span>
      );
    }
    if (lower === 'medium') {
      return (
        <span className="ui-badge-accent px-2 py-0.5 rounded-full text-[10px] font-bold inline-block">
          Medium
        </span>
      );
    }
    if (lower === 'high') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 inline-block">
          High
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] inline-block">
        {label}
      </span>
    );
  };

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 text-[var(--text-primary)] ${isFullscreen ? 'fixed inset-0 z-50 bg-[var(--bg-base)] p-6 overflow-y-auto max-w-none' : ''}`}>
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
            <Kanban className="w-8 h-8 text-[var(--accent-ink)] shrink-0" strokeWidth={1.8} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Kanban Board
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            Organize tasks visually with drag-and-drop cards across To Do, In Progress, and Done columns. Everything is saved in your browser automatically.
          </p>
        </div>

        {/* Top-right utility action icons */}
        <div className="flex items-center gap-1 text-slate-400 self-end sm:self-start">
          <button 
            type="button"
            className="p-1.5 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] rounded-md transition-colors cursor-pointer"
            title="Split view"
          >
            <Columns2 size={16} />
          </button>
          <button 
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] rounded-md transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button 
            type="button"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-1.5 hover:bg-[var(--bg-surface-elevated)] rounded-md transition-colors cursor-pointer ${isBookmarked ? 'text-[var(--accent-ink)]' : 'hover:text-[var(--text-primary)]'}`}
            title="Bookmark"
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-[var(--accent-ink)]' : ''} />
          </button>
          <button 
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 hover:bg-[var(--bg-surface-elevated)] rounded-md transition-colors cursor-pointer ${isStarred ? 'text-[var(--accent-ink)]' : 'hover:text-[var(--text-primary)]'}`}
            title="Star"
          >
            <Star size={16} className={isStarred ? 'fill-[var(--accent-ink)]' : ''} />
          </button>
        </div>
      </div>

      {/* MoSCoW Capacity Guardrail Bar (Dai Clegg / Agile DSDM 60% Cap Rule) */}
      {moscowStats.totalActive > 0 && (
        <div className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono transition-colors ${
          moscowStats.isOverloaded 
            ? 'bg-rose-950/20 border-rose-500/40 text-rose-300' 
            : 'bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-secondary)]'
        }`}>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              moscowStats.isOverloaded 
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' 
                : 'status-badge-success'
            }`}>
              {moscowStats.isOverloaded ? 'SCOPE CREEP ALERT' : 'CAPACITY BALANCED'}
            </span>
            <span className="font-sans text-xs">
              {moscowStats.isOverloaded 
                ? `Must-Haves exceed 60% capacity cap (${moscowStats.mustPercent}% of active cards). Prune or reclassify to Should/Could to prevent sprint failure.` 
                : `MoSCoW Guardrail: Must-Haves at ${moscowStats.mustPercent}% (Safe ≤ 60% capacity cap).`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400">Must Haves:</span>
              <span className={`font-bold ${moscowStats.isOverloaded ? 'text-rose-400' : 'text-emerald-400'}`}>
                {moscowStats.mustCount} / {moscowStats.totalActive} ({moscowStats.mustPercent}%)
              </span>
            </div>
            <div className="w-24 h-1.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden border border-[var(--border-default)]">
              <div 
                className={`h-full transition-all duration-300 ${
                  moscowStats.isOverloaded ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, moscowStats.mustPercent)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* BOARD SECTION BAR & ACTIONS */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Board
        </h2>

        <div className="flex items-center gap-2">
          {/* Export */}
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Export</span>
          </button>

          {/* Import */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload size={13} />
            <span>Import</span>
          </button>

          {/* Clear */}
          <button
            type="button"
            onClick={handleClearBoard}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--status-danger)] border border-[var(--border-default)] text-[var(--text-secondary)] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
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
              className={`rounded-xl border bg-[var(--bg-surface)] p-3 flex flex-col min-h-[460px] transition-colors ${
                isOver ? 'border-[var(--border-focus)] bg-[var(--accent-soft)]' : 'border-[var(--border-default)]'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--border-default)]">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {col.title}
                  </h3>
                </div>
                <span className="w-5 h-5 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)] text-xs flex items-center justify-center font-mono font-medium">
                  {colCards.length}
                </span>
              </div>

              {/* Cards List / Drop Target */}
              <div className="space-y-2.5 flex-1 flex flex-col">
                {colCards.length === 0 ? (
                  <div className="flex-1 border border-dashed border-[var(--border-default)] rounded-lg flex items-center justify-center text-xs text-[var(--text-muted)] italic min-h-[160px] select-none">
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
                        className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] p-3 shadow-xs space-y-2 group transition-all cursor-grab active:cursor-grabbing hover:border-slate-500"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              placeholder="Task text..."
                              autoFocus
                              className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)]"
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editingLabel}
                                onChange={(e) => setEditingLabel(e.target.value)}
                                placeholder="Label (e.g. Low, High)..."
                                className="flex-1 px-2 py-1 rounded bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[11px] text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)]"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(card.id)}
                                className="p-1 rounded sankalp-btn-primary cursor-pointer"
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
                            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-snug break-words">
                              {card.text}
                            </p>

                            {/* Bottom Card Actions */}
                            <div className="flex items-center justify-between pt-1">
                              {/* Mobile / Keyboard Move Arrows */}
                              <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                {col.id !== 'todo' && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCard(card.id, col.id === 'done' ? 'in_progress' : 'todo')}
                                    className="p-1 text-slate-400 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] rounded cursor-pointer"
                                    title="Move Left"
                                  >
                                    <ArrowLeft size={11} />
                                  </button>
                                )}
                                {col.id !== 'done' && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveCard(card.id, col.id === 'todo' ? 'in_progress' : 'done')}
                                    className="p-1 text-slate-400 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] rounded cursor-pointer"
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
                                  className="p-1 text-slate-400 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] rounded transition-colors cursor-pointer"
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
                <div className="mt-2 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-2">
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
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCardLabel}
                      onChange={(e) => setNewCardLabel(e.target.value)}
                      placeholder="Label (e.g. Must Have, High)..."
                      className="flex-1 px-2 py-1 rounded bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[11px] text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCard(col.id)}
                      className="px-2.5 py-1 rounded sankalp-btn-primary text-xs font-semibold cursor-pointer"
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
                  {/* MoSCoW quick presets */}
                  <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-[var(--border-default)]">
                    <span className="text-[10px] text-slate-500 font-mono">MoSCoW:</span>
                    {(['Must Have', 'Should Have', 'Could Have', "Won't Have"] as const).map(tag => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setNewCardLabel(tag)}
                        className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-[var(--bg-surface-elevated)] hover:bg-[var(--accent-soft)] text-[var(--text-secondary)] hover:text-[var(--accent-ink)] border border-[var(--border-default)] transition-colors cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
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
                  className="mt-2 border border-dashed border-[var(--border-default)] hover:border-[var(--border-strong)] rounded-lg py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1 transition-colors w-full cursor-pointer"
                >
                  <Plus size={13} />
                  <span>Add card</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      </div>
  );
};
