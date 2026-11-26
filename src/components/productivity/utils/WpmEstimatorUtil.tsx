import React, { useState, useRef, useEffect } from 'react';
import { Gauge, RefreshCw } from 'lucide-react';

const CATEGORY_PASSAGES: Record<string, string> = {
  Technical: "The outbox mutation queue guarantees idempotency across intermittent network conditions. Every offline state modification is serialized with local timestamp tie-breakers before sync reconciliation.",
  Philosophy: "We do not rise to the level of our goals, but rather we fall to the level of our systems. Peak performers focus obsessively on daily process trajectory rather than sporadic monumental outcomes.",
  Creative: "The evening mist rolled gently across the horizon, casting silver luminescence over the dormant city as the midnight train whispered through the valley."
};

export const WpmEstimatorUtil: React.FC = () => {
  const [category, setCategory] = useState<'Technical' | 'Philosophy' | 'Creative' | 'Custom'>('Technical');
  const [customText, setCustomText] = useState('');
  const [typedText, setTypedText] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!startTime || endTime) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [startTime, endTime]);

  const activePassage = category === 'Custom' 
    ? (customText.trim() || 'Type your custom passage in the configuration box below to benchmark your performance on real work documents.') 
    : CATEGORY_PASSAGES[category];

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const handleType = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (!startTime) {
      setStartTime(Date.now());
    }
    setTypedText(val);

    if (val.length >= activePassage.length) {
      setEndTime(Date.now());
    }
  };

  const handleReset = () => {
    setTypedText('');
    setStartTime(null);
    setEndTime(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Calculations
  const elapsedMinutes = startTime ? ((endTime || now) - startTime) / 60000 : 0;
  let correctChars = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === activePassage[i]) correctChars++;
  }

  const wpm = elapsedMinutes > 0 ? Math.round((correctChars / 5) / elapsedMinutes) : 0;
  const accuracy = typedText.length > 0 ? Math.round((correctChars / typedText.length) * 100) : 100;
  const isFinished = typedText.length >= activePassage.length;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Header and Category Selector */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Gauge className="w-5 h-5 text-[var(--accent-ink)]" />
            <span>Words Per Minute (WPM) Estimator</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Measure words per minute and accuracy across customizable passages</p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0a0a0a] rounded-xl self-start sm:self-auto">
          {(['Technical', 'Philosophy', 'Creative', 'Custom'] as const).map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => { setCategory(cat); handleReset(); }}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                category === cat
                  ? 'bg-white dark:bg-[#414441] text-[var(--accent-ink)] shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Passage Input (if custom) */}
      {category === 'Custom' && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">
            Custom Passage Definition
          </label>
          <textarea
            rows={3}
            value={customText}
            onChange={(e) => { setCustomText(e.target.value); handleReset(); }}
            placeholder="Paste document text, essay, or code to benchmark..."
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
          />
        </div>
      )}

      {/* Arena */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-6">
        {/* Speedometer Gauges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] text-center">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Current Velocity</span>
            <span className="text-3xl font-black text-[var(--accent-ink)] font-mono mt-0.5 block">{wpm}</span>
            <span className="text-[11px] text-slate-400">Words Per Minute</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] text-center">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Accuracy Rate</span>
            <span className="text-3xl font-black text-emerald-500 font-mono mt-0.5 block">{accuracy}%</span>
            <span className="text-[11px] text-slate-400">Precision Score</span>
          </div>

          <div className="col-span-2 sm:col-span-1 p-4 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] text-center">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Progress</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-0.5 block">
              {Math.min(100, Math.round((typedText.length / activePassage.length) * 100))}%
            </span>
            <span className="text-[11px] text-slate-400">Passage Completion</span>
          </div>
        </div>

        {/* Target Passage Highlighting */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-100 dark:border-white/[0.04] text-xs sm:text-sm font-mono leading-relaxed select-none">
          {activePassage.split('').map((char, index) => {
            let color = 'text-slate-400 dark:text-slate-500';
            let bg = '';
            if (index < typedText.length) {
              if (typedText[index] === char) {
                color = 'text-emerald-500 dark:text-emerald-400 font-semibold';
              } else {
                color = 'text-rose-500 dark:text-rose-400 font-semibold';
                bg = 'bg-rose-500/20 rounded';
              }
            } else if (index === typedText.length) {
              bg = 'bg-[#2E7D5B]/30 rounded border-b-2 border-[var(--accent-primary)] dark:border-[#39845A]';
            }
            return (
              <span key={index} className={`${color} ${bg}`}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Input Box */}
        <div className="space-y-3">
          <textarea
            ref={inputRef}
            rows={3}
            value={typedText}
            onChange={handleType}
            disabled={isFinished}
            placeholder="Click here and begin typing to benchmark your pace..."
            className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs sm:text-sm font-mono text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A] disabled:opacity-50"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {isFinished ? '🎉 Passage finished!' : 'Typing benchmark active'}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Reset Benchmark</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
