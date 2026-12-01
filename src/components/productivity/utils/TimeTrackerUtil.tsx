import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
  Play, 
  Square, 
  Download, 
  Trash2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  X 
} from 'lucide-react';

export interface TimeLog {
  id: string;
  project: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
}

export interface EverhourTaskConsumptionReport {
  aTaskHours: number;
  bTaskHours: number;
  cTaskHours: number;
  totalHours: number;
  cToARatio: number;
  isStealthConsumptionDetected: boolean;
  recommendation: string;
}

export const evaluateEverhourTaskConsumption = (
  aTaskHours: number,
  bTaskHours: number,
  cTaskHours: number
): EverhourTaskConsumptionReport => {
  const totalHours = Math.round((aTaskHours + bTaskHours + cTaskHours) * 10) / 10;
  const cToARatio = aTaskHours > 0 ? Math.round((cTaskHours / aTaskHours) * 100) / 100 : cTaskHours > 0 ? 999 : 0;
  const isStealthConsumptionDetected = cToARatio >= 1.0 && cTaskHours > 0;

  let recommendation = 'Healthy time distribution: High-impact A-tasks receive dominant focus.';
  if (isStealthConsumptionDetected) {
    recommendation = `Stealth Consumption Alert: C-tasks (${cTaskHours}h) consume equal or greater time than A-tasks (${aTaskHours}h). Everhour case studies mandate delegating or eliminating minor edits to protect strategic delivery.`;
  } else if (cToARatio >= 0.5) {
    recommendation = `Elevated administrative drag: C-tasks consume ${(cToARatio * 100).toFixed(0)}% of A-task hours. Review minor activities for batching or outsourcing.`;
  }

  return {
    aTaskHours,
    bTaskHours,
    cTaskHours,
    totalHours,
    cToARatio,
    isStealthConsumptionDetected,
    recommendation
  };
};

export interface EverhourBudgetEvaluation {
  allocatedHours: number;
  loggedHours: number;
  utilizationPercent: number;
  status: 'safe' | 'warning' | 'over_budget';
  recommendation: string;
}

export const evaluateEverhourBudget = (
  allocatedHours: number,
  loggedHours: number
): EverhourBudgetEvaluation => {
  const utilizationPercent = allocatedHours > 0 ? Math.round((loggedHours / allocatedHours) * 100) : 0;
  let status: 'safe' | 'warning' | 'over_budget' = 'safe';
  let recommendation = `Budget on track (${utilizationPercent}% utilized).`;

  if (utilizationPercent >= 100) {
    status = 'over_budget';
    recommendation = `Over-budget alert (${utilizationPercent}%): Logged hours exceed allocated budget by ${Math.round((loggedHours - allocatedHours) * 10) / 10}h. Freeze non-essential scope or renegotiate project terms.`;
  } else if (utilizationPercent >= 80) {
    status = 'warning';
    recommendation = `Approaching budget cap (${utilizationPercent}% utilized): Everhour threshold alert triggered. Triage remaining tasks ruthlessly to prevent uncompensated overdelivery.`;
  }

  return {
    allocatedHours,
    loggedHours,
    utilizationPercent,
    status,
    recommendation
  };
};

const STORAGE_KEY = 'sankalp_util_time_tracker_logs';
const RUNNING_TIMER_KEY = 'sankalp_util_running_timer';

export const TimeTrackerUtil: React.FC = () => {

  const [restoredRunState] = useState<{
    isRunning: boolean;
    elapsedSeconds: number;
    startTime: number | null;
    projectName: string;
  }>(() => {
    try {
      const savedRunState = localStorage.getItem(RUNNING_TIMER_KEY);
      if (savedRunState) {
        const parsed = JSON.parse(savedRunState);
        if (parsed.isRunning && parsed.startTime) {
          const elapsed = Math.floor((Date.now() - parsed.startTime) / 1000);
          return {
            isRunning: true,
            elapsedSeconds: Math.max(0, elapsed),
            startTime: parsed.startTime,
            projectName: parsed.projectName || ''
          };
        }
      }
    } catch (err) {
      console.error('Failed to restore running timer', err);
    }
    return { isRunning: false, elapsedSeconds: 0, startTime: null, projectName: '' };
  });

  const [projectName, setProjectName] = useState(restoredRunState.projectName);
  const [isRunning, setIsRunning] = useState(restoredRunState.isRunning);
  const [elapsedSeconds, setElapsedSeconds] = useState(restoredRunState.elapsedSeconds);
  const [startTime, setStartTime] = useState<number | null>(restoredRunState.startTime);

  const [logs, setLogs] = useState<TimeLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Interval timer tick
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning]);

  const saveLogs = (newLogs: TimeLog[]) => {
    setLogs(newLogs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newLogs));
    } catch (e) {
      console.error('Failed to save time logs', e);
    }
  };

  const handleStart = () => {
    const proj = projectName.trim() || 'General';
    const now = Date.now();
    setStartTime(now);
    setElapsedSeconds(0);
    setIsRunning(true);
    try {
      localStorage.setItem(RUNNING_TIMER_KEY, JSON.stringify({
        isRunning: true,
        startTime: now,
        projectName: proj
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const handleStop = () => {
    const now = Date.now();
    const duration = elapsedSeconds;
    const proj = projectName.trim() || 'General';

    if (duration >= 1) {
      const newLog: TimeLog = {
        id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
        project: proj,
        startTime: startTime || now - duration * 1000,
        endTime: now,
        durationSeconds: duration
      };
      saveLogs([newLog, ...logs]);
    }

    setIsRunning(false);
    setElapsedSeconds(0);
    setStartTime(null);
    try {
      localStorage.removeItem(RUNNING_TIMER_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteEntry = (id: string) => {
    saveLogs(logs.filter(l => l.id !== id));
  };

  const handleClearAll = () => {
    saveLogs([]);
    setShowClearConfirm(false);
  };

  const handleExportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Project', 'Start Time', 'End Time', 'Duration (Seconds)', 'Duration'];
    const rows = logs.map(l => [
      `"${l.project.replace(/"/g, '""')}"`,
      `"${new Date(l.startTime).toLocaleString()}"`,
      `"${new Date(l.endTime).toLocaleString()}"`,
      l.durationSeconds,
      `"${formatDuration(l.durationSeconds)}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `time_tracker_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Duration formatting: e.g. "0m", "45m", "1h 15m"
  const formatDuration = (secs: number) => {
    if (!secs || secs <= 0) return '0m';
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const remSecs = secs % 60;

    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    if (mins > 0) {
      return `${mins}m`;
    }
    if (remSecs > 0) {
      return `${remSecs}s`;
    }
    return '0m';
  };

  const formatLiveClock = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Helper to check if a timestamp is today
  const isToday = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Today's logs
  const todayLogs = useMemo(() => {
    return logs.filter(l => isToday(l.startTime));
  }, [logs]);

  // Unique list of previous project names for autocomplete
  const previousProjects = useMemo(() => {
    const set = new Set<string>();
    logs.forEach(l => {
      if (l.project && l.project.trim()) {
        set.add(l.project.trim());
      }
    });
    return Array.from(set);
  }, [logs]);

  // Metrics
  const entriesToday = todayLogs.length;
  const totalTodaySeconds = useMemo(() => {
    return todayLogs.reduce((acc, curr) => acc + curr.durationSeconds, 0);
  }, [todayLogs]);

  const projectsCount = useMemo(() => {
    const set = new Set(todayLogs.map(l => l.project.toLowerCase()));
    return set.size;
  }, [todayLogs]);

  const longestEntrySeconds = useMemo(() => {
    if (todayLogs.length === 0) return 0;
    return Math.max(...todayLogs.map(l => l.durationSeconds));
  }, [todayLogs]);

  // Project Totals (aggregated over today or all logs)
  const projectTotals = useMemo(() => {
    const map: Record<string, number> = {};
    let grandTotal = 0;
    todayLogs.forEach(l => {
      map[l.project] = (map[l.project] || 0) + l.durationSeconds;
      grandTotal += l.durationSeconds;
    });

    return Object.entries(map).map(([project, seconds]) => {
      const percentage = grandTotal > 0 ? (seconds / grandTotal) * 100 : 0;
      return {
        project,
        seconds,
        percentage: Math.round(percentage),
        shareText: `${Math.round(percentage)}%`
      };
    }).sort((a, b) => b.seconds - a.seconds);
  }, [todayLogs]);


  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''
    }`}>
      {/* HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Clock className="w-7 h-7 text-slate-200" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Time Tracker
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Track time across projects with a start/stop timer. View live elapsed time, review daily logs, and see totals per project. All data is stored locally in your browser.
            </p>
          </div>

          {/* Action icon buttons */}
          <div className="flex items-center gap-1 shrink-0 self-start sm:self-auto text-slate-400">
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title="Split View"
            >
              <Columns2 size={16} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isBookmarked ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'
              }`}
              title="Bookmark"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isStarred ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'
              }`}
              title="Star"
            >
              <Star size={16} className={isStarred ? 'fill-current' : ''} />
            </button>
          </div>
        </div>

      {/* PROJECT INPUT & START/STOP CONTROLS */}
      <div className="space-y-1.5">
        <label className="text-xs sm:text-sm text-slate-300 font-medium">Project</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            list="previous-projects-list"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            disabled={isRunning}
            placeholder="e.g. Client Work, Study, Side Project..."
            className="flex-1 bg-[#141A22] border border-[#414441] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors disabled:opacity-80"
          />
          <datalist id="previous-projects-list">
            {previousProjects.map((p, idx) => (
              <option key={idx} value={p} />
            ))}
          </datalist>

          {/* Live timer badge if running */}
          {isRunning && (
            <div className="px-3 py-2 rounded-lg bg-[#141A22] border border-[var(--accent-primary)]/40 font-mono text-xs sm:text-sm font-semibold text-[var(--accent-ink)] shrink-0">
              {formatLiveClock(elapsedSeconds)}
            </div>
          )}

          {!isRunning ? (
            <button
              type="button"
              onClick={handleStart}
              className="px-4 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] text-slate-100 font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <Play size={13} className="fill-current" />
              <span>Start</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStop}
              className="px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <Square size={13} className="fill-current" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 STAT METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Entries Today */}
        <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl font-bold text-[var(--accent-ink)] font-sans tracking-tight">
            {entriesToday}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            ENTRIES TODAY
          </div>
        </div>

        {/* Total Today */}
        <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl font-bold text-[var(--accent-ink)] font-sans tracking-tight">
            {formatDuration(totalTodaySeconds)}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            TOTAL TODAY
          </div>
        </div>

        {/* Projects */}
        <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl font-bold text-[var(--accent-ink)] font-sans tracking-tight">
            {projectsCount}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            PROJECTS
          </div>
        </div>

        {/* Longest Entry */}
        <div className="p-4 rounded-xl bg-[#181F19] border border-[#303B30] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl font-bold text-[var(--accent-ink)] font-sans tracking-tight">
            {formatDuration(longestEntrySeconds)}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            LONGEST ENTRY
          </div>
        </div>
      </div>

      {/* PROJECT TOTALS SECTION */}
      <div className="space-y-3 pt-1">
        <h2 className="text-base font-semibold text-slate-200">Project Totals</h2>
        <div className="w-full">
          {/* Table Headers */}
          <div className="grid grid-cols-12 py-2 border-b border-[#414441] text-xs font-semibold text-slate-400">
            <span className="col-span-5 sm:col-span-6">Project</span>
            <span className="col-span-3 sm:col-span-3">Time</span>
            <span className="col-span-4 sm:col-span-3 text-right">Share</span>
          </div>

          {projectTotals.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 select-none">
              No project data yet.
            </div>
          ) : (
            <div className="divide-y divide-[#414441]/60">
              {projectTotals.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 py-3 text-xs sm:text-sm text-slate-200 items-center">
                  <span className="col-span-5 sm:col-span-6 font-medium text-slate-100 truncate pr-2">
                    {item.project}
                  </span>
                  <span className="col-span-3 sm:col-span-3 font-mono text-slate-300">
                    {formatDuration(item.seconds)}
                  </span>
                  <div className="col-span-4 sm:col-span-3 flex items-center justify-end gap-2.5">
                    <div className="hidden sm:block w-20 bg-[#1E2530] h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#2E7D5B] dark:bg-[#72C68B] h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(5, item.percentage))}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-slate-400 text-right w-10">
                      {item.shareText}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* DAILY LOG SECTION */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-200">Daily Log</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={logs.length === 0}
              className="px-2.5 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] disabled:opacity-40 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download size={13} />
              <span>Export</span>
            </button>

            {showClearConfirm ? (
              <div className="flex items-center gap-1 bg-[#2a2b2a] p-0.5 rounded-lg border border-rose-500/50">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer transition-colors"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-[11px] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                disabled={logs.length === 0}
                className="px-2.5 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 disabled:opacity-40 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <div className="w-full">
          {/* Table Headers */}
          <div className="grid grid-cols-12 py-2 border-b border-[#414441] text-xs font-semibold text-slate-400">
            <span className="col-span-4 sm:col-span-5">Project</span>
            <span className="col-span-3 sm:col-span-2">Start</span>
            <span className="col-span-3 sm:col-span-2">End</span>
            <span className="col-span-2 sm:col-span-2 text-right">Duration</span>
            <span className="hidden sm:block sm:col-span-1 text-right"></span>
          </div>

          {logs.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 select-none">
              No entries yet. Start a timer to begin tracking.
            </div>
          ) : (
            <div className="divide-y divide-[#414441]/60 max-h-80 overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="grid grid-cols-12 py-2.5 text-xs sm:text-sm text-slate-200 items-center hover:bg-[#141A22]/40 rounded-md px-1 transition-colors group">
                  <span className="col-span-4 sm:col-span-5 font-medium text-slate-100 truncate pr-2">
                    {log.project}
                  </span>
                  <span className="col-span-3 sm:col-span-2 font-mono text-xs text-slate-400">
                    {new Date(log.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="col-span-3 sm:col-span-2 font-mono text-xs text-slate-400">
                    {new Date(log.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="col-span-2 sm:col-span-2 text-right font-mono text-xs text-[var(--accent-ink)] font-medium">
                    {formatDuration(log.durationSeconds)}
                  </span>
                  <span className="hidden sm:flex sm:col-span-1 justify-end">
                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(log.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-all cursor-pointer"
                      title="Delete entry"
                    >
                      <X size={13} />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
