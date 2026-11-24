import { useMemo, useState } from 'react';
import { useStore } from '../store';
import type { Item, NoteColorId } from '../types';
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
  Smartphone,
  ExternalLink
} from 'lucide-react';
import { findItemByTitle } from '../utils/wikiLinks';
import { selectNotes } from '../utils/selectors';
import { PILLARS, NOTE_COLORS } from '../theme/tokens';
import { NotesWorkspace } from './notes/NotesWorkspace';
import { NotesAppView } from './notes/NotesAppView';
import { WikiLinkPeekPopover } from './notes/WikiLinkPeekPopover';

interface NotesViewProps {
  onEditTask: (item: Item) => void;
  onNewNote?: () => void;
  onNavigateToMindMap?: () => void;
}

const validTypes = ['note', 'idea', 'knowledge', 'reference', 'principle', 'journal'];

type NoteViewMode = 'board' | 'xiaomi' | 'quick' | 'workspace';

export const NotesView = ({ onEditTask, onNewNote, onNavigateToMindMap: _onNavigateToMindMap }: NotesViewProps) => {
  const items = useStore(state => state.items);
  const trashItem = useStore(state => state.trashItem);
  const updateItem = useStore(state => state.updateItem);
  const addItem = useStore(state => state.addItem);

  const [viewMode, setViewMode] = useState<NoteViewMode>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePillar, setActivePillar] = useState<string>('all');

  const handleAddNote = async (title?: string, body?: string) => {
    const newId = await addItem({
      type: 'note',
      title: title || 'Untitled Note',
      body: body || '',
      pillar: activePillar === 'all' ? 'mental' : (activePillar as any),
      color: 'default'
    });
    const created = useStore.getState().items.find(i => i.id === newId);
    if (created) onEditTask(created);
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
    if (activePillar !== 'all') {
      result = result.filter(n => n.pillar === activePillar);
    }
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
  }, [notes, activePillar, searchQuery]);

  const handleTogglePin = (note: Item) => {
    updateItem(note.id, { pinned: !note.pinned });
  };

  const handleSetColor = (note: Item, colorId: NoteColorId) => {
    updateItem(note.id, { color: colorId });
  };

  const getColorStyles = (colorId?: string) => {
    const c = NOTE_COLORS.find(col => col.id === colorId);
    return c ? { background: c.bg, border: `1px solid ${c.border}` } : { background: "var(--bg-surface)", border: "1px solid var(--border-default)" };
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
                    if (targetItem) onEditTask(targetItem);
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
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="segmented-nav">
            <button 
              onClick={() => setViewMode('board')}
              className={`segmented-nav-btn ${viewMode === 'board' ? 'active' : ''}`}
              title="Google Keep Style Note Board (Image 2)"
            >
              <LayoutGrid size={13} className="shrink-0 stroke-current" />
              <span>Keep Board</span>
            </button>
            <button 
              onClick={() => setViewMode('xiaomi')}
              className={`segmented-nav-btn ${viewMode === 'xiaomi' ? 'active' : ''}`}
              title="Xiaomi HyperOS OLED Notes (Image 5)"
            >
              <Smartphone size={13} className="shrink-0 stroke-current" />
              <span>Xiaomi Notes</span>
            </button>
            <button 
              onClick={() => setViewMode('workspace')}
              className={`segmented-nav-btn ${viewMode === 'workspace' ? 'active' : ''}`}
              title="Notion 7 Pillars Wiki & Studio (Image 4)"
            >
              <BookOpen size={13} className="shrink-0 stroke-current" />
              <span>Notion Studio</span>
            </button>
            <button 
              onClick={() => setViewMode('quick')}
              className={`segmented-nav-btn ${viewMode === 'quick' ? 'active' : ''}`}
              title="Compact List View"
            >
              <Layers size={13} className="shrink-0 stroke-current" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Search & Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, justifyContent: "flex-end", maxWidth: 440 }}>
          <div style={{ position: "relative", width: "100%" }}>
            <Search size={14} color="var(--text-tertiary)" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
            <input 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search notes, tags, wiki links..."
              className="ui-input"
              style={{ width: "100%", paddingLeft: 32, paddingRight: 10, height: 32, fontSize: 12.5 }}
            />
          </div>

          <button 
            type="button"
            onClick={() => {
              if (onNewNote) onNewNote();
              else handleAddNote();
            }}
            className="btn-primary"
            style={{ gap: 6, padding: "6px 14px", fontSize: 12.5, whiteSpace: "nowrap" }}
            title="Create a new note"
          >
            <Plus size={13} strokeWidth={2.5} />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Filter Pills Bar: Pillars & Tags */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
            {/* Pillar selector chips */}
            <button 
              onClick={() => setActivePillar('all')}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors border ${
                activePillar === 'all'
                  ? 'bg-[#2E7D5B] text-white border-[#2E7D5B]'
                  : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Pillars
            </button>
            {PILLARS.map(p => {
              const isSel = activePillar === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePillar(isSel ? 'all' : p.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors border inline-flex items-center gap-1.5 ${
                    isSel
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-2xs font-bold'
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                  <span>{p.name}</span>
                </button>
              );
            })}
      </div>

      {/* MODE 1: Quick Notes (Xiaomi style clean readable mobile-first list) */}
      {viewMode === 'quick' && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredNotes.map(note => {
            const pObj = PILLARS.find(p => p.id === note.pillar);
            const isPinned = !!note.pinned;

            return (
              <div 
                key={note.id}
                onClick={() => onEditTask(note)}
                className="glass-panel"
                style={{ 
                  padding: "14px 18px", 
                  display: "flex", 
                  alignItems: "flex-start", 
                  justifyContent: "space-between", 
                  gap: 14, 
                  cursor: "pointer",
                  borderLeft: pObj ? `3px solid ${pObj.color}` : "3px solid var(--border-strong)",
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
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.45, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {note.body.slice(0, 140)}
                    </div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                    {pObj && (
                      <span className="ui-pill" style={{ color: pObj.color, borderColor: pObj.border, background: pObj.bg, fontSize: 10 }}>
                        {pObj.name}
                      </span>
                    )}
                    <span className="text-meta" style={{ fontSize: 11 }}>
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                    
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
                    onClick={() => onEditTask(note)} 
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

      {/* MODE 3: Visual Note Board (Google Keep style pinned multi-column cards & color accents) */}
      {viewMode === 'board' && (
        <>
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
                  onClick={() => handleAddNote('New Project Plan', '## Executive Summary\n\nOutline the primary milestones and deliverables...')}
                  className="px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  + Create First Note
                </button>
                <button
                  type="button"
                  onClick={() => handleAddNote('Brainstorm: Core Convictions', '### Convictions\n- Keep systems simple\n- Focus on compounding habits')}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  💡 Brainstorm Template
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('workspace')}
                  className="px-3 py-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-xs font-semibold transition-all cursor-pointer"
                >
                  📖 Open Notion Studio (Wiki)
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
              {filteredNotes.map(note => {
                const isPinned = !!note.pinned;
                const colorStyles = getColorStyles(note.color);

                return (
                  <div 
                    key={note.id}
                    onClick={() => onEditTask(note)}
                    className="glass-panel"
                    style={{ 
                      ...colorStyles,
                      cursor: "pointer",
                      borderRadius: 12, 
                      padding: 16, 
                      display: "flex", 
                      flexDirection: "column", 
                      gap: 10,
                      boxShadow: isPinned ? "0 4px 16px rgba(245,158,11,0.12)" : "var(--shadow-sm)"
                    }}
                  >
                    {/* Header */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{note.title}</span>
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
                      <div style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--text-secondary)", maxHeight: 120, overflowY: "auto" }}>
                        {renderWikiLinksMarkdown(note.body)}
                      </div>
                    )}

                    {/* Link Previews (Image 2 Google Keep Dark Cards) */}
                    {note.body && note.body.includes('http') && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 }}>
                        {Array.from(note.body.matchAll(/https?:\/\/[^\s\)]+/g)).slice(0, 2).map((match, idx) => {
                          const url = match[0];
                          let domain = '';
                          try { domain = new URL(url).hostname.replace('www.', ''); } catch { domain = url; }
                          return (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors border"
                              style={{ 
                                background: 'rgba(0,0,0,0.08)', 
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                                textDecoration: 'none'
                              }}
                            >
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 550 }}>
                                🌐 {domain}
                              </span>
                              <ExternalLink size={10} style={{ opacity: 0.6, flexShrink: 0 }} />
                            </a>
                          );
                        })}
                      </div>
                    )}

                    {/* Footer Controls: Colors & Actions */}
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: "auto", paddingTop: 8, display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid var(--border-subtle)" }}
                    >
                      {/* Note color picker dots */}
                      <div style={{ display: "flex", gap: 4 }}>
                        {NOTE_COLORS.map(c => (
                          <button
                            key={c.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSetColor(note, c.id as NoteColorId);
                            }}
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: "50%",
                              background: c.id === 'default' ? 'rgba(255,255,255,0.2)' : c.bg,
                              border: `1px solid ${note.color === c.id ? '#fff' : c.border}`,
                              cursor: "pointer",
                              padding: 0
                            }}
                            title={c.label}
                          />
                        ))}
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditTask(note);
                          }} 
                          className="btn-ghost" 
                          style={{ padding: 4 }} 
                          title="Edit"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            trashItem(note.id);
                          }} 
                          className="btn-ghost" 
                          style={{ padding: 4 }} 
                          title="Move to Trash"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* MODE 2: Xiaomi HyperOS Notes App (Image 5 OLED Pure Black Cards & Categories) */}
      {viewMode === 'xiaomi' && (
        <NotesAppView searchQuery={searchQuery} onNewNote={onNewNote} />
      )}

      {/* MODE 4: Notion-Grade Wiki Workspace (Folder Hierarchy, Slash Commands & Backlinks) */}
      {viewMode === 'workspace' && (
        <NotesWorkspace onOpenMindMap={_onNavigateToMindMap} />
      )}
    </div>
  );
};
