import React from 'react';
import { describe, it, expect } from 'vitest';
import { MetricCard } from './MetricCard';
import { CheckSquare } from 'lucide-react';

describe('MetricCard Component', () => {
  it('exports a valid functional component', () => {
    expect(typeof MetricCard).toBe('function');
  });

  it('renders correctly with expected structure', () => {
    const card = MetricCard({
      title: 'Active Queue',
      value: 42,
      trend: '35%',
      trendLabel: 'done',
      icon: CheckSquare,
      colorScheme: 'green',
      subtitle: 'Pending execution',
      progressPercent: 35
    });

    expect(card).toBeDefined();
    expect(React.isValidElement(card)).toBe(true);
  });
});
