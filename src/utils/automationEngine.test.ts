import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  DEFAULT_AUTOMATION_RULES,
  AUTOMATION_RULES_KEY,
  loadAutomationRules,
  saveAutomationRuleState,
  evaluateAutomationRules,
} from './automationEngine';
import type { Item } from '../types';

const now = 1_700_000_000_000;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
}

function makeItem(overrides: Partial<Item> & { id: string; title: string }): Item {
  return {
    type: 'task',
    status: 'todo',
    priority: 'normal',
    pillar: 'mental',
    tags: [],
    isArchived: false,
    isPriority: false,
    createdAt: now - 200_000,
    updatedAt: now - 100_000,
    ...overrides,
  };
}

describe('automationEngine', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    localStorage.removeItem(AUTOMATION_RULES_KEY);
  });

  it('persists and reloads automation rule enabled/paused toggles', () => {
    const initial = loadAutomationRules();
    expect(initial).toHaveLength(DEFAULT_AUTOMATION_RULES.length);
    expect(initial.every(r => r.enabled)).toBe(true);

    const modified = initial.map(r =>
      r.id === 'overdue_priority' ? { ...r, enabled: false } : r
    );
    saveAutomationRuleState(modified);

    const reloaded = loadAutomationRules();
    expect(reloaded.find(r => r.id === 'overdue_priority')?.enabled).toBe(false);
    expect(reloaded.find(r => r.id === 'project_completion_rollup')?.enabled).toBe(true);
  });

  it('proposes dry-run updates for overdue priority escalation, project completion rollup, and untriaged task routing', () => {
    const items: Item[] = [
      makeItem({
        id: 't-overdue',
        title: 'Submit tax invoice',
        deadline: now - 60_000,
        priority: 'low',
        quadrant: 'do',
      }),
      makeItem({
        id: 'proj-1',
        type: 'project',
        title: 'Launch Q4 Portal',
        status: 'doing',
      }),
      makeItem({
        id: 't-child-1',
        title: 'Ship UI',
        projectId: 'proj-1',
        status: 'done',
        quadrant: 'do',
      }),
      makeItem({
        id: 't-untriaged',
        title: 'Read research paper',
        quadrant: undefined,
      }),
    ];

    const proposals = evaluateAutomationRules(items, DEFAULT_AUTOMATION_RULES, now);
    expect(proposals.find(p => p.ruleId === 'overdue_priority' && p.targetId === 't-overdue')).toMatchObject({
      updates: { priority: 'high', isPriority: true },
    });
    expect(proposals.find(p => p.ruleId === 'project_completion_rollup' && p.targetId === 'proj-1')).toMatchObject({
      updates: { status: 'done', completedAt: now },
    });
    expect(proposals.find(p => p.ruleId === 'untriaged_task_route' && p.targetId === 't-untriaged')).toMatchObject({
      updates: { quadrant: 'decide' },
    });

    const onlyRollup = DEFAULT_AUTOMATION_RULES.map(r => ({
      ...r,
      enabled: r.id === 'project_completion_rollup',
    }));
    const filtered = evaluateAutomationRules(items, onlyRollup, now);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].ruleId).toBe('project_completion_rollup');
  });
});
