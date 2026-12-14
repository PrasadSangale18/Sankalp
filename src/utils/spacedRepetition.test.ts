import { describe, expect, it } from 'vitest';
import {
  isCardDue,
  previewNextIntervalDays,
  scheduleFlashcardReview,
  type SpacedFlashcard,
} from './spacedRepetition';

const NOW = 1_750_000_000_000;

const baseCard: SpacedFlashcard = {
  id: 'fc-test',
  deck: 'Algorithms',
  front: 'What is Dijkstra worst-case time with a binary heap?',
  back: 'O((V + E) log V)',
  reviews: 0,
  mastery: 'new',
};

describe('spacedRepetition', () => {
  it('treats new cards and past-due cards as due now', () => {
    expect(isCardDue(baseCard, NOW)).toBe(true);
    expect(isCardDue({ ...baseCard, nextReviewAt: NOW - 1000 }, NOW)).toBe(true);
    expect(isCardDue({ ...baseCard, nextReviewAt: NOW + 60_000 }, NOW)).toBe(false);
  });

  it('grows intervals on Good/Easy ratings and resets cleanly on Again', () => {
    const firstGood = scheduleFlashcardReview(baseCard, 'good', NOW);
    expect(firstGood.intervalDays).toBe(1);
    expect(firstGood.mastery).toBe('learning');
    expect(firstGood.reviews).toBe(1);
    expect(isCardDue(firstGood, NOW + 1000)).toBe(false);

    const secondGood = scheduleFlashcardReview(firstGood, 'good', NOW);
    expect(secondGood.intervalDays).toBe(3);

    const thirdEasy = scheduleFlashcardReview(secondGood, 'easy', NOW);
    expect(thirdEasy.intervalDays).toBeGreaterThanOrEqual(7);
    expect(thirdEasy.mastery).toBe('mastered');

    expect(previewNextIntervalDays(thirdEasy, 'again')).toBe(0);
    const reset = scheduleFlashcardReview(thirdEasy, 'again', NOW);
    expect(reset.mastery).toBe('new');
    expect(reset.intervalDays).toBe(0);
    expect(reset.easeFactor).toBeLessThan(thirdEasy.easeFactor!);
  });
});
