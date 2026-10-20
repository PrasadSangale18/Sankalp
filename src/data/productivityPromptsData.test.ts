import { describe, it, expect } from 'vitest';
import {
  PRODUCTIVITY_PROMPTS_DATA,
  PROMPT_CATEGORIES,
  buildFormulaPrompt,
  injectSankalpItemsIntoPrompt
} from './productivityPromptsData';

describe('Productivity Prompts Data Catalog (196 Prompts)', () => {
  it('contains exactly 196 prompts with sequential IDs 1 to 196', () => {
    expect(PRODUCTIVITY_PROMPTS_DATA).toHaveLength(196);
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
    expect(allCat?.count).toBe(196);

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

    // Testing [Paste your current time management here]
    const injected2 = injectSankalpItemsIntoPrompt(
      'Review and improve my time management: [Paste your current time management here]',
      sampleWorkload
    );
    expect(injected2).toContain('ACTIVE SANKALP WORKLOAD:');
    expect(injected2).toContain('Complete Q3 Financial Forecast');
  });
});
