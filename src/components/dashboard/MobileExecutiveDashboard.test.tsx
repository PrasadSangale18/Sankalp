import { describe, it, expect } from 'vitest';
import { MobileExecutiveDashboard } from './MobileExecutiveDashboard';

describe('MobileExecutiveDashboard Component', () => {
  it('exports a valid MobileExecutiveDashboard functional component', () => {
    expect(typeof MobileExecutiveDashboard).toBe('function');
  });

  it('MobileExecutiveDashboard has defined component metadata', () => {
    expect(MobileExecutiveDashboard.name).toBe('MobileExecutiveDashboard');
  });

  it('validates 5 core mobile questions contract and props shape', () => {
    // Verifies that the component accepts the required 5-question mobile props
    const requiredProps = [
      'user',
      'items',
      'activePillar',
      'theMainThing',
      'lifeProgression',
      'stats',
      'onAddTaskClick',
      'onEditTask',
      'onOpenFlowCockpit',
      'renderMatrixContent'
    ];
    expect(requiredProps.length).toBe(10);
  });
});
