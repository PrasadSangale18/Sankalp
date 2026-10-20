import { describe, it, expect } from 'vitest';
import {
  PRODUCTIVITY_PROMPTS_DATA,
  PROMPT_CATEGORIES,
  buildFormulaPrompt,
  injectSankalpItemsIntoPrompt
} from './productivityPromptsData';

describe('Productivity Prompts Data Catalog (156 Prompts)', () => {
  it('contains exactly 156 prompts with sequential IDs 1 to 156', () => {
    expect(PRODUCTIVITY_PROMPTS_DATA).toHaveLength(156);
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
    expect(allCat?.count).toBe(156);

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

  it('contains the 6 GreatPrompts AI library prompts (IDs 141-146) with levels and compatible models', () => {
    const greatPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(140, 146);
    expect(greatPrompts).toHaveLength(6);

    // 141: Weekly Planning Template
    const weeklyPlanning = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 141);
    expect(weeklyPlanning?.title).toBe('Weekly Planning Template');
    expect(weeklyPlanning?.category).toBe('planning');
    expect(weeklyPlanning?.level).toBe('Beginner');
    expect(weeklyPlanning?.compatibleModels).toContain('ChatGPT');
    expect(weeklyPlanning?.compatibleModels).toContain('Claude');

    // 142: SMART Goal Framework
    const smartGoals = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 142);
    expect(smartGoals?.title).toBe('SMART Goal Framework');
    expect(smartGoals?.category).toBe('planning');
    expect(smartGoals?.level).toBe('Beginner');

    // 143: Decision-Making Matrix
    const decisionMatrix = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 143);
    expect(decisionMatrix?.title).toBe('Decision-Making Matrix');
    expect(decisionMatrix?.category).toBe('systems_audit');
    expect(decisionMatrix?.level).toBe('Advanced');
    expect(decisionMatrix?.compatibleModels).toContain('GPT-4');

    // 144: Habit Building System
    const habitBuilding = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 144);
    expect(habitBuilding?.title).toBe('Habit Building System');
    expect(habitBuilding?.category).toBe('systems_audit');

    // 145: Time Audit Analysis
    const timeAudit = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 145);
    expect(timeAudit?.title).toBe('Time Audit Analysis');
    expect(timeAudit?.category).toBe('time_management');
    expect(timeAudit?.level).toBe('Advanced');

    // 146: Professional Email Templates
    const emailTemplates = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 146);
    expect(emailTemplates?.title).toBe('Professional Email Templates');
    expect(emailTemplates?.category).toBe('email_comms');
    expect(emailTemplates?.level).toBe('Beginner');
  });

  it('contains the 10 GreatPrompts Task Prioritization prompts (IDs 147-156)', () => {
    const taskPrioritizationPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(146);
    expect(taskPrioritizationPrompts).toHaveLength(10);

    // 147: Master Template
    const masterTemplate = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 147);
    expect(masterTemplate?.title).toBe('Task Prioritization Master Template');
    expect(masterTemplate?.category).toBe('prioritization');
    expect(masterTemplate?.level).toBe('Beginner');

    // 150: Review & Diagnostic Audit
    const reviewPrompt = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 150);
    expect(reviewPrompt?.title).toBe('Task Prioritization Review & Diagnostic Audit');
    expect(reviewPrompt?.category).toBe('prioritization');
    expect(reviewPrompt?.level).toBe('Advanced');

    // 153: A/B Testing
    const abTesting = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 153);
    expect(abTesting?.title).toBe('A/B Testing Task Prioritization Frameworks');
    expect(abTesting?.category).toBe('prioritization');
    expect(abTesting?.level).toBe('Advanced');

    // 156: Advanced 2026 Techniques
    const advTechniques = PRODUCTIVITY_PROMPTS_DATA.find(p => p.id === 156);
    expect(advTechniques?.title).toBe('Advanced Task Prioritization Techniques (2026)');
    expect(advTechniques?.category).toBe('prioritization');
    expect(advTechniques?.level).toBe('Advanced');
    expect(advTechniques?.compatibleModels).toContain('GPT-4');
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

    // Testing [paste] (from Chat Smith prompts)
    const injected2 = injectSankalpItemsIntoPrompt(
      'Here is my task list for today: [paste]. Pick top 3.',
      sampleWorkload
    );
    expect(injected2).toContain('ACTIVE SANKALP WORKLOAD:');
    expect(injected2).toContain('Complete Q3 Financial Forecast');

    // Testing [demanding task]
    const injected3 = injectSankalpItemsIntoPrompt(
      'I need to finish [demanding task]. Plan deep-work sessions.',
      'Refactor Database Schema'
    );
    expect(injected3).toContain('SANKALP FOCUS ITEM:');
    expect(injected3).toContain('Refactor Database Schema');

    // Testing [Paste your current task prioritization here] (from GreatPrompts Task Prioritization)
    const injected4 = injectSankalpItemsIntoPrompt(
      'Review and improve my task prioritization: [Paste your current task prioritization here] Analyze it.',
      sampleWorkload
    );
    expect(injected4).toContain('ACTIVE SANKALP WORKLOAD:');
    expect(injected4).toContain('Complete Q3 Financial Forecast');
  });
});
