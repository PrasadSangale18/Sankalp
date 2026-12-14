import { describe, it, expect } from 'vitest';
import { computeReplanSuggestions } from './planningReplan';
import type { Item } from '../types';

const now = 1_700_000_000_000;

function makeTask(overrides: Partial<Item> & { id: string; title: string }): Item {
  return {
    type: 'task',
    status: 'todo',
    priority: 'normal',
    pillar: 'mental',
    tags: [],
    isArchived: false,
    isPriority: false,
    createdAt: now - 100_000,
    updatedAt: now - 50_000,
    ...overrides,
  };
}

describe('planningReplan', () => {
  it('detects same-hour collisions and keeps starred priority task in place', () => {
    const tasks: Item[] = [
      makeTask({ id: 't1', title: 'Low priority standup', scheduledStart: '09:00', isPriority: false }),
      makeTask({ id: 't2', title: 'Deep architecture work', scheduledStart: '09:00', isPriority: true }),
    ];

    const suggestions = computeReplanSuggestions(tasks, now);
    expect(suggestions).toHaveLength(1);
    expect(suggestions[0].reason).toBe('conflict');
    expect(suggestions[0].taskId).toBe('t1');
    expect(suggestions[0].suggestedSlot).not.toBe('09:00');
  });

  it('rescues overdue unscheduled tasks and prioritizes Q1 tasks without overwriting completed items', () => {
    const tasks: Item[] = [
      makeTask({ id: 'done-1', title: 'Already finished', status: 'done', deadline: now - 10_000 }),
      makeTask({ id: 'over-1', title: 'Overdue report', deadline: now - 5_000 }),
      makeTask({ id: 'prio-1', title: 'Critical client milestone', quadrant: 'do', isPriority: true }),
    ];

    const suggestions = computeReplanSuggestions(tasks, now);
    expect(suggestions.some(s => s.taskId === 'done-1')).toBe(false);

    const overdue = suggestions.find(s => s.taskId === 'over-1');
    const prio = suggestions.find(s => s.taskId === 'prio-1');
    expect(overdue?.reason).toBe('overdue');
    expect(prio?.reason).toBe('unscheduled_priority');
    expect(overdue?.suggestedSlot).toBeDefined();
    expect(prio?.suggestedSlot).toBeDefined();
    expect(overdue?.suggestedSlot).not.toBe(prio?.suggestedSlot);
  });
});
