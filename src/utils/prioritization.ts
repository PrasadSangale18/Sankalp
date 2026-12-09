import type { Item, PriorityLevel, QuadrantId } from '../types';

const PRIORITY_RANK: Record<PriorityLevel, number> = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
};

const QUADRANT_RANK: Record<QuadrantId, number> = {
  do: 0,
  decide: 1,
  delegate: 2,
  delete: 3,
};

export function getEffectivePriorityRank(item: Item): number {
  if (item.priority && item.priority in PRIORITY_RANK) {
    return PRIORITY_RANK[item.priority];
  }
  return item.isPriority ? PRIORITY_RANK.high : PRIORITY_RANK.normal;
}

/**
 * Deterministically ranks active tasks for the Action Horizon:
 * 1. Overdue items first (earliest deadline first)
 * 2. Items with upcoming deadlines within 48 hours (earliest first)
 * 3. Higher Eisenhower Quadrant (do > decide > delegate > delete)
 * 4. Explicit Priority Level (critical > high > normal > low)
 * 5. Any earlier deadline before unscheduled
 * 6. Oldest createdAt first (FIFO fairness)
 */
export function rankActiveTasks(tasks: Item[], now: number = Date.now()): Item[] {
  const candidates = tasks.filter(
    (t) =>
      (t.type === 'task' || !t.type) &&
      !t.deletedAt &&
      !t.isArchived &&
      t.status !== 'done' &&
      t.status !== 'dropped'
  );

  const horizon48h = now + 48 * 60 * 60 * 1000;

  return [...candidates].sort((a, b) => {
    const aOverdue = Boolean(a.deadline && a.deadline < now);
    const bOverdue = Boolean(b.deadline && b.deadline < now);
    if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;
    if (aOverdue && bOverdue && a.deadline !== b.deadline) {
      return (a.deadline as number) - (b.deadline as number);
    }

    const aSoon = Boolean(a.deadline && a.deadline <= horizon48h);
    const bSoon = Boolean(b.deadline && b.deadline <= horizon48h);
    if (aSoon !== bSoon) return aSoon ? -1 : 1;
    if (aSoon && bSoon && a.deadline !== b.deadline) {
      return (a.deadline as number) - (b.deadline as number);
    }

    const qA = a.quadrant && a.quadrant in QUADRANT_RANK ? QUADRANT_RANK[a.quadrant] : 99;
    const qB = b.quadrant && b.quadrant in QUADRANT_RANK ? QUADRANT_RANK[b.quadrant] : 99;
    if (qA !== qB) return qA - qB;

    const pDiff = getEffectivePriorityRank(a) - getEffectivePriorityRank(b);
    if (pDiff !== 0) return pDiff;

    if (a.deadline && b.deadline && a.deadline !== b.deadline) {
      return a.deadline - b.deadline;
    }
    if (a.deadline && !b.deadline) return -1;
    if (!a.deadline && b.deadline) return 1;

    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

export function selectNextBestAction(tasks: Item[], now: number = Date.now()): Item | null {
  return rankActiveTasks(tasks, now)[0] || null;
}

/**
 * Returns active non-done goals sorted with stalled goals (0 open linked tasks) first.
 */
export function selectPrioritizedGoals(goals: Item[], allItems: Item[]): {
  stalledGoals: Item[];
  allActiveGoals: Item[];
} {
  const activeGoals = goals.filter((g) => !g.deletedAt && !g.isArchived && g.status !== 'done');
  const openTasks = allItems.filter(
    (i) =>
      i.type === 'task' &&
      !i.deletedAt &&
      !i.isArchived &&
      i.status !== 'done' &&
      i.status !== 'dropped'
  );

  const linkedGoalIds = new Set(openTasks.map((t) => t.goalId).filter(Boolean));
  const stalledGoals = activeGoals.filter((g) => !linkedGoalIds.has(g.id));
  return {
    stalledGoals,
    allActiveGoals: [...stalledGoals, ...activeGoals.filter((g) => linkedGoalIds.has(g.id))],
  };
}
