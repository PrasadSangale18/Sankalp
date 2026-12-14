import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createMindMapForNote,
  deleteNoteMindMap,
  getNoteMindMap,
  getNoteMindMapSummary,
  listAllNoteMindMapSummaries,
  saveNoteMindMap,
} from './noteMindMapStore';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('noteMindMapStore — Note-Specific Mind Map Relationships', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', createMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps notes without mind maps cleanly reported as nonexistent', () => {
    const summary = getNoteMindMapSummary('note-empty');
    expect(summary.exists).toBe(false);
    expect(summary.nodeCount).toBe(0);
    expect(getNoteMindMap('note-empty')).toBeNull();
  });

  it('creates and stores isolated mind maps per noteId without matching titles or overwriting note text', () => {
    const noteA = {
      id: 'note-1',
      title: 'Shared Title',
      body: '## Architecture\n- Store Layer\n- Sync Engine',
    };
    const noteB = {
      id: 'note-2',
      title: 'Shared Title',
      body: '## Workout Split\n- Pull Day\n- Push Day',
    };

    const mapA = createMindMapForNote(noteA);
    const mapB = createMindMapForNote(noteB);

    expect(mapA.id).toBe('nm-root-note-1');
    expect(mapB.id).toBe('nm-root-note-2');
    expect(mapA.children?.[0]?.text).toBe('Architecture');
    expect(mapB.children?.[0]?.text).toBe('Workout Split');

    saveNoteMindMap('note-1', {
      ...mapA,
      children: [...(mapA.children || []), { id: 'extra', text: 'Custom Branch', children: [] }],
    });

    const summaryA = getNoteMindMapSummary('note-1');
    const summaryB = getNoteMindMapSummary('note-2');
    expect(summaryA.branchCount).toBe(2);
    expect(summaryB.branchCount).toBe(1);
    expect(noteA.body).toContain('Sync Engine');
    expect(listAllNoteMindMapSummaries().map((s) => s.noteId)).toHaveLength(2);

    deleteNoteMindMap('note-1');
    expect(getNoteMindMapSummary('note-1').exists).toBe(false);
    expect(getNoteMindMapSummary('note-2').exists).toBe(true);
  });
});
