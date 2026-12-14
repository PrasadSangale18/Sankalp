import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  X,
  Pin,
  Trash2,
  GitBranch,
  Plus,
  Check,
  BookOpen,
  Edit3,
  Download,
  Palette,
  ArrowUpRight,
  Clock,
  Tag,
} from 'lucide-react';
import type { Item, NoteColorId } from '../../types';
import { NOTE_COLORS } from '../../theme/tokens';
import {
  calculateWordCount,
  calculateCharacterCount,
  calculateReadingTimeMinutes,
  exportNoteAsMarkdown,
  formatRelativeTime,
} from '../../utils/noteUtils';
import {
  createMindMapForNote,
  getNoteMindMapSummary,
  type NoteMindMapSummary,
} from '../../utils/noteMindMapStore';

interface StandaloneNoteModalProps {
  note: Item;
  onUpdateNote: (id: string, updates: Partial<Item>) => Promise<void> | void;
  onTrashNote: (id: string) => Promise<void> | void;
  onClose: () => void;
  onOpenNoteMindMap?: (noteId: string) => void;
}

export const StandaloneNoteModal: React.FC<StandaloneNoteModalProps> = ({
  note,
  onUpdateNote,
  onTrashNote,
  onClose,
  onOpenNoteMindMap,
}) => {
  const [title, setTitle] = useState(note.title || '');
  const [body, setBody] = useState(note.body || '');
  const [tagsInput, setTagsInput] = useState((note.tags || []).join(', '));
  const [color, setColor] = useState<NoteColorId>(note.color || 'default');
  const [pinned, setPinned] = useState<boolean>(!!note.pinned);
  const [viewMode, setViewMode] = useState<'write' | 'read'>('write');
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [mindMapVersion, setMindMapVersion] = useState(0);

  const [prevNoteId, setPrevNoteId] = useState(note.id);
  if (note.id !== prevNoteId) {
    setPrevNoteId(note.id);
    setTitle(note.title || '');
    setBody(note.body || '');
    setTagsInput((note.tags || []).join(', '));
    setColor(note.color || 'default');
    setPinned(!!note.pinned);
    setSaveState('saved');
  }

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mindMapSummary: NoteMindMapSummary = useMemo(() => {
    void mindMapVersion;
    return getNoteMindMapSummary(note.id);
  }, [note.id, mindMapVersion]);

  const wordCount = useMemo(() => calculateWordCount(body), [body]);
  const charCount = useMemo(() => calculateCharacterCount(body), [body]);
  const readingMinutes = useMemo(() => calculateReadingTimeMinutes(body), [body]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const scheduleSave = (updates: Partial<Item>) => {
    setSaveState('saving');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      await onUpdateNote(note.id, { ...updates, updatedAt: Date.now() });
      setSaveState('saved');
    }, 350);
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    scheduleSave({ title: nextTitle });
  };

  const handleBodyChange = (nextBody: string) => {
    setBody(nextBody);
    scheduleSave({ body: nextBody });
  };

  const handleTagsChange = (nextRaw: string) => {
    setTagsInput(nextRaw);
    const parsedTags = nextRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    scheduleSave({ tags: parsedTags });
  };

  const handleTogglePin = async () => {
    const nextPinned = !pinned;
    setPinned(nextPinned);
    await onUpdateNote(note.id, { pinned: nextPinned, updatedAt: Date.now() });
  };

  const handleSelectColor = async (nextColor: NoteColorId) => {
    setColor(nextColor);
    setShowColorMenu(false);
    await onUpdateNote(note.id, { color: nextColor, updatedAt: Date.now() });
  };

  const handleFlushAndClose = async () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    await onUpdateNote(note.id, {
      title: title.trim() || 'Untitled Note',
      body,
      tags: parsedTags,
      color,
      pinned,
      updatedAt: Date.now(),
    });
    onClose();
  };

  const handleCreateOrOpenNoteMindMap = () => {
    if (!mindMapSummary.exists) {
      createMindMapForNote({
        id: note.id,
        title: title.trim() || 'Untitled Note',
        body,
      });
      setMindMapVersion((v) => v + 1);
    }
    onOpenNoteMindMap?.(note.id);
  };

  const colorToken = NOTE_COLORS.find((c) => c.id === color);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Long-form Note Editor"
      onClick={handleFlushAndClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl h-[92vh] sm:h-[88vh] flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-modal)] overflow-hidden"
        style={
          color !== 'default' && colorToken
            ? { borderTop: `3px solid ${colorToken.border}` }
            : undefined
        }
      >
        {/* Top Toolbar — Clean, Uncluttered, Zero Task-Classification Fields */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/75 shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)]">
              <BookOpen size={12} className="text-[var(--accent-ink)]" />
              <span>Standalone Note</span>
            </span>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {saveState === 'saving' ? 'Saving...' : `Saved · ${formatRelativeTime(note.updatedAt)}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Write / Read Mode Switch */}
            <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)]">
              <button
                type="button"
                onClick={() => setViewMode('write')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'write'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Edit3 size={12} />
                <span>Write</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('read')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'read'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen size={12} />
                <span>Read</span>
              </button>
            </div>

            {/* Optional Note Color */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColorMenu((s) => !s)}
                className="w-8 h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                title="Note color accent"
                aria-label="Choose note color"
              >
                <Palette size={14} />
              </button>
              {showColorMenu && (
                <div className="absolute right-0 top-full mt-1.5 p-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] shadow-[var(--shadow-lg)] flex items-center gap-1.5 z-20">
                  {NOTE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectColor(c.id)}
                      title={c.label}
                      className={`w-6 h-6 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                        color === c.id ? 'ring-2 ring-[var(--accent-primary)] ring-offset-1' : ''
                      }`}
                      style={{ background: c.bg, borderColor: c.border }}
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleTogglePin}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                pinned
                  ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                  : 'bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title={pinned ? 'Unpin note' : 'Pin note'}
              aria-label={pinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin size={14} fill={pinned ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              onClick={() => exportNoteAsMarkdown({ ...note, title, body })}
              className="w-8 h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Export note as Markdown"
              aria-label="Export note as Markdown"
            >
              <Download size={14} />
            </button>

            <button
              type="button"
              onClick={async () => {
                await onTrashNote(note.id);
                onClose();
              }}
              className="w-8 h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--status-danger-bg)] hover:border-[var(--status-danger-border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--status-danger)] cursor-pointer"
              title="Move note to trash"
              aria-label="Move note to trash"
            >
              <Trash2 size={14} />
            </button>

            <button
              type="button"
              onClick={handleFlushAndClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-semibold cursor-pointer shadow-xs"
            >
              <Check size={13} />
              <span>Done</span>
            </button>

            <button
              type="button"
              onClick={handleFlushAndClose}
              className="w-8 h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              aria-label="Close note editor"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Dedicated Long-Form Content Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-6 space-y-5">
          {/* Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Note title..."
            className="w-full bg-transparent border-none outline-none text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />

          {/* Optional Freeform Tags (never forced, no pillar taxonomy) */}
          <div className="flex items-center gap-2 flex-wrap pb-3 border-b border-[var(--border-subtle)]">
            <Tag size={13} className="text-[var(--text-muted)] shrink-0" />
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => handleTagsChange(e.target.value)}
              placeholder="Optional tags (comma-separated)..."
              className="flex-1 min-w-[200px] bg-transparent border-none outline-none text-xs text-[var(--text-secondary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          {/* Long-Form Editor OR Markdown Reader */}
          {viewMode === 'write' ? (
            <textarea
              ref={bodyRef}
              value={body}
              onChange={(e) => handleBodyChange(e.target.value)}
              placeholder="Write freely — detailed research, essays, thoughts, brain dumps, references, explanations... No categories or templates required."
              className="w-full min-h-[380px] sm:min-h-[430px] resize-y bg-transparent border-none outline-none text-[15.5px] leading-[1.72] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] font-sans"
              autoFocus={!note.body}
            />
          ) : (
            <div className="min-h-[380px] prose prose-sm sm:prose-base max-w-none text-[var(--text-primary)] leading-[1.75] space-y-3">
              {body.trim() ? (
                <ReactMarkdown>{body}</ReactMarkdown>
              ) : (
                <p className="text-sm text-[var(--text-muted)] italic">
                  This note is empty. Switch to Write mode to start adding content.
                </p>
              )}
            </div>
          )}

          {/* Optional Note-Specific Mind Map Block (Strictly Identifiable & Keyed by note.id) */}
          <div className="mt-6 p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-ink)]">
                  <GitBranch size={14} />
                  <span>Note Mind Map Block</span>
                </span>
                {mindMapSummary.exists ? (
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono font-semibold bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                    {mindMapSummary.branchCount} branches · {mindMapSummary.nodeCount} nodes
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    Not created yet
                  </span>
                )}
              </div>

              {mindMapSummary.exists ? (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    Map Root: {mindMapSummary.rootText}
                  </p>
                  {mindMapSummary.previewBranches.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {mindMapSummary.previewBranches.map((branch, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-[11px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] truncate max-w-[180px]"
                        >
                          {branch}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  Optionally build a visual hierarchy map specifically linked to this note without changing your note text.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleCreateOrOpenNoteMindMap}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all whitespace-nowrap bg-[var(--bg-surface)] hover:bg-[var(--accent-bg)] text-[var(--text-primary)] hover:text-[var(--accent-ink)] border border-[var(--border-strong)] hover:border-[var(--accent-border)]"
            >
              {mindMapSummary.exists ? (
                <>
                  <span>Open This Note&apos;s Mind Map</span>
                  <ArrowUpRight size={14} />
                </>
              ) : (
                <>
                  <Plus size={14} />
                  <span>Create Mind Map for Note</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Telemetry */}
        <div className="px-5 sm:px-10 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] shrink-0">
          <div className="flex items-center gap-3">
            <span>{wordCount.toLocaleString()} words</span>
            <span>·</span>
            <span>{charCount.toLocaleString()} chars</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock size={11} />
              ~{readingMinutes} min read
            </span>
          </div>
          <span className="hidden sm:inline">Notes remain completely separate from task quadrants &amp; pillars</span>
        </div>
      </div>
    </div>
  );
};
