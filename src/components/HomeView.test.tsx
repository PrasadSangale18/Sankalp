import { describe, expect, it } from 'vitest';
import {
  loadHomeTodos,
  loadTodayPlannerBlocks,
  rankTopThreeTodos,
  saveHomeTodos,
} from './HomeView';
import type { TodoItem } from './productivity/utils/TodoListUtil';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('HomeView core loop helpers', () => {
  it('ranks Top 3 Today using ABCDE priority and creation order', () => {
    const items: TodoItem[] = [
      { id: '1', title: 'Low C', isCompleted: false, priority: 'C', createdAt: 10 },
      { id: '2', title: 'Completed A', isCompleted: true, priority: 'A', createdAt: 5 },
      { id: '3', title: 'Second A', isCompleted: false, priority: 'A', createdAt: 30 },
      { id: '4', title: 'First A', isCompleted: false, priority: 'A', createdAt: 20 },
      { id: '5', title: 'Medium B', isCompleted: false, priority: 'B', createdAt: 15 },
    ];
    const top3 = rankTopThreeTodos(items);
    expect(top3.map((t) => t.id)).toEqual(['4', '3', '5']);
  });

  it('persists captured todos and reloads them cleanly', () => {
    const storage = createMemoryStorage();
    const initial: TodoItem[] = [
      { id: 't1', title: 'Write HomeView test', isCompleted: false, priority: 'A', createdAt: 100 },
    ];
    saveHomeTodos(initial, storage);
    const reloaded = loadHomeTodos(storage);
    expect(reloaded).toHaveLength(1);
    expect(reloaded[0].title).toBe('Write HomeView test');
  });

  it('loads today planner blocks from sankalp_util_daily_schedule', () => {
    const storage = createMemoryStorage({
      sankalp_util_daily_schedule: JSON.stringify({
        '2026-12-01': {
          '9 AM – 10 AM': 'Deep Work Sprint',
          '10 AM – 11 AM': '',
        },
      }),
    });
    const blocks = loadTodayPlannerBlocks('2026-12-01', storage);
    expect(blocks).toEqual([{ slot: '9 AM – 10 AM', text: 'Deep Work Sprint' }]);
  });
});
