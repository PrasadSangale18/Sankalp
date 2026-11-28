import { describe, it, expect } from 'vitest';
import { calculateGamificationProfile } from './gamification';
import type { Item } from '../types';

describe('Gamification Profile Calculation Engine', () => {
  it('calculates 0 XP and Level 1 Initiate of Will for empty workspace', () => {
    const profile = calculateGamificationProfile([]);
    expect(profile.totalXP).toBe(0);
    expect(profile.level).toBe(1);
    expect(profile.levelTitle).toBe('Initiate of Will');
    expect(profile.progressPercent).toBe(0);
  });

  it('correctly aggregates XP from tasks, notes, habits, focus, and journals', () => {
    const mockItems: Item[] = [
      {
        id: 't1',
        title: 'Q1 Mission',
        type: 'task',
        quadrant: 'do',
        status: 'done',
        createdAt: 1000,
        updatedAt: 2000,
      },
      {
        id: 't2',
        title: 'Regular Task',
        type: 'task',
        quadrant: 'decide',
        status: 'done',
        createdAt: 1000,
        updatedAt: 2000,
      },
      {
        id: 'n1',
        title: 'Architectural Blueprint',
        type: 'note',
        createdAt: 1000,
        updatedAt: 2000,
      },
      {
        id: 'h1',
        title: 'Morning Meditation',
        type: 'habit',
        habitStreak: 5,
        habitHistory: { '2026-11-26': true, '2026-11-27': true },
        createdAt: 1000,
        updatedAt: 2000,
      },
      {
        id: 'j1',
        title: 'Daily Chronicle — Nov 27',
        type: 'journal',
        createdAt: 1000,
        updatedAt: 2000,
      },
      {
        id: 'g1',
        title: 'Launch Version 1.0',
        type: 'goal',
        status: 'done',
        createdAt: 1000,
        updatedAt: 2000,
      }
    ];

    const profile = calculateGamificationProfile(mockItems);

    // Q1 (+100) + Regular (+60) = 160
    expect(profile.breakdown.tasksXP).toBe(160);
    // 1 note * 35 = 35
    expect(profile.breakdown.notesXP).toBe(35);
    // 2 checkins * 25 + 5 streak * 30 = 50 + 150 = 200
    expect(profile.breakdown.habitsXP).toBe(200);
    // 1 journal * 75 = 75
    expect(profile.breakdown.journalXP).toBe(75);
    // 1 goal * 200 = 200
    expect(profile.breakdown.goalsXP).toBe(200);

    // Total = 160 + 35 + 200 + 75 + 200 = 670 XP
    expect(profile.totalXP).toBe(670);
    // 670 / 250 = 2.68 -> Level 3
    expect(profile.level).toBe(3);
    expect(profile.levelTitle).toBe('Initiate of Will');
  });

  it('promotes titles at level thresholds (Level 5, 10, 15, 25)', () => {
    // 1500 XP -> Level 7
    const itemsLevel7: Item[] = Array.from({ length: 25 }, (_, i) => ({
      id: `task-${i}`,
      title: `Task ${i}`,
      type: 'task',
      status: 'done',
      createdAt: 1000,
      updatedAt: 2000,
    }));
    const profileLevel7 = calculateGamificationProfile(itemsLevel7);
    expect(profileLevel7.level).toBeGreaterThanOrEqual(5);
    expect(profileLevel7.levelTitle).toBe('Disciplined Strategist');
  });
});
