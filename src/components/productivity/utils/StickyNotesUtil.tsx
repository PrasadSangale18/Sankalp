import React, { useState } from 'react';
import { StickyNote, Plus, Trash2, Pin } from 'lucide-react';

interface NoteCard {
  id: string;
  text: string;
  color: 'yellow' | 'pink' | 'emerald' | 'blue' | 'purple';
  isPinned: boolean;
  x: number;
  y: number;
}

const COLOR_CLASSES: Record<NoteCard['color'], { bg: string; text: string; border: string }> = {
  yellow: { bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-900 dark:text-amber-100', border: 'border-amber-300 dark:border-amber-800' },
  pink: { bg: 'bg-rose-100 dark:bg-rose-950/60', text: 'text-rose-900 dark:text-rose-100', border: 'border-rose-300 dark:border-rose-800' },
  emerald: { bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-emerald-900 dark:text-emerald-100', border: 'border-emerald-300 dark:border-emerald-800' },
  blue: { bg: 'bg-sky-100 dark:bg-sky-950/60', text: 'text-sky-900 dark:text-sky-100', border: 'border-sky-300 dark:border-sky-800' },
  purple: { bg: 'bg-purple-100 dark:bg-purple-950/60', text: 'text-purple-900 dark:text-purple-100', border: 'border-purple-300 dark:border-purple-800' }
};

const DEFAULT_NOTES: NoteCard[] = [
  { id: '1', text: 'Remember to verify offline IndexedDB fallback when testing on flight mode!', color: 'yellow', isPinned: true, x: 20, y: 20 },
  { id: '2', text: 'Design rule: Keep high-contrast text, normal body min 14px, and electric indigo highlights.', color: 'blue', isPinned: false, x: 280, y: 40 },
  { id: '3', text: '24 Productivity Utilities: All running with 100% browser localStorage persistence.', color: 'emerald', isPinned: true, x: 540, y: 30 }
];

export const StickyNotesUtil: React.FC = () => {
  const [notes, setNotes] = useState<NoteCard[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_sticky_notes');
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [activeColor, setActiveColor] = useState<NoteCard['color']>('yellow');

  const saveNotes = (updated: NoteCard[]) => {
    setNotes(updated);
    localStorage.setItem('sankalp_util_sticky_notes', JSON.stringify(updated));
  };

  const handleAddNote = () => {
    const newNote: NoteCard = {
      id: Date.now().toString(),
      text: 'Click here to write note...',
      color: activeColor,
      isPinned: false,
      x: 20 + (notes.length % 5) * 40,
      y: 20 + (notes.length % 4) * 30
    };
    saveNotes([...notes, newNote]);
  };

  const updateText = (id: string, text: string) => {
    saveNotes(notes.map(n => n.id === id ? { ...n, text } : n));
  };

  const togglePin = (id: string) => {
    saveNotes(notes.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  };

  const changeNoteColor = (id: string, color: NoteCard['color']) => {
    saveNotes(notes.map(n => n.id === id ? { ...n, color } : n));
  };

  const deleteNote = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header and Toolbar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-amber-500" />
            <span>Interactive Sticky Notes Board</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Colored freeform sticky note cards with pin state and local storage</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B0F15] rounded-xl">
            {(['yellow', 'pink', 'emerald', 'blue', 'purple'] as NoteCard['color'][]).map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setActiveColor(c)}
                className={`w-5 h-5 rounded-md border transition-transform cursor-pointer ${
                  activeColor === c ? 'scale-125 ring-2 ring-indigo-500' : ''
                } ${COLOR_CLASSES[c].bg}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddNote}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus size={14} />
            <span>Add Sticky Note</span>
          </button>
        </div>
      </div>

      {/* Freeform Board Container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {notes.map(note => {
          const style = COLOR_CLASSES[note.color];
          return (
            <div
              key={note.id}
              className={`p-4 rounded-2xl border-2 shadow-sm flex flex-col justify-between min-h-[220px] transition-transform hover:-translate-y-1 ${style.bg} ${style.border}`}
            >
              {/* Note Header */}
              <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => togglePin(note.id)}
                  className={`p-1 rounded cursor-pointer transition-colors ${
                    note.isPinned ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 opacity-60'
                  }`}
                  title={note.isPinned ? 'Pinned note' : 'Click to pin'}
                >
                  <Pin size={14} className={note.isPinned ? 'fill-current' : ''} />
                </button>

                <div className="flex items-center gap-1">
                  {(['yellow', 'pink', 'emerald', 'blue', 'purple'] as NoteCard['color'][]).map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => changeNoteColor(note.id, c)}
                      className={`w-3.5 h-3.5 rounded-full border border-black/15 cursor-pointer ${COLOR_CLASSES[c].bg}`}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer ml-1"
                    title="Delete note"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Note Content Area */}
              <textarea
                value={note.text}
                onChange={(e) => updateText(note.id, e.target.value)}
                className={`w-full flex-1 bg-transparent border-0 outline-none resize-none text-xs sm:text-sm font-medium leading-relaxed my-2 ${style.text}`}
              />

              <div className="text-[10px] text-right font-mono opacity-50">
                {note.isPinned && '📌 Pinned • '}Autosaved
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
