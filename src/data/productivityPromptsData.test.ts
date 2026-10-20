import { describe, it, expect } from 'vitest';
import {
  PRODUCTIVITY_PROMPTS_DATA,
  PROMPT_CATEGORIES,
  buildFormulaPrompt,
  injectSankalpItemsIntoPrompt
} from './productivityPromptsData';

describe('Productivity Prompts Data Catalog (236 Prompts)', () => {
  it('contains exactly 236 prompts with sequential IDs 1 to 236', () => {
    expect(PRODUCTIVITY_PROMPTS_DATA).toHaveLength(236);
    PRODUCTIVITY_PROMPTS_DATA.forEach((item, index) => {
      expect(item.id).toBe(index + 1);
      expect(item.title).toBeTruthy();
      expect(item.prompt).toBeTruthy();
      expect(item.outputFormat).toBeTruthy();
      expect(item.recommendedRole).toBeTruthy();
      expect(item.tags.length).toBeGreaterThan(0);
    });
  });

  it('matches all category counts specified in PROMPT_CATEGORIES', () => {
    const allCat = PROMPT_CATEGORIES.find(c => c.id === 'all');
    expect(allCat?.count).toBe(236);

    const categoryCounts: Record<string, number> = {};
    PRODUCTIVITY_PROMPTS_DATA.forEach(item => {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    });

    PROMPT_CATEGORIES.forEach(cat => {
      if (cat.id !== 'all') {
        expect(categoryCounts[cat.id]).toBe(cat.count);
      }
    });
  });

  it('contains the 30 Chat Smith productivity prompts (IDs 111-140)', () => {
    const chatSmithPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(110, 140);
    expect(chatSmithPrompts).toHaveLength(30);

    // Verify key Chat Smith prompts
    const priorityAudit = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 111);
    expect(priorityAudit?.title).toContain('Priority Audit');
    expect(priorityAudit?.category).toBe('prioritization');

    const eodShutdown = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 140);
    expect(eodShutdown?.title).toContain('End-of-Day Shutdown Routine');
    expect(eodShutdown?.category).toBe('planning');

    const deepWorkPlanner = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 118);
    expect(deepWorkPlanner?.title).toContain('Deep Work Planner');
    expect(deepWorkPlanner?.category).toBe('time_management');

    const weeklyReview = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 136);
    expect(weeklyReview?.title).toContain('Weekly Review');
    expect(weeklyReview?.category).toBe('systems_audit');
  });

  it('contains the 6 GreatPrompts AI library prompts (IDs 141-146)', () => {
    const greatPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(140, 146);
    expect(greatPrompts).toHaveLength(6);

    const weeklyPlanning = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 141);
    expect(weeklyPlanning?.title).toBe('Weekly Planning Template');
    expect(weeklyPlanning?.category).toBe('planning');

    const smartGoals = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 142);
    expect(smartGoals?.title).toBe('SMART Goal Framework');
  });

  it('contains the 10 GreatPrompts Task Prioritization prompts (IDs 147-156)', () => {
    const taskPrioritizationPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(146, 156);
    expect(taskPrioritizationPrompts).toHaveLength(10);

    const masterTemplate = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 147);
    expect(masterTemplate?.title).toBe('Task Prioritization Master Template');
    expect(masterTemplate?.category).toBe('prioritization');

    const advPrioritization = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 156);
    expect(advPrioritization?.title).toBe('Advanced Task Prioritization Techniques (2026)');
  });

  it('contains the 10 GreatPrompts Time Management prompts (IDs 157-166)', () => {
    const timeManagementPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(156, 166);
    expect(timeManagementPrompts).toHaveLength(10);

    // 157: Master Template
    const masterTemplate = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 157);
    expect(masterTemplate?.title).toBe('Time Management Master Template');
    expect(masterTemplate?.category).toBe('time_management');
    expect(masterTemplate?.level).toBe('Beginner');
    expect(masterTemplate?.compatibleModels).toContain('ChatGPT');

    // 160: Review & Schedule Audit
    const reviewPrompt = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 160);
    expect(reviewPrompt?.title).toBe('Time Management Review & Schedule Audit');
    expect(reviewPrompt?.category).toBe('time_management');
    expect(reviewPrompt?.level).toBe('Advanced');

    // 163: A/B Testing
    const abTesting = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 163);
    expect(abTesting?.title).toBe('A/B Testing Time Management Schedules');
    expect(abTesting?.category).toBe('time_management');
    expect(abTesting?.level).toBe('Advanced');

    // 166: Advanced 2026 Techniques
    const advTechniques = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 166);
    expect(advTechniques?.title).toBe('Advanced Time Management Techniques (2026)');
    expect(advTechniques?.category).toBe('time_management');
    expect(advTechniques?.level).toBe('Advanced');
    expect(advTechniques?.compatibleModels).toContain('GPT-4');
  });

  it('contains the 30 AI Productivity Prompts Suite (IDs 167-196)', () => {
    const aiProductivityPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(166, 196);
    expect(aiProductivityPrompts).toHaveLength(30);

    const weeklyMatrix = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 167);
    expect(weeklyMatrix?.title).toBe('Weekly Priority Matrix & Time Allocation');
    expect(weeklyMatrix?.category).toBe('prioritization');

    const personalOS = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 195);
    expect(personalOS?.title).toBe('Personal Energy Management Operating System');
    expect(personalOS?.category).toBe('anti_procrastination');

    const retrospective = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 196);
    expect(retrospective?.title).toBe('Team Weekly Review & Retrospective Planning Ritual');
    expect(retrospective?.category).toBe('systems_audit');
  });

  it('contains the 40 Best ChatGPT Prompts for Productivity 2026 (IDs 197-236)', () => {
    const techDailyPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(196, 236);
    expect(techDailyPrompts).toHaveLength(40);

    // Section 1: Plan your day
    const brainDump = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 197);
    expect(brainDump?.title).toBe('Turn a Brain Dump into a Plan');
    expect(brainDump?.category).toBe('planning');

    // Section 2: Prioritise what matters
    const eisenhower = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 202);
    expect(eisenhower?.title).toBe('Sort with the Eisenhower Matrix');
    expect(eisenhower?.category).toBe('prioritization');

    // Section 3: Time-block and protect your focus
    const timeBlocked = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 207);
    expect(timeBlocked?.title).toBe('Build a Time-Blocked Day');
    expect(timeBlocked?.category).toBe('time_management');

    // Section 4: Beat procrastination and overwhelm
    const avoiding = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 212);
    expect(avoiding?.title).toBe("Find Why You're Avoiding It");
    expect(avoiding?.category).toBe('anti_procrastination');

    // Section 5: Plan and review your week
    const planWeek = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 217);
    expect(planWeek?.title).toBe('Plan Your Week (With Slip Buffer)');
    expect(planWeek?.category).toBe('planning');

    // Section 6: Make better decisions
    const decisionMatrix = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 222);
    expect(decisionMatrix?.title).toBe('Work Through a Decision');
    expect(decisionMatrix?.category).toBe('work_execution');

    // Section 7: Summarise, digest, and declutter
    const summariseDoc = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 227);
    expect(summariseDoc?.title).toBe('Summarise a Long Document');
    expect(summariseDoc?.category).toBe('research_analysis');

    const triageInbox = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 230);
    expect(triageInbox?.title).toBe('Triage Your Inbox');
    expect(triageInbox?.category).toBe('email_comms');

    const feynman = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 231);
    expect(feynman?.title).toBe('Understand It with Feynman');
    expect(feynman?.category).toBe('learning_mastery');

    // Section 8: Build habits and reach goals
    const buildHabit = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 234);
    expect(buildHabit?.title).toBe('Build a Habit');
    expect(buildHabit?.category).toBe('systems_audit');

    const breakHabit = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 236);
    expect(breakHabit?.title).toBe('Break a Bad Habit');
    expect(breakHabit?.category).toBe('anti_procrastination');
  });

  it('correctly builds formula prompts using the universal 7-factor formula', () => {
    const formulaPrompt = buildFormulaPrompt({
      role: 'Staff Systems Architect',
      context: 'Scaling a high-concurrency Node.js event broker',
      goal: 'Eliminate message drops during peak spikes',
      task: 'Design a resilient backpressure and buffering topology',
      constraints: 'P99 latency must stay under 25ms, zero external redis',
      outputFormat: 'Mermaid sequence diagram + architectural decision record (ADR)',
      qualityCriteria: 'Mathematically proven queue depths under burst traffic'
    });

    expect(formulaPrompt).toContain('Staff Systems Architect');
    expect(formulaPrompt).toContain('Scaling a high-concurrency Node.js event broker');
    expect(formulaPrompt).toContain('Eliminate message drops during peak spikes');
    expect(formulaPrompt).toContain('PROMPTENZA FORMULA');
    expect(formulaPrompt).toContain('QUALITY & ACCEPTANCE CRITERIA');
  });

  it('correctly injects active SANKALP items into prompt placeholders', () => {
    const sampleWorkload = '- Complete Q3 Financial Forecast (critical)\n- Update CI/CD Pipeline (high)';
    
    // Testing [tasks]
    const injected1 = injectSankalpItemsIntoPrompt(
      'Here are the tasks: [tasks]. Prioritize them.',
      sampleWorkload
    );
    expect(injected1).toContain('ACTIVE SANKALP WORKLOAD:');
    expect(injected1).toContain('Complete Q3 Financial Forecast');

    // Testing [paste]
    const injected2 = injectSankalpItemsIntoPrompt(
      "Here's everything on my mind for today: [paste]. Turn it into a clear plan",
      sampleWorkload
    );
    expect(injected2).toContain('ACTIVE SANKALP WORKLOAD:');
    expect(injected2).toContain('Complete Q3 Financial Forecast');

    // Testing [task]
    const injected3 = injectSankalpItemsIntoPrompt(
      'This task feels too big to start: [task]. Break it down.',
      sampleWorkload
    );
    expect(injected3).toContain('SANKALP FOCUS ITEM:');
    expect(injected3).toContain('Complete Q3 Financial Forecast');
  });
});
