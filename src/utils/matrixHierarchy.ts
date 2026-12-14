import type { Item } from '../types';

export interface MatrixTaskNode {
  task: Item;
  children: Item[];
}

export function compareMatrixTasks(a: Item, b: Item): number {
  if (a.status === 'done' && b.status !== 'done') return 1;
  if (a.status !== 'done' && b.status === 'done') return -1;

  const priorityRank: Record<string, number> = {
    critical: 0,
    high: 1,
    normal: 2,
    low: 3,
  };
  const aPrio = a.priority ? priorityRank[a.priority] ?? 2 : a.isPriority ? 1 : 2;
  const bPrio = b.priority ? priorityRank[b.priority] ?? 2 : b.isPriority ? 1 : 2;
  if (aPrio !== bPrio) return aPrio - bPrio;

  const diffMap: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };
  const aDiff = diffMap[a.difficulty || 'Medium'] || 2;
  const bDiff = diffMap[b.difficulty || 'Medium'] || 2;
  if (aDiff !== bDiff) return aDiff - bDiff;

  const aMin = a.estMinutes || 30;
  const bMin = b.estMinutes || 30;
  if (aMin !== bMin) return aMin - bMin;

  if (a.deadline && b.deadline) return a.deadline - b.deadline;
  if (a.deadline) return -1;
  if (b.deadline) return 1;

  return 0;
}

/**
 * Groups tasks within a single Eisenhower quadrant into a real parent -> children hierarchy
 * using `parentId`, preserving Eisenhower sort order while ensuring orphaned child tasks
 * remain visible at top level.
 */
export function buildQuadrantTaskTree(tasks: Item[]): MatrixTaskNode[] {
  const byId = new Map<string, Item>();
  for (const t of tasks) {
    byId.set(t.id, t);
  }

  const childrenMap = new Map<string, Item[]>();
  const roots: Item[] = [];

  for (const t of tasks) {
    if (t.parentId && t.parentId !== t.id && byId.has(t.parentId)) {
      const existing = childrenMap.get(t.parentId) || [];
      existing.push(t);
      childrenMap.set(t.parentId, existing);
    } else {
      roots.push(t);
    }
  }

  roots.sort(compareMatrixTasks);

  return roots.map((root) => {
    const kids = (childrenMap.get(root.id) || []).slice().sort(compareMatrixTasks);
    return {
      task: root,
      children: kids,
    };
  });
}

export function getHierarchyProgress(node: MatrixTaskNode): { done: number; total: number } {
  const childDone = node.children.filter((c) => c.status === 'done').length;
  const childTotal = node.children.length;

  const subs = node.task.subtasksList || [];
  const subDone = subs.filter((s) => s.done).length;
  const subTotal = subs.length;

  return {
    done: childDone + subDone,
    total: childTotal + subTotal,
  };
}
