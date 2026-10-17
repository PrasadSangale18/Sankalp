import React, { useState, useMemo } from 'react';
import { BookOpen, Search, Download, Upload, Plus, Eye, Edit3, Trash2 } from 'lucide-react';

interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood: 'peak' | 'calm' | 'thoughtful' | 'challenging';
  createdAt: number;
}

const DEFAULT_ENTRIES: JournalEntry[] = [
  {
    id: 'j1',
    date: new Date().toISOString().slice(0, 10),
    title: 'Cognitive Velocity & System Polish Day',
    content: `## Daily Win Reflections
- Replaced the legacy orange theme with high-contrast Linear Electric Indigo.
- Architecture feels clean, calm, and trustworthy.

## Key Insights
True productivity is not about running faster on a treadmill; it is about reducing friction until intentional execution becomes the path of least resistance.

## Tomorrow's Priority Horizon
Ship the complete 24 Productivity Utilities Suite to production on Vercel.`,
    mood: 'peak',
    createdAt: Date.now()
  }
];

export const DailyJournalUtil: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_journal_entries');
      return saved ? JSON.parse(saved) : DEFAULT_ENTRIES;
    } catch {
      return DEFAULT_ENTRIES;
    }
  });

  const [activeId, setActiveId] = useState<string>(() => entries[0]?.id || 'j1');
  const [search, setSearch] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  const activeEntry = entries.find(e => e.id === activeId) || entries[0] || DEFAULT_ENTRIES[0];

  const saveEntries = (updated: JournalEntry[]) => {
    setEntries(updated);
    localStorage.setItem('sankalp_util_journal_entries', JSON.stringify(updated));
  };

  const handleUpdateActive = (fields: Partial<JournalEntry>) => {
    const updated = entries.map(e => e.id === activeEntry.id ? { ...e, ...fields } : e);
    saveEntries(updated);
  };

  const handleNewEntry = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: todayStr,
      title: 'Daily Reflection & Synthesis',
      content: '## Daily Reflection\n\nWhat worked well today?\n\nWhat did I learn?',
      mood: 'calm',
      createdAt: Date.now()
    };
    saveEntries([newEntry, ...entries]);
    setActiveId(newEntry.id);
  };

  const handleDeleteEntry = (id: string) => {
    if (entries.length <= 1) return;
    const updated = entries.filter(e => e.id !== id);
    saveEntries(updated);
    setActiveId(updated[0].id);
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sankalp_journal_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0) {
          saveEntries(parsed);
          setActiveId(parsed[0].id);
        }
      } catch {
        alert('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  const filteredEntries = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter(e => 
      e.title.toLowerCase().includes(q) || e.content.toLowerCase().includes(q) || e.date.includes(q)
    );
  }, [entries, search]);

  const wordCount = (activeEntry.content.trim().match(/\S+/g) || []).length;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Daily Journal & Long-Term Memory</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Dated entries, Markdown rendering, full-text search, and JSON export/import</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNewEntry}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus size={14} />
            <span>New Entry</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Export JSON backup"
          >
            <Download size={15} />
          </button>

          <label className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer" title="Import JSON backup">
            <Upload size={15} />
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>
        </div>
      </div>

      {/* 2-Pane Editor Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Sidebar: Entries List & Search */}
        <div className="md:col-span-4 p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm space-y-3 flex flex-col max-h-[600px]">
          {/* Search Bar */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08]">
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search past reflections..."
              className="w-full bg-transparent border-0 outline-none text-xs text-slate-900 dark:text-white"
            />
          </div>

          {/* Entries list */}
          <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
            {filteredEntries.map(entry => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setActiveId(entry.id)}
                className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer ${
                  entry.id === activeEntry.id
                    ? 'bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/30'
                    : 'hover:bg-slate-50 dark:hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                  <span>{entry.date}</span>
                  <span className="capitalize">{entry.mood}</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {entry.title || 'Untitled Entry'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {entry.content.replace(/[#*`_]/g, '')}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Pane: Active Journal Document */}
        <div className="md:col-span-8 p-6 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col space-y-4 min-h-[500px]">
          {/* Entry Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
            <div className="flex-1 min-w-0">
              <input
                type="text"
                value={activeEntry.title}
                onChange={(e) => handleUpdateActive({ title: e.target.value })}
                placeholder="Entry Title..."
                className="w-full text-base font-extrabold text-slate-900 dark:text-white bg-transparent border-0 outline-none"
              />
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 font-mono">
                <input
                  type="date"
                  value={activeEntry.date}
                  onChange={(e) => handleUpdateActive({ date: e.target.value })}
                  className="bg-transparent border-0 outline-none text-slate-500 cursor-pointer"
                />
                <span>•</span>
                <span>{wordCount} words</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={activeEntry.mood}
                onChange={(e) => handleUpdateActive({ mood: e.target.value as any })}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none"
              >
                <option value="peak">⚡ Peak Focus</option>
                <option value="calm">🌊 Calm Momentum</option>
                <option value="thoughtful">💡 Thoughtful</option>
                <option value="challenging">🔥 High Challenge</option>
              </select>

              <button
                type="button"
                onClick={() => setIsPreview(!isPreview)}
                className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  isPreview
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-100 dark:bg-[#0B0F15] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
                }`}
                title="Toggle Markdown Preview"
              >
                {isPreview ? <Edit3 size={15} /> : <Eye size={15} />}
              </button>

              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteEntry(activeEntry.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 cursor-pointer"
                  title="Delete entry"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 min-h-[350px]">
            {isPreview ? (
              <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                {activeEntry.content}
              </div>
            ) : (
              <textarea
                value={activeEntry.content}
                onChange={(e) => handleUpdateActive({ content: e.target.value })}
                placeholder="Write your stream of consciousness, mental models, daily insights in Markdown..."
                className="w-full h-full min-h-[350px] bg-transparent border-0 outline-none resize-none text-xs sm:text-sm font-mono leading-relaxed text-slate-900 dark:text-slate-100"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
