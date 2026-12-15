import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Plus, 
  Download, 
  Upload, 
  Search, 
  X, 
  ArrowUpDown, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Calendar as CalendarIcon, 
  Eye, 
  Edit3, 
  Trash2, 
  Check 
} from 'lucide-react';
import { useToast } from '../../common/toastContext';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  content: string;
  title?: string;
  createdAt: number;
  updatedAt: number;
}

export type PosecCategory = 'prioritize' | 'organize' | 'streamline' | 'economize' | 'contribute';

export interface PosecBreakdown {
  prioritizeCount: number;
  organizeCount: number;
  streamlineCount: number;
  economizeCount: number;
  contributeCount: number;
  isBalanced: boolean;
  shutdownChecklist: string[];
}

export const evaluatePosecDistribution = (
  tasks: Array<{ category: PosecCategory }>
): PosecBreakdown => {
  const counts: Record<PosecCategory, number> = {
    prioritize: 0,
    organize: 0,
    streamline: 0,
    economize: 0,
    contribute: 0
  };

  tasks.forEach(t => {
    if (counts[t.category] !== undefined) {
      counts[t.category]++;
    }
  });

  const isBalanced = counts.prioritize > 0 && (counts.prioritize + counts.organize >= counts.economize);

  const shutdownChecklist = [
    'Log completed tasks & celebrate micro-wins for dopamine momentum',
    'Strike through obsolete items instead of deleting to retain decision audit log',
    'Reschedule incomplete tasks to tomorrow with updated priority weights',
    'Verify self-care and recovery breaks are protected for tomorrow',
    '10–15 minute planning ritual complete: mind cleared for deep sleep'
  ];

  return {
    prioritizeCount: counts.prioritize,
    organizeCount: counts.organize,
    streamlineCount: counts.streamline,
    economizeCount: counts.economize,
    contributeCount: counts.contribute,
    isBalanced,
    shutdownChecklist
  };
};

export const DailyJournalUtil: React.FC = () => {
  const { addToast } = useToast();
  // Persistence with backward compatibility
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_daily_journal') || 
                    localStorage.getItem('sankalp_util_journal_entries');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item: any) => ({
            id: item.id || Date.now().toString(),
            date: item.date || new Date().toISOString().slice(0, 10),
            content: item.content || '',
            title: item.title,
            createdAt: item.createdAt || Date.now(),
            updatedAt: item.updatedAt || Date.now()
          }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    return entries.length > 0 ? entries[0].id : null;
  });

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [sortDesc, setSortDesc] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string>('✓ Saved');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<'stacked' | 'split'>('stacked');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  // Sync to localStorage
  const saveAllEntries = (updated: JournalEntry[]) => {
    setEntries(updated);
    try {
      localStorage.setItem('sankalp_util_daily_journal', JSON.stringify(updated));
      localStorage.setItem('sankalp_util_journal_entries', JSON.stringify(updated));
      setSaveStatus('✓ Saved');
    } catch (e) {
      console.error('Failed to save journal to localStorage', e);
    }
  };

  const activeEntry = useMemo(() => {
    return entries.find(e => e.id === activeId) || null;
  }, [entries, activeId]);

  // Handle New Entry (Dated today; if today exists, continue where left off)
  const handleNewEntry = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const existing = entries.find(e => e.date === todayStr);

    if (existing) {
      setActiveId(existing.id);
      setActiveTab('write');
      return;
    }

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: todayStr,
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const nextEntries = [newEntry, ...entries];
    saveAllEntries(nextEntries);
    setActiveId(newEntry.id);
    setActiveTab('write');
  };

  // Update content of active entry
  const handleContentChange = (content: string) => {
    if (!activeEntry) return;
    setSaveStatus('Saving...');
    const now = Date.now();
    const updated = entries.map(e => 
      e.id === activeEntry.id ? { ...e, content, updatedAt: now } : e
    );
    saveAllEntries(updated);
  };

  const handleInsertFranklin = () => {
    if (!activeEntry) return;
    const franklinTemplate = `## 🌅 Morning Intention (Benjamin Franklin)
**What good shall I do today?**
- [ ] Good intention #1: 
- [ ] Good intention #2: 

---

## 🌙 Evening Review (Benjamin Franklin)
**What good have I done today?**
- ✅ Action taken: 
- 💡 Lesson / mistake recognized: 
`;
    const newContent = activeEntry.content
      ? `${activeEntry.content}\n\n${franklinTemplate}`
      : franklinTemplate;
    handleContentChange(newContent);
  };

  const handleInsert5x5 = () => {
    if (!activeEntry) return;
    const template5x5 = `## 🧭 The 5x5 Perspective Filter
**If it won't matter in 5 years, don't spend more than 5 minutes being upset.**
- Trigger / Friction: 
- Will this matter in 5 years? (Yes/No): 
- Decision: Reframe immediately, drop cognitive residue, and return to MIT.
`;
    const newContent = activeEntry.content
      ? `${activeEntry.content}\n\n${template5x5}`
      : template5x5;
    handleContentChange(newContent);
  };

  const handleInsert888 = () => {
    if (!activeEntry) return;
    const template888 = `## ⏳ The 8/8/8 Rule (Perspective Filter)
**When choosing what to spend time on or stressing over an urgent demand, ask:**
- ⏱️ **How will I feel in 8 Minutes?** (Acute emotional spike): 
- 📅 **How will I feel in 8 Months?** (Medium-term trajectory): 
- 🌟 **How will I feel in 8 Years?** (Lifelong legacy & compounding): 
`;
    const newContent = activeEntry.content
      ? `${activeEntry.content}\n\n${template888}`
      : template888;
    handleContentChange(newContent);
  };

  const handleInsertBeDifferent = () => {
    if (!activeEntry) return;
    const templateDiff = `## 🌟 Warren Buffett: Be Different
*"Don't automatically copy what everyone else is doing. Sometimes the obvious path is simply the crowded path."*
- 👥 **The Crowded Path (What others default to):** 
- 🎯 **My Independent Approach:** 
- 🛡️ **Why I Stay With It (Patience & Edge):** 
`;
    const newContent = activeEntry.content
      ? `${activeEntry.content}\n\n${templateDiff}`
      : templateDiff;
    handleContentChange(newContent);
  };

  // Change date for active entry (One entry per date rule)
  const handleDateChange = (newDate: string) => {
    if (!activeEntry || !newDate || newDate === activeEntry.date) return;

    // Check if another entry already has this date
    const existingAtDate = entries.find(e => e.date === newDate && e.id !== activeEntry.id);
    if (existingAtDate) {
      // Switch to existing entry for that date to preserve "Each date holds one entry"
      setActiveId(existingAtDate.id);
      return;
    }

    const updated = entries.map(e => 
      e.id === activeEntry.id ? { ...e, date: newDate, updatedAt: Date.now() } : e
    );
    saveAllEntries(updated);
  };

  // Delete active or specified entry
  const handleDelete = (id: string) => {
    const updated = entries.filter(e => e.id !== id);
    saveAllEntries(updated);
    if (activeId === id) {
      setActiveId(updated.length > 0 ? updated[0].id : null);
    }
  };

  // Export all entries as JSON file
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-journal-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Import JSON file with validation & merge
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = event.target?.result as string;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Merge by date
          const entryMap = new Map<string, JournalEntry>();
          entries.forEach(item => entryMap.set(item.date, item));
          parsed.forEach((item: any) => {
            if (item && item.date) {
              const prev = entryMap.get(item.date);
              entryMap.set(item.date, {
                id: item.id || prev?.id || Date.now().toString() + Math.random(),
                date: item.date,
                content: item.content || prev?.content || '',
                title: item.title || prev?.title,
                createdAt: item.createdAt || prev?.createdAt || Date.now(),
                updatedAt: item.updatedAt || prev?.updatedAt || Date.now()
              });
            }
          });
          const merged = Array.from(entryMap.values()).sort((a, b) => b.date.localeCompare(a.date));
          saveAllEntries(merged);
          if (merged.length > 0) {
            setActiveId(merged[0].id);
          }
        }
      } catch {
        addToast('Import Error', 'Invalid JSON file format. Please check the file and try again.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Download individual active entry as Markdown .md file
  const handleDownloadSingleMd = () => {
    if (!activeEntry) return;
    const blob = new Blob([activeEntry.content || ''], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeEntry.date}-journal.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copy embed snippet

  // Filter & sort entries
  const filteredEntries = useMemo(() => {
    let result = [...entries];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e => 
        e.date.includes(q) || e.content.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      return sortDesc 
        ? b.date.localeCompare(a.date) 
        : a.date.localeCompare(b.date);
    });
    return result;
  }, [entries, search, sortDesc]);

  // Statistics for active entry
  const activeEntryContent = activeEntry?.content;
  const wordCount = useMemo(() => {
    if (!activeEntryContent) return 0;
    return (activeEntryContent.trim().match(/\S+/g) || []).length;
  }, [activeEntryContent]);

  const charCount = activeEntryContent ? activeEntryContent.length : 0;

  // Format date readable
  const formatReadableDate = (dateStr: string) => {
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Spiral Notebook Icon */}
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <svg className="w-6 h-6 text-slate-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <line x1="2" y1="7" x2="6" y2="7" />
                <line x1="2" y1="12" x2="6" y2="12" />
                <line x1="2" y1="17" x2="6" y2="17" />
                <line x1="9" y1="8" x2="16" y2="8" />
                <line x1="9" y1="12" x2="16" y2="12" />
                <line x1="9" y1="16" x2="14" y2="16" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Daily Journal
            </h1>
          </div>

          {/* Quick Action Utility Icons */}
          <div className="flex items-center gap-3 text-slate-400">
            <button 
              type="button" 
              onClick={() => setViewMode(v => v === 'split' ? 'stacked' : 'split')} 
              className={`p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors ${viewMode === 'split' ? 'text-[var(--accent-ink)] bg-slate-800/60' : ''}`}
              title="Toggle split/side view"
            >
              <Columns2 size={18} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsFullscreen(f => !f)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button 
              type="button" 
              onClick={() => setIsBookmarked(b => !b)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Bookmark tool"
            >
              <Bookmark size={18} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[var(--accent-ink)]' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[var(--accent-ink)]' : ''} />
            </button>
          </div>
        </div>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-4xl">
          A private, dated journal that lives entirely in your browser. Write entries in Markdown, search across everything you've written, and export or import your whole journal as a file. Nothing is ever sent to a server.
        </p>
      </div>

      {/* TOP CONTROLS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          {/* New Entry Button */}
          <button
            type="button"
            onClick={handleNewEntry}
            className="px-3.5 py-1.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm active:scale-95"
          >
            <Plus size={15} />
            <span>New Entry</span>
          </button>

          {/* Export Button */}
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Download full JSON backup"
          >
            <Download size={14} />
            <span>Export</span>
          </button>

          {/* Import Button */}
          <label 
            className="px-3 py-1.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Import JSON backup"
          >
            <Upload size={14} />
            <span>Import</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          {/* Sort Order Toggle */}
          <button
            type="button"
            onClick={() => setSortDesc(s => !s)}
            className="p-1.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 transition-colors cursor-pointer"
            title={sortDesc ? 'Sorted by Newest First' : 'Sorted by Oldest First'}
          >
            <ArrowUpDown size={14} />
          </button>
        </div>

        {/* Right Status */}
        <div className="flex items-center gap-3 text-xs text-slate-400 font-sans">
          <span className="flex items-center gap-1 text-emerald-400 font-medium">
            <Check size={13} className="stroke-[2.5]" />
            <span>{saveStatus.replace('✓ ', '')}</span>
          </span>
          <span className="text-slate-400 font-mono">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative w-full">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search entries by date or content.."
          className="w-full bg-[#141A22] border border-[#414441] rounded-lg pl-9 pr-9 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors font-sans"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* ENTRIES LIST OR EMPTY BANNER */}
      {filteredEntries.length === 0 ? (
        <div className="w-full py-3 px-4 rounded-lg bg-[#141A22]/70 border border-[#414441] text-center text-xs sm:text-sm text-slate-400 font-sans">
          {search ? 'No matching entries found for this search.' : 'No entries yet. Click "New Entry" to begin.'}
        </div>
      ) : (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-thin">
          {filteredEntries.map(entry => {
            const isSelected = entry.id === activeId;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  setActiveId(entry.id);
                  setActiveTab('write');
                }}
                className={`group px-3 py-1.5 rounded-lg text-xs font-mono shrink-0 transition-all cursor-pointer flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-[#1E2632] border-[var(--accent-primary)]/50 dark:border-[#39845A]/50 text-white shadow-sm'
                    : 'bg-[#141A22] border-[#414441] text-slate-400 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                <CalendarIcon size={12} className={isSelected ? 'text-[var(--accent-ink)]' : 'text-slate-500'} />
                <span>{entry.date}</span>
                {isSelected && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(entry.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-rose-400 ml-0.5 transition-opacity"
                    title="Delete entry"
                  >
                    <X size={12} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* MAIN WRITING / EDITOR CARD */}
      {!activeEntry ? (
        <div className="w-full min-h-[340px] rounded-xl bg-[#141A22]/50 border border-[#414441] flex flex-col items-center justify-center p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-500">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="12" x2="12" y2="18" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-sans">
            Select an entry or create a new one to start writing.
          </p>
          <button
            type="button"
            onClick={handleNewEntry}
            className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
          >
            <Plus size={14} />
            <span>Create Today's Entry</span>
          </button>
        </div>
      ) : (
        <div className="w-full rounded-xl bg-[#141A22]/50 border border-[#414441] overflow-hidden flex flex-col shadow-sm">
          {/* Editor Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 border-b border-[#414441] bg-[#191a19]">
            {/* Left: Date Selector */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-200">
                <CalendarIcon size={13} className="text-slate-400" />
                <input
                  type="date"
                  value={activeEntry.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="bg-transparent border-0 outline-none text-slate-200 cursor-pointer font-mono"
                  title="Change date of this entry"
                />
              </div>
              <span className="text-xs text-slate-400 font-sans hidden sm:inline">
                {formatReadableDate(activeEntry.date)}
              </span>
            </div>

            {/* Right: Write / Preview Tabs & Download */}
            <div className="flex items-center gap-2">
              <div className="flex items-center p-0.5 rounded-lg bg-[#2a2b2a] border border-[#414441]">
                <button
                  type="button"
                  onClick={() => setActiveTab('write')}
                  className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'write'
                      ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Edit3 size={13} />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'preview'
                      ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Eye size={13} />
                  <span>Preview</span>
                </button>
              </div>

              {/* Download Individual Markdown */}
              <button
                type="button"
                onClick={handleDownloadSingleMd}
                className="px-2.5 py-1 rounded-md border border-[#414441] hover:bg-[#1E2631] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Download this entry as a .md file"
              >
                <Download size={13} />
                <span className="hidden sm:inline">Download .md</span>
              </button>

              {/* Delete Entry */}
              <button
                type="button"
                onClick={() => handleDelete(activeEntry.id)}
                className="p-1.5 rounded-md hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                title="Delete this entry"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Quick Reflection Presets Bar */}
          {activeTab === 'write' && (
            <div className="px-4 py-2 border-b border-[#414441]/50 bg-[#161b17] flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10.5px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                Reflection Presets:
              </span>
              <button
                type="button"
                onClick={handleInsertFranklin}
                className="px-2.5 py-1 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Insert Benjamin Franklin Two Questions technique (Morning & Evening)"
              >
                <span>📜 Franklin Two Questions</span>
              </button>
              <button
                type="button"
                onClick={handleInsert5x5}
                className="px-2.5 py-1 rounded-md bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Insert 5x5 Perspective Filter (Will this matter in 5 years?)"
              >
                <span>🧭 5x5 Rule Reframe</span>
              </button>
              <button
                type="button"
                onClick={handleInsert888}
                className="px-2.5 py-1 rounded-md bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Insert 8/8/8 Rule (8 Mins, 8 Months, 8 Years)"
              >
                <span>⏳ 8/8/8 Rule Filter</span>
              </button>
              <button
                type="button"
                onClick={handleInsertBeDifferent}
                className="px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Insert Warren Buffett 'Be Different' reflection"
              >
                <span>🌟 Buffett: Be Different</span>
              </button>
            </div>
          )}

          {/* Editor Body */}
          <div className="p-4 sm:p-6 min-h-[340px]">
            {activeTab === 'write' ? (
              <textarea
                value={activeEntry.content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Write your entry in Markdown... (# headings, **bold**, *italic*, `code`, > quotes, - lists)"
                className="w-full min-h-[320px] bg-transparent border-0 outline-none resize-y text-xs sm:text-sm font-mono leading-relaxed text-slate-200 placeholder-slate-600 font-normal"
                autoFocus
              />
            ) : (
              <div className="min-h-[320px] prose dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-slate-200 space-y-3">
                {activeEntry.content.trim() ? (
                  <ReactMarkdown>{activeEntry.content}</ReactMarkdown>
                ) : (
                  <div className="text-slate-500 italic py-10 text-center">
                    Nothing written yet for this entry. Switch to Write tab to begin.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Editor Footer Status */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#414441] bg-[#191a19] text-[11px] text-slate-400 font-mono">
            <div>
              <span>{wordCount} words</span>
              <span className="mx-2">•</span>
              <span>{charCount} characters</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <Check size={12} className="stroke-[2.5]" />
              <span>Saved locally</span>
            </div>
          </div>
        </div>
      )}

      </div>
  );
};
