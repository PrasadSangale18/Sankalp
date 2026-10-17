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
  Info, 
  Code2, 
  Check 
} from 'lucide-react';

interface TimeLog {
  id: string;
  project: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
}

export const TimeTrackerUtil: React.FC = () => {
  const [projectName, setProjectName] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);

  const [logs, setLogs] = useState<TimeLog[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_time_tracker_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Restore active timer
  useEffect(() => {
    const savedRunState = localStorage.getItem('sankalp_util_running_timer');
    if (savedRunState) {
      try {
        const parsed = JSON.parse(savedRunState);
        if (parsed.isRunning && parsed.startTime) {
          const now = Date.now();
          const elapsed = Math.floor((now - parsed.startTime) / 1000);
          setElapsedSeconds(elapsed);
          setStartTime(parsed.startTime);
          setProjectName(parsed.projectName || '');
          setIsRunning(true);
        }
      } catch {}
    }
  }, []);

  // Interval timer tick
  useEffect(() => {
    let interval: any = null;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const saveLogs = (newLogs: TimeLog[]) => {
    setLogs(newLogs);
    try {
      localStorage.setItem('sankalp_util_time_tracker_logs', JSON.stringify(newLogs));
    } catch (e) {
      console.error(e);
    }
  };

  const handleStart = () => {
    const proj = projectName.trim() || 'General';
    const now = Date.now();
    setStartTime(now);
    setElapsedSeconds(0);
    setIsRunning(true);
    localStorage.setItem('sankalp_util_running_timer', JSON.stringify({
      isRunning: true,
      startTime: now,
      projectName: proj
    }));
  };

  const handleStop = () => {
    const now = Date.now();
    const duration = elapsedSeconds;
    const proj = projectName.trim() || 'General';

    if (duration > 1) {
      const newLog: TimeLog = {
        id: Date.now().toString(),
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
    localStorage.removeItem('sankalp_util_running_timer');
  };

  const handleClearAll = () => {
    if (logs.length === 0) return;
    if (window.confirm('Are you sure you want to clear all logged time entries?')) {
      saveLogs([]);
    }
  };

  const handleExportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Project', 'Start Time', 'End Time', 'Duration (Seconds)', 'Duration (Formatted)'];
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
    link.setAttribute('download', `time_tracker_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDuration = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const remainingSecs = secs % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    if (mins > 0) {
      return `${mins}m`;
    }
    return `${remainingSecs}s`;
  };

  const formatLiveClock = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Metrics for Today
  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);

  const todayLogs = useMemo(() => {
    return logs.filter(l => l.startTime >= todayStart);
  }, [logs, todayStart]);

  const entriesToday = todayLogs.length;
  const totalTodaySeconds = useMemo(() => {
    return todayLogs.reduce((acc, curr) => acc + curr.durationSeconds, 0);
  }, [todayLogs]);

  const projectsCount = useMemo(() => {
    const set = new Set(logs.map(l => l.project));
    return set.size;
  }, [logs]);

  const longestEntrySeconds = useMemo(() => {
    if (logs.length === 0) return 0;
    return Math.max(...logs.map(l => l.durationSeconds));
  }, [logs]);

  // Project Totals breakdown
  const projectTotals = useMemo(() => {
    const map: Record<string, number> = {};
    let grandTotal = 0;
    logs.forEach(l => {
      map[l.project] = (map[l.project] || 0) + l.durationSeconds;
      grandTotal += l.durationSeconds;
    });

    return Object.entries(map).map(([proj, secs]) => ({
      project: proj,
      seconds: secs,
      share: grandTotal > 0 ? ((secs / grandTotal) * 100).toFixed(1) + '%' : '0%'
    }));
  }, [logs]);

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://time-tracker.utils.com?embed=1" style="width:100%; height:520px; border:1px solid #ccc; border-radius:8px" title="Time Tracker"></iframe>`;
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
              <Clock className="w-6 h-6 text-slate-200" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Time Tracker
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
          Track time across projects with a start/stop timer. View live elapsed time, review daily logs, and see totals per project. All data is stored locally in your browser.
        </p>
      </div>

      {/* PROJECT INPUT & START/STOP BUTTON */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-300">Project</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            disabled={isRunning}
            placeholder="e.g. Client Work, Study, Side Project..."
            className="flex-1 bg-[#141A22] border border-[#232B36] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors disabled:opacity-75 font-sans"
          />

          {!isRunning ? (
            <button
              type="button"
              onClick={handleStart}
              className="px-4 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <Play size={14} className="fill-current" />
              <span>Start</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStop}
              className="px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm animate-pulse"
            >
              <Square size={14} className="fill-current" />
              <span>Stop ({formatLiveClock(elapsedSeconds)})</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 STAT METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{entriesToday}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Entries Today
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{formatDuration(totalTodaySeconds)}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Total Today
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{projectsCount}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Projects
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#232B36] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{formatDuration(longestEntrySeconds)}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Longest Entry
          </div>
        </div>
      </div>

      {/* PROJECT TOTALS SECTION */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-slate-200">Project Totals</h2>
        <div className="border border-[#232B36] rounded-xl overflow-hidden bg-[#141A22]">
          <div className="grid grid-cols-12 px-4 py-2 border-b border-[#232B36] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="col-span-6">Project</span>
            <span className="col-span-3">Time</span>
            <span className="col-span-3 text-right">Share</span>
          </div>

          {projectTotals.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No project data yet.
            </div>
          ) : (
            <div className="divide-y divide-[#232B36]/60">
              {projectTotals.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 px-4 py-2.5 text-xs text-slate-200 font-sans">
                  <span className="col-span-6 font-medium text-slate-100 truncate">{item.project}</span>
                  <span className="col-span-3 font-mono text-slate-300">{formatDuration(item.seconds)}</span>
                  <span className="col-span-3 text-right font-mono text-slate-400">{item.share}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* DAILY LOG SECTION */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Daily Log</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={logs.length === 0}
              className="px-2.5 py-1 rounded-md border border-[#2D3748] hover:bg-[#1E2631] disabled:opacity-40 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download size={13} />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={logs.length === 0}
              className="px-2.5 py-1 rounded-md border border-[#2D3748] hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="border border-[#232B36] rounded-xl overflow-hidden bg-[#141A22]">
          <div className="grid grid-cols-12 px-4 py-2 border-b border-[#232B36] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="col-span-4">Project</span>
            <span className="col-span-3">Start</span>
            <span className="col-span-3">End</span>
            <span className="col-span-2 text-right">Duration</span>
          </div>

          {logs.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No entries yet. Start a timer to begin tracking.
            </div>
          ) : (
            <div className="divide-y divide-[#232B36]/60 max-h-72 overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="grid grid-cols-12 px-4 py-2.5 text-xs text-slate-200 font-sans">
                  <span className="col-span-4 font-medium text-slate-100 truncate">{log.project}</span>
                  <span className="col-span-3 font-mono text-slate-400">
                    {new Date(log.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="col-span-3 font-mono text-slate-400">
                    {new Date(log.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="col-span-2 text-right font-mono text-blue-400 font-medium">
                    {formatDuration(log.durationSeconds)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#232B36] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Time Tracker uses your browser's <strong className="text-slate-200">localStorage</strong> to record time logs locally. No account is required and no telemetry is sent to any external server.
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
            &lt;iframe src="https://time-tracker.utils.com?embed=1" style="width:100%; height:520px; border:1px solid #ccc; border-radius:8px" title="Time Tracker"&gt;&lt;/iframe&gt;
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
