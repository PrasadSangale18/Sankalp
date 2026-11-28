import type { Item } from '../types';

export interface GamificationProfile {
  totalXP: number;
  level: number;
  levelTitle: string;
  nextLevelXP: number;
  currentLevelFloorXP: number;
  xpInCurrentLevel: number;
  progressPercent: number;
  breakdown: {
    tasksXP: number;
    notesXP: number;
    habitsXP: number;
    focusXP: number;
    journalXP: number;
    goalsXP: number;
  };
}

/**
 * Calculates a comprehensive, deterministic gamification profile
 * grounded in 100% authentic database activities:
 * - Tasks completed (+60 regular, +100 Q1 Urgent)
 * - Second Brain notes & knowledge created (+35 XP each)
 * - Habit check-ins (+25 XP each + 30 XP per day streak)
 * - Deep work focus minutes (+2 XP per minute logged)
 * - Evening chronicle reflections (+75 XP each)
 * - Goals & Projects completed (+200 XP each)
 */
export function calculateGamificationProfile(items: Item[]): GamificationProfile {
  const activeItems = items.filter(i => !i.deletedAt && !i.isArchived);

  // 1. Tasks
  const completedTasks = activeItems.filter(i => (i.type === 'task' || !i.type) && i.status === 'done');
  const q1Completed = completedTasks.filter(t => t.quadrant === 'do').length;
  const regularCompleted = completedTasks.length - q1Completed;
  const tasksXP = (regularCompleted * 60) + (q1Completed * 100);

  // 2. Second Brain Notes
  const notes = activeItems.filter(i => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea');
  const notesXP = notes.length * 35;

  // 3. Habits
  let totalHabitCheckins = 0;
  let maxHabitStreak = 0;
  activeItems.forEach(i => {
    if (i.habitStreak) {
      maxHabitStreak = Math.max(maxHabitStreak, i.habitStreak);
    }
    if (i.habitHistory) {
      totalHabitCheckins += Object.values(i.habitHistory).filter(Boolean).length;
    }
  });
  const habitsXP = (totalHabitCheckins * 25) + (maxHabitStreak * 30);

  // 4. Focus deep work minutes
  let totalFocusMinutes = 0;
  activeItems.forEach(i => {
    if (i.actualMinutes) {
      totalFocusMinutes += i.actualMinutes;
    }
  });
  const focusXP = totalFocusMinutes * 2;

  // 5. Journal & Reflections
  const journals = items.filter(i => !i.deletedAt && i.type === 'journal');
  const journalXP = journals.length * 75;

  // 6. Goals & Projects completed
  const completedGoals = activeItems.filter(i => (i.type === 'goal' || i.type === 'project') && i.status === 'done');
  const goalsXP = completedGoals.length * 200;

  const totalXP = tasksXP + notesXP + habitsXP + focusXP + journalXP + goalsXP;

  // Level curve: 250 XP per level with gentle scaling
  const XP_PER_LEVEL = 250;
  const level = Math.max(1, Math.floor(totalXP / XP_PER_LEVEL) + 1);
  const currentLevelFloorXP = (level - 1) * XP_PER_LEVEL;
  const nextLevelXP = level * XP_PER_LEVEL;
  const xpInCurrentLevel = totalXP - currentLevelFloorXP;
  const progressPercent = Math.min(100, Math.round((xpInCurrentLevel / XP_PER_LEVEL) * 100));

  let levelTitle = 'Initiate of Will';
  if (level >= 25) levelTitle = 'Transcendent Visionary';
  else if (level >= 15) levelTitle = 'Grandmaster Sovereign';
  else if (level >= 10) levelTitle = 'Sovereign Architect';
  else if (level >= 5) levelTitle = 'Disciplined Strategist';

  return {
    totalXP,
    level,
    levelTitle,
    nextLevelXP,
    currentLevelFloorXP,
    xpInCurrentLevel,
    progressPercent,
    breakdown: {
      tasksXP,
      notesXP,
      habitsXP,
      focusXP,
      journalXP,
      goalsXP
    }
  };
}
