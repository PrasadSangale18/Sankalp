import React, { useState, useEffect } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  BookOpen, 
  Tag, 
  Layers, 
  ChevronRight, 
  CornerDownRight, 
  CheckSquare, 
  Eye, 
  Edit3,
  ExternalLink
} from 'lucide-react';
import type { MindMapNodeData } from './HyperMindMapView';

export interface NotionSidePeekPanelProps {
  node: MindMapNodeData | null;
  breadcrumbs: string[];
  onClose: () => void;
  onUpdateTitle: (id: string, newTitle: string) => void;
  onUpdateNotes: (id: string, newNotes: string) => void;
  onUpdateProperty: (id: string, property: 'pillar' | 'status' | 'arrowLabel' | 'tags', value: any) => void;
  onPushToDatabase: (node: MindMapNodeData) => void;
  onOpenInNotes?: (noteId?: string, title?: string) => void;
}

export const NotionSidePeekPanel: React.FC<NotionSidePeekPanelProps> = ({
  node,
  breadcrumbs,
  onClose,
  onUpdateTitle,
  onUpdateNotes,
  onUpdateProperty,
  onPushToDatabase,
  onOpenInNotes
}) => {
  const [title, setTitle] = useState(node?.text || '');
  const [notes, setNotes] = useState(node?.notes || '');
  const [tagInput, setTagInput] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);

  // Sync internal state when active node changes
  useEffect(() => {
    if (node) {
      setTitle(node.text);
      setNotes(node.notes || '');
      setSavedToDb(false);
    }
  }, [node?.id, node?.text, node?.notes]);

  if (!node) return null;

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    onUpdateTitle(node.id, val.trim() || 'Untitled Page');
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNotes(val);
    onUpdateNotes(node.id, val);
  };

  const handleInsertSnippet = (prefix: string, suffix: string = '') => {
    const next = `${notes ? `${notes}\n` : ''}${prefix}${suffix}`;
    setNotes(next);
    onUpdateNotes(node.id, next);
  };

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const currentTags = node.tags || [];
    if (!currentTags.includes(tagInput.trim())) {
      onUpdateProperty(node.id, 'tags', [...currentTags, tagInput.trim()]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const currentTags = node.tags || [];
    onUpdateProperty(node.id, 'tags', currentTags.filter(t => t !== tagToRemove));
  };

  const handleCopyMarkdown = () => {
    const fullMd = `# ${title}\n\n${notes || ''}`;
    navigator.clipboard.writeText(fullMd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePush = () => {
    onPushToDatabase({
      ...node,
      text: title,
      notes
    });
    setSavedToDb(true);
    setTimeout(() => setSavedToDb(false), 2500);
  };

  return (
    <aside
      aria-label="Notion Side-Peek Note Inspector"
      className="w-full sm:w-[420px] lg:w-[480px] h-full bg-white dark:bg-[#151C15] border-l border-[#E1E8DF] dark:border-[#263326] shadow-2xl flex flex-col z-30 transition-all duration-200 shrink-0 select-text overflow-hidden"
    >
      {/* 1. TOP HEADER & BREADCRUMBS */}
      <div className="h-13 border-b border-[#E1E8DF] dark:border-[#263326] px-4 flex items-center justify-between bg-[#F7F9F6] dark:bg-[#111711] shrink-0 gap-2">
        {/* Breadcrumb Trail */}
        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#667166] dark:text-slate-400 overflow-x-auto py-1 scrollbar-none">
          <span className="flex items-center gap-1 font-bold text-[#202820] dark:text-slate-200 shrink-0">
            <span className="w-4 h-4 rounded bg-black/10 dark:bg-white/10 flex items-center justify-center font-mono text-[9px] font-black">
              N
            </span>
            <span>Workspace</span>
          </span>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight size={11} className="shrink-0 text-slate-400" />
              <span className={`truncate max-w-[100px] shrink-0 ${idx === breadcrumbs.length - 1 ? 'font-bold text-[#2E7D5B] dark:text-[#72C68B]' : ''}`}>
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
            title="Copy Page Markdown"
          >
            {copied ? <Check size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" /> : <Copy size={14} />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
            title="Close Side-Peek"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* 2. BODY CONTENT SCROLLABLE AREA */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        
        {/* Page Icon & Title */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div 
              className="w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-sm shadow-2xs border"
              style={{
                backgroundColor: node.color || '#2E7D5B',
                color: '#FFFFFF',
                borderColor: 'rgba(255,255,255,0.2)'
              }}
            >
              {node.icon === 'notion' ? 'N' : '📄'}
            </div>
            <div className="text-[11px] font-mono text-[#667166] dark:text-slate-400">
              Notion Side-Peek Page
            </div>
          </div>

          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Untitled Page..."
            className="w-full text-xl sm:text-2xl font-black text-[#202820] dark:text-white bg-transparent border-none outline-none focus:ring-0 placeholder:text-slate-300 dark:placeholder:text-slate-600 tracking-tight"
          />
        </div>

        {/* NOTION PROPERTY TABLE (METADATA) */}
        <div className="p-3.5 rounded-2xl bg-[#F7F9F6] dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#263326] space-y-2.5 text-xs">
          {/* Pillar Property */}
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#667166] dark:text-slate-400 font-semibold">
              <Layers size={13} />
              <span>Life Pillar</span>
            </span>
            <select
              value={node.pillar || 'mental'}
              onChange={(e) => onUpdateProperty(node.id, 'pillar', e.target.value)}
              className="bg-white dark:bg-[#111711] border border-[#E1E8DF] dark:border-[#263326] rounded-lg px-2 py-0.5 text-xs font-bold text-[#2E7D5B] dark:text-[#72C68B] cursor-pointer outline-none"
            >
              <option value="mental">Mental & Cognitive</option>
              <option value="physical">Physical Health</option>
              <option value="career">Career & Mastery</option>
              <option value="financial">Financial Freedom</option>
              <option value="relationships">Relationships</option>
            </select>
          </div>

          {/* Status Property */}
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#667166] dark:text-slate-400 font-semibold">
              <CheckSquare size={13} />
              <span>Status</span>
            </span>
            <select
              value={node.status || 'todo'}
              onChange={(e) => onUpdateProperty(node.id, 'status', e.target.value)}
              className="bg-white dark:bg-[#111711] border border-[#E1E8DF] dark:border-[#263326] rounded-lg px-2 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Completed</option>
            </select>
          </div>

          {/* Branch Arrow Label (Image 1 Mindmap.so style) */}
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#667166] dark:text-slate-400 font-semibold">
              <CornerDownRight size={13} />
              <span>Arrow Label</span>
            </span>
            <input
              type="text"
              value={node.arrowLabel || ''}
              onChange={(e) => onUpdateProperty(node.id, 'arrowLabel', e.target.value)}
              placeholder="e.g. Created Site, Next Step..."
              className="bg-white dark:bg-[#111711] border border-[#E1E8DF] dark:border-[#263326] rounded-lg px-2 py-0.5 text-xs text-slate-800 dark:text-slate-200 outline-none w-44 text-right"
            />
          </div>

          {/* Tags Property */}
          <div className="pt-1 border-t border-[#E1E8DF] dark:border-[#263326]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center gap-1.5 text-[#667166] dark:text-slate-400 font-semibold">
                <Tag size={13} />
                <span>Tags</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {node.tags && node.tags.map((tg) => (
                <span
                  key={tg}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EAF2E8] dark:bg-[#202C20] text-[11px] font-bold text-[#2E7D5B] dark:text-[#72C68B]"
                >
                  <span>#{tg}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tg)}
                    className="hover:text-rose-500 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
              <div className="inline-flex items-center gap-1">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="+ Add tag"
                  className="bg-transparent text-[11px] px-1 py-0.5 outline-none border-b border-transparent focus:border-[#2E7D5B] w-16"
                />
              </div>
            </div>
          </div>
        </div>

        {/* NOTION RICH BODY EDITOR */}
        <div className="space-y-2">
          {/* Editor Action Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-[#E1E8DF] dark:border-[#263326]">
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => handleInsertSnippet('## Heading 2\n')}
                className="px-2 py-1 rounded text-[11px] font-bold hover:bg-slate-100 dark:hover:bg-[#202C20] cursor-pointer"
                title="Heading 2"
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => handleInsertSnippet('### Heading 3\n')}
                className="px-2 py-1 rounded text-[11px] font-bold hover:bg-slate-100 dark:hover:bg-[#202C20] cursor-pointer"
                title="Heading 3"
              >
                H3
              </button>
              <button
                type="button"
                onClick={() => handleInsertSnippet('- ')}
                className="px-2 py-1 rounded text-[11px] font-bold hover:bg-slate-100 dark:hover:bg-[#202C20] cursor-pointer"
                title="Bullet List"
              >
                • List
              </button>
              <button
                type="button"
                onClick={() => handleInsertSnippet('- [ ] ')}
                className="px-2 py-1 rounded text-[11px] font-bold hover:bg-slate-100 dark:hover:bg-[#202C20] cursor-pointer"
                title="Todo Checkbox"
              >
                ☑ Todo
              </button>
              <button
                type="button"
                onClick={() => handleInsertSnippet('> 💡 ')}
                className="px-2 py-1 rounded text-[11px] font-bold hover:bg-slate-100 dark:hover:bg-[#202C20] cursor-pointer"
                title="Callout Box"
              >
                💡 Quote
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsPreview(prev => !prev)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EAF2E8] dark:bg-[#202C20] text-[#2E7D5B] dark:text-[#72C68B] cursor-pointer hover:bg-[#DCE5D8] transition-colors"
            >
              {isPreview ? <Edit3 size={12} /> : <Eye size={12} />}
              <span>{isPreview ? 'Edit' : 'Preview'}</span>
            </button>
          </div>

          {/* Editor vs Preview Mode */}
          {isPreview ? (
            <div className="min-h-[220px] p-4 rounded-2xl bg-[#F7F9F6] dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#263326] text-xs leading-relaxed space-y-2 select-text font-sans">
              {notes ? (
                notes.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) {
                    return <h1 key={i} className="text-base font-black text-slate-900 dark:text-white">{line.slice(2)}</h1>;
                  }
                  if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-sm font-bold text-slate-900 dark:text-white mt-2">{line.slice(3)}</h2>;
                  }
                  if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-xs font-bold text-slate-800 dark:text-slate-200">{line.slice(4)}</h3>;
                  }
                  if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
                    const isChecked = line.startsWith('- [x] ');
                    return (
                      <div key={i} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <input type="checkbox" checked={isChecked} readOnly className="rounded text-[#2E7D5B]" />
                        <span className={isChecked ? 'line-through opacity-60' : ''}>{line.slice(6)}</span>
                      </div>
                    );
                  }
                  if (line.startsWith('- ') || line.startsWith('• ')) {
                    return (
                      <div key={i} className="flex items-start gap-2 pl-2 text-slate-700 dark:text-slate-300">
                        <span className="text-[#2E7D5B] mt-0.5">•</span>
                        <span>{line.slice(2)}</span>
                      </div>
                    );
                  }
                  if (line.startsWith('> ')) {
                    return (
                      <div key={i} className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border-l-4 border-amber-400 text-amber-900 dark:text-amber-200 italic my-2">
                        {line.slice(2)}
                      </div>
                    );
                  }
                  if (!line.trim()) {
                    return <div key={i} className="h-1.5" />;
                  }
                  return <p key={i} className="text-slate-700 dark:text-slate-300">{line}</p>;
                })
              ) : (
                <div className="text-slate-400 italic text-center py-8">
                  Empty page. Type markdown content in edit mode.
                </div>
              )}
            </div>
          ) : (
            <textarea
              value={notes}
              onChange={handleNotesChange}
              rows={12}
              placeholder="Write rich notes, documentation, sub-tasks, or research here. Any text typed will live-sync with your Mind Map..."
              className="w-full p-4 rounded-2xl bg-[#F7F9F6] dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#263326] text-xs font-mono leading-relaxed text-[#202820] dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#72C68B] transition-colors resize-none"
            />
          )}
        </div>
      </div>

      {/* 3. BOTTOM FOOTER & SECOND BRAIN SYNC ACTIONS */}
      <div className="p-4 border-t border-[#E1E8DF] dark:border-[#263326] bg-[#F7F9F6] dark:bg-[#111711] flex items-center justify-between shrink-0 gap-2">
        <div className="text-[11px] text-[#667166] dark:text-slate-400 truncate">
          <span>Synced with Visual Mind Map</span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenInNotes && (
            <button
              type="button"
              onClick={() => onOpenInNotes(node.noteId, title)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1E8DF] dark:border-[#263326] bg-white dark:bg-[#182118] text-xs font-semibold text-[#202820] dark:text-slate-200 hover:border-[#2E7D5B] transition-all cursor-pointer shadow-2xs"
              title="Open full note in Notes Workspace"
            >
              <ExternalLink size={12} />
              <span className="hidden sm:inline">Notes App</span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePush}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold transition-all cursor-pointer shadow-sm shadow-[#2E7D5B]/20 active:scale-95"
            title="Push note directly to Sankalp's Second Brain Database"
          >
            {savedToDb ? <Check size={13} /> : <BookOpen size={13} />}
            <span>{savedToDb ? 'Saved to DB' : 'Push to Notes'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
export default NotionSidePeekPanel;