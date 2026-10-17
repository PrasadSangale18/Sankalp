import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Clock, Check, Trash2 } from 'lucide-react';

interface TimeSlotEntry {
  text: string;
  category: string;
  isDone: boolean;
}

const HOURS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
];

export const DailyPlannerUtil: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scheduleData, setScheduleData] = useState<Record<string, Record<string, TimeSlotEntry>>>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_daily_schedule');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const currentSlots = scheduleData[selectedDate] || {};

  const saveSlot = (hour: string, text: string, category = 'Deep Work') => {
    const updated = {
      ...scheduleData,
      [selectedDate]: {
        ...(scheduleData[selectedDate] || {}),
        [hour]: {
          text,
          category,
          isDone: scheduleData[selectedDate]?.[hour]?.isDone || false
        }
      }
    };
    setScheduleData(updated);
    localStorage.setItem('sankalp_util_daily_schedule', JSON.stringify(updated));
  };

  const toggleSlotDone = (hour: string) => {
    const existing = scheduleData[selectedDate]?.[hour];
    if (!existing) return;
    const updated = {
      ...scheduleData,
      [selectedDate]: {
        ...(scheduleData[selectedDate] || {}),
        [hour]: {
          ...existing,
          isDone: !existing.isDone
        }
      }
    };
    setScheduleData(updated);
    localStorage.setItem('sankalp_util_daily_schedule', JSON.stringify(updated));
  };

  const clearSlot = (hour: string) => {
    const dateObj = { ...(scheduleData[selectedDate] || {}) };
    delete dateObj[hour];
    const updated = {
      ...scheduleData,
      [selectedDate]: dateObj
    };
    setScheduleData(updated);
    localStorage.setItem('sankalp_util_daily_schedule', JSON.stringify(updated));
  };

  const changeDay = (delta: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + delta);
    setSelectedDate(date.toISOString().slice(0, 10));
  };

  const isToday = selectedDate === new Date().toISOString().slice(0, 10);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Date Header Toolbar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Interactive Daily Planner</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Hour-by-hour time blocking with live active hour tracking</p>
        </div>

        {/* Date Navigator */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeDay(-1)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isToday
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-[#0B0F15] text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Today
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-semibold text-slate-900 dark:text-white outline-none cursor-pointer"
          />

          <button
            type="button"
            onClick={() => changeDay(1)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Hourly Schedule Timeline */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm divide-y divide-slate-100 dark:divide-white/[0.04]">
        {HOURS.map(hour => {
          const hourNum = parseInt(hour.split(':')[0], 10);
          const isCurrentSlot = isToday && currentHour === hourNum;
          const slot = currentSlots[hour];

          return (
            <div
              key={hour}
              className={`py-2.5 px-3 flex items-center gap-3 transition-colors rounded-xl ${
                isCurrentSlot
                  ? 'bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/30'
                  : 'hover:bg-slate-50/60 dark:hover:bg-white/[0.02]'
              }`}
            >
              {/* Hour Label */}
              <div className="w-16 flex items-center gap-1.5 shrink-0">
                <span className={`text-xs font-mono font-bold ${
                  isCurrentSlot ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {hour}
                </span>
                {isCurrentSlot && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse" />
                )}
              </div>

              {/* Checkbox */}
              {slot?.text && (
                <button
                  type="button"
                  onClick={() => toggleSlotDone(hour)}
                  className={`w-5 h-5 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                    slot.isDone
                      ? 'bg-emerald-500 text-white'
                      : 'border border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                  }`}
                >
                  {slot.isDone && <Check size={12} />}
                </button>
              )}

              {/* Slot Input */}
              <input
                type="text"
                defaultValue={slot?.text || ''}
                key={`${selectedDate}-${hour}-${slot?.text || ''}`}
                onBlur={(e) => saveSlot(hour, e.target.value)}
                placeholder="Click to schedule plan, task, or meeting..."
                className={`flex-1 bg-transparent border-0 outline-none text-xs text-slate-900 dark:text-white placeholder:text-slate-400 ${
                  slot?.isDone ? 'line-through text-slate-400 dark:text-slate-500' : ''
                }`}
              />

              {/* Clear button if text exists */}
              {slot?.text && (
                <button
                  type="button"
                  onClick={() => clearSlot(hour)}
                  className="p-1 text-slate-300 hover:text-rose-500 cursor-pointer rounded transition-colors shrink-0"
                  title="Clear slot"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
