import { describe, expect, it } from 'vitest';
import { CashFlowEngine } from './CashFlowEngine';

describe('CashFlowEngine', () => {
  it('exports a valid CashFlowEngine React component', () => {
    expect(typeof CashFlowEngine).toBe('function');
  });

  it('retains expected component name', () => {
    expect(CashFlowEngine.name).toBe('CashFlowEngine');
  });
});
