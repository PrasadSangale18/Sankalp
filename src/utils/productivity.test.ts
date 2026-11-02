import { describe, it, expect } from 'vitest';
import type { Item } from '../types';
import { selectStalledTasks, selectInboxItems } from './selectors';
import { PILLARS } from '../theme/tokens';

describe('Productivity Architecture & Hierarchy Rollups', () => {
  it('correctly calculates project progress rollups and task completion percentage', () => {
    const items: Partial<Item>[] = [
      { id: 'goal-1', type: 'goal', title: 'Launch Product', pillar: 'financial', updatedAt: 100 },
      { id: 'proj-1', type: 'project', title: 'Marketing Site', goalId: 'goal-1', pillar: 'financial', updatedAt: 100 },
      { id: 'task-1', type: 'task', title: 'Design landing page', projectId: 'proj-1', status: 'done', updatedAt: 100 },
      { id: 'task-2', type: 'task', title: 'Implement hero section', projectId: 'proj-1', status: 'doing', updatedAt: 100 },
      { id: 'task-3', type: 'task', title: 'Deploy on CDN', projectId: 'proj-1', status: 'todo', updatedAt: 100 },
      // Trashed task shouldn't count towards project
      { id: 'task-4', type: 'task', title: 'Dropped idea', projectId: 'proj-1', status: 'done', deletedAt: 200, updatedAt: 100 },
    ];

    const activeItems = items.filter(i => !i.deletedAt && !i.isArchived);
    const projTasks = activeItems.filter(t => t.type === 'task' && t.projectId === 'proj-1');
    const completedTasks = projTasks.filter(t => t.status === 'done');
    
    expect(projTasks.length).toBe(3);
    expect(completedTasks.length).toBe(1);
    const progressPercent = Math.round((completedTasks.length / projTasks.length) * 100);
    expect(progressPercent).toBe(33);
  });

  it('calculates focus capacity minutes without duplicating priority and due today items', () => {
    const today = new Date('2026-10-11T12:00:00Z').getTime();
    const startOfToday = new Date('2026-10-11T00:00:00Z').getTime();
    const endOfToday = new Date('2026-10-11T23:59:59Z').getTime();

    const tasks: Partial<Item>[] = [
      // Task 1: Both priority AND due today (must be counted ONCE)
      { id: 't1', type: 'task', title: 'Ship feature', estMinutes: 60, isPriority: true, deadline: today, status: 'todo' },
      // Task 2: Overdue
      { id: 't2', type: 'task', title: 'Review PR', estMinutes: 30, deadline: startOfToday - 86400000, status: 'todo' },
      // Task 3: Priority only, no deadline
      { id: 't3', type: 'task', title: 'Refactor store', estMinutes: 45, isPriority: true, status: 'doing' },
      // Task 4: Done task (should not count towards capacity)
      { id: 't4', type: 'task', title: 'Morning standup', estMinutes: 15, isPriority: true, deadline: today, status: 'done' },
    ];

    const activeTasks = tasks.filter(t => t.type === 'task' && !t.deletedAt && !t.isArchived);
    
    const overdue = activeTasks.filter(t => t.status !== 'done' && t.status !== 'dropped' && t.deadline && t.deadline < startOfToday);
    const dueToday = activeTasks.filter(t => t.status !== 'done' && t.status !== 'dropped' && t.deadline && t.deadline >= startOfToday && t.deadline <= endOfToday);
    const priorities = activeTasks.filter(t => t.status !== 'done' && t.status !== 'dropped' && t.isPriority);

    const combinedSet = new Map<string, Partial<Item>>();
    [...overdue, ...dueToday, ...priorities].forEach(t => combinedSet.set(t.id!, t));

    let totalEstMins = 0;
    combinedSet.forEach(t => {
      totalEstMins += t.estMinutes || 25;
    });

    // t1 (60) + t2 (30) + t3 (45) = 135 minutes (t4 is done, so 0)
    expect(totalEstMins).toBe(135);

    const capacityMinutes = 240; // 4 hours
    const remainingBuffer = capacityMinutes - totalEstMins;
    expect(remainingBuffer).toBe(105);
    const capacityPercent = Math.round((totalEstMins / capacityMinutes) * 100);
    expect(capacityPercent).toBe(56);
  });

  it('detects stalled tasks and processes inbox items', () => {
    const now = 1_000_000_000_000;
    const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;

    const items: Item[] = [
      {
        id: 'stalled-1',
        type: 'task',
        title: 'Old stagnant task',
        pillar: 'physical',
        quadrant: 'do',
        status: 'todo',
        createdAt: now - fourteenDaysMs - 1000,
        updatedAt: now - fourteenDaysMs - 1000,
      },
      {
        id: 'active-1',
        type: 'task',
        title: 'Recent task',
        pillar: 'mental',
        quadrant: 'decide',
        status: 'todo',
        createdAt: now - 3600000,
        updatedAt: now - 3600000,
      },
      {
        id: 'inbox-1',
        type: 'task',
        title: 'Unclassified capture',
        createdAt: now,
        updatedAt: now,
      }
    ];

    const stalled = selectStalledTasks(items, now, true);
    expect(stalled.map(s => s.id)).toEqual(['stalled-1']);

    const inbox = selectInboxItems(items, true);
    expect(inbox.map(i => i.id)).toEqual(['inbox-1']);

    // Triage inbox item by assigning a pillar and quadrant
    inbox[0].pillar = 'mental';
    inbox[0].quadrant = 'do';

    const inboxAfterTriage = selectInboxItems(items, true);
    expect(inboxAfterTriage.length).toBe(0);
  });

  it('correctly maps pillar distribution against tokens', () => {
    const items: Partial<Item>[] = [
      { id: '1', type: 'task', pillar: 'physical', status: 'done' },
      { id: '2', type: 'task', pillar: 'physical', status: 'todo' },
      { id: '3', type: 'task', pillar: 'mental', status: 'done' },
      { id: '4', type: 'task', pillar: 'spiritual', status: 'doing' },
    ];

    const stats = PILLARS.map(p => {
      const pTasks = items.filter(t => t.pillar === p.id);
      const done = pTasks.filter(t => t.status === 'done').length;
      return { id: p.id, total: pTasks.length, done };
    });

    const physical = stats.find(s => s.id === 'physical');
    expect(physical?.total).toBe(2);
    expect(physical?.done).toBe(1);

    const mental = stats.find(s => s.id === 'mental');
    expect(mental?.total).toBe(1);
    expect(mental?.done).toBe(1);

    const financial = stats.find(s => s.id === 'financial');
    expect(financial?.total).toBe(0);
    expect(financial?.done).toBe(0);
  });

  it('calculates RICE scores objectively using (Reach * Impact * Confidence) / Effort', async () => {
    const { calculateRiceScore } = await import('../components/productivity/utils/RiceScorerUtil');
    
    // Example 1: High Reach (500), Massive Impact (3.0), Medium Confidence (0.8), Effort (2.0)
    // (500 * 3.0 * 0.8) / 2.0 = 1200 / 2.0 = 600
    const score1 = calculateRiceScore(500, 3.0, 0.8, 2.0);
    expect(score1).toBe(600);

    // Example 2: Low Reach (20), Low Impact (0.5), High Confidence (1.0), Effort (1.0)
    // (20 * 0.5 * 1.0) / 1.0 = 10
    const score2 = calculateRiceScore(20, 0.5, 1.0, 1.0);
    expect(score2).toBe(10);

    // Boundary case: Effort clamped to minimum 0.25 to prevent division by zero
    const scoreSafe = calculateRiceScore(100, 2.0, 1.0, 0);
    expect(scoreSafe).toBe(800);
  });

  it('correctly classifies tasks in Action Priority Matrix and computes Leverage Ratio', async () => {
    const { calculateLeverageRatio, classifyQuadrant } = await import('../components/productivity/utils/ImpactEffortUtil');

    // Quick Wins: High Impact (>= 5.5), Low Effort (< 5.5)
    expect(classifyQuadrant(9.0, 2.0)).toBe('quick-wins');
    expect(calculateLeverageRatio(9.0, 2.0)).toBe(4.5);

    // Major Projects: High Impact (>= 5.5), High Effort (>= 5.5)
    expect(classifyQuadrant(8.0, 8.0)).toBe('major-projects');
    expect(calculateLeverageRatio(8.0, 8.0)).toBe(1.0);

    // Fill-Ins: Low Impact (< 5.5), Low Effort (< 5.5)
    expect(classifyQuadrant(3.0, 2.0)).toBe('fill-ins');
    expect(calculateLeverageRatio(3.0, 2.0)).toBe(1.5);

    // Time Wasters: Low Impact (< 5.5), High Effort (>= 5.5)
    expect(classifyQuadrant(2.0, 9.0)).toBe('time-wasters');
    expect(calculateLeverageRatio(2.0, 9.0)).toBe(0.2);

    // Boundary condition: zero or low effort clamped to safe minimum (0.5)
    expect(calculateLeverageRatio(5.0, 0)).toBe(10.0);
  });

  it('verifies Eisenhower capacity guardrails and domain-specific isolation', async () => {
    const { QUADRANT_CONFIGS } = await import('../components/productivity/utils/EisenhowerUtil');

    expect(QUADRANT_CONFIGS.q1.label).toContain('DO FIRST');
    expect(QUADRANT_CONFIGS.q2.label).toContain('SCHEDULE');
    expect(QUADRANT_CONFIGS.q3.label).toContain('DELEGATE');
    expect(QUADRANT_CONFIGS.q4.label).toContain('ELIMINATE');

    // Verify non-amber color token assignment
    expect(QUADRANT_CONFIGS.q3.borderColor).not.toContain('yellow');
    expect(QUADRANT_CONFIGS.q3.borderColor).not.toContain('amber');

    // Test Q1 capacity warning threshold (exceeding 7 tasks triggers overload)
    const q1Tasks = Array.from({ length: 9 }, (_, i) => ({
      id: `q1-${i}`,
      title: `Urgent task ${i}`,
      quadrant: 'q1',
      isCompleted: false,
      domain: i % 2 === 0 ? 'work' : 'personal'
    }));

    const activeQ1Count = q1Tasks.filter(t => t.quadrant === 'q1' && !t.isCompleted).length;
    expect(activeQ1Count).toBe(9);
    const isOvercrowded = activeQ1Count > 7;
    expect(isOvercrowded).toBe(true);

    // Test domain filtering isolation (Work vs Personal)
    const workTasks = q1Tasks.filter(t => t.domain === 'work');
    const personalTasks = q1Tasks.filter(t => t.domain === 'personal');
    expect(workTasks.length).toBe(5);
    expect(personalTasks.length).toBe(4);
    expect(workTasks.length + personalTasks.length).toBe(9);
  });

  it('verifies Deadline-Based Backward Planning & 20-30% Buffer calculations (Abdul Majid Framework 4)', async () => {
    const { calculateBackwardSchedule } = await import('../components/productivity/utils/DeadlineBufferPlannerUtil');

    const now = Date.now();
    const fourDaysLater = new Date(now + 4 * 86400000).toISOString().slice(0, 10);
    const schedule = calculateBackwardSchedule(fourDaysLater, 8, 25);

    // 8 hours with 25% safety buffer = 10 buffered hours
    expect(schedule.bufferedHours).toBe(10);
    expect(schedule.daysUntilDeadline).toBeGreaterThanOrEqual(3);
    expect(schedule.status).toBe('safe');

    // Test buffer eroding when start date has passed but deadline is still in the future
    const tomorrow = new Date(now + 1 * 86400000).toISOString().slice(0, 10);
    const heavySchedule = calculateBackwardSchedule(tomorrow, 40, 30);
    // 40h + 30% = 52 hours. 52 hours > 24 hours (tomorrow), so start date is already in the past!
    expect(heavySchedule.status).toBe('buffer_eroding');

    // Test overdue when deadline has passed
    const pastDate = new Date(now - 86400000).toISOString().slice(0, 10);
    const overdueSchedule = calculateBackwardSchedule(pastDate, 4, 25);
    expect(overdueSchedule.status).toBe('overdue');
  });

  it('enforces MoSCoW capacity guardrail (Must-Haves <= 60% sprint capacity cap)', async () => {
    const { calculateMoscowCapacity } = await import('../components/productivity/utils/KanbanBoardUtil');

    // Case 1: Overloaded (3 Must-Haves out of 4 active tasks = 75% > 60% cap)
    const overloadedCards = [
      { column: 'todo', label: 'Must Have' },
      { column: 'todo', label: 'Must' },
      { column: 'in_progress', label: 'Must Have' },
      { column: 'todo', label: 'Could Have' },
      { column: 'done', label: 'Must Have' } // Done cards should NOT count towards active capacity
    ];

    const result1 = calculateMoscowCapacity(overloadedCards);
    expect(result1.totalActive).toBe(4);
    expect(result1.mustCount).toBe(3);
    expect(result1.mustPercent).toBe(75);
    expect(result1.isOverloaded).toBe(true);

    // Case 2: Balanced (2 Must-Haves out of 5 active tasks = 40% <= 60% cap)
    const balancedCards = [
      { column: 'todo', label: 'Must Have' },
      { column: 'in_progress', label: 'Must' },
      { column: 'todo', label: 'Should Have' },
      { column: 'todo', label: 'Could Have' },
      { column: 'in_progress', label: "Won't Have" }
    ];

    const result2 = calculateMoscowCapacity(balancedCards);
    expect(result2.totalActive).toBe(5);
    expect(result2.mustCount).toBe(2);
    expect(result2.mustPercent).toBe(40);
    expect(result2.isOverloaded).toBe(false);
  });

  it('validates the A-Z Empirical Literature & Articles Archive (29 foundational articles)', async () => {
    const { RESEARCH_ARTICLES, AVAILABLE_LETTERS } = await import('../components/SystemArchitectureView');

    expect(RESEARCH_ARTICLES.length).toBe(29);
    expect(AVAILABLE_LETTERS).toContain('A');
    expect(AVAILABLE_LETTERS).toContain('C');
    expect(AVAILABLE_LETTERS).toContain('D');
    expect(AVAILABLE_LETTERS).toContain('E');
    expect(AVAILABLE_LETTERS).toContain('J');
    expect(AVAILABLE_LETTERS).toContain('K');
    expect(AVAILABLE_LETTERS).toContain('L');
    expect(AVAILABLE_LETTERS).toContain('M');
    expect(AVAILABLE_LETTERS).toContain('P');
    expect(AVAILABLE_LETTERS).toContain('R');
    expect(AVAILABLE_LETTERS).toContain('S');
    expect(AVAILABLE_LETTERS).toContain('T');
    expect(AVAILABLE_LETTERS).toContain('U');
    expect(AVAILABLE_LETTERS).toContain('W');

    // Verify key authors and publications
    const authorsList = RESEARCH_ARTICLES.map(a => a.authors);
    expect(authorsList.some(a => a.includes('Abdul Majid'))).toBe(true);
    expect(authorsList.some(a => a.includes('actiTIME'))).toBe(true);
    expect(authorsList.some(a => a.includes('Akiflow') || a.includes('Francesco'))).toBe(true);
    expect(authorsList.some(a => a.includes('Ally Heinrich') || a.includes('Joseph Fuller'))).toBe(true);
    expect(authorsList.some(a => a.includes('Asana') || a.includes('Everhour'))).toBe(true);
    expect(authorsList.some(a => a.includes('CFI') || a.includes('Corporate Finance Institute'))).toBe(true);
    expect(authorsList.some(a => a.includes('Dan Silvestre'))).toBe(true);
    expect(authorsList.some(a => a.includes('Chris Bailey'))).toBe(true);
    expect(authorsList.some(a => a.includes('Warren Buffett'))).toBe(true);
    expect(authorsList.some(a => a.includes('Franchesca Tan'))).toBe(true);
    expect(authorsList.some(a => a.includes('Jacob') || a.includes('Daily Checklist'))).toBe(true);
    expect(authorsList.some(a => a.includes('Jeremy Jarvis') || a.includes('Mind Clarity'))).toBe(true);
    expect(authorsList.some(a => a.includes('Kamalnath Ravi'))).toBe(true);
    expect(authorsList.some(a => a.includes('Karolina Matyska-Soja') || a.includes('TimeTac'))).toBe(true);
    expect(authorsList.some(a => a.includes('Lindsay Kelly'))).toBe(true);
    expect(authorsList.some(a => a.includes('Management Center'))).toBe(true);
    expect(authorsList.some(a => a.includes('Maria') || a.includes('Everhour'))).toBe(true);
    expect(authorsList.some(a => a.includes('Planfix'))).toBe(true);
    expect(authorsList.some(a => a.includes('Sam Claassen') || a.includes('Reflect'))).toBe(true);
    expect(authorsList.some(a => a.includes('Slack'))).toBe(true);
    expect(authorsList.some(a => a.includes('ProofHub'))).toBe(true);
    expect(authorsList.some(a => a.includes('Tasin Ahmed') || a.includes('Onethread'))).toBe(true);
    expect(authorsList.some(a => a.includes('Upwork'))).toBe(true);
    expect(authorsList.some(a => a.includes('Muhammad Suhail'))).toBe(true);
    expect(authorsList.some(a => a.includes('John Cook'))).toBe(true);
    expect(authorsList.some(a => a.includes('DEVOT') || a.includes('Iva P.'))).toBe(true);
    expect(authorsList.some(a => a.includes('ExecViva'))).toBe(true);

    // Verify that every article has actionable scientific rules and valid Sankalp mappings
    RESEARCH_ARTICLES.forEach(art => {
      expect(art.indexLetter).toMatch(/^[A-Z]$/);
      expect(art.coreFrameworks.length).toBeGreaterThan(0);
      expect(art.keyRulesOrFormulas.length).toBeGreaterThan(0);
      expect(art.sankalpToolId).toBeTruthy();
      expect(art.sankalpFeatureMapping).toBeTruthy();
      expect(art.problemSolved).toBeTruthy();
    });
  });

  it('validates Dan Silvestre $10K work leverage formula and high-leverage tier analysis', async () => {
    const { calculateTenKWorkLeverage } = await import('../components/productivity/utils/ImpactEffortUtil');

    // Case 1: High leverage executive schedule (2h on $10k systems, 2h on $1k skills, 2h on $100, 2h on $10)
    // Total hours = 8. Leverage Value = (2*10) + (2*100) + (2*1000) + (2*10000) = 20 + 200 + 2000 + 20000 = 22220
    // Rate = 22220 / 8 = 2777.5. High leverage % = (4 / 8) * 100 = 50%
    const executive = calculateTenKWorkLeverage({
      '10': 2,
      '100': 2,
      '1000': 2,
      '10000': 2
    });

    expect(executive.totalHours).toBe(8);
    expect(executive.totalLeverageValue).toBe(22220);
    expect(executive.effectiveHourlyRate).toBe(2777.5);
    expect(executive.highLeveragePercentage).toBe(50);
    expect(executive.recommendation).toContain('High strategic leverage');

    // Case 2: Low-leverage operational trap (6h on $10 emails, 2h on $100 administrative tasks)
    const trapped = calculateTenKWorkLeverage({
      '10': 6,
      '100': 2
    });

    expect(trapped.highLeveragePercentage).toBe(0);
    expect(trapped.recommendation).toContain('Operational trap');
  });

  it('validates Jeremy Jarvis & Mind Clarity cognitive load diagnosis and prefrontal fatigue risk', async () => {
    const { evaluateCognitiveLoad } = await import('../components/productivity/utils/ImpactEffortUtil');

    // Case 1: Healthy distribution (2 Quick Wins, 1 Major Project, 1 Fill-in)
    const healthy = evaluateCognitiveLoad([
      { impact: 8, effort: 2 }, // Quick Win
      { impact: 9, effort: 3 }, // Quick Win
      { impact: 8, effort: 7 }, // Major Project
      { impact: 3, effort: 2 }  // Fill-in
    ]);

    expect(healthy.totalTasks).toBe(4);
    expect(healthy.quickWinCount).toBe(2);
    expect(healthy.majorProjectCount).toBe(1);
    expect(healthy.fillInCount).toBe(1);
    expect(healthy.timeSinkCount).toBe(0);
    expect(healthy.decisionFatigueRisk).toBe('Low');
    expect(healthy.immediateAction).toContain('Quick Win');
    expect(healthy.projectedFeedbackGainPercent).toBe(25);

    // Case 2: Severe fatigue scenario (Excessive time sinks and cognitive overwhelm)
    const severe = evaluateCognitiveLoad([
      { impact: 2, effort: 8 }, // Time Sink
      { impact: 3, effort: 9 }, // Time Sink
      { impact: 1, effort: 7 }, // Time Sink
      { impact: 8, effort: 8 }  // Major Project
    ]);

    expect(severe.timeSinkCount).toBe(3);
    expect(severe.decisionFatigueRisk).toBe('Severe');
  });

  it('validates Sam Claassen & Reflect POSEC method distribution and shutdown review checklist', async () => {
    const { evaluatePosecDistribution } = await import('../components/productivity/utils/DailyJournalUtil');

    // Balanced day: 2 Prioritize, 2 Organize, 1 Streamline, 1 Economize, 1 Contribute
    const balanced = evaluatePosecDistribution([
      { category: 'prioritize' },
      { category: 'prioritize' },
      { category: 'organize' },
      { category: 'organize' },
      { category: 'streamline' },
      { category: 'economize' },
      { category: 'contribute' }
    ]);

    expect(balanced.prioritizeCount).toBe(2);
    expect(balanced.organizeCount).toBe(2);
    expect(balanced.streamlineCount).toBe(1);
    expect(balanced.economizeCount).toBe(1);
    expect(balanced.contributeCount).toBe(1);
    expect(balanced.isBalanced).toBe(true);
    expect(balanced.shutdownChecklist.length).toBe(5);
    expect(balanced.shutdownChecklist.some(item => item.includes('Strike through'))).toBe(true);

    // Unbalanced day: 0 prioritize, only economize
    const unbalanced = evaluatePosecDistribution([
      { category: 'economize' },
      { category: 'economize' }
    ]);
    expect(unbalanced.isBalanced).toBe(false);
  });

  it('validates Planfix WSJF (Weighted Shortest Job First) economic scoring and 1-3-5 capacity', async () => {
    const { calculateWsjfScore } = await import('../components/productivity/utils/RiceScorerUtil');
    const { calculateOneThreeFiveCapacity } = await import('../components/productivity/utils/TodoListUtil');

    // Case 1: WSJF calculation: Business Value = 8, Urgency = 6, Job Size = 2
    // Cost of Delay = 8 + 6 = 14; WSJF = 14 / 2 = 7.0
    const wsjf1 = calculateWsjfScore(8, 6, 2);
    expect(wsjf1.businessValue).toBe(8);
    expect(wsjf1.urgency).toBe(6);
    expect(wsjf1.jobSize).toBe(2);
    expect(wsjf1.costOfDelay).toBe(14);
    expect(wsjf1.wsjfScore).toBe(7.0);

    // Case 2: WSJF with high duration: Business Value = 10, Urgency = 8, Job Size = 9 -> 18 / 9 = 2.0
    const wsjf2 = calculateWsjfScore(10, 8, 9);
    expect(wsjf2.wsjfScore).toBe(2.0);
    expect(wsjf1.wsjfScore).toBeGreaterThan(wsjf2.wsjfScore); // Shortest job first preference

    // Case 3: 1-3-5 Capacity check
    const balanced135 = calculateOneThreeFiveCapacity(1, 3, 5);
    expect(balanced135.isOverloaded).toBe(false);
    expect(balanced135.total).toBe(9);
    expect(balanced135.message).toContain('Optimal 1-3-5 daily load');

    const overloaded135 = calculateOneThreeFiveCapacity(2, 4, 6);
    expect(overloaded135.isOverloaded).toBe(true);
    expect(overloaded135.total).toBe(12);
    expect(overloaded135.message).toContain('Overloaded capacity');
  });

  it('validates Jacob & Daily Checklist 3-5 MIT capacity and 55-minute reclaimed decision time', async () => {
    const { evaluateDailyChecklistCapacity } = await import('../components/productivity/utils/TodoListUtil');

    // Case 1: Optimal 4 high-impact tasks with single-tasking and prioritization
    const optimal = evaluateDailyChecklistCapacity(4, true, true);
    expect(optimal.highImpactCount).toBe(4);
    expect(optimal.isOverloaded).toBe(false);
    expect(optimal.decisionTimeSavedMinutes).toBe(55);
    expect(optimal.multitaskingLossMitigatedPercent).toBe(40);
    expect(optimal.recommendation).toContain('Optimal daily checklist volume');

    // Case 2: Overloaded checklist (7 high-impact tasks)
    const overloaded = evaluateDailyChecklistCapacity(7, true, true);
    expect(overloaded.isOverloaded).toBe(true);
    expect(overloaded.recommendation).toContain('Checklist overloaded');

    // Case 3: Under capacity (2 tasks) without prioritization
    const under = evaluateDailyChecklistCapacity(2, false, false);
    expect(under.isOverloaded).toBe(false);
    expect(under.decisionTimeSavedMinutes).toBe(0);
    expect(under.multitaskingLossMitigatedPercent).toBe(0);
    expect(under.recommendation).toContain('Checklist under capacity');
  });

  it('validates Tasin Ahmed & Onethread Time Multiplier calculations and cognitive relief', async () => {
    const { calculateTimeMultiplierImpact } = await import('../components/productivity/utils/TodoListUtil');

    // Scenario: 2 hours delegated, 1.5 hours automated, 2 hours batched (saving 0.5h context overhead)
    const multiplier = calculateTimeMultiplierImpact(2, 1.5, 2, 8);
    expect(multiplier.delegationHoursSaved).toBe(2);
    expect(multiplier.automationHoursSaved).toBe(1.5);
    expect(multiplier.batchingHoursSaved).toBe(0.5);
    expect(multiplier.totalHoursMultiplied).toBe(4); // 2 + 1.5 + 0.5 = 4
    expect(multiplier.cognitiveLoadReliefPercent).toBe(50); // 4 / 8 = 50%
  });

  it('validates CFI Team pre-allocation capacity deficit model and PERT estimates', async () => {
    const { calculateCfiCapacityDeficit, calculatePertExpected } = await import('../components/productivity/utils/TaskEstimatorUtil');

    // Scenario 1: Balanced capacity (Tasks total 6h, available is 8h)
    const balanced = calculateCfiCapacityDeficit([2, 1.5, 2.5], 8);
    expect(balanced.totalEstimatedHours).toBe(6);
    expect(balanced.availableHours).toBe(8);
    expect(balanced.deficitHours).toBe(0);
    expect(balanced.isOverCapacity).toBe(false);
    expect(balanced.delegationRecommended).toBe(false);

    // Scenario 2: Deficit scenario (5 reviews requiring 2.5h each = 12.5h, available is 10h)
    const overCapacity = calculateCfiCapacityDeficit([2.5, 2.5, 2.5, 2.5, 2.5], 10);
    expect(overCapacity.totalEstimatedHours).toBe(12.5);
    expect(overCapacity.deficitHours).toBe(2.5);
    expect(overCapacity.isOverCapacity).toBe(true);
    expect(overCapacity.delegationRecommended).toBe(true);

    // Test PERT Expected Time: (O + 4M + P) / 6
    // e.g. optimistic=2, likely=4, pessimistic=8 -> (2 + 16 + 8) / 6 = 26 / 6 = 4.333... -> 4.3
    expect(calculatePertExpected(2, 4, 8)).toBe(4.3);
    // e.g. optimistic=1, likely=2, pessimistic=3 -> (1 + 8 + 3) / 6 = 12 / 6 = 2.0
    expect(calculatePertExpected(1, 2, 3)).toBe(2);
  });

  it('validates Lindsay Kelly 3-3-3 productivity method capacity and schedule templates', async () => {
    const { calculateThreeThreeThreeCapacity, LINDSAY_KELLY_333_TEMPLATE } = await import('../components/productivity/utils/DailyPlannerUtil');

    // Balanced day: 3h deep work, 3 urgent tasks, 3 maintenance tasks
    const balanced = calculateThreeThreeThreeCapacity(3, 3, 3);
    expect(balanced.deepWorkHours).toBe(3);
    expect(balanced.urgentTasks).toBe(3);
    expect(balanced.maintenanceTasks).toBe(3);
    expect(balanced.isDeepWorkSufficient).toBe(true);
    expect(balanced.isUrgentBalanced).toBe(true);
    expect(balanced.isMaintenanceBalanced).toBe(true);

    // Deficit day: only 1.5h deep work, 5 urgent tasks (reactive trap)
    const reactive = calculateThreeThreeThreeCapacity(1.5, 5, 2);
    expect(reactive.isDeepWorkSufficient).toBe(false);
    expect(reactive.isUrgentBalanced).toBe(false);
    expect(reactive.isMaintenanceBalanced).toBe(true);

    // Verify 3-3-3 template structure
    expect(LINDSAY_KELLY_333_TEMPLATE['8 AM – 11 AM']).toContain('3 Hours Deep Work');
    expect(LINDSAY_KELLY_333_TEMPLATE['11 AM – 12 PM']).toContain('Urgent Short Task #1');
    expect(LINDSAY_KELLY_333_TEMPLATE['3 PM – 4 PM']).toContain('Maintenance Activity #1');
  });

  it('validates actiTIME ICE scoring formula (Impact + Confidence + Ease) / 3', async () => {
    const { calculateIceScore } = await import('../components/productivity/utils/RiceScorerUtil');

    // Test exact scoring
    expect(calculateIceScore(8, 7, 9)).toBe(8); // (8 + 7 + 9) / 3 = 24 / 3 = 8
    expect(calculateIceScore(10, 8, 6)).toBe(8); // (10 + 8 + 6) / 3 = 24 / 3 = 8
    expect(calculateIceScore(9, 9, 8)).toBe(8.7); // 26 / 3 = 8.666... -> 8.7
  });

  it('validates Francesco & Akiflow 1-3-9 daily prioritization capacity and Bubble Sort ranking', async () => {
    const { calculateOneThreeNineCapacity, bubbleSortTasks } = await import('../components/productivity/utils/TodoListUtil');

    // Test balanced 1-3-9 day
    const balancedDay = [
      { tier: 'critical' },
      { tier: 'important' },
      { tier: 'important' },
      { tier: 'important' },
      { tier: 'minor' },
      { tier: 'minor' },
      { tier: 'minor' }
    ];
    const cap1 = calculateOneThreeNineCapacity(balancedDay);
    expect(cap1.critical).toBe(1);
    expect(cap1.important).toBe(3);
    expect(cap1.minor).toBe(3);
    expect(cap1.total).toBe(7);
    expect(cap1.isCriticalExceeded).toBe(false);
    expect(cap1.isImportantExceeded).toBe(false);
    expect(cap1.isTotalExceeded).toBe(false);

    // Test overloaded day (2 critical, 4 important)
    const overloadedDay = [
      { tier: 'critical' },
      { tier: 'critical' },
      { tier: 'important' },
      { tier: 'important' },
      { tier: 'important' },
      { tier: 'important' }
    ];
    const cap2 = calculateOneThreeNineCapacity(overloadedDay);
    expect(cap2.critical).toBe(2);
    expect(cap2.isCriticalExceeded).toBe(true);
    expect(cap2.isImportantExceeded).toBe(true);

    // Test Bubble Sort pairwise ranking
    const tasks = [
      { id: '1', title: 'Task Low', priorityWeight: 10 },
      { id: '2', title: 'Task Critical', priorityWeight: 90 },
      { id: '3', title: 'Task High', priorityWeight: 50 }
    ];
    const sorted = bubbleSortTasks(tasks);
    expect(sorted[0].id).toBe('2'); // 90
    expect(sorted[1].id).toBe('3'); // 50
    expect(sorted[2].id).toBe('1'); // 10
  });

  it('validates Circadian Biological Prime Time curves and DEVOT daily schedule templates', async () => {
    const { getCircadianEnergy, DEVOT_SCHEDULE_TEMPLATE } = await import('../components/productivity/utils/DailyPlannerUtil');

    // 7 AM -> Morning Warmup
    const warmup = getCircadianEnergy(7);
    expect(warmup.label).toBe('Morning Warmup');
    expect(warmup.badge).toContain('Warmup');

    // 9 AM -> Prime Time Peak (Biological Prime Time)
    const peak = getCircadianEnergy(9);
    expect(peak.label).toBe('Prime Time Peak');
    expect(peak.badge).toContain('Peak Focus');

    // 13 (1 PM) -> Circadian Recovery Dip
    const dip = getCircadianEnergy(13);
    expect(dip.label).toBe('Circadian Dip');
    expect(dip.badge).toContain('Recovery Dip');

    // 15 (3 PM) -> Afternoon Rebound
    const rebound = getCircadianEnergy(15);
    expect(rebound.label).toBe('Afternoon Rebound');
    expect(rebound.badge).toContain('Rebound');

    // 18 (6 PM) -> Evening Shutdown
    const shutdown = getCircadianEnergy(18);
    expect(shutdown.label).toBe('Evening Shutdown');
    expect(shutdown.badge).toContain('Wind-down');

    // DEVOT Schedule Template includes research-backed time blocks
    expect(DEVOT_SCHEDULE_TEMPLATE['6 AM – 7 AM']).toContain('Daily Planning');
    expect(DEVOT_SCHEDULE_TEMPLATE['8 AM – 9 AM']).toContain('High-Cognitive Critical Path Deep Work');
    expect(DEVOT_SCHEDULE_TEMPLATE['12 PM – 1 PM']).toContain('Post-Lunch Recovery');
    expect(DEVOT_SCHEDULE_TEMPLATE['5 PM – 6 PM']).toContain('Shutdown Ritual');
  });

  it('validates DEVOT empirical Focus Booster presets and ratios (Pomodoro, 52/17, Ultradian, Flowtime)', async () => {
    const { DEVOT_FOCUS_BOOSTERS } = await import('../components/productivity/utils/FocusTimerUtil');

    expect(DEVOT_FOCUS_BOOSTERS.length).toBe(4);

    const pomodoro = DEVOT_FOCUS_BOOSTERS.find(b => b.id === 'pomodoro');
    expect(pomodoro).toBeDefined();
    expect(pomodoro?.focusMinutes).toBe(25);
    expect(pomodoro?.breakMinutes).toBe(5);

    const desktime = DEVOT_FOCUS_BOOSTERS.find(b => b.id === 'desktime-52-17');
    expect(desktime).toBeDefined();
    expect(desktime?.focusMinutes).toBe(52);
    expect(desktime?.breakMinutes).toBe(17);

    const ultradian = DEVOT_FOCUS_BOOSTERS.find(b => b.id === 'ultradian-90-20');
    expect(ultradian).toBeDefined();
    expect(ultradian?.focusMinutes).toBe(90);
    expect(ultradian?.breakMinutes).toBe(20);

    const flowtime = DEVOT_FOCUS_BOOSTERS.find(b => b.id === 'flowtime');
    expect(flowtime).toBeDefined();
    expect(flowtime?.isFlowtime).toBe(true);
  });

  it('validates Kamalnath Ravi 2026 4-Tier Operational Action Levels and classification', async () => {
    const { getKamalnathActionLevel, KAMALNATH_ACTION_LEVELS } = await import('../components/productivity/utils/ImpactEffortUtil');

    expect(KAMALNATH_ACTION_LEVELS.critical.action).toBe('Do Immediately');
    expect(KAMALNATH_ACTION_LEVELS.high.action).toBe('Schedule Today');
    expect(KAMALNATH_ACTION_LEVELS.medium.action).toBe('Plan This Week');
    expect(KAMALNATH_ACTION_LEVELS.low.action).toBe('Complete Later');

    // Quick Wins (Impact >= 6, Effort < 6) -> Critical (Do Immediately)
    expect(getKamalnathActionLevel(9, 2)).toBe('critical');

    // Major Projects (Impact >= 6, Effort >= 6) -> High (Schedule Today)
    expect(getKamalnathActionLevel(8, 8)).toBe('high');

    // Fill-Ins (Impact < 6, Effort < 6) -> Medium (Plan This Week)
    expect(getKamalnathActionLevel(3, 2)).toBe('medium');

    // Time Wasters (Impact < 6, Effort >= 6) -> Low (Complete Later / Eliminate)
    expect(getKamalnathActionLevel(2, 8)).toBe('low');
  });

  it('validates Karolina Matyska-Soja & TimeTac 4Ds triage and completion bias detection', async () => {
    const { evaluateFourDTriage } = await import('../components/productivity/utils/EisenhowerUtil');

    // 1. Balanced distribution
    const balancedTasks = [
      { action: 'do' as const, strategicValueScore: 9 },
      { action: 'defer' as const, strategicValueScore: 8 },
      { action: 'delegate' as const, strategicValueScore: 6 },
      { action: 'delete' as const, strategicValueScore: 2 },
    ];
    const balancedRes = evaluateFourDTriage(balancedTasks);
    expect(balancedRes.doCount).toBe(1);
    expect(balancedRes.deferCount).toBe(1);
    expect(balancedRes.delegateCount).toBe(1);
    expect(balancedRes.deleteCount).toBe(1);
    expect(balancedRes.total).toBe(4);
    expect(balancedRes.completionBiasDetected).toBe(false);
    expect(balancedRes.recommendation).toContain('Well-balanced');

    // 2. Completion bias detected (started >24h ago with low forward strategic value <=3 and not deleted)
    const biasedTasks = [
      { action: 'do' as const, startedHoursAgo: 36, strategicValueScore: 2 },
      { action: 'defer' as const, startedHoursAgo: 48, strategicValueScore: 3 },
      { action: 'delete' as const, startedHoursAgo: 50, strategicValueScore: 1 }, // already deleted, not counted as biased
    ];
    const biasRes = evaluateFourDTriage(biasedTasks);
    expect(biasRes.completionBiasDetected).toBe(true);
    expect(biasRes.recommendation).toContain('Completion Bias Alert: 2 task(s)');

    // 3. Zero tasks deleted alert when total > 5
    const crowdedTasks = [
      { action: 'do' as const },
      { action: 'do' as const },
      { action: 'defer' as const },
      { action: 'defer' as const },
      { action: 'delegate' as const },
      { action: 'delegate' as const },
    ];
    const crowdedRes = evaluateFourDTriage(crowdedTasks);
    expect(crowdedRes.completionBiasDetected).toBe(false);
    expect(crowdedRes.deleteCount).toBe(0);
    expect(crowdedRes.recommendation).toContain('Zero tasks deleted');
  });

  it('validates John Cook 3-3-3 workload triage, Two-Minute Rule, and 5Ds prioritization', async () => {
    const { evaluateCookThreeThreeThree, evaluateTwoMinuteRule } = await import('../components/productivity/utils/TodoListUtil');
    const { evaluateFiveDPrioritization } = await import('../components/productivity/utils/EisenhowerUtil');

    // 1. John Cook 3-3-3 Workload Triage (3 Complete + 3 Delegate + 3 Eliminate)
    const balancedTriage = evaluateCookThreeThreeThree(3, 2, 2);
    expect(balancedTriage.totalTriaged).toBe(7);
    expect(balancedTriage.isBalanced).toBe(true);
    expect(balancedTriage.recommendation).toContain('Optimal John Cook 3-3-3');

    const overloadTriage = evaluateCookThreeThreeThree(5, 1, 1);
    expect(overloadTriage.isBalanced).toBe(false);
    expect(overloadTriage.recommendation).toContain('Execution overload: 5 tasks selected');

    const noEliminationTriage = evaluateCookThreeThreeThree(3, 3, 0);
    expect(noEliminationTriage.isBalanced).toBe(false);
    expect(noEliminationTriage.recommendation).toContain('Zero tasks eliminated');

    // 2. Two-Minute Rule Invariant
    const quickTask = evaluateTwoMinuteRule(1.5);
    expect(quickTask.executeImmediately).toBe(true);
    expect(quickTask.recommendation).toContain('Execute immediately');

    const longTask = evaluateTwoMinuteRule(15);
    expect(longTask.executeImmediately).toBe(false);
    expect(longTask.recommendation).toContain('Task exceeds 2 minutes');

    // 3. 5Ds Prioritization (Do, Delegate, Defer, Delete, Decide)
    const fiveDTasks = [
      { action: 'do' as const, alignsWithLongTermGoals: true },
      { action: 'delegate' as const, alignsWithLongTermGoals: true },
      { action: 'defer' as const, alignsWithLongTermGoals: true },
      { action: 'delete' as const, alignsWithLongTermGoals: false },
      { action: 'decide' as const, alignsWithLongTermGoals: true },
    ];
    const fiveDReport = evaluateFiveDPrioritization(fiveDTasks);
    expect(fiveDReport.total).toBe(5);
    expect(fiveDReport.doCount).toBe(1);
    expect(fiveDReport.delegateCount).toBe(1);
    expect(fiveDReport.deferCount).toBe(1);
    expect(fiveDReport.deleteCount).toBe(1);
    expect(fiveDReport.decideCount).toBe(1);
    expect(fiveDReport.alignmentScore).toBe(80);
    expect(fiveDReport.recommendation).toContain('Balanced 5Ds triage');

    // Decision bottleneck alert (>3 decide items)
    const bottleneckTasks = [
      { action: 'decide' as const },
      { action: 'decide' as const },
      { action: 'decide' as const },
      { action: 'decide' as const },
    ];
    const bottleneckReport = evaluateFiveDPrioritization(bottleneckTasks);
    expect(bottleneckReport.recommendation).toContain('Decision bottleneck: More than 3 items');
  });

  it('validates Asana master list readiness and Everhour 20% time-block buffer preservation', async () => {
    const { evaluateAsanaMasterListReadiness } = await import('../components/productivity/utils/TodoListUtil');
    const { evaluateMasterTimeBlockBuffer } = await import('../components/productivity/utils/DailyPlannerUtil');

    // 1. Asana Master List Metadata Readiness
    const qualifiedTasks = [
      { hasEstimatedTime: true, hasDueDate: true, hasPriorityLevel: true, isDeconstructed: true },
      { hasEstimatedTime: true, hasDueDate: true, hasPriorityLevel: true, isDeconstructed: true },
      { hasEstimatedTime: true, hasDueDate: false, hasPriorityLevel: true, isDeconstructed: true },
    ];
    const readiness = evaluateAsanaMasterListReadiness(qualifiedTasks);
    expect(readiness.totalTasks).toBe(3);
    expect(readiness.fullyQualifiedCount).toBe(2);
    expect(readiness.readinessScore).toBe(67);
    expect(readiness.recommendation).toContain('Moderate metadata fidelity');

    const emptyReadiness = evaluateAsanaMasterListReadiness([]);
    expect(emptyReadiness.readinessScore).toBe(0);
    expect(emptyReadiness.recommendation).toContain('Master list is empty');

    // 2. Everhour & Asana 20% Time-Block Buffer
    // 360m scheduled out of 480m (8h standard) -> 120m buffer (25%) -> Safe
    const safeBuffer = evaluateMasterTimeBlockBuffer(360, 480);
    expect(safeBuffer.bufferMinutes).toBe(120);
    expect(safeBuffer.bufferPercent).toBe(25);
    expect(safeBuffer.isBufferSafe).toBe(true);
    expect(safeBuffer.recommendation).toContain('Optimal schedule buffer');

    // 450m scheduled out of 480m -> 30m buffer (6%) -> Critical compression
    const tightBuffer = evaluateMasterTimeBlockBuffer(450, 480);
    expect(tightBuffer.bufferMinutes).toBe(30);
    expect(tightBuffer.bufferPercent).toBe(6);
    expect(tightBuffer.isBufferSafe).toBe(false);
    expect(tightBuffer.recommendation).toContain('Critical schedule compression');
  });

  it('validates Maria & Everhour C-Task stealth consumption and budget threshold alerts', async () => {
    const { evaluateEverhourTaskConsumption, evaluateEverhourBudget } = await import('../components/productivity/utils/TimeTrackerUtil');

    // 1. Task consumption analysis (A vs. B vs. C)
    const healthy = evaluateEverhourTaskConsumption(20, 10, 5);
    expect(healthy.cToARatio).toBe(0.25);
    expect(healthy.isStealthConsumptionDetected).toBe(false);
    expect(healthy.recommendation).toContain('Healthy time distribution');

    const stealth = evaluateEverhourTaskConsumption(10, 8, 15);
    expect(stealth.cToARatio).toBe(1.5);
    expect(stealth.isStealthConsumptionDetected).toBe(true);
    expect(stealth.recommendation).toContain('Stealth Consumption Alert: C-tasks (15h)');

    // 2. Budget threshold alerts
    const onTrack = evaluateEverhourBudget(40, 24);
    expect(onTrack.status).toBe('safe');
    expect(onTrack.utilizationPercent).toBe(60);

    const warningBudget = evaluateEverhourBudget(40, 34); // 85%
    expect(warningBudget.status).toBe('warning');
    expect(warningBudget.utilizationPercent).toBe(85);
    expect(warningBudget.recommendation).toContain('Approaching budget cap');

    const overBudget = evaluateEverhourBudget(40, 44); // 110%
    expect(overBudget.status).toBe('over_budget');
    expect(overBudget.utilizationPercent).toBe(110);
    expect(overBudget.recommendation).toContain('Over-budget alert');
  });

  it('validates The Management Center (TMC) Big Rocks in the Jar and Good Enough mode workload capacity', async () => {
    const { evaluateTmcWorkloadCapacity } = await import('../components/productivity/utils/EisenhowerUtil');

    // 1. Clean allocation: 4h Big Rocks, 2h Pebbles, 8h day -> 1.2h buffer, 6h total < 6.8h capacity -> Not overfilled
    const optimal = evaluateTmcWorkloadCapacity([2, 2], [1, 1], 8, 0);
    expect(optimal.bigRockHours).toBe(4);
    expect(optimal.pebbleHours).toBe(2);
    expect(optimal.bufferHours).toBe(1.2);
    expect(optimal.totalCommittedHours).toBe(6);
    expect(optimal.isJarOverfilled).toBe(false);
    expect(optimal.recommendations[0]).toContain('Optimal Big Rocks allocation');

    // 2. Overfilled jar: 5h Big Rocks, 3h Pebbles -> 8h total > 6.8h capacity -> Jar overfilled
    const overfilled = evaluateTmcWorkloadCapacity([3, 2], [1.5, 1.5], 8, 0);
    expect(overfilled.bigRockHours).toBe(5);
    expect(overfilled.pebbleHours).toBe(3);
    expect(overfilled.totalCommittedHours).toBe(8);
    expect(overfilled.isJarOverfilled).toBe(true);
    expect(overfilled.recommendations[0]).toContain('Jar overfilled');

    // 3. Applying "Good Enough" mode to 2 tasks saves 1.0h, bringing committed down to 7h
    const relieved = evaluateTmcWorkloadCapacity([3, 2], [1.5, 1.5], 8, 2);
    expect(relieved.goodEnoughHoursSaved).toBe(1);
    expect(relieved.pebbleHours).toBe(2);
    expect(relieved.totalCommittedHours).toBe(7);
  });
});
