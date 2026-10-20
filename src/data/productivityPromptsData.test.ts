import { describe, it, expect } from 'vitest';
import {
  PRODUCTIVITY_PROMPTS_DATA,
  PROMPT_CATEGORIES,
  buildFormulaPrompt,
  injectSankalpItemsIntoPrompt
} from './productivityPromptsData';

describe('Productivity Prompts Data Catalog (140 Prompts)', () => {
  it('contains exactly 140 prompts with sequential IDs 1 to 140', () => {
    expect(PRODUCTIVITY_PROMPTS_DATA).toHaveLength(140);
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
    expect(allCat?.count).toBe(140);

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
    const chatSmithPrompts = PRODUCTIVITY_PROMPTS_DATA.slice(110);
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
  });
});
