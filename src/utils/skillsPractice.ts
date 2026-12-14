export type SkillDifficulty = 'Easy' | 'Medium' | 'Hard';
export type SkillStatus = 'todo' | 'attempted' | 'solved';

export interface SkillDrill {
  id: string;
  title: string;
  track: string;
  pattern: string;
  difficulty: SkillDifficulty;
  status: SkillStatus;
  estMinutes: number;
  notes?: string;
  solvedAt?: number;
}

export const SKILLS_STORAGE_KEY = 'sankalp_skills_practice_v1';

export const DEFAULT_SKILL_DRILLS: SkillDrill[] = [
  {
    id: 'sk-1',
    title: 'Two Sum & Hash Map Lookup',
    track: 'Algorithms & DSA',
    pattern: 'Hash Map',
    difficulty: 'Easy',
    status: 'todo',
    estMinutes: 15,
    notes: 'Store seen complement index -> O(n) time, O(n) space.',
  },
  {
    id: 'sk-2',
    title: 'Valid Parentheses Stack Balance',
    track: 'Algorithms & DSA',
    pattern: 'Stack',
    difficulty: 'Easy',
    status: 'todo',
    estMinutes: 15,
    notes: 'Push expected closing bracket for fast mismatch check.',
  },
  {
    id: 'sk-3',
    title: 'Longest Substring Without Repeating Chars',
    track: 'Algorithms & DSA',
    pattern: 'Sliding Window',
    difficulty: 'Medium',
    status: 'todo',
    estMinutes: 25,
    notes: 'Move left pointer monotonically to max(left, lastSeen[ch] + 1).',
  },
  {
    id: 'sk-4',
    title: 'Binary Search in Rotated Sorted Array',
    track: 'Algorithms & DSA',
    pattern: 'Binary Search',
    difficulty: 'Medium',
    status: 'todo',
    estMinutes: 25,
    notes: 'Determine which half is sorted before narrowing bounds.',
  },
  {
    id: 'sk-5',
    title: 'LRU Cache (Doubly Linked List + Map)',
    track: 'Algorithms & DSA',
    pattern: 'Design + Hash',
    difficulty: 'Hard',
    status: 'todo',
    estMinutes: 40,
    notes: 'Dummy head/tail sentinels prevent edge-case null checks.',
  },
  {
    id: 'sk-6',
    title: 'Pandas Vectorized GroupBy & Rolling Windows',
    track: 'Python & Data',
    pattern: 'DataFrames',
    difficulty: 'Easy',
    status: 'todo',
    estMinutes: 20,
    notes: 'Avoid .apply() in hot loops; prefer .transform() + .rolling().',
  },
  {
    id: 'sk-7',
    title: 'Statistical A/B Hypothesis & P-Value Check',
    track: 'Python & Data',
    pattern: 'Statistics',
    difficulty: 'Medium',
    status: 'todo',
    estMinutes: 25,
    notes: 'Verify sample size & variance before interpreting significance.',
  },
  {
    id: 'sk-8',
    title: 'Rate Limiter (Token Bucket vs Sliding Log)',
    track: 'System Design',
    pattern: 'API Resilience',
    difficulty: 'Medium',
    status: 'todo',
    estMinutes: 30,
    notes: 'Redis Lua script guarantees atomic check-and-decrement.',
  },
  {
    id: 'sk-9',
    title: 'Idempotent Offline Outbox Sync Engine',
    track: 'System Design',
    pattern: 'Distributed Sync',
    difficulty: 'Hard',
    status: 'todo',
    estMinutes: 35,
    notes: 'Coalesce queued mutations per entity ID and retry transient network faults.',
  },
];

export interface SkillStatsSummary {
  total: number;
  solved: number;
  attempted: number;
  todo: number;
  completionRate: number;
  solvedToday: number;
  byDifficulty: Record<SkillDifficulty, { solved: number; total: number }>;
  nextRecommended: SkillDrill | null;
}

export function cycleSkillStatus(current: SkillStatus): SkillStatus {
  if (current === 'todo') return 'attempted';
  if (current === 'attempted') return 'solved';
  return 'todo';
}

export function computeSkillStats(drills: SkillDrill[], now: number = Date.now()): SkillStatsSummary {
  const byDifficulty: Record<SkillDifficulty, { solved: number; total: number }> = {
    Easy: { solved: 0, total: 0 },
    Medium: { solved: 0, total: 0 },
    Hard: { solved: 0, total: 0 },
  };

  let solved = 0;
  let attempted = 0;
  let todo = 0;
  let solvedToday = 0;

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const todayCutoff = startOfToday.getTime();

  for (const d of drills) {
    byDifficulty[d.difficulty].total += 1;
    if (d.status === 'solved') {
      solved += 1;
      byDifficulty[d.difficulty].solved += 1;
      if (d.solvedAt && d.solvedAt >= todayCutoff) {
        solvedToday += 1;
      }
    } else if (d.status === 'attempted') {
      attempted += 1;
    } else {
      todo += 1;
    }
  }

  const diffOrder: Record<SkillDifficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };
  const statusOrder: Record<SkillStatus, number> = { attempted: 0, todo: 1, solved: 2 };

  const candidates = drills
    .filter((d) => d.status !== 'solved')
    .slice()
    .sort((a, b) => {
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      if (diffOrder[a.difficulty] !== diffOrder[b.difficulty]) {
        return diffOrder[a.difficulty] - diffOrder[b.difficulty];
      }
      return a.estMinutes - b.estMinutes;
    });

  const total = drills.length;
  return {
    total,
    solved,
    attempted,
    todo,
    completionRate: total > 0 ? Math.round((solved / total) * 100) : 0,
    solvedToday,
    byDifficulty,
    nextRecommended: candidates[0] || null,
  };
}
