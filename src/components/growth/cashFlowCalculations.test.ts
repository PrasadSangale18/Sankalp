import { describe, expect, it } from 'vitest';
import {
  computeCashFlowMetrics,
  formatMoney,
  type CashFlowEntry,
} from './cashFlowCalculations';

describe('cashFlowCalculations', () => {
  const sampleEntries: CashFlowEntry[] = [
    { id: '1', title: 'Primary Salary', amount: 120000, kind: 'income', category: 'Salary / Freelance', date: '2026-04-01' },
    { id: '2', title: 'Rent & Utilities', amount: 30000, kind: 'fixed_expense', category: 'Housing / Bills', date: '2026-04-02' },
    { id: '3', title: 'Nutrition & Gym', amount: 18000, kind: 'variable_expense', category: 'Health / Nutrition', date: '2026-04-04' },
    { id: '4', title: 'Index SIP', amount: 36000, kind: 'investment', category: 'Index / Equity', date: '2026-04-05' },
  ];

  it('computes net cash flow, savings rate, and 50/30/20 allocation cleanly', () => {
    const metrics = computeCashFlowMetrics(sampleEntries, 240000);
    expect(metrics.monthlyIncome).toBe(120000);
    expect(metrics.fixedOutflow).toBe(30000);
    expect(metrics.variableOutflow).toBe(18000);
    expect(metrics.investmentOutflow).toBe(36000);
    expect(metrics.totalLivingExpenses).toBe(48000);
    expect(metrics.wealthRetained).toBe(72000);
    expect(metrics.netUnallocatedCash).toBe(36000);
    expect(metrics.savingsRatePct).toBe(60);
    expect(metrics.runwayMonths).toBe(5);
    expect(metrics.needsPct).toBe(25);
    expect(metrics.wantsPct).toBe(15);
    expect(metrics.wealthPct).toBe(60);
    expect(metrics.healthStatus).toBe('Compounding');
  });

  it('flags burn alert when living burn plus investments exceed income', () => {
    const overspend: CashFlowEntry[] = [
      { id: '1', title: 'Income', amount: 40000, kind: 'income', category: 'Salary / Freelance', date: '2026-04-01' },
      { id: '2', title: 'Rent', amount: 28000, kind: 'fixed_expense', category: 'Housing / Bills', date: '2026-04-01' },
      { id: '3', title: 'Spending', amount: 18000, kind: 'variable_expense', category: 'Lifestyle', date: '2026-04-02' },
    ];
    const metrics = computeCashFlowMetrics(overspend, 46000);
    expect(metrics.wealthRetained).toBe(-6000);
    expect(metrics.healthStatus).toBe('Burn Alert');
    expect(metrics.runwayMonths).toBe(1);
  });

  it('guards against zero income and non-positive entries', () => {
    const badEntries: CashFlowEntry[] = [
      { id: 'bad', title: 'Corrupt', amount: -500, kind: 'income', category: 'Other', date: '2026-04-01' },
    ];
    const metrics = computeCashFlowMetrics(badEntries, 0);
    expect(metrics.monthlyIncome).toBe(0);
    expect(metrics.savingsRatePct).toBe(0);
    expect(metrics.runwayMonths).toBe(0);
    expect(metrics.healthStatus).toBe('Tight Margin');
  });

  it('formats negative and positive currency values cleanly', () => {
    expect(formatMoney(125000, 'INR')).toBe('₹1,25,000');
    expect(formatMoney(-450, 'USD')).toBe('-$450');
    expect(formatMoney(1200, 'EUR')).toBe('€1,200');
  });
});
