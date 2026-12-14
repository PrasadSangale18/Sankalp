import { describe, expect, it } from 'vitest';
import type { Item } from '../types';
import { buildQuadrantTaskTree, getHierarchyProgress } from './matrixHierarchy';

const base: Omit<Item, 'id' | 'title'> = {
  type: 'task',
  quadrant: 'do',
  status: 'todo',
  createdAt: 1000,
  updatedAt: 1000,
};

describe('matrixHierarchy', () => {
  it('groups child tasks under their parent while preserving orphaned tasks at root level', () => {
    const parent: Item = { ...base, id: 'p1', title: 'Ship Release', priority: 'high' };
    const childDone: Item = { ...base, id: 'c1', title: 'Write Changelog', parentId: 'p1', status: 'done' };
    const childTodo: Item = { ...base, id: 'c2', title: 'Run Final QA', parentId: 'p1', status: 'todo' };
    const orphan: Item = { ...base, id: 'o1', title: 'Independent Subtask', parentId: 'missing-parent' };

    const tree = buildQuadrantTaskTree([childDone, orphan, parent, childTodo]);
    expect(tree.map((n) => n.task.id)).toEqual(['p1', 'o1']);
    expect(tree[0].children.map((c) => c.id)).toEqual(['c2', 'c1']);
  });

  it('computes combined hierarchy progress across parentId children and nested subtasksList', () => {
    const parent: Item = {
      ...base,
      id: 'p1',
      title: 'Deep System Upgrade',
      subtasksList: [
        { id: 's1', title: 'Token Pass', done: true },
        { id: 's2', title: 'Shadow Calibration', done: false },
      ],
    };
    const child: Item = { ...base, id: 'c1', title: 'QA Desktop', parentId: 'p1', status: 'done' };

    const progress = getHierarchyProgress({ task: parent, children: [child] });
    expect(progress).toEqual({ done: 2, total: 3 });
  });
});
