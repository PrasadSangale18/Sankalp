import { describe, it, expect } from 'vitest';
import { generateSmartTaskSubtasks } from './FlowCockpitModal';
import type { Item } from '../../types';

describe('generateSmartTaskSubtasks', () => {
  it('generates 3 specific outline bullets for messy outline micro-starters', () => {
    const task: Item = {
      id: 'task-1',
      title: 'Write a deliberately ugly 3-bullet messy outline for "Complete Implementation of Data Pipeline"',
      type: 'task',
      pillar: 'mental',
      quadrant: 'do',
      status: 'todo',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const subtasks = generateSmartTaskSubtasks(task);
    expect(subtasks.length).toBe(3);
    expect(subtasks[0].title).toContain('Bullet 1: Define key scope, inputs & objective');
    expect(subtasks[0].title).toContain('Complete Implementation of Data Pipeline');
    expect(subtasks[1].title).toContain('Bullet 2: Draft main components & execution steps');
    expect(subtasks[2].title).toContain('Bullet 3: Outline deliverables, edge cases');
  });

  it('generates coding-specific micro-steps for coding tasks', () => {
    const task: Item = {
      id: 'task-2',
      title: 'Fix auth session expiration bug in API client',
      type: 'task',
      pillar: 'financial',
      quadrant: 'do',
      status: 'todo',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const subtasks = generateSmartTaskSubtasks(task);
    expect(subtasks.length).toBe(3);
    expect(subtasks[0].title).toContain('Inspect requirements & isolate root issue');
    expect(subtasks[1].title).toContain('Write clean implementation');
    expect(subtasks[2].title).toContain('Run tests, verify behavior');
  });

  it('generates study-specific micro-steps for learning tasks', () => {
    const task: Item = {
      id: 'task-3',
      title: 'Study Chapter 4 Cognitive Biases for upcoming exam',
      type: 'task',
      pillar: 'mental',
      quadrant: 'decide',
      status: 'todo',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const subtasks = generateSmartTaskSubtasks(task);
    expect(subtasks.length).toBe(3);
    expect(subtasks[0].title).toContain('Skim headings');
    expect(subtasks[1].title).toContain('Active study block');
    expect(subtasks[2].title).toContain('Self-test with recall questions');
  });
});
