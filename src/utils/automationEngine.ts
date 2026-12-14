import type { Item } from '../types';

export type AutomationRuleId =
  | 'overdue_priority'
  | 'project_completion_rollup'
  | 'untriaged_task_route';

export interface AutomationRule {
  id: AutomationRuleId;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  enabled: boolean;
}

export interface AutomationActionProposal {
  ruleId: AutomationRuleId;
  ruleName: string;
  targetId: string;
  targetTitle: string;
  summary: string;
  updates: Partial<Item>;
}

export const AUTOMATION_RULES_KEY = 'sankalp_automation_rules_v1';

export const DEFAULT_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'overdue_priority',
    name: 'Escalate Overdue Commitments',
    trigger: 'Task deadline passes',
    condition: 'Status is not Done/Dropped and priority is below High',
    action: 'Escalate to High Priority & Do First review',
    enabled: true,
  },
  {
    id: 'project_completion_rollup',
    name: 'Project Progress Completion Rollup',
    trigger: 'All child tasks in a Project reach Done',
    condition: 'Project has >= 1 task and Project status is still active',
    action: 'Mark Project as Done (+milestone completion)',
    enabled: true,
  },
  {
    id: 'untriaged_task_route',
    name: 'Inbox Task Default Routing',
    trigger: 'Captured task enters without Eisenhower quadrant',
    condition: 'Type is Task and Quadrant is empty',
    action: 'Route safely to Q2 Decide for review',
    enabled: true,
  },
];

export function loadAutomationRules(): AutomationRule[] {
  if (typeof localStorage === 'undefined') return DEFAULT_AUTOMATION_RULES;
  try {
    const raw = localStorage.getItem(AUTOMATION_RULES_KEY);
    if (!raw) return DEFAULT_AUTOMATION_RULES;
    const parsed = JSON.parse(raw) as Partial<Record<AutomationRuleId, boolean>>;
    return DEFAULT_AUTOMATION_RULES.map((rule) => ({
      ...rule,
      enabled: typeof parsed[rule.id] === 'boolean' ? Boolean(parsed[rule.id]) : rule.enabled,
    }));
  } catch {
    return DEFAULT_AUTOMATION_RULES;
  }
}

export function saveAutomationRuleState(rules: AutomationRule[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const map: Record<string, boolean> = {};
    for (const r of rules) map[r.id] = r.enabled;
    localStorage.setItem(AUTOMATION_RULES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Evaluates enabled Trigger -> Condition -> Action rules against current items cleanly
 * without mutating state until the user explicitly confirms "Apply".
 */
export function evaluateAutomationRules(
  items: Item[],
  rules: AutomationRule[],
  now: number = Date.now()
): AutomationActionProposal[] {
  const active = items.filter((i) => !i.deletedAt && !i.isArchived);
  const proposals: AutomationActionProposal[] = [];
  const enabledIds = new Set(rules.filter((r) => r.enabled).map((r) => r.id));

  if (enabledIds.has('overdue_priority')) {
    for (const item of active) {
      if (
        (item.type === 'task' || !item.type) &&
        item.status !== 'done' &&
        item.status !== 'dropped' &&
        item.deadline &&
        item.deadline < now &&
        item.priority !== 'critical' &&
        item.priority !== 'high'
      ) {
        proposals.push({
          ruleId: 'overdue_priority',
          ruleName: 'Escalate Overdue Commitments',
          targetId: item.id,
          targetTitle: item.title,
          summary: `Overdue task "${item.title}" -> elevate to High priority`,
          updates: { priority: 'high', isPriority: true },
        });
      }
    }
  }

  if (enabledIds.has('project_completion_rollup')) {
    const projects = active.filter((i) => i.type === 'project' && i.status !== 'done');
    const tasks = active.filter((i) => i.type === 'task' || !i.type);

    for (const proj of projects) {
      const childTasks = tasks.filter(
        (t) => t.projectId === proj.id || t.projectId === proj.title
      );
      if (childTasks.length > 0 && childTasks.every((t) => t.status === 'done')) {
        proposals.push({
          ruleId: 'project_completion_rollup',
          ruleName: 'Project Progress Completion Rollup',
          targetId: proj.id,
          targetTitle: proj.title,
          summary: `All ${childTasks.length} tasks finished -> mark project "${proj.title}" Done`,
          updates: { status: 'done', completedAt: now },
        });
      }
    }
  }

  if (enabledIds.has('untriaged_task_route')) {
    for (const item of active) {
      if (
        item.type === 'task' &&
        item.status !== 'done' &&
        item.status !== 'dropped' &&
        !item.quadrant
      ) {
        proposals.push({
          ruleId: 'untriaged_task_route',
          ruleName: 'Inbox Task Default Routing',
          targetId: item.id,
          targetTitle: item.title,
          summary: `Untriaged task "${item.title}" -> assign to Decide (Q2)`,
          updates: { quadrant: 'decide' },
        });
      }
    }
  }

  return proposals;
}
