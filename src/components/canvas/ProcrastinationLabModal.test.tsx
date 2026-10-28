import { describe, it, expect } from 'vitest';
import { 
  ProcrastinationLabModal, 
  PROCRASTINATION_MINDMAP_DATA,
  PROCRASTINATION_FLASHCARDS,
  PROCRASTINATION_QUIZZES 
} from './ProcrastinationLabModal';

describe('ProcrastinationLabModal & Cognitive Architecture', () => {
  it('exports a valid functional React component', () => {
    expect(typeof ProcrastinationLabModal).toBe('function');
  });

  it('contains comprehensive 4-branch scientific mind map hierarchy', () => {
    expect(PROCRASTINATION_MINDMAP_DATA.text).toBe('Psychology of Procrastination to Productivity');
    expect(PROCRASTINATION_MINDMAP_DATA.children?.length).toBe(4);

    const branchTitles = PROCRASTINATION_MINDMAP_DATA.children?.map(c => c.text);
    expect(branchTitles).toContain('1. What Procrastination Actually Is');
    expect(branchTitles).toContain('2. Brain-Based & Psychological Drivers');
    expect(branchTitles).toContain('3. The 4 Procrastinator Archetypes');
    expect(branchTitles).toContain('4. Evidence-Based Productivity Protocols');
  });

  it('includes clinical flashcards with evidence-based key takeaways', () => {
    expect(PROCRASTINATION_FLASHCARDS.length).toBeGreaterThanOrEqual(6);
    expect(PROCRASTINATION_FLASHCARDS[0].question).toContain('emotion-regulation');
    expect(PROCRASTINATION_FLASHCARDS[0].keyTakeaway).toBe('Address the feeling, not just the clock.');
  });

  it('provides diagnostic quizzes with verified answers and explanations', () => {
    expect(PROCRASTINATION_QUIZZES.length).toBe(3);
    for (const quiz of PROCRASTINATION_QUIZZES) {
      expect(quiz.question).toBeTruthy();
      expect(quiz.options.length).toBe(4);
      expect(['A', 'B', 'C', 'D']).toContain(quiz.correctAnswer);
      expect(quiz.explanation).toBeTruthy();
    }
  });
});
