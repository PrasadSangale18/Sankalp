import React, { useEffect, useState } from 'react';
import { Flame, Plus, Sunrise, Trophy, Trash2 } from 'lucide-react';

interface Challenge21 {
  id: string;
  title: string;
  pillar: 'Body' | 'Mind' | 'Social' | 'Money' | 'Spiritual';
  subtitle: string;
  days: boolean[]; // 21 days
}

const STORAGE_KEY = 'sankalp_21day_challenges_v1';

const makeDays = (filled = 0) => Array.from({ length: 21 }, (_, i) => i < filled);

const DEFAULT_CHALLENGES: Challenge21[] = [
  {
    id: 'c21-wake',
    title: '5:30 AM Early Wake-Up & Sunlight',
    pillar: 'Body',
    subtitle: 'Beat brain fog, zero snooze, immediate hydration + movement',
    days: makeDays(0),
  },
  {
    id: 'c21-looksmax',
    title: '21-Day Looksmaxxing & Clean Fuel',
    pillar: 'Body',
    subtitle: 'Skincare AM/PM, 3L water, posture, zero junk sugar',
    days: makeDays(0),
  },
  {
    id: 'c21-study',
    title: '21-Day Deep Study & Motivation Lock-In',
    pillar: 'Mind',
    subtitle: 'Minimum 2x 25m focus blocks + flashcards before scrolling',
    days: makeDays(0),
  },
  {
    id: 'c21-social',
    title: '21-Day Social Confidence & Charisma',
    pillar: 'Social',
    subtitle: 'Eye contact, clear voice, initiate 1 meaningful conversation daily',
    days: makeDays(0),
  },
];

export const Challenges21DayTab: React.FC = () => {
  const [challenges, setChallenges] = useState<Challenge21[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CHALLENGES;
    } catch {
      return DEFAULT_CHALLENGES;
    }
  });

  const [newTitle, setNewTitle] = useState('');
  const [newPillar, setNewPillar] = useState<Challenge21['pillar']>('Mind');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(challenges));
    } catch {
      // ignore
    }
  }, [challenges]);

  const toggleDay = (challengeId: string, dayIndex: number) => {
    setChallenges((prev) =>
      prev.map((c) =>
        c.id === challengeId
          ? { ...c, days: c.days.map((v, idx) => (idx === dayIndex ? !v : v)) }
          : c
      )
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setChallenges((prev) => [
      ...prev,
      {
        id: `c21-${Date.now()}`,
        title: newTitle.trim(),
        pillar: newPillar,
        subtitle: 'Custom 21-day personality & discipline protocol',
        days: makeDays(0),
      },
    ]);
    setNewTitle('');
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
            <Sunrise className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              21-Day Personality & Discipline Rewiring
            </h3>
            <p className="text-xs text-[var(--text-tertiary)]">
              Early wake-up, motivation lock-in, looksmaxxing & confidence streaks
            </p>
          </div>
        </div>

        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New 21-day challenge..."
            className="ui-input h-9 text-xs w-48"
          />
          <select
            value={newPillar}
            onChange={(e) => setNewPillar(e.target.value as Challenge21['pillar'])}
            className="ui-input h-9 text-xs"
          >
            <option value="Body">Body</option>
            <option value="Mind">Mind</option>
            <option value="Social">Social</option>
            <option value="Money">Money</option>
            <option value="Spiritual">Spiritual</option>
          </select>
          <button
            type="submit"
            className="px-3 h-9 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {challenges.map((c) => {
          const doneCount = c.days.filter(Boolean).length;
          return (
            <div
              key={c.id}
              className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-sans uppercase px-2 py-0.5 rounded bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] font-bold">
                      {c.pillar}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> {doneCount}/21 Days
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-[var(--text-primary)] mt-1.5">{c.title}</h4>
                  <p className="text-xs text-[var(--text-tertiary)]">{c.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setChallenges((prev) => prev.filter((x) => x.id !== c.id))}
                  className="p-1 text-[var(--text-tertiary)] hover:text-rose-400 cursor-pointer"
                  title="Remove challenge"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 pt-1">
                {c.days.map((done, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleDay(c.id, idx)}
                    className={`h-8 rounded-lg text-[11px] font-mono font-semibold border transition-all cursor-pointer ${
                      done
                        ? 'bg-emerald-500 text-white border-emerald-400 shadow-xs'
                        : 'bg-[var(--bg-surface-elevated)] text-[var(--text-tertiary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    D{idx + 1}
                  </button>
                ))}
              </div>

              {doneCount === 21 && (
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  <span>21-Day Habit Locked In!</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
