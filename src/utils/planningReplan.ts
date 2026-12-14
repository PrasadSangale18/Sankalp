import type { Item } from '../types';

export interface ReplanSuggestion {
  taskId: string;
  taskTitle: string;
  reason: 'conflict' | 'overdue' | 'unscheduled_priority';
  explanation: string;
  currentSlot?: string;
  suggestedSlot: string;
}

const CIRCADIAN_CANDIDATE_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '19:00',
  '20:00',
];

function slotHour(slot?: string): number | null {
  if (!slot) return null;
  const h = parseInt(slot.split(':')[0], 10);
  return Number.isNaN(h) ? null : h;
}

/**
 * Inspects active tasks for hour-slot collisions, overdue deadlines, and unscheduled
 * Q1/priority items, proposing non-destructive circadian slot updates for user approval.
 */
export function computeReplanSuggestions(
  tasks: Item[],
  now: number = Date.now()
): ReplanSuggestion[] {
  const active = tasks.filter(
    (t) =>
      (t.type === 'task' || !t.type) &&
      !t.deletedAt &&
      !t.isArchived &&
      t.status !== 'done' &&
      t.status !== 'dropped'
  );

  const occupiedHours = new Set<number>();
  const tasksByHour = new Map<number, Item[]>();

  for (const t of active) {
    const h = slotHour(t.scheduledStart);
    if (h !== null) {
      occupiedHours.add(h);
      const bucket = tasksByHour.get(h) || [];
      bucket.push(t);
      tasksByHour.set(h, bucket);
    }
  }

  const pickFreeSlot = (): string | null => {
    for (const candidate of CIRCADIAN_CANDIDATE_SLOTS) {
      const h = slotHour(candidate);
      if (h !== null && !occupiedHours.has(h)) {
        occupiedHours.add(h);
        return candidate;
      }
    }
    return null;
  };

  const suggestions: ReplanSuggestion[] = [];
  const suggestedIds = new Set<string>();

  // 1. Resolve same-hour schedule collisions cleanly
  for (const [hour, bucket] of tasksByHour.entries()) {
    if (bucket.length <= 1) continue;
    const sorted = [...bucket].sort((a, b) => Number(Boolean(b.isPriority)) - Number(Boolean(a.isPriority)));
    // Keep highest priority in the hour; suggest moving extras
    for (let i = 1; i < sorted.length; i++) {
      const extra = sorted[i];
      const nextSlot = pickFreeSlot();
      if (!nextSlot) break;
      suggestedIds.add(extra.id);
      suggestions.push({
        taskId: extra.id,
        taskTitle: extra.title,
        reason: 'conflict',
        currentSlot: extra.scheduledStart,
        suggestedSlot: nextSlot,
        explanation: `${String(hour).padStart(2, '0')}:00 has ${bucket.length} overlapping tasks — move "${extra.title}" to open ${nextSlot} slot.`,
      });
    }
  }

  // 2. Rescue overdue unscheduled tasks into open focus slots
  const overdueUnscheduled = active
    .filter(
      (t) =>
        !t.scheduledStart &&
        !suggestedIds.has(t.id) &&
        Boolean(t.deadline) &&
        (t.deadline as number) < now
    )
    .sort((a, b) => (a.deadline || 0) - (b.deadline || 0));

  for (const t of overdueUnscheduled) {
    const nextSlot = pickFreeSlot();
    if (!nextSlot) break;
    suggestedIds.add(t.id);
    suggestions.push({
      taskId: t.id,
      taskTitle: t.title,
      reason: 'overdue',
      suggestedSlot: nextSlot,
      explanation: `Overdue deadline — reschedule into today's ${nextSlot} recovery window.`,
    });
  }

  // 3. Slot unscheduled Q1 / starred priority tasks
  const unscheduledPriority = active.filter(
    (t) => !t.scheduledStart && !suggestedIds.has(t.id) && (t.isPriority || t.quadrant === 'do')
  );

  for (const t of unscheduledPriority.slice(0, 3)) {
    const nextSlot = pickFreeSlot();
    if (!nextSlot) break;
    suggestedIds.add(t.id);
    suggestions.push({
      taskId: t.id,
      taskTitle: t.title,
      reason: 'unscheduled_priority',
      suggestedSlot: nextSlot,
      explanation: `High-leverage ${t.quadrant === 'do' ? 'Q1' : 'priority'} task has no time block — reserve ${nextSlot}.`,
    });
  }

  return suggestions;
}
