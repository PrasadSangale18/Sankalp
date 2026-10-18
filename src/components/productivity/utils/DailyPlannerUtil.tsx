import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trash2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Check, 
  X 
} from 'lucide-react';

interface SlotDefinition {
  label: string;
  startHour: number; // 24-hr format (6 to 22)
}

const SLOTS: SlotDefinition[] = [
  { label: '6 AM – 7 AM', startHour: 6 },
  { label: '7 AM – 8 AM', startHour: 7 },
  { label: '8 AM – 9 AM', startHour: 8 },
  { label: '9 AM – 10 AM', startHour: 9 },
  { label: '10 AM – 11 AM', startHour: 10 },
  { label: '11 AM – 12 PM', startHour: 11 },
  { label: '12 PM – 1 PM', startHour: 12 },
  { label: '1 PM – 2 PM', startHour: 13 },
  { label: '2 PM – 3 PM', startHour: 14 },
  { label: '3 PM – 4 PM', startHour: 15 },
  { label: '4 PM – 5 PM', startHour: 16 },
  { label: '5 PM – 6 PM', startHour: 17 },
  { label: '6 PM – 7 PM', startHour: 18 },
  { label: '7 PM – 8 PM', startHour: 19 },
  { label: '8 PM – 9 PM', startHour: 20 },
  { label: '9 PM – 10 PM', startHour: 21 },
  { label: '10 PM – 11 PM', startHour: 22 }
];

export const DailyPlannerUtil: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scheduleData, setScheduleData] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_daily_schedule');
      if (saved) {
        const parsed = JSON.parse(saved);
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
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  // Keep live current hour updated every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const currentSlots = scheduleData[selectedDate] || {};

  const saveSlotActivity = (slotLabel: string, text: string) => {
    const dayObj = { ...(scheduleData[selectedDate] || {}) };
    if (text.trim()) {
      dayObj[slotLabel] = text.trim();
    } else {
      delete dayObj[slotLabel];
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

  const weekdayShort = useMemo(() => {
    try {
      const [y, m, d] = selectedDate.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return dt.toLocaleDateString(undefined, { weekday: 'short' });
    } catch {
      return 'Day';
    }
  }, [selectedDate]);

  // Statistics
  const scheduledCount = useMemo(() => {
    return Object.values(currentSlots).filter(Boolean).length;
  }, [currentSlots]);

  const freeCount = SLOTS.length - scheduledCount;
  const filledPercentage = Math.round((scheduledCount / SLOTS.length) * 100);

  const startEdit = (slotLabel: string) => {
    setEditingSlot(slotLabel);
    setEditValue(currentSlots[slotLabel] || '');
  };

  const saveEdit = (slotLabel: string) => {
    saveSlotActivity(slotLabel, editValue);
    setEditingSlot(null);
  };


  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Calendar Icon Badge with Day */}
            <div className="w-10 h-10 rounded-xl bg-[#141A22] border border-[#414441] flex flex-col items-center justify-center shrink-0 shadow-sm overflow-hidden select-none">
              <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                {weekdayShort}
              </span>
              <div className="w-5 h-0.5 bg-slate-600 rounded-full my-0.5" />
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
          className="p-2 rounded-lg border border-[#414441] bg-[#141A22] hover:bg-[#1E2631] text-blue-400 transition-colors cursor-pointer flex items-center justify-center shadow-xs"
          title="Previous day"
        >
          <span className="font-bold text-xs leading-none">◀</span>
        </button>

        <div className="text-sm font-semibold text-slate-200 font-sans">
          {formattedDateTitle}
        </div>

        <div className="flex items-center gap-2">
          {!isToday && (
            <button
              type="button"
              onClick={setToday}
              className="px-3 py-1.5 rounded-lg border border-[#414441] bg-[#141A22] hover:bg-[#1E2631] text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Today
            </button>
          )}
          <button
            type="button"
            onClick={() => changeDay(1)}
            className="p-2 rounded-lg border border-[#414441] bg-[#141A22] hover:bg-[#1E2631] text-blue-400 transition-colors cursor-pointer flex items-center justify-center shadow-xs"
            title="Next day"
          >
            <span className="font-bold text-xs leading-none">▶</span>
          </button>
        </div>
      </div>

      {/* 3 METRIC STAT CARDS */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{scheduledCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Scheduled
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{freeCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Free
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{filledPercentage}%</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Filled
          </div>
        </div>
      </div>

      {/* SCHEDULE TABLE */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-200">Schedule</h2>
            <div className="flex items-center gap-1 text-xs text-emerald-400 font-sans">
              <Check size={13} className="stroke-[2.5]" />
              <span>Saved</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClearDay}
            disabled={scheduledCount === 0}
            className="px-2.5 py-1 rounded-md border border-[#414441] hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Clear Day</span>
          </button>
        </div>

        <div className="border border-[#414441] rounded-xl overflow-hidden bg-[#141A22]">
          <div className="grid grid-cols-12 px-4 py-2 border-b border-[#414441] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="col-span-4 sm:col-span-3">Time</span>
            <span className="col-span-8 sm:col-span-9">Activity</span>
          </div>

          <div className="divide-y divide-[#414441]/60">
            {SLOTS.map((slot) => {
              const activity = currentSlots[slot.label] || '';
              const isEditing = editingSlot === slot.label;
              const isCurrentHour = isToday && currentHour === slot.startHour;
              const isPastHour = isToday && currentHour > slot.startHour;

              return (
                <div 
                  key={slot.label} 
                  className={`grid grid-cols-12 px-4 py-2.5 text-xs text-slate-200 font-sans items-center transition-all group ${
                    isCurrentHour 
                      ? 'bg-blue-500/10 border-l-4 border-l-blue-500 font-semibold' 
                      : isPastHour 
                        ? 'opacity-60 text-slate-500 hover:opacity-100 hover:bg-[#2a2b2a]/50' 
                        : 'hover:bg-[#2a2b2a]/50'
                  }`}
                >
                  <span className={`col-span-4 sm:col-span-3 font-medium select-none ${
                    isCurrentHour ? 'text-blue-400 font-bold' : isPastHour ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    {slot.label}
                  </span>

                  <div className="col-span-8 sm:col-span-9 flex items-center justify-between gap-2">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={() => saveEdit(slot.label)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(slot.label);
                          if (e.key === 'Escape') setEditingSlot(null);
                        }}
                        placeholder="Type task or activity..."
                        autoFocus
                        className="flex-1 bg-[#1A222D] px-2.5 py-1 rounded border border-indigo-500 outline-none text-xs text-white"
                      />
                    ) : (
                      <div
                        onClick={() => startEdit(slot.label)}
                        className={`flex-1 cursor-pointer py-0.5 truncate ${
                          activity 
                            ? (isCurrentHour ? 'text-white font-medium' : isPastHour ? 'text-slate-400' : 'text-slate-100 font-medium')
                            : 'text-slate-600'
                        }`}
                        title="Click to edit activity"
                      >
                        {activity || '—'}
                      </div>
                    )}

                    {/* Clear individual slot button */}
                    {activity && !isEditing && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          saveSlotActivity(slot.label, '');
                        }}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 opacity-60 group-hover:opacity-100 transition-all cursor-pointer"
                        title="Clear this slot"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      </div>
  );
};
