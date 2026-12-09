import { describe, it, expect } from 'vitest';
import { 
  exportToMarkdown, 
  exportToCSV, 
  exportToExcelXML,
  exportToGoogleSheetsTSV,
  generateExternalAIPrompt 
} from './exportPrompt';
import type { Item } from '../types';

describe('Export and Prompt-Wise AI Logic', () => {
  const sampleItems: Item[] = [
    {
      id: 'task-1',
      type: 'task',
      title: 'Complete HSE Safety Audit Report',
      body: 'Verify all safety equipment across operations',
      pillar: 'physical',
      quadrant: 'do',
      priority: 'critical',
      status: 'todo',
      estMinutes: 45,
      deadline: 1792000000000,
      tags: ['safety', 'audit'],
      createdAt: 1700000000000,
      updatedAt: 1700000000000
    },
    {
      id: 'task-2',
      type: 'task',
      title: 'Review System Architecture Draft',
      pillar: 'mental',
      quadrant: 'decide',
      priority: 'high',
      status: 'doing',
      estMinutes: 60,
      createdAt: 1700000000000,
      updatedAt: 1700000000000
    },
    {
      id: 'note-1',
      type: 'knowledge',
      title: 'First Principles of Autonomous Systems',
      body: 'Deconstruct every complex goal into physics and root assumptions.',
      pillar: 'mental',
      tags: ['philosophy', 'strategy'],
      createdAt: 1700000000000,
      updatedAt: 1700000000000
    }
  ];

  it('exports items to formatted Markdown correctly', () => {
    const md = exportToMarkdown(sampleItems);
    expect(md).toContain('# Sankalp Data Export');
    expect(md).toContain('Complete HSE Safety Audit Report');
    expect(md).toContain('[CRITICAL]');
    expect(md).toContain('Verify all safety equipment');
    expect(md).toContain('First Principles of Autonomous Systems');
  });

  it('exports items to standard CSV correctly with UTF-8 BOM and escaped values', () => {
    const csv = exportToCSV(sampleItems);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('ID,Title,Type,Status,Pillar,Quadrant,Priority,Est Minutes,Deadline,Completed At,Habit Streak,Tags,Notes / Description,Created At');
    expect(csv).toContain('"task-1","Complete HSE Safety Audit Report"');
    expect(csv).toContain('"safety;audit"');
  });

  it('exports items to native Microsoft Excel SpreadsheetML XML', () => {
    const xml = exportToExcelXML(sampleItems);
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('progid="Excel.Sheet"');
    expect(xml).toContain('<Worksheet ss:Name="Sankalp Workspace">');
    expect(xml).toContain('Complete HSE Safety Audit Report');
  });

  it('exports items to Google Sheets TSV format for 1-click clipboard paste', () => {
    const tsv = exportToGoogleSheetsTSV(sampleItems);
    expect(tsv).toContain('Title\tType\tStatus\tPillar\tQuadrant\tPriority\tEstMinutes\tDeadline\tTags\tNotes');
    expect(tsv).toContain('Complete HSE Safety Audit Report\ttask\ttodo\tphysical\tdo\tcritical\t45\t');
  });

  it('generates a first-principles breakdown prompt for external AI', () => {
    const prompt = generateExternalAIPrompt(sampleItems, {
      scope: 'today',
      template: 'breakdown',
      customInstructions: 'Keep steps under 20 minutes each'
    });

    expect(prompt).toContain('AI TASK MANAGEMENT & DECOMPOSITION ARCHITECTURE PROMPT');
    expect(prompt).toContain('Complete HSE Safety Audit Report');
    expect(prompt).toContain('Keep steps under 20 minutes each');
    expect(prompt).toContain('Desired Outcome & Definition of Done');
    expect(prompt).toContain('Atomic Sub-tasks');
  });

  it('generates an executive time-blocked daily schedule prompt', () => {
    const prompt = generateExternalAIPrompt(sampleItems, {
      scope: 'open',
      template: 'schedule',
      customInstructions: 'Work day starts at 8:30 AM'
    });

    expect(prompt).toContain('EXECUTIVE TIME-BLOCKED DAILY SCHEDULE & CIRCADIAN ALIGNMENT PROMPT');
    expect(prompt).toContain('Review System Architecture Draft');
    expect(prompt).toContain('Work day starts at 8:30 AM');
    expect(prompt).toContain('Deep Work Ultra-Blocks');
  });

  it('generates a decision matrix and regret minimization prompt', () => {
    const prompt = generateExternalAIPrompt(sampleItems, {
      scope: 'single',
      template: 'first_principles',
      task: sampleItems[0]
    });

    expect(prompt).toContain('HIGH-STAKES DECISION MATRIX & PRE-MORTEM AUDIT PROMPT');
    expect(prompt).toContain('Complete HSE Safety Audit Report');
    expect(prompt).toContain('Regret Minimization Framework');
  });

  it('generates productivity prompts for the 5 core frameworks (Task, Goal, Time, Brainstorm, Decision)', () => {
    // 1. Task Management
    const taskPrompt = generateExternalAIPrompt(sampleItems, {
      scope: 'open',
      template: 'task_management'
    });
    expect(taskPrompt).toContain('AI TASK MANAGEMENT & DECOMPOSITION ARCHITECTURE PROMPT');
    expect(taskPrompt).toContain('Complete HSE Safety Audit Report');

    // 2. Goal Setting
    const goalPrompt = generateExternalAIPrompt(sampleItems, {
      scope: 'all',
      template: 'goal_setting'
    });
    expect(goalPrompt).toContain('EXECUTIVE GOAL SETTING & OKR ROADMAP PROMPT');
    expect(goalPrompt).toContain('Review System Architecture Draft');

    // 3. Time Management
    const timePrompt = generateExternalAIPrompt(sampleItems, {
      scope: 'today',
      template: 'time_management'
    });
    expect(timePrompt).toContain('EXECUTIVE TIME-BLOCKED DAILY SCHEDULE & CIRCADIAN ALIGNMENT PROMPT');
    expect(timePrompt).toContain('Complete HSE Safety Audit Report');

    // 4. Brainstorming
    const brainstormPrompt = generateExternalAIPrompt(sampleItems, {
      scope: 'all',
      template: 'brainstorming'
    });
    expect(brainstormPrompt).toContain('FIRST-PRINCIPLES BRAINSTORMING & LATERAL IDEATION PROMPT');
    expect(brainstormPrompt).toContain('First Principles of Autonomous Systems');

    // 5. Decision Making
    const decisionPrompt = generateExternalAIPrompt(sampleItems, {
      scope: 'all',
      template: 'decision_making'
    });
    expect(decisionPrompt).toContain('HIGH-STAKES DECISION MATRIX & PRE-MORTEM AUDIT PROMPT');
    expect(decisionPrompt).toContain('Complete HSE Safety Audit Report');
  });

  it('escapes formula injection payloads in CSV exports (CWE-1236)', () => {
    const maliciousItem: Item = {
      id: 'inj-1',
      type: 'task',
      title: '=SUM(A1:A10)',
      body: '+cmd|" /C calc"!A0',
      pillar: 'mental',
      tags: ['@evil'],
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
    };
    const csv = exportToCSV([maliciousItem]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain(`"'=SUM(A1:A10)"`);
    expect(csv).toContain(`"'+cmd|`);
    expect(csv).toContain(`"'@evil"`);
  });

  it('escapes formula injection payloads in Google Sheets TSV exports (CWE-1236)', () => {
    const maliciousItem: Item = {
      id: 'inj-tsv-1',
      type: 'task',
      title: '=HYPERLINK("http://evil.example","Click")',
      body: '-1+1',
      pillar: 'mental',
      tags: ['@macro'],
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
    };
    const tsv = exportToGoogleSheetsTSV([maliciousItem]);
    expect(tsv).toContain(`'=HYPERLINK(`);
    expect(tsv).toContain(`'-1+1`);
    expect(tsv).toContain(`'@macro`);
  });

  it('escapes formula injection payloads in Excel XML exports (CWE-1236)', () => {
    const maliciousItem: Item = {
      id: 'inj-xml-1',
      type: 'task',
      title: '=cmd|" /C calc"!A0',
      body: '+1+1',
      pillar: 'mental',
      tags: ['@formula'],
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
    };
    const xml = exportToExcelXML([maliciousItem]);
    expect(xml).toContain(`<Data ss:Type="String">&apos;=cmd|`);
    expect(xml).toContain(`<Data ss:Type="String">&apos;+1+1</Data>`);
    expect(xml).toContain(`<Data ss:Type="String">&apos;@formula</Data>`);
  });
});

