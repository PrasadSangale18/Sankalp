import React, { useState } from 'react';
import { Shuffle, Plus, Trophy, History, Sparkles } from 'lucide-react';

interface DecisionHistoryItem {
  id: string;
  winner: string;
  options: string[];
  timestamp: number;
}

const DEFAULT_OPTIONS = [
  'Focus on Deep Architecture Refactor',
  'Implement High-Impact Client UI Features',
  'Conduct Automated Integration Test Coverage',
  'Host Strategic Team 1-on-1 Alignment'
];

export const RandomDecisionUtil: React.FC = () => {
  const [options, setOptions] = useState<string[]>(DEFAULT_OPTIONS);
  const [inputOption, setInputOption] = useState('');
  const [isShuffling, setIsShuffling] = useState(false);
  const [shuffleDisplay, setShuffleDisplay] = useState<string | null>(null);
  const [winner, setWinner] = useState<string | null>(null);

  const [history, setHistory] = useState<DecisionHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_random_decisions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleAddOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputOption.trim()) return;
    setOptions([...options, inputOption.trim()]);
    setInputOption('');
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const pickRandom = () => {
    if (options.length < 2 || isShuffling) return;
    setIsShuffling(true);
    setWinner(null);

    let counter = 0;
    const maxSteps = 24;
    const intervalTime = 65;

    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * options.length);
      setShuffleDisplay(options[randomIdx]);
      counter++;

      if (counter >= maxSteps) {
        clearInterval(interval);
        const finalWinner = options[Math.floor(Math.random() * options.length)];
        setShuffleDisplay(finalWinner);
        setWinner(finalWinner);
        setIsShuffling(false);

        // Add to history
        const newHist: DecisionHistoryItem = {
          id: Date.now().toString(),
          winner: finalWinner,
          options: [...options],
          timestamp: Date.now()
        };
        const updated = [newHist, ...history.slice(0, 19)];
        setHistory(updated);
        localStorage.setItem('sankalp_util_random_decisions', JSON.stringify(updated));
      }
    }, intervalTime);
  };

  const setCoinFlip = () => {
    setOptions(['Heads (Option 1)', 'Tails (Option 2)']);
    setWinner(null);
  };

  const setDiceRoll = () => {
    setOptions(['1 - Roll One', '2 - Roll Two', '3 - Roll Three', '4 - Roll Four', '5 - Roll Five', '6 - Roll Six']);
    setWinner(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shuffle className="w-5 h-5 text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Random Decision Deadlock Breaker</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Fair randomization with animated shuffle reveal for tie-breaking</p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={setCoinFlip}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Coin Flip
            </button>
            <button
              type="button"
              onClick={setDiceRoll}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Dice Roll
            </button>
          </div>
        </div>

        {/* Shuffle Display Arena */}
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-100 dark:border-white/[0.04] flex flex-col items-center justify-center text-center min-h-[160px] relative overflow-hidden mb-6">
          {winner ? (
            <div className="space-y-2 animate-in fade-in zoom-in duration-300">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 inline-flex items-center gap-1">
                <Trophy size={12} />
                Selected Decision
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {winner}
              </div>
            </div>
          ) : isShuffling ? (
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#2E7D5B] dark:text-[#72C68B] animate-pulse">
                Evaluating Candidate Options...
              </span>
              <div className="text-xl sm:text-2xl font-bold text-slate-600 dark:text-slate-300 font-mono">
                {shuffleDisplay}
              </div>
            </div>
          ) : (
            <div className="space-y-1 text-slate-400">
              <Sparkles className="w-6 h-6 mx-auto mb-1 text-slate-300 dark:text-slate-600" />
              <p className="text-xs">Add your choices below and click "Break Deadlock" to reveal the winner</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex justify-center mb-6">
          <button
            type="button"
            onClick={pickRandom}
            disabled={options.length < 2 || isShuffling}
            className="px-8 py-3.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-sm shadow-md shadow-[#2E7D5B]/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-40"
          >
            <Shuffle size={18} className={isShuffling ? 'animate-spin' : ''} />
            <span>{isShuffling ? 'Shuffling...' : 'Break Deadlock & Decide'}</span>
          </button>
        </div>

        {/* Add Option Form */}
        <form onSubmit={handleAddOption} className="flex gap-2 mb-4">
          <input
            type="text"
            value={inputOption}
            onChange={(e) => setInputOption(e.target.value)}
            placeholder="Type another choice or candidate..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[#2E7D5B] dark:focus:border-[#39845A]"
          />
          <button
            type="submit"
            disabled={!inputOption.trim()}
            className="px-4 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        </form>

        {/* Options Chips List */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase text-slate-400">
            Current Candidates ({options.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {options.map((opt, i) => (
              <div
                key={i}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] border border-slate-200/60 dark:border-white/[0.06] text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2"
              >
                <span>{opt}</span>
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(i)}
                    className="text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* History Log */}
      {history.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono flex items-center gap-1.5">
              <History size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>Decision Log ({history.length})</span>
            </h3>
            <button
              onClick={() => {
                setHistory([]);
                localStorage.removeItem('sankalp_util_random_decisions');
              }}
              className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Clear Log
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {history.map(item => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-100 dark:border-white/[0.04] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <Trophy size={13} className="text-[#2E7D5B] dark:text-[#72C68B] shrink-0" />
                  <span className="font-bold text-slate-900 dark:text-white">{item.winner}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
