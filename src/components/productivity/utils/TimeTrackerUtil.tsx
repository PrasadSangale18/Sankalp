import React, { useState, useEffect } from 'react';
import { Play, Square, Trash2, Download, Tag, Clock } from 'lucide-react';

interface TimeLog {
  id: string;
  project: string;
  description: string;
  durationSeconds: number;
  startTime: number;
  endTime: number;
}

const DEFAULT_PROJECTS = ['Deep Work', 'Engineering', 'Architecture', 'Client Strategy', 'Product Review'];

export const TimeTrackerUtil: React.FC = () => {
  const [project, setProject] = useState(DEFAULT_PROJECTS[0]);
  const [description, setDescription] = useState('');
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

  // Restore running timer state if page reloaded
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
          setProject(parsed.project || DEFAULT_PROJECTS[0]);
          setDescription(parsed.description || '');
          setIsRunning(true);
        }
      } catch {}
    }
  }, []);

  useEffect(() => {
    let timer: any = null;
    if (isRunning) {
      timer = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning]);

  const handleStart = () => {
    const now = Date.now();
    setStartTime(now);
    setElapsedSeconds(0);
    setIsRunning(true);
    localStorage.setItem('sankalp_util_running_timer', JSON.stringify({
      isRunning: true,
      startTime: now,
      project,
      description
    }));
  };

  const handleStop = () => {
    if (elapsedSeconds < 5) {
      // Ignore accidental micro-clicks
      setIsRunning(false);
      setElapsedSeconds(0);
      setStartTime(null);
      localStorage.removeItem('sankalp_util_running_timer');
      return;
    }

    const newLog: TimeLog = {
      id: Date.now().toString(),
      project,
      description: description.trim() || 'General Focus Session',
      durationSeconds: elapsedSeconds,
      startTime: startTime || Date.now() - elapsedSeconds * 1000,
      endTime: Date.now()
    };

    const updated = [newLog, ...logs];
    setLogs(updated);
    localStorage.setItem('sankalp_util_time_tracker_logs', JSON.stringify(updated));

    setIsRunning(false);
    setElapsedSeconds(0);
    setStartTime(null);
    setDescription('');
    localStorage.removeItem('sankalp_util_running_timer');
  };

  const handleDeleteLog = (id: string) => {
    const updated = logs.filter(l => l.id !== id);
    setLogs(updated);
    localStorage.setItem('sankalp_util_time_tracker_logs', JSON.stringify(updated));
  };

  const formatHMS = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalTrackedSeconds = logs.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  const handleExportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Project', 'Description', 'Duration (Minutes)', 'Start Time', 'End Time'];
    const rows = logs.map(l => [
      `"${l.project}"`,
      `"${l.description.replace(/"/g, '""')}"`,
      (l.durationSeconds / 60).toFixed(1),
      `"${new Date(l.startTime).toISOString()}"`,
      `"${new Date(l.endTime).toISOString()}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sankalp_time_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Active Time Tracker Console */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Project Time Tracker</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Live stopwatch with project categorisation and offline storage</p>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#0B0F15] text-slate-600 dark:text-slate-300">
            Total Logged: {(totalTrackedSeconds / 3600).toFixed(1)}h
          </span>
        </div>

        {/* Project & Task Input Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="sm:col-span-1">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Project</label>
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              disabled={isRunning}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            >
              {DEFAULT_PROJECTS.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Activity / Focus Note</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you working on right now?"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Live Elapsed Time Display */}
        <div className="flex flex-col items-center justify-center py-4 bg-slate-50 dark:bg-[#0B0F15] rounded-xl border border-slate-100 dark:border-white/[0.04] mb-6">
          <div className="text-5xl sm:text-6xl font-mono font-black text-slate-900 dark:text-white tracking-tight">
            {formatHMS(elapsedSeconds)}
          </div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mt-1">
            {isRunning ? `Tracking • ${project}` : 'Ready to Track'}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isRunning ? (
            <button
              type="button"
              onClick={handleStart}
              className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Play size={18} />
              <span>Start Timer</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStop}
              className="px-8 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md shadow-rose-600/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Square size={18} />
              <span>Stop & Save Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Logged Sessions Table */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono flex items-center gap-2">
            <Tag size={14} className="text-indigo-600 dark:text-indigo-400" />
            <span>Time Entries ({logs.length})</span>
          </h3>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No tracked logs saved yet. Start a session above!</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {logs.map(log => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-100 dark:border-white/[0.04] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                      {log.project}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{log.description}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-mono">
                    {new Date(log.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(log.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(log.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                    {formatHMS(log.durationSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(log.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer rounded-lg hover:bg-rose-500/10 transition-colors"
                    title="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
