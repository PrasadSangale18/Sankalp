import { describe, expect, it } from 'vitest';
import {
  compareCareerStates,
  compareFitnessStates,
  type CareerPeerState,
  type FitnessPeerState,
} from './peerStatesUtils';

describe('peerStatesUtils', () => {
  it('computes accurate deltas for career peer states', () => {
    const peer: CareerPeerState = {
      id: 'p1',
      name: 'Aarav Mehta',
      role: 'Staff Engineer',
      company: 'Linear Labs',
      location: 'Bengaluru',
      tasksShipped: 48,
      deepWorkHoursWk: 32.5,
      executionXp: 1450,
      availability: 'Shipping',
      updatedAt: '2026-12-08',
    };
    const delta = compareCareerStates({ doneTasksCount: 30, focusHours: 20, totalXP: 1100 }, peer);
    expect(delta.tasksDiff).toBe(18);
    expect(delta.deepWorkDiff).toBe(12.5);
    expect(delta.xpDiff).toBe(350);
  });

  it('computes accurate deltas and SBD totals for fitness peer states', () => {
    const peer: FitnessPeerState = {
      id: 'fp1',
      name: 'Rohan Verma',
      phase: 'Recomp',
      split: 'PPL 6x',
      weightKg: 76,
      bodyFatPct: 12.2,
      proteinG: 165,
      sleepHrs: 8,
      restingHr: 54,
      benchKg: 95,
      squatKg: 130,
      deadliftKg: 160,
      run5kMin: 22.5,
      updatedAt: '2026-12-08',
    };
    const me = {
      weightKg: 72.5,
      bodyFatPct: 14.5,
      proteinG: 145,
      restingHr: 58,
      benchKg: 80,
      squatKg: 110,
      deadliftKg: 135,
      run5kMin: 24.5,
    };
    const delta = compareFitnessStates(me, peer);
    expect(delta.weightDiffKg).toBe(3.5);
    expect(delta.bodyFatDiffPct).toBe(-2.3);
    expect(delta.proteinDiffG).toBe(20);
    expect(delta.restingHrDiff).toBe(-4);
    expect(delta.totalLiftPeer).toBe(385);
    expect(delta.totalLiftMe).toBe(325);
    expect(delta.totalLiftDiffKg).toBe(60);
    expect(delta.run5kDiffMin).toBe(-2);
  });
});
