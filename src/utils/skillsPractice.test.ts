import { describe, expect, it } from 'vitest';
import { computeSkillStats, cycleSkillStatus, type SkillDrill } from './skillsPractice';

describe('skillsPractice', () => {
  it('cycles skill status cleanly', () => {
    expect(cycleSkillStatus('todo')).toBe('attempted');
    expect(cycleSkillStatus('attempted')).toBe('solved');
    expect(cycleSkillStatus('solved')).toBe('todo');
  });

  it('computes difficulty breakdown, completion rate, and prioritizes attempted drills next', () => {
    const now = new Date(2026, 11, 14, 14, 0, 0).getTime();
    const drills: SkillDrill[] = [
      { id: '1', title: 'Easy One', track: 'DSA', pattern: 'Array', difficulty: 'Easy', status: 'solved', estMinutes: 15, solvedAt: now - 1000 },
      { id: '2', title: 'Medium Stuck', track: 'DSA', pattern: 'Window', difficulty: 'Medium', status: 'attempted', estMinutes: 25 },
      { id: '3', title: 'Easy Todo', track: 'DSA', pattern: 'Stack', difficulty: 'Easy', status: 'todo', estMinutes: 15 },
      { id: '4', title: 'Hard Boss', track: 'DSA', pattern: 'DP', difficulty: 'Hard', status: 'todo', estMinutes: 45 },
    ];

    const stats = computeSkillStats(drills, now);
    expect(stats.total).toBe(4);
    expect(stats.solved).toBe(1);
    expect(stats.attempted).toBe(1);
    expect(stats.todo).toBe(2);
    expect(stats.completionRate).toBe(25);
    expect(stats.solvedToday).toBe(1);
    expect(stats.byDifficulty.Easy).toEqual({ solved: 1, total: 2 });
    expect(stats.nextRecommended?.id).toBe('2');
  });
});
