import React, { useState, useRef, useEffect } from 'react';
import { 
  StickyNote, 
  Plus, 
  Trash2, 
  X, 
  Check, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star 
} from 'lucide-react';

export type StickyColor = 'indigo' | 'green' | 'blue' | 'pink' | 'cyan' | 'gray' | 'yellow' | 'orange';

export interface StickyNoteItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: StickyColor;
  content: string;
  zIndex: number;
}

interface ColorConfig {
  id: StickyColor;
  name: string;
  dot: string;
  darkBg: string;
  darkBorder: string;
  darkText: string;
  darkPlaceholder: string;
  lightBg: string;
  lightBorder: string;
  lightText: string;
  lightPlaceholder: string;
}

const COLOR_CONFIGS: ColorConfig[] = [
  {
    id: 'indigo',
    name: 'Forest Green',
    dot: '#6366f1',
    darkBg: 'bg-[#1E1B4B]',
    darkBorder: 'border-[#3730A3]',
    darkText: 'text-[#EAF2E8]',
    darkPlaceholder: 'placeholder-[#A3B89B]/40',
    lightBg: 'bg-[#EAF2E8]',
    lightBorder: 'border-[#A3B89B]',
    lightText: 'text-[#202820]',
    lightPlaceholder: 'placeholder-[#667166]/50'
  },
  {
    id: 'green',
    name: 'Green',
    dot: '#22C55E',
    darkBg: 'bg-[#142A1B]',
    darkBorder: 'border-[#224A2F]',
    darkText: 'text-emerald-100',
    darkPlaceholder: 'placeholder-emerald-200/35',
    lightBg: 'bg-emerald-100',
    lightBorder: 'border-emerald-300',
    lightText: 'text-emerald-950',
    lightPlaceholder: 'placeholder-emerald-800/40'
  },
  {
    id: 'blue',
    name: 'Blue',
    dot: '#38BDF8',
    darkBg: 'bg-[#132637]',
    darkBorder: 'border-[#1D3E5B]',
    darkText: 'text-sky-100',
    darkPlaceholder: 'placeholder-sky-200/35',
    lightBg: 'bg-sky-100',
    lightBorder: 'border-sky-300',
    lightText: 'text-sky-950',
    lightPlaceholder: 'placeholder-sky-800/40'
  },
  {
    id: 'pink',
    name: 'Pink',
    dot: '#EC4899',
    darkBg: 'bg-[#2D1623]',
    darkBorder: 'border-[#4B223A]',
    darkText: 'text-pink-100',
    darkPlaceholder: 'placeholder-pink-200/35',
    lightBg: 'bg-pink-100',
    lightBorder: 'border-pink-300',
    lightText: 'text-pink-950',
    lightPlaceholder: 'placeholder-pink-800/40'
  },
  {
    id: 'cyan',
    name: 'Cyan',
    dot: '#06B6D4',
    darkBg: 'bg-[#083344]',
    darkBorder: 'border-[#155E75]',
    darkText: 'text-cyan-100',
    darkPlaceholder: 'placeholder-cyan-200/35',
    lightBg: 'bg-cyan-100',
    lightBorder: 'border-cyan-300',
    lightText: 'text-cyan-950',
    lightPlaceholder: 'placeholder-cyan-800/40'
  },
  {
    id: 'gray',
    name: 'Gray',
    dot: '#9CA3AF',
    darkBg: 'bg-[#1F242C]',
    darkBorder: 'border-[#333C4A]',
    darkText: 'text-slate-100',
    darkPlaceholder: 'placeholder-slate-400/35',
    lightBg: 'bg-slate-200',
    lightBorder: 'border-slate-300',
    lightText: 'text-slate-900',
    lightPlaceholder: 'placeholder-slate-600/40'
  }
];

const DEFAULT_NOTES: StickyNoteItem[] = [
  {
    id: 'default-green',
    x: 140,
    y: 70,
    width: 220,
    height: 200,
    color: 'green',
    content: '',
    zIndex: 1
  },
  {
    id: 'default-indigo',
    x: 340,
    y: 180,
    width: 220,
    height: 200,
    color: 'indigo',
    content: '',
    zIndex: 2
  }
];

const STORAGE_KEY = 'sankalp_util_sticky_notes';

export const StickyNotesUtil: React.FC = () => {

  const [notes, setNotes] = useState<StickyNoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((n, idx) => ({
            id: n.id || `note-${idx}`,
            x: typeof n.x === 'number' ? n.x : 60 + idx * 40,
            y: typeof n.y === 'number' ? n.y : 60 + idx * 40,
            width: typeof n.width === 'number' ? Math.max(160, n.width) : 220,
            height: typeof n.height === 'number' ? Math.max(140, n.height) : 200,
            color: (n.color === 'yellow' || n.color === 'orange' ? 'indigo' : COLOR_CONFIGS.some(c => c.id === n.color) ? n.color : 'indigo') as StickyColor,
            content: typeof n.content === 'string' ? n.content : '',
            zIndex: typeof n.zIndex === 'number' ? n.zIndex : idx + 1
          }));
        }
      }
      return DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Active interaction state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ startX: number; startY: number; noteX: number; noteY: number } | null>(null);

  const [resizingId, setResizingId] = useState<string | null>(null);
  const [resizeStart, setResizeStart] = useState<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  // Synchronize notes with localStorage
  const saveNotes = (updated: StickyNoteItem[]) => {
    setNotes(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save sticky notes to localStorage', err);
    }
  };

  // Find max z-index
  const getMaxZIndex = () => {
    if (notes.length === 0) return 1;
    return Math.max(...notes.map(n => n.zIndex || 1));
  };

  // Bring a note to front
  const bringToFront = (id: string) => {
    const currentMax = getMaxZIndex();
    const target = notes.find(n => n.id === id);
    if (!target || target.zIndex === currentMax) return;

    const updated = notes.map(n => n.id === id ? { ...n, zIndex: currentMax + 1 } : n);
    saveNotes(updated);
  };

  // Add new note
  const handleAddNote = () => {
    const canvas = canvasRef.current;
    const canvasWidth = canvas ? canvas.clientWidth : 800;
    const canvasHeight = canvas ? canvas.clientHeight : 580;

    const noteCount = notes.length;
    // Stagger placement nicely within the canvas
    const x = Math.min(Math.max(40, (noteCount * 45) % Math.max(100, canvasWidth - 260)), canvasWidth - 240);
    const y = Math.min(Math.max(40, (noteCount * 40) % Math.max(100, canvasHeight - 240)), canvasHeight - 220);

    // Pick alternating color
    const colorCycle: StickyColor[] = ['indigo', 'green', 'blue', 'pink', 'cyan', 'gray'];
    const nextColor = colorCycle[noteCount % colorCycle.length];

    const newNote: StickyNoteItem = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      x: Math.max(20, x),
      y: Math.max(20, y),
      width: 220,
      height: 200,
      color: nextColor,
      content: '',
      zIndex: getMaxZIndex() + 1
    };

    saveNotes([...notes, newNote]);
  };

  // Delete note
  const handleDeleteNote = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
  };

  // Change note color
  const handleChangeColor = (id: string, color: StickyColor) => {
    saveNotes(notes.map(n => n.id === id ? { ...n, color } : n));
  };

  // Update note content
  const handleUpdateContent = (id: string, content: string) => {
    saveNotes(notes.map(n => n.id === id ? { ...n, content } : n));
  };

  // Clear all notes
  const handleClearAll = () => {
    saveNotes([]);
    setShowClearConfirm(false);
  };

  // DRAG INTERACTION HANDLERS
  const handlePointerDownHeader = (e: React.PointerEvent, id: string) => {
    // Only respond to primary mouse button or touch
    if (e.button !== 0) return;
    e.preventDefault();

    bringToFront(id);
    const note = notes.find(n => n.id === id);
    if (!note) return;

    setDraggingId(id);
    setDragOffset({
      startX: e.clientX,
      startY: e.clientY,
      noteX: note.x,
      noteY: note.y
    });
  };

  // RESIZE INTERACTION HANDLERS
  const handlePointerDownResize = (e: React.PointerEvent, id: string) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    bringToFront(id);
    const note = notes.find(n => n.id === id);
    if (!note) return;

    setResizingId(id);
    setResizeStart({
      startX: e.clientX,
      startY: e.clientY,
      startW: note.width,
      startH: note.height
    });
  };

  // GLOBAL POINTER MOVE & UP
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (draggingId && dragOffset && canvasRef.current) {
        const deltaX = e.clientX - dragOffset.startX;
        const deltaY = e.clientY - dragOffset.startY;

        const canvasRect = canvasRef.current.getBoundingClientRect();
        const currentNote = notes.find(n => n.id === draggingId);
        const noteWidth = currentNote ? currentNote.width : 220;
        const noteHeight = currentNote ? currentNote.height : 200;

        const maxX = Math.max(0, canvasRect.width - noteWidth);
        const maxY = Math.max(0, canvasRect.height - noteHeight);

        const newX = Math.max(0, Math.min(maxX, dragOffset.noteX + deltaX));
        const newY = Math.max(0, Math.min(maxY, dragOffset.noteY + deltaY));

        setNotes(prev => prev.map(n => n.id === draggingId ? { ...n, x: newX, y: newY } : n));
      }

      if (resizingId && resizeStart && canvasRef.current) {
        const deltaX = e.clientX - resizeStart.startX;
        const deltaY = e.clientY - resizeStart.startY;

        const canvasRect = canvasRef.current.getBoundingClientRect();
        const currentNote = notes.find(n => n.id === resizingId);
        const noteX = currentNote ? currentNote.x : 0;
        const noteY = currentNote ? currentNote.y : 0;

        const maxW = Math.max(160, canvasRect.width - noteX);
        const maxH = Math.max(140, canvasRect.height - noteY);

        const newW = Math.max(160, Math.min(maxW, resizeStart.startW + deltaX));
        const newH = Math.max(140, Math.min(maxH, resizeStart.startH + deltaY));

        setNotes(prev => prev.map(n => n.id === resizingId ? { ...n, width: newW, height: newH } : n));
      }
    };

    const handlePointerUp = () => {
      if (draggingId || resizingId) {
        setDraggingId(null);
        setDragOffset(null);
        setResizingId(null);
        setResizeStart(null);
        // Persist final coordinates
        setNotes(current => {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
          } catch (err) {
            console.error('Error saving sticky notes:', err);
          }
          return current;
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggingId, dragOffset, resizingId, resizeStart, notes]);

  // Fullscreen toggling
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);


  return (
    <div 
      ref={containerRef} 
      className={`w-full max-w-5xl mx-auto space-y-6 text-slate-100 ${
        isFullscreen ? 'fixed inset-0 z-50 bg-[#0B0F14] p-6 overflow-y-auto max-w-none' : ''
      }`}
    >
      {/* HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <StickyNote className="w-7 h-7 text-slate-200" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Sticky Notes
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              A freeform canvas for draggable, resizable, colored sticky notes. Organize thoughts, brainstorm ideas, or plan tasks visually. Everything saves automatically in your browser.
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
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isBookmarked ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'hover:text-slate-200'
              }`}
              title="Bookmark"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isStarred ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'hover:text-slate-200'
              }`}
              title="Star"
            >
              <Star size={16} className={isStarred ? 'fill-current' : ''} />
            </button>
          </div>
        </div>

      {/* TOOLBAR CONTROLS ROW */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          {/* Add Note Button */}
          <button
            type="button"
            onClick={handleAddNote}
            className="px-3.5 py-1.5 rounded-lg bg-[#414441] hover:bg-[#414441] border border-slate-700/80 text-slate-100 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm active:scale-95"
          >
            <Plus size={15} />
            <span>Add Note</span>
          </button>

          {/* Clear All Button */}
          {showClearConfirm ? (
            <div className="flex items-center gap-1.5 bg-[#2a2b2a] p-1 rounded-lg border border-rose-500/50">
              <span className="text-[11px] text-rose-300 font-medium px-1.5">Clear all notes?</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[11px] cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              disabled={notes.length === 0}
              className="px-3.5 py-1.5 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 border border-slate-700/60 text-slate-300 text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 size={14} />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Status: Saved and Count */}
        <div className="flex items-center gap-2 text-xs text-slate-400 select-none">
          <span className="text-emerald-400/90 font-medium flex items-center gap-1">
            <Check size={13} className="stroke-[2.5]" />
            Saved
          </span>
          <span className="text-slate-600">•</span>
          <span>{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
        </div>
      </div>

      {/* FREEFORM CANVAS BOARD */}
      <div
        ref={canvasRef}
        className="w-full h-[580px] sm:h-[620px] rounded-2xl bg-[#141A22] border border-[#414441] relative overflow-hidden shadow-inner select-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      >
        {notes.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 pointer-events-none p-4 text-center">
            <StickyNote className="w-12 h-12 stroke-[1.2] opacity-40 mb-3" />
            <p className="text-sm font-medium text-slate-400">No sticky notes on the canvas</p>
            <p className="text-xs text-slate-500 mt-1">Click &ldquo;+ Add Note&rdquo; above to create your first sticky note</p>
          </div>
        ) : (
          notes.map(note => {
            const config = COLOR_CONFIGS.find(c => c.id === note.color) || COLOR_CONFIGS[0];
            const isDraggingThis = draggingId === note.id;

            return (
              <div
                key={note.id}
                onPointerDown={() => bringToFront(note.id)}
                style={{
                  transform: `translate3d(${note.x}px, ${note.y}px, 0)`,
                  width: `${note.width}px`,
                  height: `${note.height}px`,
                  zIndex: note.zIndex
                }}
                className={`absolute top-0 left-0 rounded-xl border flex flex-col shadow-lg transition-shadow duration-150 ${
                  config.darkBg
                } ${config.darkBorder} ${
                  isDraggingThis ? 'shadow-2xl ring-2 ring-white/20' : 'hover:shadow-xl'
                }`}
              >
                {/* NOTE HEADER BAR (DRAG HANDLE & COLOR PICKER & CLOSE) */}
                <div
                  onPointerDown={(e) => handlePointerDownHeader(e, note.id)}
                  className="flex items-center justify-between px-2.5 py-1.5 border-b border-black/10 dark:border-white/10 cursor-grab active:cursor-grabbing touch-none select-none"
                >
                  {/* 6 Color Dots */}
                  <div className="flex items-center gap-1.5">
                    {COLOR_CONFIGS.map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChangeColor(note.id, c.id);
                        }}
                        style={{ backgroundColor: c.dot }}
                        className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-transform hover:scale-130 ${
                          note.color === c.id ? 'ring-1 ring-white/90 scale-110' : 'opacity-85 hover:opacity-100'
                        }`}
                        title={c.name}
                      />
                    ))}
                  </div>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNote(note.id);
                    }}
                    className="text-white/40 hover:text-white/90 p-0.5 rounded cursor-pointer transition-colors"
                    title="Delete note"
                  >
                    <X size={13} />
                  </button>
                </div>

                {/* NOTE TEXTAREA BODY */}
                <div className="flex-1 p-2.5 flex flex-col min-h-0">
                  <textarea
                    value={note.content}
                    onChange={(e) => handleUpdateContent(note.id, e.target.value)}
                    onFocus={() => bringToFront(note.id)}
                    placeholder="Type here..."
                    className={`w-full flex-1 bg-transparent border-0 outline-none resize-none font-normal text-xs sm:text-sm leading-relaxed ${config.darkText} ${config.darkPlaceholder}`}
                  />
                </div>

                {/* RESIZE CORNER HANDLE */}
                <div
                  onPointerDown={(e) => handlePointerDownResize(e, note.id)}
                  className="absolute bottom-1 right-1 w-4 h-4 cursor-se-resize flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity touch-none select-none"
                  title="Resize note"
                >
                  <svg width="7" height="7" viewBox="0 0 7 7" className="text-white/60">
                    <line x1="6" y1="1" x2="1" y2="6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    <line x1="6" y1="4" x2="4" y2="6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            );
          })
        )}
      </div>

      </div>
  );
};
