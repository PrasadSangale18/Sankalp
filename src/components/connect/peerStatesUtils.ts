export interface CareerPeerState {
  id: string;
  name: string;
  role: string;
  company: string;
  location: string;
  tasksShipped: number;
  deepWorkHoursWk: number;
  executionXp: number;
  availability: 'Shipping' | 'Hiring' | 'Open to Collab' | 'Deep Work';
  updatedAt: string;
}

export interface FitnessPeerState {
  id: string;
  name: string;
  phase: 'Cutting' | 'Lean Bulk' | 'Recomp' | 'Peak Conditioning';
  split: string;
  weightKg: number;
  bodyFatPct: number;
  proteinG: number;
  sleepHrs: number;
  restingHr: number;
  benchKg: number;
  squatKg: number;
  deadliftKg: number;
  run5kMin: number;
  updatedAt: string;
}

export interface CareerDeltaComparison {
  tasksDiff: number;
  deepWorkDiff: number;
  xpDiff: number;
}

export interface FitnessDeltaComparison {
  weightDiffKg: number;
  bodyFatDiffPct: number;
  proteinDiffG: number;
  restingHrDiff: number;
  benchDiffKg: number;
  totalLiftPeer: number;
  totalLiftMe: number;
  totalLiftDiffKg: number;
  run5kDiffMin: number;
}

export function compareCareerStates(
  me: { doneTasksCount: number; focusHours: number; totalXP: number },
  peer: CareerPeerState,
): CareerDeltaComparison {
  return {
    tasksDiff: peer.tasksShipped - me.doneTasksCount,
    deepWorkDiff: Number((peer.deepWorkHoursWk - me.focusHours).toFixed(1)),
    xpDiff: peer.executionXp - me.totalXP,
  };
}

export function compareFitnessStates(
  me: {
    weightKg: number;
    bodyFatPct: number;
    proteinG: number;
    restingHr: number;
    benchKg: number;
    squatKg: number;
    deadliftKg: number;
    run5kMin: number;
  },
  peer: FitnessPeerState,
): FitnessDeltaComparison {
  const totalLiftPeer = Number((peer.benchKg + peer.squatKg + peer.deadliftKg).toFixed(1));
  const totalLiftMe = Number((me.benchKg + me.squatKg + me.deadliftKg).toFixed(1));
  return {
    weightDiffKg: Number((peer.weightKg - me.weightKg).toFixed(1)),
    bodyFatDiffPct: Number((peer.bodyFatPct - me.bodyFatPct).toFixed(1)),
    proteinDiffG: Math.round(peer.proteinG - me.proteinG),
    restingHrDiff: Math.round(peer.restingHr - me.restingHr),
    benchDiffKg: Number((peer.benchKg - me.benchKg).toFixed(1)),
    totalLiftPeer,
    totalLiftMe,
    totalLiftDiffKg: Number((totalLiftPeer - totalLiftMe).toFixed(1)),
    run5kDiffMin: Number((peer.run5kMin - me.run5kMin).toFixed(1)),
  };
}
