export type ReviewRating = 'again' | 'good' | 'easy';
export type CardMastery = 'new' | 'learning' | 'mastered';

export interface SpacedFlashcard {
  id: string;
  deck: string;
  front: string;
  back: string;
  reviews: number;
  mastery: CardMastery;
  intervalDays?: number;
  easeFactor?: number;
  nextReviewAt?: number;
  lastReviewedAt?: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export const FLASHCARDS_STORAGE_KEY = 'sankalp_flashcards_v1';

export const DEFAULT_FLASHCARDS: SpacedFlashcard[] = [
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

export function isCardDue(card: SpacedFlashcard, now: number = Date.now()): boolean {
  if (!card.nextReviewAt) return true;
  return card.nextReviewAt <= now;
}

export function previewNextIntervalDays(
  card: SpacedFlashcard,
  rating: ReviewRating
): number {
  const prevInterval = card.intervalDays ?? 0;
  const ease = card.easeFactor ?? 2.5;

  if (rating === 'again') return 0;
  if (rating === 'good') {
    if (prevInterval < 1) return 1;
    if (prevInterval === 1) return 3;
    return Math.max(2, Math.round(prevInterval * Math.min(ease, 2.2)));
  }
  // rating === 'easy'
  if (prevInterval < 1) return 4;
  return Math.max(5, Math.round(prevInterval * (ease + 0.35)));
}

export function scheduleFlashcardReview(
  card: SpacedFlashcard,
  rating: ReviewRating,
  now: number = Date.now()
): SpacedFlashcard {
  const prevEase = card.easeFactor ?? 2.5;
  const intervalDays = previewNextIntervalDays(card, rating);

  let nextEase = prevEase;
  if (rating === 'again') {
    nextEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
  } else if (rating === 'easy') {
    nextEase = Math.min(3.0, Number((prevEase + 0.15).toFixed(2)));
  }

  const nextReviewAt =
    rating === 'again'
      ? now + 10 * 60 * 1000 // Re-queue in 10 minutes
      : now + intervalDays * DAY_MS;

  const mastery: CardMastery =
    rating === 'again'
      ? 'new'
      : intervalDays >= 4 || rating === 'easy'
      ? 'mastered'
      : 'learning';

  return {
    ...card,
    reviews: card.reviews + 1,
    mastery,
    intervalDays,
    easeFactor: nextEase,
    lastReviewedAt: now,
    nextReviewAt,
  };
}
