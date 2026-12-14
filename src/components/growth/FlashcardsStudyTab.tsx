import React, { useEffect, useState } from 'react';
import {
  Brain,
  Plus,
  RotateCw,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useStore } from '../../store';
import { SkillsPracticeArena } from './SkillsPracticeArena';
import {
  isCardDue,
  previewNextIntervalDays,
  scheduleFlashcardReview,
  type SpacedFlashcard,
} from '../../utils/spacedRepetition';

export type Flashcard = SpacedFlashcard;

const STORAGE_KEY = 'sankalp_flashcards_v1';

const DEFAULT_CARDS: Flashcard[] = [
  {
    id: 'fc-1',
    deck: 'Focus & Execution',
    front: 'What is the fastest way to kill brain fog and bridge action & goal?',
    back: 'Pick 1 next physical action, shrink the start to 2 minutes, and run a single 25-minute distraction-free block.',
    reviews: 0,
    mastery: 'new',
  },
  {
    id: 'fc-2',
    deck: 'Deep Study',
    front: 'Active Recall vs Passive Re-reading: which builds stronger neural pathways?',
    back: 'Active Recall — forcing retrieval from memory without looking at notes doubles long-term retention.',
    reviews: 0,
    mastery: 'new',
  },
  {
    id: 'fc-3',
    deck: 'Finance & Leverage',
    front: 'What are the 3 levers of compounding personal value?',
    back: 'High-income skill acquisition, consistent daily output, and protecting attention from low-value noise.',
    reviews: 0,
    mastery: 'new',
  },
];

export const FlashcardsStudyTab: React.FC = () => {
  const addItem = useStore((s) => s.addItem);
  const [studyMode, setStudyMode] = useState<'arena' | 'flashcards'>('arena');

  const [cards, setCards] = useState<Flashcard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CARDS;
    } catch {
      return DEFAULT_CARDS;
    }
  });

  const [selectedDeck, setSelectedDeck] = useState<string>('All');
  const [dueOnly, setDueOnly] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Add card form
  const [showAdd, setShowAdd] = useState(false);
  const [newDeck, setNewDeck] = useState('Deep Study');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  // 25m Study Session Timer
  const [studyMinutes, setStudyMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [studyTopic, setStudyTopic] = useState('');
  const [sessionsDone, setSessionsDone] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // ignore storage quota errors
    }
  }, [cards]);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setSessionsDone((c) => c + 1);
          void addItem({
            type: 'task',
            title: `Study Session (${studyMinutes}m): ${studyTopic.trim() || 'Active Recall & Deep Study'}`,
            pillar: 'mental',
            quadrant: 'decide',
            status: 'done',
            completedAt: Date.now(),
          });
          return studyMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, studyMinutes, studyTopic, addItem]);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const decks = ['All', ...Array.from(new Set(cards.map((c) => c.deck)))];
  const dueCount = cards.filter((c) => isCardDue(c, nowMs)).length;
  const deckCards = selectedDeck === 'All' ? cards : cards.filter((c) => c.deck === selectedDeck);
  const visibleCards = dueOnly ? deckCards.filter((c) => isCardDue(c, nowMs)) : deckCards;
  const safeIndex = visibleCards.length > 0 ? currentIndex % visibleCards.length : 0;
  const activeCard = visibleCards[safeIndex] || null;

  const handleRateCard = (rating: 'again' | 'good' | 'easy') => {
    if (!activeCard) return;
    const reviewNow = Date.now();
    setNowMs(reviewNow);
    setCards((prev) =>
      prev.map((c) => (c.id === activeCard.id ? scheduleFlashcardReview(c, rating, reviewNow) : c))
    );
    setIsFlipped(false);
    setCurrentIndex((i) => (visibleCards.length > 1 ? (i + 1) % visibleCards.length : 0));
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    const card: Flashcard = {
      id: `fc-${Date.now()}`,
      deck: newDeck.trim() || 'General',
      front: newFront.trim(),
      back: newBack.trim(),
      reviews: 0,
      mastery: 'new',
    };
    setCards((prev) => [card, ...prev]);
    setNewFront('');
    setNewBack('');
    setShowAdd(false);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    setIsFlipped(false);
    setCurrentIndex(0);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)]">
        <button
          type="button"
          onClick={() => setStudyMode('arena')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            studyMode === 'arena'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Skills Practice Arena (LeetCode Drills)
        </button>
        <button
          type="button"
          onClick={() => setStudyMode('flashcards')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            studyMode === 'flashcards'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Active Recall &amp; Study Timer
        </button>
      </div>

      {studyMode === 'arena' ? (
        <SkillsPracticeArena />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Active Recall Flashcards */}
      <div className="lg:col-span-7 space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Active Recall &amp; Spaced Repetition</h3>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {cards.filter((c) => c.mastery === 'mastered').length}/{cards.length} mastered ·{' '}
                  <span className="text-[var(--accent-ink)] font-semibold">{dueCount} due now</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDueOnly((v) => !v);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  dueOnly
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
                }`}
                title="Filter to cards due for spaced repetition review"
              >
                Due Now ({dueCount})
              </button>
              <button
                type="button"
                onClick={() => setShowAdd((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Card</span>
              </button>
            </div>
          </div>

          {/* Deck Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {decks.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSelectedDeck(d);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                  selectedDeck === d
                    ? 'bg-sky-500 text-white font-semibold'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {showAdd && (
            <form
              onSubmit={handleAddCard}
              className="p-4 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  value={newDeck}
                  onChange={(e) => setNewDeck(e.target.value)}
                  placeholder="Deck name (e.g. Python, Biology)"
                  className="ui-input h-9 text-xs"
                />
                <input
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder="Question / Front"
                  className="ui-input h-9 text-xs"
                />
              </div>
              <textarea
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="Answer / Recall Target..."
                rows={2}
                className="ui-input w-full py-2 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          )}

          {/* Flip Card Stage */}
          {activeCard ? (
            <div className="space-y-3">
              <div
                onClick={() => setIsFlipped((f) => !f)}
                className="min-h-[210px] p-6 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-sky-500/50 cursor-pointer flex flex-col justify-between transition-all"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-tertiary)]">
                  <span>
                    {activeCard.deck} • {safeIndex + 1}/{visibleCards.length}
                  </span>
                  <span className="uppercase px-2 py-0.5 rounded bg-[var(--bg-surface)] text-sky-400">
                    {isFlipped ? 'Answer' : 'Question'}
                  </span>
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="text-base sm:text-lg font-semibold text-[var(--text-primary)] leading-relaxed">
                    {isFlipped ? activeCard.back : activeCard.front}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
                  <span className="inline-flex items-center gap-1">
                    <RotateCw className="w-3 h-3" /> Click card to flip · {activeCard.reviews} reviews
                    {activeCard.intervalDays ? ` · Next in ${activeCard.intervalDays}d` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCard(activeCard.id);
                    }}
                    className="p-1 rounded hover:text-rose-400 cursor-pointer"
                    title="Delete card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleRateCard('again')}
                  className="px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Again (10m)
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard('good')}
                  className="px-3 py-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Good (+{previewNextIntervalDays(activeCard, 'good')}d)
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard('easy')}
                  className="px-3 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Easy (+{previewNextIntervalDays(activeCard, 'easy')}d)
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center rounded-2xl border border-dashed border-[var(--border-default)] text-xs text-[var(--text-tertiary)]">
              No flashcards in this deck yet. Click "Add Card" to create one.
            </div>
          )}
        </div>
      </div>

      {/* Right: 25m Deep Study Session */}
      <div className="lg:col-span-5 space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Study Session</h3>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Single-target study block • +EXP on finish
                </p>
              </div>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 whitespace-nowrap shrink-0">
              {sessionsDone} Done
            </span>
          </div>

          <input
            value={studyTopic}
            onChange={(e) => setStudyTopic(e.target.value)}
            placeholder="What are you studying right now?"
            className="ui-input w-full h-10 text-xs"
          />

          <div className="flex items-center justify-center gap-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                disabled={isRunning}
                onClick={() => {
                  setStudyMinutes(m);
                  setSecondsLeft(m * 60);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono cursor-pointer transition-all ${
                  studyMinutes === m
                    ? 'bg-[var(--accent-primary)] text-white font-bold'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="py-6 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-center space-y-2">
            <div className="text-4xl sm:text-5xl font-mono font-bold tracking-tight text-[var(--text-primary)]">
              {mm}:{ss}
            </div>
            <div className="text-[11px] text-[var(--text-tertiary)] inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Completing logs a Mind task & awards EXP
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex-1 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause Study' : 'Start Study Session'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(studyMinutes * 60);
              }}
              className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={async () => {
                setIsRunning(false);
                setSessionsDone((c) => c + 1);
                setSecondsLeft(studyMinutes * 60);
                await addItem({
                  type: 'task',
                  title: `Study Session (${studyMinutes}m): ${studyTopic.trim() || 'Active Recall & Deep Study'}`,
                  pillar: 'mental',
                  quadrant: 'decide',
                  status: 'done',
                  completedAt: Date.now(),
                });
              }}
              className="px-3 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              title="Complete & log study session now"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Log</span>
            </button>
          </div>
        </div>
      </div>
    </div>
      )}
    </div>
  );
};
