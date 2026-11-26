import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Plus, 
  Sparkles, 
  Layers, 
  FileText, 
  ArrowRight,
  Database
} from 'lucide-react';
import { useStore } from '../../store';
import type { Item } from '../../types';

export interface NotionImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportItem: (item: Item) => void;
  onImportAllAsStarMap: () => void;
  onSelectTemplate: (templateKey: string) => void;
  onImportPastedText: (text: string) => void;
}

export const NotionImporterModal: React.FC<NotionImporterModalProps> = ({
  isOpen,
  onClose,
  onImportItem,
  onImportAllAsStarMap,
  onSelectTemplate,
  onImportPastedText
}) => {
  const items = useStore(state => state.items);
  const [activeTab, setActiveTab] = useState<'db' | 'templates' | 'text'>('db');
  const [searchQuery, setSearchQuery] = useState('');
  const [pastedDoc, setPastedDoc] = useState('');

  if (!isOpen) return null;

  // Filter notes from Second Brain
  const notesAndTasks = items.filter(item => {
    if (searchQuery.trim().length === 0) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = item.title?.toLowerCase().includes(q);
    const bodyMatch = item.body?.toLowerCase().includes(q);
    const tagMatch = item.tags?.some(t => t.toLowerCase().includes(q));
    return titleMatch || bodyMatch || tagMatch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-[#181F19] rounded-3xl border border-[#E1E8DF] dark:border-[#303B30] shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-between bg-[#F7F9F6] dark:bg-[#131913]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-mono font-black text-sm">
              N
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#202820] dark:text-white flex items-center gap-2">
                <span>Notion & Database Importer</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)]">
                  Mindmap.so Engine
                </span>
              </h3>
              <p className="text-xs text-[#667166] dark:text-slate-400">
                Visualize Notion pages, Second Brain databases, and workflows inside your whiteboard
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#667166] dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-3 border-b border-[#E1E8DF] dark:border-[#303B30] flex items-center gap-2 bg-[#F7F9F6] dark:bg-[#131913]">
          <button
            type="button"
            onClick={() => setActiveTab('db')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'db'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[#667166] dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Database size={13} />
            <span>Second Brain Pages ({items.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'templates'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[#667166] dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles size={13} />
            <span>Notion Templates</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'text'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[#667166] dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText size={13} />
            <span>Paste Toggles & Outline</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* TAB 1: SECOND BRAIN DATABASE PAGES */}
          {activeTab === 'db' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search notes, projects, tasks..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#F7F9F6] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] text-xs font-medium text-[#202820] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onImportAllAsStarMap();
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] text-xs font-semibold transition-all cursor-pointer shadow-xs whitespace-nowrap flex items-center gap-1.5"
                  title="Generate a Notion-style Star Mind Map of your entire Second Brain"
                >
                  <Layers size={13} />
                  <span>Import All as Star Map</span>
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {notesAndTasks.length > 0 ? (
                  notesAndTasks.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl border border-[#E1E8DF] dark:border-[#303B30] bg-[#F7F9F6] dark:bg-[#202A21] hover:border-[var(--accent-primary)] transition-all flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded bg-black/10 dark:bg-white/10 flex items-center justify-center font-mono text-[10px] font-bold text-slate-700 dark:text-slate-200">
                            {item.type === 'note' ? '📄' : '☑'}
                          </span>
                          <span className="text-xs font-bold text-[#202820] dark:text-white truncate">
                            {item.title || 'Untitled Note'}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] text-[#667166] dark:text-slate-400">
                            {item.pillar || 'general'}
                          </span>
                        </div>
                        {item.body && (
                          <p className="text-[11px] text-[#667166] dark:text-slate-400 truncate mt-1">
                            {item.body.slice(0, 80)}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onImportItem(item);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] hover:border-[var(--accent-primary)] text-xs font-bold text-[var(--accent-ink)] transition-all cursor-pointer flex items-center gap-1 group-hover:bg-[#2E7D5B] group-hover:text-white"
                      >
                        <Plus size={12} />
                        <span>Add</span>
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No matching notes or items found.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: NOTION & MINDMAP.SO PRESET TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'notion-workspace',
                  title: 'Notion Workspace (Star Map)',
                  desc: 'Star diagram connecting Creative Writing, Collaboration, Personal Org, Professional Use, and Knowledge Base',
                  badge: 'Mindmap.so Classic'
                },
                {
                  id: 'notion-email-flow',
                  title: 'Email Onboarding & Drip Flow',
                  desc: 'Flowchart with branch conditions (Created Site, No Site, Signup Flow, Churn Prevention)',
                  badge: 'Visual Whiteboard'
                },
                {
                  id: 'thoughtflow-db',
                  title: 'ThoughtFlow Database Sync',
                  desc: 'Tree editor with bidirectional Second Brain and Notion database synchronization',
                  badge: 'ThoughtFlow'
                },
                {
                  id: 'project-planning',
                  title: 'Project Planning & Milestones',
                  desc: 'Xiaomi HyperOS & XMind project breakdown with Goals, Tasks, Resources, and Timeline',
                  badge: 'HyperOS'
                }
              ].map(tmpl => (
                <div
                  key={tmpl.id}
                  onClick={() => {
                    onSelectTemplate(tmpl.id);
                    onClose();
                  }}
                  className="p-4 rounded-2xl border border-[#E1E8DF] dark:border-[#303B30] bg-[#F7F9F6] dark:bg-[#202A21] hover:border-[var(--accent-primary)] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF2E8] dark:bg-[#182118] text-[var(--accent-ink)]">
                        {tmpl.badge}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-[#202820] dark:text-white group-hover:text-[#2E7D5B] transition-colors">
                      {tmpl.title}
                    </h4>
                    <p className="text-[11px] text-[#667166] dark:text-slate-400 mt-1 leading-relaxed">
                      {tmpl.desc}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-[11px] font-bold text-[var(--accent-ink)]">
                    <span>Load Template</span>
                    <ArrowRight size={11} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: PASTE TOGGLES & OUTLINE */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <p className="text-xs text-[#667166] dark:text-slate-400">
                Paste any Notion toggle heading outline, bullet points (`-`), or numbered lists. The parser will extract the parent-child tree hierarchy automatically.
              </p>
              <textarea
                value={pastedDoc}
                onChange={(e) => setPastedDoc(e.target.value)}
                rows={9}
                placeholder={`▶ Notion Workspace Overview\n  ▶ Personal Organization\n    - Daily Journal\n    - Habit Tracker\n  ▶ Professional Use\n    - Strategic Roadmap Q4\n    - Client Portfolios\n  ▶ Knowledge Base\n    - System Architecture`}
                className="w-full p-3.5 rounded-2xl bg-[#F7F9F6] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] text-xs font-mono leading-relaxed text-[#202820] dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!pastedDoc.trim()}
                  onClick={() => {
                    onImportPastedText(pastedDoc);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  Convert to Mind Map
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
export default NotionImporterModal;