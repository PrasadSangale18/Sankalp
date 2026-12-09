import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UTILITIES_REGISTRY } from './ProductivityUtilsView';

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

describe('UTILITIES_REGISTRY (all 19 registered utilities)', () => {
  const originalWindow = globalThis.window;
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    const storage = createMemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: storage,
        addEventListener: () => {},
        removeEventListener: () => {},
        innerWidth: 1280,
      },
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: originalLocalStorage, configurable: true });
  });

  it('registers exactly 19 unique utilities with valid metadata', () => {
    expect(UTILITIES_REGISTRY).toHaveLength(19);
    const ids = new Set(UTILITIES_REGISTRY.map((u) => u.id));
    expect(ids.size).toBe(19);
  });

  for (const util of UTILITIES_REGISTRY) {
    it(`renders ${util.id} cleanly on empty and corrupted localStorage with interactive controls`, async () => {
      const Component = await util.loadComponent();

      // Empty storage render
      const htmlEmpty = renderToStaticMarkup(React.createElement(Component));
      expect(htmlEmpty.length).toBeGreaterThan(50);
      expect(/<(button|input|textarea|select|canvas)\b/i.test(htmlEmpty)).toBe(true);

      // Corrupted JSON resilience render
      const corrupted = createMemoryStorage({
        sankalp_util_simple_todo: '{bad-json',
        sankalp_util_daily_schedule: '{bad-json',
        sankalp_util_eisenhower_matrix_v2: 'not-json',
        sankalp_util_goals: '[[invalid',
        sankalp_util_habits: '{broken',
        sankalp_util_kanban_cards: '{broken',
        sankalp_util_rice_scorer_items: '{broken',
        sankalp_util_impact_effort_items: '{broken',
        sankalp_util_deadline_buffer_planner: '{broken',
        sankalp_util_pomodoro_settings: '{broken',
        sankalp_util_focus_mode_sessions: '{broken',
        sankalp_util_time_tracker_logs: '{broken',
        sankalp_util_daily_journal: '{broken',
        sankalp_util_sticky_notes: '{broken',
        sankalp_util_notetemplate_data: '{broken',
        sankalp_util_whiteboard_data: '{broken',
      });
      Object.defineProperty(globalThis, 'localStorage', { value: corrupted, configurable: true });
      const htmlCorrupt = renderToStaticMarkup(React.createElement(Component));
      expect(htmlCorrupt.length).toBeGreaterThan(50);
    });
  }
});
