import { describe, it, expect } from 'vitest';
import { NextBestActionCockpit } from './NextBestActionCockpit';
import { generateSmartTaskSubtasks } from './FlowCockpitModal';
import type { Item } from '../../types';

describe('NextBestActionCockpit', () => {
  it('exports a valid functional component', () => {
    expect(typeof NextBestActionCockpit).toBe('function');
    expect(NextBestActionCockpit.name).toBe('NextBestActionCockpit');
  });

  it('generates smart 3 micro-steps for outline/planning tasks', () => {
    const task: Item = {
      id: 'test-1',
      type: 'task',
      title: 'Write a 3-bullet outline for GSoC 2027 proposal',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const steps = generateSmartTaskSubtasks(task);
    expect(steps.length).toBe(3);
    expect(steps[0].title).toContain('Bullet 1');
    expect(steps[1].title).toContain('Bullet 2');
    expect(steps[2].title).toContain('Bullet 3');
  });

  it('generates technical execution steps for code and implementation tasks', () => {
    const task: Item = {
      id: 'test-2',
      type: 'task',
      title: 'Build API endpoint for Web Audio telemetry',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const steps = generateSmartTaskSubtasks(task);
    expect(steps.length).toBe(3);
    expect(steps[0].title.toLowerCase()).toContain('inspect');
    expect(steps[1].title.toLowerCase()).toContain('implementation');
    expect(steps[2].title.toLowerCase()).toContain('test');
  });

  it('generates focused research steps for study/learn tasks', () => {
    const task: Item = {
      id: 'test-3',
      type: 'task',
      title: 'Study Raft Distributed Consensus algorithm',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const steps = generateSmartTaskSubtasks(task);
    expect(steps.length).toBe(3);
    expect(steps[0].title.toLowerCase()).toContain('skim');
    expect(steps[1].title.toLowerCase()).toContain('study');
    expect(steps[2].title.toLowerCase()).toContain('self-test');
  });
});
