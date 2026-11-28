import type { Item } from '../types';

/**
 * Intelligent task-tailored subtask generator:
 * Replaces generic static bullet points with actionable, context-aware steps
 * based on the active task title and domain.
 */
export const generateSmartTaskSubtasks = (t: Item): Array<{ id: string; title: string; done: boolean }> => {
  const title = (t.title || '').trim();
  const lower = title.toLowerCase();

  // Pattern 1: Micro-starter or outline/draft task (e.g. "Write a deliberately ugly 3-bullet messy outline...")
  if (lower.includes('3-bullet') || lower.includes('outline') || lower.includes('draft')) {
    const match = title.match(/"([^"]+)"/) || title.match(/for\s+(.+)/i);
    const subject = match ? match[1].replace(/["']/g, '').trim() : 'core deliverable';
    return [
      { id: 'step-1', title: `Bullet 1: Define key scope, inputs & objective for ${subject}`, done: false },
      { id: 'step-2', title: `Bullet 2: Draft main components & execution steps without editing`, done: false },
      { id: 'step-3', title: `Bullet 3: Outline deliverables, edge cases & completion criteria`, done: false }
    ];
  }

  // Pattern 2: Coding / Bug Fixing / Implementation
  if (lower.startsWith('fix') || lower.startsWith('build') || lower.startsWith('code') || lower.startsWith('implement') || lower.includes('bug') || lower.includes('api')) {
    return [
      { id: 'step-1', title: `Inspect requirements & isolate root issue / architecture`, done: false },
      { id: 'step-2', title: `Write clean implementation & handle edge cases`, done: false },
      { id: 'step-3', title: `Run tests, verify behavior & close loop`, done: false }
    ];
  }

  // Pattern 3: Research / Study / Reading
  if (lower.startsWith('read') || lower.startsWith('study') || lower.startsWith('learn') || lower.startsWith('research') || lower.includes('exam')) {
    return [
      { id: 'step-1', title: `Skim headings, extract core concepts & formulas`, done: false },
      { id: 'step-2', title: `Active study block: work through practice examples or concise notes`, done: false },
      { id: 'step-3', title: `Self-test with recall questions & summarize takeaways`, done: false }
    ];
  }

  // Pattern 4: Planning / Organizing
  if (lower.startsWith('plan') || lower.startsWith('organize') || lower.startsWith('structure') || lower.includes('roadmap')) {
    return [
      { id: 'step-1', title: `Define explicit scope, success metrics & non-negotiables`, done: false },
      { id: 'step-2', title: `Break down milestones, sequence & dependencies`, done: false },
      { id: 'step-3', title: `Schedule action items & assign realistic timeblocks`, done: false }
    ];
  }

  // Pattern 5: Health & Nutrition / Fitness
  if (lower.includes('workout') || lower.includes('gym') || lower.includes('run') || lower.includes('meal') || lower.includes('hydration') || lower.includes('sleep')) {
    return [
      { id: 'step-1', title: `Prepare gear, environment & clear friction`, done: false },
      { id: 'step-2', title: `Execute session with focused intensity & proper form`, done: false },
      { id: 'step-3', title: `Cool down, hydrate & log completion progress`, done: false }
    ];
  }

  // Task-tailored first-principles decomposition default
  return [
    { id: 'step-1', title: `Clarify acceptance criteria & gather inputs for "${title}"`, done: false },
    { id: 'step-2', title: `Execute core deliverable in uninterrupted focus`, done: false },
    { id: 'step-3', title: `Verify output against completion criteria & close loop`, done: false }
  ];
};
