import { describe, it, expect } from 'vitest';
import { rankActiveTasks, selectNextBestAction, selectPrioritizedGoals } from './prioritization';
import type { Item } from '../types';

const baseTask = (overrides: Partial<Item>): Item => ({
  id: 't-' + Math.random().toString(36).slice(2, 7),
  type: 'task',
  title: 'Sample',
  createdAt: 1000,
  updatedAt: 1000,
  status: 'todo',
  ...overrides,
});

describe('prioritization engine', () => {
  it('ranks overdue tasks first by earliest deadline, regardless of insertion order', () => {
    const now = 1_700_000_000_000;
    const recentQ1 = baseTask({ id: 'recent-q1', quadrant: 'do', priority: 'normal', createdAt: 5000 });
    const overdueLater = baseTask({
      id: 'overdue-later',
      quadrant: 'decide',
      priority: 'normal',
      deadline: now - 10_000,
    });
    const overdueEarliest = baseTask({
      id: 'overdue-earliest',
      quadrant: 'decide',
      priority: 'low',
      deadline: now - 100_000,
    });

    const top = selectNextBestAction([recentQ1, overdueLater, overdueEarliest], now);
    expect(top?.id).toBe('overdue-earliest');
    expect(rankActiveTasks([recentQ1, overdueLater, overdueEarliest], now).map((t) => t.id)).toEqual([
      'overdue-earliest',
      'overdue-later',
      'recent-q1',
    ]);
  });

  it('orders same-tier tasks by Eisenhower quadrant, priority level, then oldest createdAt', () => {
    const now = 1_700_000_000_000;
    const tLowOld = baseTask({ id: 'q1-low', quadrant: 'do', priority: 'low', createdAt: 100 });
    const tCritNew = baseTask({ id: 'q1-crit', quadrant: 'do', priority: 'critical', createdAt: 900 });
    const tHighOld = baseTask({ id: 'q1-high-old', quadrant: 'do', priority: 'high', createdAt: 200 });
    const tHighNew = baseTask({ id: 'q1-high-new', quadrant: 'do', priority: 'high', createdAt: 500 });
    const tDone = baseTask({ id: 'done-crit', quadrant: 'do', priority: 'critical', status: 'done' });

    const ranked = rankActiveTasks([tLowOld, tCritNew, tHighNew, tHighOld, tDone], now);
    expect(ranked.map((t) => t.id)).toEqual(['q1-crit', 'q1-high-old', 'q1-high-new', 'q1-low']);
  });

  it('identifies genuinely unlinked stalled goals separately from goals with open tasks', () => {
    const goals: Item[] = [
      baseTask({ id: 'g-linked', type: 'goal', title: 'Linked Goal' }),
      baseTask({ id: 'g-stalled', type: 'goal', title: 'Stalled Goal' }),
    ];
    const items: Item[] = [
      ...goals,
      baseTask({ id: 't-1', type: 'task', goalId: 'g-linked', status: 'todo' }),
    ];

    const res = selectPrioritizedGoals(goals, items);
    expect(res.stalledGoals.map((g) => g.id)).toEqual(['g-stalled']);
    expect(res.allActiveGoals.map((g) => g.id)).toEqual(['g-stalled', 'g-linked']);
  });
});
