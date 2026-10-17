import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  Trash2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Info, 
  Code2, 
  Check 
} from 'lucide-react';

const SLOTS = [
  '6 AM – 7 AM',
  '7 AM – 8 AM',
  '8 AM – 9 AM',
  '9 AM – 10 AM',
  '10 AM – 11 AM',
  '11 AM – 12 PM',
  '12 PM – 1 PM',
  '1 PM – 2 PM',
  '2 PM – 3 PM',
  '3 PM – 4 PM',
  '4 PM – 5 PM',
  '5 PM – 6 PM',
  '6 PM – 7 PM',
  '7 PM – 8 PM',
  '8 PM – 9 PM',
  '9 PM – 10 PM',
  '10 PM – 11 PM'
];

export const DailyPlannerUtil: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scheduleData, setScheduleData] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_daily_schedule');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Normalize any old format
        const normalized: Record<string, Record<string, string>> = {};
        Object.entries(parsed).forEach(([dt, val]: [string, any]) => {
          normalized[dt] = {};
          if (typeof val === 'object' && val !== null) {
            Object.entries(val).forEach(([slot, item]: [string, any]) => {
              normalized[dt][slot] = typeof item === 'string' ? item : item?.text || '';
            });
          }
        });
        return normalized;
      }
      return {};
    } catch {
      return {};
    }
  });

  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const currentSlots = scheduleData[selectedDate] || {};

  const saveSlotActivity = (slot: string, text: string) => {
    const dayObj = { ...(scheduleData[selectedDate] || {}) };
    if (text.trim()) {
      dayObj[slot] = text.trim();
    } else {
      delete dayObj[slot];
    }
    const updated = {
      ...scheduleData,
      [selectedDate]: dayObj
    };
    setScheduleData(updated);
    try {
      localStorage.setItem('sankalp_util_daily_schedule', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearDay = () => {
    if (Object.keys(currentSlots).length === 0) return;
    if (window.confirm('Clear all scheduled activities for this day?')) {
      const updated = { ...scheduleData };
      delete updated[selectedDate];
      setScheduleData(updated);
      try {
        localStorage.setItem('sankalp_util_daily_schedule', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    }
  };

  const changeDay = (delta: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + delta);
    setSelectedDate(date.toISOString().slice(0, 10));
  };

  const setToday = () => {
    setSelectedDate(new Date().toISOString().slice(0, 10));
  };

  const isToday = selectedDate === new Date().toISOString().slice(0, 10);

  const formattedDateTitle = useMemo(() => {
    try {
      const [y, m, d] = selectedDate.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const str = dt.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
      return isToday ? `${str} (Today)` : str;
    } catch {
      return selectedDate;
    }
  }, [selectedDate, isToday]);

  // Statistics
  const scheduledCount = useMemo(() => {
    return Object.values(currentSlots).filter(Boolean).length;
  }, [currentSlots]);

  const freeCount = SLOTS.length - scheduledCount;
  const filledPercentage = Math.round((scheduledCount / SLOTS.length) * 100);

  const startEdit = (slot: string) => {
    setEditingSlot(slot);
    setEditValue(currentSlots[slot] || '');
  };

  const saveEdit = (slot: string) => {
    saveSlotActivity(slot, editValue);
    setEditingSlot(null);
  };

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://daily-planner.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Daily Planner"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2500);
  };

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <CalendarIcon className="w-6 h-6 text-slate-200" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Daily Planner
            </h1>
          </div>

          <div className="flex items-center gap-3 text-slate-400">
            <button 
              type="button" 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Split view"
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
              <Bookmark size={18} className={isBookmarked ? 'fill-indigo-500 text-indigo-500' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-amber-400 text-amber-400' : ''} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
          Plan your day with hourly time blocks from 6 AM to 11 PM. Click any slot to type your task, navigate between dates, and track how much of your day is scheduled. All data is saved in your browser.
        </p>
      </div>

      {/* DATE NAVIGATION ROW */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => changeDay(-1)}
          className="p-1.5 rounded-md border border-[#2D3748] hover:bg-[#1E2631] text-blue-400 transition-colors cursor-pointer"
          title="Previous day"
        >
          <span className="font-bold">◀</span>
        </button>

        <div className="text-sm font-semibold text-slate-200">
          {formattedDateTitle}
        </div>

        <div className="flex items-center gap-2">
          {!isToday && (
            <button
              type="button"
              onClick={setToday}
              className="px-2.5 py-1 rounded-md border border-[#2D3748] hover:bg-[#1E2631] text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Today
            </button>
          )}
          <button
            type="button"
            onClick={() => changeDay(1)}
            className="p-1.5 rounded-md border border-[#2D3748] hover:bg-[#1E2631] text-blue-400 transition-colors cursor-pointer"
            title="Next day"
          >
            <span className="font-bold">▶</span>
          </button>
        </div>
      </div>

      {/* 3 METRIC STAT CARDS */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{scheduledCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Scheduled
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{freeCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Free
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{filledPercentage}%</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Filled
          </div>
        </div>
      </div>

      {/* SCHEDULE TABLE */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Schedule</h2>
          <button
            type="button"
            onClick={handleClearDay}
            disabled={scheduledCount === 0}
            className="px-2.5 py-1 rounded-md border border-[#2D3748] hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Clear Day</span>
          </button>
        </div>

        <div className="border border-[#232B36] rounded-xl overflow-hidden bg-[#141A22]">
          <div className="grid grid-cols-12 px-4 py-2 border-b border-[#232B36] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="col-span-4 sm:col-span-3">Time</span>
            <span className="col-span-8 sm:col-span-9">Activity</span>
          </div>

          <div className="divide-y divide-[#232B36]/60">
            {SLOTS.map((slot) => {
              const activity = currentSlots[slot] || '';
              const isEditing = editingSlot === slot;

              return (
                <div key={slot} className="grid grid-cols-12 px-4 py-2.5 text-xs text-slate-200 font-sans items-center hover:bg-[#182029]/50 transition-colors">
                  <span className="col-span-4 sm:col-span-3 font-medium text-slate-400 text-center sm:text-left select-none">
                    {slot}
                  </span>

                  <div className="col-span-8 sm:col-span-9">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={() => saveEdit(slot)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(slot);
                          if (e.key === 'Escape') setEditingSlot(null);
                        }}
                        placeholder="Type task or activity..."
                        autoFocus
                        className="w-full bg-[#1A222D] px-2.5 py-1 rounded border border-indigo-500 outline-none text-xs text-white"
                      />
                    ) : (
                      <div
                        onClick={() => startEdit(slot)}
                        className={`cursor-pointer py-0.5 truncate ${activity ? 'text-slate-100 font-medium' : 'text-slate-600'}`}
                        title="Click to edit activity"
                      >
                        {activity || '—'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#232B36] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Daily Planner helps you time-block your day from 6 AM to 11 PM. Click any row to add or edit tasks. All changes persist automatically in <strong className="text-slate-200">localStorage</strong>.
        </p>

        {/* Embed This Util */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
            <Code2 className="w-4 h-4 text-slate-400" />
            <span>Embed This Util</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            You can embed this util on your own site as a widget. Adding <code className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400 font-mono text-xs">?embed=1</code> to the URL loads a compact version with just the tool itself; no header, menu, or documentation. Paste this snippet into your HTML:
          </p>
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#232B36] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://daily-planner.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Daily Planner"&gt;&lt;/iframe&gt;
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopySnippet}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              {copiedSnippet ? (
                <>
                  <Check size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied snippet</span>
                </>
              ) : (
                <span>Copy snippet</span>
              )}
            </button>
            <span className="text-xs text-slate-500">Adjust the height to taste.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
