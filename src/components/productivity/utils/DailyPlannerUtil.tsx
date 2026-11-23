import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trash2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Check, 
  X,
  Sparkles,
  RefreshCw,
  Boxes
} from 'lucide-react';

export interface CircadianInfo {
  label: string;
  badge: string;
  description: string;
  colorClass: string;
}

export function getCircadianEnergy(hour: number): CircadianInfo {
  if (hour >= 6 && hour < 8) {
    return {
      label: 'Morning Warmup',
      badge: '🌅 Warmup',
      description: 'Gentle warmup, hydration, review priorities',
      colorClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30'
    };
  }
  if (hour >= 8 && hour < 12) {
    return {
      label: 'Prime Time Peak',
      badge: '⚡ Peak Focus',
      description: 'Biological Prime Time: High-cognition deep work',
      colorClass: 'text-[#2E7D5B] dark:text-[#72C68B] bg-[#2E7D5B]/10 border-[#2E7D5B]/30 dark:border-[#39845A]/30'
    };
  }
  if (hour >= 12 && hour < 14) {
    return {
      label: 'Circadian Dip',
      badge: '🍵 Recovery Dip',
      description: 'Post-lunch dip: Routine tasks, break, lunch',
      colorClass: 'text-slate-400 bg-slate-500/10 border-slate-500/30'
    };
  }
  if (hour >= 14 && hour < 17) {
    return {
      label: 'Afternoon Rebound',
      badge: '📈 Rebound',
      description: 'Secondary energy surge: Collaboration & execution',
      colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    };
  }
  return {
    label: 'Evening Shutdown',
    badge: '🌙 Wind-down',
    description: 'Daily shutdown ritual, review & rest',
    colorClass: 'text-[#2E7D5B] dark:text-[#72C68B] bg-[#2E7D5B]/10 border-[#2E7D5B]/20 dark:border-[#39845A]/20'
  };
}

export const DEVOT_SCHEDULE_TEMPLATE: Record<string, string> = {
  '6 AM – 7 AM': '🌅 Morning Intention & Daily Planning Ritual (15m saves 2h scramble)',
  '7 AM – 8 AM': '🏃 Physical Wellness & Nutrition Refuel',
  '8 AM – 9 AM': '⚡ Frog #1: High-Cognitive Critical Path Deep Work (No email)',
  '9 AM – 10 AM': '⚡ Frog #1: Deep Work Deep Flow Phase 2',
  '10 AM – 11 AM': '📬 Asynchronous Comms Batch: Email, Slack & Team Triage',
  '11 AM – 12 PM': '⚙️ High-Impact Execution & Code Review',
  '12 PM – 1 PM': '🍵 Post-Lunch Recovery: Nutrient Refuel & Low-Cognitive Walk',
  '1 PM – 2 PM': '📁 Administrative Batching: Invoicing, Docs & Logistics',
  '2 PM – 3 PM': '📈 Collaborative Alignment & Strategic Stakeholder Check-ins',
  '3 PM – 4 PM': '📈 Feature Sprint & Architecture Execution',
  '4 PM – 5 PM': '🧹 Daily Backlog Grooming & Unfinished Loops Triage',
  '5 PM – 6 PM': '🌙 DEVOT Daily Shutdown Ritual: Log Defects & Review Next Day'
};

export const CHRIS_BAILEY_4_QUARTER_TEMPLATE: Record<string, string> = {
  '6 AM – 7 AM': '🏃 #4 Start With Sweat: Exercise & Cold Hydration (Physical → Mental Prime)',
  '7 AM – 8 AM': '🎯 Q1 Morning Setup: Select #1 Hardest Task (No email, zero distractions)',
  '8 AM – 9 AM': '🐸 #6 Eat That Frog: Unbroken Deep Focus on #1 Critical Task',
  '9 AM – 10 AM': '⚡ #6 Eat That Frog Phase 2: Flow state continuation (Zero notifications)',
  '10 AM – 11 AM': '🛡️ Q1 Checkpoint: Frog complete. 25% of day already secured!',
  '11 AM – 12 PM': '🚀 Q2 Midday Reset: Secondary Priorities & Architecture Deliverables',
  '12 PM – 1 PM': '🍵 Q2 Recovery: Nutritious Lunch & Walk (Recharge Prefrontal Cortex)',
  '1 PM – 2 PM': '📬 #9 Batch & Conquer: Comms Block (Emails, Slack, and Inboxes in one go)',
  '2 PM – 3 PM': '📞 #9 Batch & Conquer: Calls Block (Sync meetings & stakeholder outreach)',
  '3 PM – 4 PM': '📁 #9 Batch & Conquer: Admin Block (Invoicing, Docs, Files & Routine Tasks)',
  '4 PM – 5 PM': '⚙️ Q3 Final Sprint: Deep execution on Core System features',
  '5 PM – 6 PM': '🧹 Q4 Evening Reset: Backlog clearance & unresolved loops triage',
  '6 PM – 7 PM': '📝 #8 Ivy Lee Method: Write strictly 6 Ordered Priorities for tomorrow',
  '7 PM – 8 PM': '🌙 Digital Shutdown: Disconnect devices & protect evening attention capital'
};

export const TOP_PERFORMER_TASK_BATCHING_TEMPLATE: Record<string, string> = {
  '8 AM – 9 AM': '🟣 Focused Work (Batch 4: Product Development & Core Architecture)',
  '9 AM – 10 AM': '🟣 Focused Work (Batch 4: Uninterrupted Deep Work)',
  '10 AM – 11 AM': '🟣 Focused Work (Batch 4: Core Deliverable Sprint)',
  '11 AM – 12 PM': '🟣 Focused Work (Batch 4: Wrap Strategic Feature)',
  '12 PM – 1 PM': '🍵 Break & Recovery: Lunch & Screen-Free Rest',
  '1 PM – 2 PM': '⚪ Batch 3: Face to Face Meetings & Stakeholder Alignment',
  '2 PM – 3 PM': '🌸 Batch 2: Sales Calls & Inbound Email Triage (Tight Deadline)',
  '3 PM – 4 PM': '📁 Batch 1: Administrative Tasks, Invoicing & Documentation',
  '4 PM – 5 PM': '🍑 Planning Time: Daily Shutdown, Review & Tomorrow\'s Ordered List'
};

export interface ThreeThreeThreeCapacity {
  deepWorkHours: number;   // Target 3 hours on one main project
  urgentTasks: number;     // Target 3 shorter urgent tasks
  maintenanceTasks: number;// Target 3 maintenance tasks
  isDeepWorkSufficient: boolean;
  isUrgentBalanced: boolean;
  isMaintenanceBalanced: boolean;
}

export const calculateThreeThreeThreeCapacity = (
  deepWorkHours: number,
  urgentTasksCount: number,
  maintenanceTasksCount: number
): ThreeThreeThreeCapacity => {
  return {
    deepWorkHours,
    urgentTasks: urgentTasksCount,
    maintenanceTasks: maintenanceTasksCount,
    isDeepWorkSufficient: deepWorkHours >= 3,
    isUrgentBalanced: urgentTasksCount <= 3,
    isMaintenanceBalanced: maintenanceTasksCount <= 3
  };
};

export interface MasterTimeBlockBufferEvaluation {
  scheduledMinutes: number;
  bufferMinutes: number;
  totalWorkingMinutes: number;
  bufferPercent: number;
  isBufferSafe: boolean; // buffer >= 20%
  recommendation: string;
}

export const evaluateMasterTimeBlockBuffer = (
  scheduledMinutes: number,
  totalWorkingMinutes: number = 480 // 8 hours standard
): MasterTimeBlockBufferEvaluation => {
  const bufferMinutes = Math.max(0, totalWorkingMinutes - scheduledMinutes);
  const bufferPercent = totalWorkingMinutes > 0 ? Math.round((bufferMinutes / totalWorkingMinutes) * 100) : 0;
  const isBufferSafe = bufferPercent >= 20;

  let recommendation = 'Optimal schedule buffer (≥20%). Leaves adequate margin for interruptions, emergencies, and end-of-day review.';
  if (bufferPercent < 10) {
    recommendation = `Critical schedule compression: Only ${bufferMinutes}m buffer (${bufferPercent}%). Asana & Everhour recommend leaving at least 20% (approx 90–96m) unallocated to prevent burnout and absorb delays.`;
  } else if (!isBufferSafe) {
    recommendation = `Tight buffer (${bufferPercent}%). Consider trimming or deferring lower-priority items to guarantee a 20% safety margin.`;
  }

  return {
    scheduledMinutes,
    bufferMinutes,
    totalWorkingMinutes,
    bufferPercent,
    isBufferSafe,
    recommendation
  };
};

export const LINDSAY_KELLY_333_TEMPLATE: Record<string, string> = {
  '8 AM – 11 AM': '🎯 3-3-3 Component 1: 3 Hours Deep Work on Single Core Project (Unbroken Focus)',
  '11 AM – 12 PM': '⚡ 3-3-3 Component 2: Urgent Short Task #1 (High-Priority Deliverable)',
  '1 PM – 2 PM': '⚡ 3-3-3 Component 2: Urgent Short Task #2 (Stakeholder Unblocker)',
  '2 PM – 3 PM': '⚡ 3-3-3 Component 2: Urgent Short Task #3 (Immediate Milestone Check)',
  '3 PM – 4 PM': '🧹 3-3-3 Component 3: Maintenance Activity #1 (Inbox & Comms Clearance)',
  '4 PM – 4:30 PM': '📁 3-3-3 Component 3: Maintenance Activity #2 (Docs, Invoicing & Filing)',
  '4:30 PM – 5 PM': '🌙 3-3-3 Component 3: Maintenance Activity #3 (Shutdown & Tomorrow Planning)'
};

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

  const handleLoadDevotTemplate = () => {
    const dayObj = { ...(scheduleData[selectedDate] || {}), ...DEVOT_SCHEDULE_TEMPLATE };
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

  const handleLoad4QuarterTemplate = () => {
    const dayObj = { ...(scheduleData[selectedDate] || {}), ...CHRIS_BAILEY_4_QUARTER_TEMPLATE };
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

  const handleLoadTopPerformerBatching = () => {
    const dayObj = { ...(scheduleData[selectedDate] || {}), ...TOP_PERFORMER_TASK_BATCHING_TEMPLATE };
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
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Daily Planner
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 dark:border-[#39845A]/20">
                  Tool #4 • Chronobiology
                </span>
              </div>
            </div>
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
              <Bookmark size={18} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[#2E7D5B] dark:text-[#72C68B]' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[#2E7D5B] dark:text-[#72C68B]' : ''} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
          Plan your day with hourly time blocks from 6 AM to 11 PM mapped to your Circadian Biological Prime Time (BPT). 15 minutes of proactive planning saves 2 hours of reactive firefighting.
        </p>
      </div>

      {/* DATE NAVIGATION ROW */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => changeDay(-1)}
          className="p-2 rounded-lg border border-[#414441] bg-[#141A22] hover:bg-[#1E2631] text-[#2E7D5B] dark:text-[#72C68B] transition-colors cursor-pointer flex items-center justify-center shadow-xs"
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
            className="p-2 rounded-lg border border-[#414441] bg-[#141A22] hover:bg-[#1E2631] text-[#2E7D5B] dark:text-[#72C68B] transition-colors cursor-pointer flex items-center justify-center shadow-xs"
            title="Next day"
          >
            <span className="font-bold text-xs leading-none">▶</span>
          </button>
        </div>
      </div>

      {/* 3 METRIC STAT CARDS */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-[#2E7D5B] dark:text-[#72C68B] font-mono">{scheduledCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Scheduled
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-cyan-400 font-mono">{freeCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Free
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-emerald-400 font-mono">{filledPercentage}%</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Filled
          </div>
        </div>
      </div>

      {/* 4-QUARTER COMEBACK CADENCE & BATCHING (Chris Bailey Hacks #9 & #10) */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-amber-500/10 border border-emerald-500/20 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RefreshCw size={15} className="text-[#2E7D5B] dark:text-[#72C68B]" />
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              The 4-Quarter Comeback & Task Batching
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] font-mono font-bold">
              Hacks #9 & #10
            </span>
          </div>
          <div className="text-[11px] text-slate-400 italic">
            "Bad morning? Don't throw away the entire day. Reset at the next quarter."
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Q1 */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            currentHour >= 6 && currentHour < 11 
              ? 'bg-[#2E7D5B]/15 border-[#2E7D5B] shadow-xs' 
              : currentHour >= 11 
                ? 'bg-slate-800/40 border-slate-700/60 opacity-70' 
                : 'bg-[#141A22] border-[#414441]'
          }`}>
            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
              <span className="text-emerald-400">Q1 Morning</span>
              <span className="text-slate-400">06:00 – 11:00</span>
            </div>
            <div className="text-xs font-bold text-slate-200 mt-1">Sweat & Frog #1</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Physical prime + Deepest single task</div>
          </div>

          {/* Q2 */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            currentHour >= 11 && currentHour < 14 
              ? 'bg-sky-500/15 border-sky-500 shadow-xs' 
              : currentHour >= 14 
                ? 'bg-slate-800/40 border-slate-700/60 opacity-70' 
                : 'bg-[#141A22] border-[#414441]'
          }`}>
            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
              <span className="text-sky-400">Q2 Midday</span>
              <span className="text-slate-400">11:00 – 14:00</span>
            </div>
            <div className="text-xs font-bold text-slate-200 mt-1">High-Impact & Reset</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Core execution + Clean mental reboot</div>
          </div>

          {/* Q3 */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            currentHour >= 14 && currentHour < 18 
              ? 'bg-amber-500/15 border-amber-500 shadow-xs' 
              : currentHour >= 18 
                ? 'bg-slate-800/40 border-slate-700/60 opacity-70' 
                : 'bg-[#141A22] border-[#414441]'
          }`}>
            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
              <span className="text-amber-400">Q3 Afternoon</span>
              <span className="text-slate-400">14:00 – 18:00</span>
            </div>
            <div className="text-xs font-bold text-slate-200 mt-1 flex items-center gap-1">
              <Boxes size={12} className="text-amber-400" />
              <span>Batch & Conquer</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Emails, Calls, Admin in focused blocks</div>
          </div>

          {/* Q4 */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            currentHour >= 18 && currentHour < 22 
              ? 'bg-purple-500/15 border-purple-500 shadow-xs' 
              : 'bg-[#141A22] border-[#414441]'
          }`}>
            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
              <span className="text-purple-400">Q4 Evening</span>
              <span className="text-slate-400">18:00 – 22:00</span>
            </div>
            <div className="text-xs font-bold text-slate-200 mt-1">Ivy Lee Shutdown</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Order 6 tasks for tomorrow + unwind</div>
          </div>
        </div>
      </div>

      {/* SCHEDULE TABLE */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-200">Schedule & Circadian Curve</h2>
            <div className="flex items-center gap-1 text-xs text-emerald-400 font-sans">
              <Check size={13} className="stroke-[2.5]" />
              <span>Saved</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadTopPerformerBatching}
              className="px-2.5 py-1 rounded-md border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Load Top Performer 4-Batch Schedule (Product Dev, Meetings, Sales/Emails, Admin)"
            >
              <Sparkles size={13} className="text-purple-400" />
              <span>Top Performer Batching</span>
            </button>
            <button
              type="button"
              onClick={handleLoad4QuarterTemplate}
              className="px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Load Chris Bailey's 4-Quarter Comeback + Batch & Conquer Schedule"
            >
              <RefreshCw size={13} className="text-emerald-400" />
              <span>Load 4-Quarter & Batching Plan</span>
            </button>
            <button
              type="button"
              onClick={handleLoadDevotTemplate}
              className="px-2.5 py-1 rounded-md border border-[#2E7D5B]/40 dark:border-[#39845A]/40 bg-[#2E7D5B]/10 hover:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Auto-load chronobiology time-blocked day based on DEVOT / Iva P. research"
            >
              <Sparkles size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>DEVOT Schedule</span>
            </button>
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
        </div>

        <div className="border border-[#414441] rounded-xl overflow-hidden bg-[#141A22]">
          <div className="grid grid-cols-12 px-4 py-2 border-b border-[#414441] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="col-span-5 sm:col-span-4">Time & Chronobiology</span>
            <span className="col-span-7 sm:col-span-8">Activity</span>
          </div>

          <div className="divide-y divide-[#414441]/60">
            {SLOTS.map((slot) => {
              const activity = currentSlots[slot.label] || '';
              const isEditing = editingSlot === slot.label;
              const isCurrentHour = isToday && currentHour === slot.startHour;
              const isPastHour = isToday && currentHour > slot.startHour;
              const circadian = getCircadianEnergy(slot.startHour);

              return (
                <div 
                  key={slot.label} 
                  className={`grid grid-cols-12 px-4 py-2.5 text-xs text-slate-200 font-sans items-center transition-all group ${
                    isCurrentHour 
                      ? 'bg-[#2E7D5B]/10 border-l-4 border-l-[#2E7D5B] dark:border-l-[#4CAF50] font-semibold' 
                      : isPastHour 
                        ? 'opacity-60 text-slate-500 hover:opacity-100 hover:bg-[#2a2b2a]/50' 
                        : 'hover:bg-[#2a2b2a]/50'
                  }`}
                >
                  <div className="col-span-5 sm:col-span-4 flex flex-col sm:flex-row sm:items-center gap-1.5 select-none pr-2">
                    <span className={`font-medium ${
                      isCurrentHour ? 'text-[#2E7D5B] dark:text-[#72C68B] font-bold' : isPastHour ? 'text-slate-500' : 'text-slate-300'
                    }`}>
                      {slot.label}
                    </span>
                    <span 
                      title={circadian.description}
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono border w-fit leading-tight ${circadian.colorClass}`}
                    >
                      {circadian.badge}
                    </span>
                  </div>

                  <div className="col-span-7 sm:col-span-8 flex items-center justify-between gap-2">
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
                        className="flex-1 bg-[#1A222D] px-2.5 py-1 rounded border border-[#2E7D5B] dark:border-[#39845A] outline-none text-xs text-white"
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
