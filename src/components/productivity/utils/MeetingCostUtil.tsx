import React, { useState, useEffect } from 'react';
import { DollarSign, Users, Play, Pause, RotateCcw } from 'lucide-react';

interface Preset {
  name: string;
  attendees: number;
  rate: number;
}

const PRESETS: Preset[] = [
  { name: '1-on-1 Sync', attendees: 2, rate: 85 },
  { name: 'Engineering Standup', attendees: 6, rate: 95 },
  { name: 'Cross-functional Review', attendees: 12, rate: 110 },
  { name: 'Executive Strategy Board', attendees: 8, rate: 260 },
  { name: 'Company All-Hands', attendees: 40, rate: 80 }
];

const CURRENCIES: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$'
};

export const MeetingCostUtil: React.FC = () => {
  const [attendees, setAttendees] = useState(6);
  const [hourlyRate, setHourlyRate] = useState(95);
  const [currency, setCurrency] = useState('USD');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    let timer: any = null;
    if (isRunning) {
      timer = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning]);

  const currencySymbol = CURRENCIES[currency] || '$';
  
  // Rate per second across all attendees
  const costPerSecond = (attendees * hourlyRate) / 3600;
  const totalCost = costPerSecond * elapsedSeconds;
  const costPerMinute = costPerSecond * 60;

  const formatHMS = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const applyPreset = (p: Preset) => {
    setAttendees(p.attendees);
    setHourlyRate(p.rate);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Main Console */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              <span>Real-Time Meeting Cost Calculator</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Live burn rate indicator to keep corporate meetings focused and lean</p>
          </div>

          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 outline-none"
          >
            {Object.keys(CURRENCIES).map(c => (
              <option key={c} value={c}>{c} ({CURRENCIES[c]})</option>
            ))}
          </select>
        </div>

        {/* Presets Bar */}
        <div className="mb-6">
          <label className="block text-[11px] font-semibold text-slate-500 mb-2">Quick Presets</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map(p => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  attendees === p.attendees && hourlyRate === p.rate
                    ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white border-[#2E7D5B] dark:border-[#39845A] shadow-xs'
                    : 'bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.name} ({p.attendees} @ {currencySymbol}{p.rate})
              </button>
            ))}
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-100 dark:border-white/[0.04]">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <Users size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                Attendees:
              </span>
              <span className="font-mono text-[#2E7D5B] dark:text-[#72C68B] font-bold">{attendees} people</span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              value={attendees}
              onChange={(e) => setAttendees(Number(e.target.value))}
              className="w-full accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <DollarSign size={13} className="text-emerald-500" />
                Avg Hourly Rate:
              </span>
              <span className="font-mono text-emerald-500 font-bold">{currencySymbol}{hourlyRate}/hr</span>
            </div>
            <input
              type="range"
              min={20}
              max={500}
              step={5}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Big Live Cost Display */}
        <div className="flex flex-col items-center justify-center py-6 bg-slate-50 dark:bg-[#0a0a0a] rounded-xl border border-slate-100 dark:border-white/[0.04] mb-6 relative overflow-hidden">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-1">
            Total Meeting Investment
          </span>
          <div className="text-5xl sm:text-6xl font-mono font-black text-emerald-500 tracking-tight">
            {currencySymbol}{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs font-mono text-slate-500">
            <span>Elapsed: {formatHMS(elapsedSeconds)}</span>
            <span>•</span>
            <span>Burn: {currencySymbol}{costPerMinute.toFixed(2)}/min</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            title="Reset Counter"
          >
            <RotateCcw size={18} />
          </button>

          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
            <span>{isRunning ? 'Pause Meeting' : 'Start Meeting Timer'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
