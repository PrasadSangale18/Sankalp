import { lazy, Suspense, useMemo, useState } from 'react';
import { useStore } from '../store';
import type { Item } from '../types';
import ReactMarkdown from 'react-markdown';
import { 
  Edit3, 
  Trash2, 
  Pin,  
  Search, 
  Plus, 
  LayoutGrid, 
  Layers,
  BookOpen,
  ExternalLink,
  Compass,
  GitBranch,
  Wrench
} from 'lucide-react';
import { findItemByTitle } from '../utils/wikiLinks';
import { selectNotes } from '../utils/selectors';
import { NOTE_COLORS } from '../theme/tokens';
import { WikiLinkPeekPopover } from './notes/WikiLinkPeekPopover';
import { StandaloneNoteModal } from './notes/StandaloneNoteModal';
import { getNoteMindMapSummary, setActiveMindMapNoteId } from '../utils/noteMindMapStore';
import type { UtilityId } from './productivity/ProductivityUtilsView';

const ProductivityUtilsView = lazy(() => import('./productivity/ProductivityUtilsView').then(m => ({ default: m.ProductivityUtilsView })));

interface NotesViewProps {
  onEditTask?: (item: Item) => void;
  onNewNote?: () => void;
  onNavigateToMindMap?: (noteId?: string) => void;
}

const validTypes = ['note', 'idea', 'knowledge', 'reference', 'principle', 'journal'];

type NoteViewMode = 'board' | 'quick' | 'tools';

export const NotesView = ({ onEditTask: _onEditTask, onNewNote, onNavigateToMindMap }: NotesViewProps) => {
  const items = useStore(state => state.items);
  const trashItem = useStore(state => state.trashItem);
  const updateItem = useStore(state => state.updateItem);
  const addItem = useStore(state => state.addItem);

  const [viewMode, setViewMode] = useState<NoteViewMode>('board');
  const [activeToolId, setActiveToolId] = useState<UtilityId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeEditorNoteId, setActiveEditorNoteId] = useState<string | null>(null);

  const activeEditorNote = useMemo(
    () => (activeEditorNoteId ? items.find((i) => i.id === activeEditorNoteId && !i.deletedAt) || null : null),
    [items, activeEditorNoteId]
  );

  const openNoteMindMap = (noteId?: string) => {
    if (noteId) {
      setActiveMindMapNoteId(noteId);
    }
    onNavigateToMindMap?.(noteId);
  };

  const handleAddToolToNotes = async (tool: {
    id: UtilityId;
    name: string;
    category: string;
    description: string;
    useCase?: string;
  }) => {
    const bodyLines = [
      `**Category:** ${tool.category}`,
      '',
      tool.description,
      tool.useCase ? `\n**When to use:** ${tool.useCase}` : '',
    ].filter(Boolean);

    const newId = await addItem({
      type: 'note',
      title: tool.name,
      body: bodyLines.join('\n'),
      color: 'default',
      tags: ['tool', `tool:${tool.id}`],
    });
    setActiveToolId(null);
    setViewMode('board');
    setActiveEditorNoteId(newId);
  };

  const handleAddNote = async (title?: string, body?: string) => {
    const newId = await addItem({
      type: 'note',
      title: title || 'Untitled Note',
      body: body || '',
      color: 'default'
    });
    setActiveEditorNoteId(newId);
  };

  const notes = useMemo(() => {
    return selectNotes(items, validTypes, true);
  }, [items]);

    const activeVisibleItems = useMemo(() => {
    return items.filter(i => !i.deletedAt && !i.isArchived);
  }, [items]);

  // Filtered notes
  const filteredNotes = useMemo(() => {
    let result = notes;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(q) || 
        (n.body && n.body.toLowerCase().includes(q)) ||
        (n.tags && n.tags.some(t => t.toLowerCase().includes(q))) ||
        (n.category && n.category.toLowerCase().includes(q))
      );
    }
    return result.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, searchQuery]);

  const pinnedNotes = useMemo(() => filteredNotes.filter(n => n.pinned), [filteredNotes]);
  const otherNotes = useMemo(() => filteredNotes.filter(n => !n.pinned), [filteredNotes]);

  const handleTogglePin = (note: Item) => {
    updateItem(note.id, { pinned: !note.pinned });
  };

  const getColorStyles = (colorId?: string) => {
    const c = NOTE_COLORS.find(col => col.id === colorId);
    return c ? { background: c.bg, border: `1px solid ${c.border}` } : { background: "var(--bg-surface)", border: "1px solid var(--border-default)" };
  };

  const renderKeepCard = (note: Item) => {
    const isPinned = !!note.pinned;
    const colorStyles = getColorStyles(note.color);
    const mindMapSummary = getNoteMindMapSummary(note.id);

    return (
      <div 
        key={note.id}
        onClick={() => setActiveEditorNoteId(note.id)}
        className="glass-panel"
        style={{ 
          ...colorStyles,
          cursor: "pointer",
          borderRadius: 14, 
          padding: 16, 
          display: "flex", 
          flexDirection: "column", 
          gap: 10,
          boxShadow: isPinned ? "0 4px 16px rgba(0,0,0,0.18)" : "var(--shadow-sm)",
          transition: "transform 0.12s ease, box-shadow 0.12s ease"
        }}
        onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
        onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
            <span style={{ fontSize: 14.5, fontWeight: 650, color: "var(--text-primary)", lineHeight: 1.35 }}>
              {note.title}
            </span>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePin(note);
            }} 
            className="btn-ghost" 
            style={{ padding: 4, color: isPinned ? "#6366f1" : "var(--text-tertiary)" }}
            title={isPinned ? "Unpin" : "Pin note"}
          >
            <Pin size={13} fill={isPinned ? "#6366f1" : "none"} />
          </button>
        </div>

        {/* Content snippet */}
        {note.body && (
          <div style={{ fontSize: 13, lineHeight: 1.58, color: "var(--text-secondary)", maxHeight: 165, overflowY: "auto" }}>
            {renderWikiLinksMarkdown(note.body)}
          </div>
        )}

        {/* Identifiable Note-Specific Mind Map Block */}
        {mindMapSummary.exists && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openNoteMindMap(note.id);
            }}
            className="w-full text-left px-3 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-bg)] hover:bg-[var(--accent-bg-strong)] transition-colors flex items-center justify-between gap-2 cursor-pointer"
            title={`Open Mind Map linked to "${note.title}"`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <GitBranch size={13} className="text-[var(--accent-ink)] shrink-0" />
              <span className="text-[11.5px] font-semibold text-[var(--text-primary)] truncate">
                {mindMapSummary.rootText}
              </span>
            </div>
            <span className="text-[10.5px] font-mono font-semibold text-[var(--accent-ink)] shrink-0">
              {mindMapSummary.branchCount}b · {mindMapSummary.nodeCount}n
            </span>
          </button>
        )}

        {/* Linked Productivity Tool Launcher if added from Tools Catalog */}
        {note.tags?.find((t) => t.startsWith('tool:')) && (
          <div style={{ paddingTop: 4 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const tag = note.tags?.find((t) => t.startsWith('tool:'));
                const id = tag ? (tag.slice(5) as UtilityId) : null;
                setActiveToolId(id);
                setViewMode('tools');
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--accent-bg)] hover:bg-[var(--accent-bg-strong)] text-[var(--accent-ink)] border border-[var(--accent-border)] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Wrench size={12} />
              <span>Open Tool</span>
            </button>
          </div>
        )}

        {/* Link Previews (Image 2 Google Keep Dark Cards) */}
        {note.body && note.body.includes('http') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
            {Array.from(note.body.matchAll(/https?:\/\/[^\s)]+/g)).slice(0, 3).map((match, idx) => {
              const url = match[0];
              let domain = '';
              let previewTitle = '';
              let badgeBg = 'rgba(0,0,0,0.12)';
              let badgeColor = '#94a3b8';
              let badgeIcon = '🌐';

              try {
                domain = new URL(url).hostname.replace('www.', '');
              } catch {
                domain = url;
              }

              if (domain.includes('amazon') || url.includes('oreilly')) {
                previewTitle = "O'Reilly Media";
                badgeBg = '#ea580c';
                badgeColor = '#ffffff';
                badgeIcon = '📚';
              } else if (domain.includes('thesouledstore')) {
                previewTitle = 'Online Shopping...';
                badgeBg = '#334155';
                badgeColor = '#ffffff';
                badgeIcon = '🛍️';
              } else if (domain.includes('sites.google')) {
                previewTitle = 'Data Science...';
                badgeBg = '#0284c7';
                badgeColor = '#ffffff';
                badgeIcon = '📊';
              } else if (domain.includes('drive.google')) {
                previewTitle = 'Google Drive Folder';
                badgeBg = '#10b981';
                badgeColor = '#ffffff';
                badgeIcon = '📁';
              } else {
                previewTitle = domain;
              }

              return (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="rounded-xl text-xs flex items-center justify-between gap-2.5 transition-all border overflow-hidden"
                  style={{ 
                    background: 'var(--bg-surface-elevated)', 
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    padding: '6px 10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <div 
                      style={{ 
                        width: 24, 
                        height: 24, 
                        borderRadius: 6, 
                        background: badgeBg, 
                        color: badgeColor, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: 12, 
                        flexShrink: 0
                      }}
                    >
                      {badgeIcon}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {previewTitle}
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {domain}
                      </span>
                    </div>
                  </div>
                  <ExternalLink size={11} style={{ opacity: 0.6, flexShrink: 0 }} />
                </a>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderWikiLinksMarkdown = (content: string) => {
    return (
      <ReactMarkdown
        components={{
          a: ({ href, children }) => {
            if (href && href.startsWith('#wiki:')) {
              const targetTitle = decodeURIComponent(href.replace('#wiki:', ''));
              const targetItem = findItemByTitle(activeVisibleItems, targetTitle);
              return (
                <WikiLinkPeekPopover
                  linkTitle={targetTitle}
                  resolvedItem={targetItem}
                  onOpen={() => {
                    if (!targetItem) return;
                    if (validTypes.includes(targetItem.type)) {
                      setActiveEditorNoteId(targetItem.id);
                    } else {
                      _onEditTask?.(targetItem);
                    }
                  }}
                >
                  {children}
                </WikiLinkPeekPopover>
              );
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-hover)", textDecoration: "underline" }}>
                {children}
              </a>
            );
          }
        }}
      >
        {content.replace(/\[\[(.*?)\]\]/g, '[$1](#wiki:$1)')}
      </ReactMarkdown>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Top Header: View Mode Switcher */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "10px 18px", 
          display: "flex", 
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          background: "var(--bg-surface)"
        }}
      >
        <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar">
          <div className="segmented-nav shrink-0" role="tablist" aria-label="Notes view mode">
            <button 
              type="button"
              role="tab"
              aria-selected={viewMode === 'board'}
              onClick={() => setViewMode('board')}
              className={`segmented-nav-btn ${viewMode === 'board' ? 'active' : ''}`}
              title="Keep Board"
            >
              <LayoutGrid size={14} className="shrink-0" />
              <span>Keep Board</span>
            </button>
            <button 
              type="button"
              role="tab"
              aria-selected={viewMode === 'quick'}
              onClick={() => setViewMode('quick')}
              className={`segmented-nav-btn ${viewMode === 'quick' ? 'active' : ''}`}
              title="Compact List View"
            >
              <Layers size={14} className="shrink-0" />
              <span>List</span>
            </button>
            <button 
              type="button"
              role="tab"
              aria-selected={viewMode === 'tools'}
              onClick={() => {
                setActiveToolId(null);
                setViewMode('tools');
              }}
              className={`segmented-nav-btn ${viewMode === 'tools' ? 'active' : ''}`}
              title="Browse & Add from Productivity Tools Catalog (19)"
            >
              <Wrench size={14} className="shrink-0" />
              <span>Tools (19)</span>
            </button>
          </div>

          {onNavigateToMindMap && (
            <button
              type="button"
              onClick={() => openNoteMindMap()}
              className="hidden sm:inline-flex items-center gap-1.5 h-[38px] px-3 rounded-xl text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Open Standalone Mind Map Workspace"
            >
              <Compass size={14} className="shrink-0 text-[var(--accent-ink)]" />
              <span>Mind Maps</span>
            </button>
          )}
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2.5 flex-1 min-w-[240px] justify-end max-w-full sm:max-w-[440px]">
          <div style={{ position: "relative", width: "100%" }}>
            <Search size={14} color="var(--text-tertiary)" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
            <input 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search notes, tags, wiki links..."
              className="ui-input"
              style={{ width: "100%", paddingLeft: 32, paddingRight: 10, height: 38, fontSize: 12.5, borderRadius: 12 }}
            />
          </div>

          <button 
            type="button"
            onClick={() => {
              if (onNewNote) onNewNote();
              else handleAddNote();
            }}
            className="sankalp-btn-primary shrink-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap h-[38px] px-3.5 rounded-xl text-xs font-semibold"
            title="Create a new note"
          >
            <Plus size={14} strokeWidth={2.5} className="shrink-0" />
            <span className="whitespace-nowrap">New Note</span>
          </button>
        </div>
      </div>

      {/* MODE 1: Quick Notes (Clean readable mobile-first list) */}
      {viewMode === 'quick' && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredNotes.map(note => {
            const isPinned = !!note.pinned;
            const mindMapSummary = getNoteMindMapSummary(note.id);

            return (
              <div 
                key={note.id}
                onClick={() => setActiveEditorNoteId(note.id)}
                className="glass-panel"
                style={{ 
                  padding: "14px 18px", 
                  display: "flex", 
                  alignItems: "flex-start", 
                  justifyContent: "space-between", 
                  gap: 14, 
                  cursor: "pointer",
                  borderLeft: "3px solid var(--border-strong)",
                  background: isPinned ? "rgba(245,158,11,0.06)" : "var(--bg-surface)",
                  transition: "all 0.15s ease"
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {isPinned && <Pin size={12} color="#6366f1" fill="#6366f1" />}
                    <span style={{ fontSize: 14.5, fontWeight: 600, color: "var(--text-primary)" }}>{note.title}</span>
                  </div>

                  {note.body && (
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
                      {note.body.slice(0, 260)}
                    </div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                    <span className="text-meta" style={{ fontSize: 11 }}>
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                    {mindMapSummary.exists && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openNoteMindMap(note.id);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] cursor-pointer hover:bg-[var(--accent-bg-strong)]"
                      >
                        <GitBranch size={11} />
                        <span>Mind Map ({mindMapSummary.branchCount}b · {mindMapSummary.nodeCount}n)</span>
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 4 }} onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => handleTogglePin(note)} 
                    className="btn-ghost" 
                    style={{ padding: 6, color: isPinned ? "#6366f1" : "var(--text-tertiary)" }}
                    title={isPinned ? "Unpin note" : "Pin note to top"}
                  >
                    <Pin size={13} fill={isPinned ? "#6366f1" : "none"} />
                  </button>
                  <button 
                    onClick={() => setActiveEditorNoteId(note.id)} 
                    className="btn-ghost" 
                    style={{ padding: 6, color: "var(--text-secondary)" }}
                    title="Edit Note"
                  >
                    <Edit3 size={13} />
                  </button>
                  <button 
                    onClick={() => trashItem(note.id)} 
                    className="btn-ghost" 
                    style={{ padding: 6, color: "var(--text-tertiary)" }}
                    title="Move to Trash"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredNotes.length === 0 && (
            <div className="glass-panel" style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-tertiary)", fontSize: 13 }}>
              No notes found. Capture a quick thought or idea with &ldquo;New Note&rdquo;.
            </div>
          )}
        </div>
      )}

      {/* MODE 3: Visual Note Board (Google Keep style pinned multi-column cards & color accents - Image 2) */}
      {viewMode === 'board' && (
        <div style={{ position: "relative", minHeight: "65vh" }}>
          {filteredNotes.length === 0 ? (
            <div className="glass-panel p-10 text-center space-y-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08]">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <BookOpen size={26} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Second Brain &amp; Knowledge Board</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
                  Capture thoughts, articles, principles, and connected ideas with bidirectional wiki-links.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleAddNote('Untitled Note', '')}
                  className="px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-90 text-xs font-semibold transition-all cursor-pointer shadow-sm"
                >
                  + Create First Note
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* PINNED SECTION (Google Keep Architecture - Image 2) */}
              {pinnedNotes.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-tertiary)", textTransform: "uppercase", paddingLeft: 4 }}>
                    <Pin size={12} fill="#6366f1" color="#6366f1" />
                    <span>Pinned ({pinnedNotes.length})</span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
                    {pinnedNotes.map(note => renderKeepCard(note))}
                  </div>
                </div>
              )}

              {/* OTHERS SECTION */}
              {otherNotes.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {pinnedNotes.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-tertiary)", textTransform: "uppercase", paddingLeft: 4 }}>
                      <span>Others ({otherNotes.length})</span>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
                    {otherNotes.map(note => renderKeepCard(note))}
                  </div>
                </div>
              )}

              {/* Keep Floating Action Button (+) */}
              <button
                type="button"
                onClick={() => {
                  if (onNewNote) onNewNote();
                  else handleAddNote();
                }}
                className="fixed bottom-20 md:bottom-6 right-5 md:right-7"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'var(--accent-primary, #2E7D5B)',
                  color: '#FFFFFF',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
                  zIndex: 40,
                  transition: 'transform 0.14s ease'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                title="Create New Note (Keep style)"
              >
                <Plus size={24} strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 6: Embedded Productivity Tools Catalog (19) with Add-to-Notes */}
      {viewMode === 'tools' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-secondary)]">Loading Tools Catalog...</div>}>
          <ProductivityUtilsView
            embeddedInNotes
            initialActiveUtil={activeToolId}
            onAddToolToNotes={handleAddToolToNotes}
          />
        </Suspense>
      )}

      {/* Standalone Long-Form Note Editor Modal */}
      {activeEditorNote && (
        <StandaloneNoteModal
          note={activeEditorNote}
          onUpdateNote={updateItem}
          onTrashNote={trashItem}
          onClose={() => setActiveEditorNoteId(null)}
          onOpenNoteMindMap={(noteId) => {
            setActiveEditorNoteId(null);
            openNoteMindMap(noteId);
          }}
        />
      )}
    </div>
  );
};
