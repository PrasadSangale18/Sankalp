import React, { useState, useEffect, useRef } from 'react';
import { Keyboard, RotateCcw, Trophy, Clock } from 'lucide-react';

const PASSAGES = [
  "Consistency is the foundational substrate of all extraordinary achievements. While motivation is erratic and transient, robust personal systems compound silently across weeks, months, and decades.",
  "Simplicity is prerequisite for reliability. Complex architectures fail in unpredictable manners, whereas streamlined local-first structures remain deterministic, trustworthy, and resilient under adverse conditions.",
  "Focus is not merely saying yes to what you want to achieve, but deliberately and courageously saying no to the hundreds of other compelling distractions competing for your finite cognitive bandwidth."
];

export const TypingSpeedUtil: React.FC = () => {
  const [selectedDuration, setSelectedDuration] = useState<30 | 60 | 120>(30);
  const [passageIndex, setPassageIndex] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  const [bestWpm, setBestWpm] = useState(() => {
    return Number(localStorage.getItem('sankalp_util_best_wpm')) || 0;
  });

  const passage = PASSAGES[passageIndex % PASSAGES.length];
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Timer loop
  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsActive(false);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!isActive && !isFinished) {
      setIsActive(true);
    }
    setInputVal(val);

    // If completed passage before timer, finish early
    if (val.length >= passage.length) {
      setIsActive(false);
      setIsFinished(true);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setIsFinished(false);
    setInputVal('');
    setTimeLeft(selectedDuration);
    setPassageIndex(prev => prev + 1);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleDurationChange = (dur: 30 | 60 | 120) => {
    setSelectedDuration(dur);
    setTimeLeft(dur);
    setIsActive(false);
    setIsFinished(false);
    setInputVal('');
  };

  // Calculate scores
  const timeElapsed = selectedDuration - timeLeft || 1;
  let correctChars = 0;
  let errorCount = 0;

  for (let i = 0; i < inputVal.length; i++) {
    if (inputVal[i] === passage[i]) {
      correctChars++;
    } else {
      errorCount++;
    }
  }

  const rawWpm = Math.round((inputVal.length / 5) / (timeElapsed / 60));
  const netWpm = Math.max(0, Math.round((correctChars / 5) / (timeElapsed / 60)));
  const accuracy = inputVal.length > 0 ? Math.round((correctChars / inputVal.length) * 100) : 100;

  const effectiveBestWpm = isFinished && netWpm > bestWpm ? netWpm : bestWpm;
  if (isFinished && netWpm > bestWpm) {
    setBestWpm(netWpm);
  }

  useEffect(() => {
    if (isFinished && effectiveBestWpm > 0) {
      localStorage.setItem('sankalp_util_best_wpm', effectiveBestWpm.toString());
    }
  }, [isFinished, effectiveBestWpm]);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Header and Duration Selector */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[var(--accent-ink)]" />
            <span>Timed Typing Speed Test</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Benchmark your typing cadence, raw WPM, and net accuracy</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0a0a0a] rounded-xl">
            {([30, 60, 120] as const).map(d => (
              <button
                key={d}
                type="button"
                onClick={() => handleDurationChange(d)}
                disabled={isActive}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50 ${
                  selectedDuration === d
                    ? 'bg-white dark:bg-[#414441] text-[var(--accent-ink)] shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {d}s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Restart Test"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Arena Display */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-6">
        {/* Live Counters Bar */}
        <div className="flex items-center justify-between font-mono text-xs pb-3 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
              <Clock size={13} className="text-[var(--accent-ink)]" />
              <span>{timeLeft}s remaining</span>
            </span>
            <span className="text-slate-400">Errors: {errorCount}</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-slate-700 dark:text-slate-300 font-bold">
              Current: <span className="text-[var(--accent-ink)]">{netWpm}</span> WPM
            </span>
            <span className="text-slate-400">Accuracy: {accuracy}%</span>
          </div>
        </div>

        {/* Target Passage */}
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-100 dark:border-white/[0.04] text-sm sm:text-base font-mono leading-relaxed select-none">
          {passage.split('').map((char, index) => {
            let color = 'text-slate-400 dark:text-slate-500';
            let bg = '';
            if (index < inputVal.length) {
              if (inputVal[index] === char) {
                color = 'text-emerald-500 dark:text-emerald-400 font-semibold';
              } else {
                color = 'text-rose-500 dark:text-rose-400 font-semibold';
                bg = 'bg-rose-500/20 rounded';
              }
            } else if (index === inputVal.length) {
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
        {!isFinished ? (
          <div>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={handleInputChange}
              placeholder="Start typing to begin the countdown..."
              autoFocus
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-sm font-mono text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
            />
          </div>
        ) : (
          /* Finished Result Scorecard */
          <div className="p-6 rounded-xl bg-[#2E7D5B]/10 border border-[var(--accent-primary)]/20 dark:border-[#39845A]/20 text-center space-y-4 animate-in fade-in zoom-in duration-300">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#2E7D5B] dark:bg-[#39845A] text-white inline-flex items-center gap-1.5">
              <Trophy size={13} />
              Test Completed
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-white dark:bg-[#191a19]">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Net WPM</span>
                <span className="text-2xl font-black text-[var(--accent-ink)] font-mono">{netWpm}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#191a19]">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Accuracy</span>
                <span className="text-2xl font-black text-emerald-500 font-mono">{accuracy}%</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#191a19]">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Raw WPM</span>
                <span className="text-2xl font-black text-slate-700 dark:text-slate-300 font-mono">{rawWpm}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#191a19]">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Personal Best</span>
                <span className="text-2xl font-black text-[var(--accent-ink)] font-mono">{Math.max(netWpm, bestWpm)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
            >
              Try Again With New Passage
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
