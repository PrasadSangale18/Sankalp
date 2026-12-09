export type CashFlowKind = 'income' | 'fixed_expense' | 'variable_expense' | 'investment';

export type CashFlowCurrency = 'INR' | 'USD' | 'EUR';

export interface CashFlowEntry {
  id: string;
  title: string;
  amount: number;
  kind: CashFlowKind;
  category: string;
  date: string;
}

export interface CashFlowMetrics {
  monthlyIncome: number;
  fixedOutflow: number;
  variableOutflow: number;
  investmentOutflow: number;
  totalLivingExpenses: number;
  netUnallocatedCash: number;
  wealthRetained: number;
  savingsRatePct: number;
  runwayMonths: number;
  needsPct: number;
  wantsPct: number;
  wealthPct: number;
  healthStatus: 'Compounding' | 'Balanced' | 'Tight Margin' | 'Burn Alert';
}

export const CURRENCY_META: Record<CashFlowCurrency, { symbol: string; locale: string; label: string }> = {
  INR: { symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { symbol: '€', locale: 'en-IE', label: 'EUR (€)' },
};

export function formatMoney(value: number, currency: CashFlowCurrency = 'INR'): string {
  const meta = CURRENCY_META[currency];
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}${meta.symbol}${Math.abs(rounded).toLocaleString(meta.locale)}`;
}

export function computeCashFlowMetrics(
  entries: CashFlowEntry[],
  liquidReserve: number,
): CashFlowMetrics {
  let monthlyIncome = 0;
  let fixedOutflow = 0;
  let variableOutflow = 0;
  let investmentOutflow = 0;

  for (const entry of entries) {
    const amt = Number.isFinite(entry.amount) && entry.amount > 0 ? entry.amount : 0;
    if (entry.kind === 'income') {
      monthlyIncome += amt;
    } else if (entry.kind === 'fixed_expense') {
      fixedOutflow += amt;
    } else if (entry.kind === 'variable_expense') {
      variableOutflow += amt;
    } else if (entry.kind === 'investment') {
      investmentOutflow += amt;
    }
  }

  const totalLivingExpenses = fixedOutflow + variableOutflow;
  const netUnallocatedCash = monthlyIncome - totalLivingExpenses - investmentOutflow;
  const wealthRetained = monthlyIncome - totalLivingExpenses;
  const savingsRatePct =
    monthlyIncome > 0 ? Number(((wealthRetained / monthlyIncome) * 100).toFixed(1)) : 0;

  const safeReserve = Number.isFinite(liquidReserve) && liquidReserve > 0 ? liquidReserve : 0;
  const runwayMonths =
    totalLivingExpenses > 0
      ? Number((safeReserve / totalLivingExpenses).toFixed(1))
      : safeReserve > 0
        ? 99
        : 0;

  const needsPct =
    monthlyIncome > 0 ? Number(((fixedOutflow / monthlyIncome) * 100).toFixed(1)) : 0;
  const wantsPct =
    monthlyIncome > 0 ? Number(((variableOutflow / monthlyIncome) * 100).toFixed(1)) : 0;
  const wealthPct =
    monthlyIncome > 0
      ? Number((Math.max(0, wealthRetained) / monthlyIncome * 100).toFixed(1))
      : 0;

  let healthStatus: CashFlowMetrics['healthStatus'] = 'Tight Margin';
  if (wealthRetained < 0 || netUnallocatedCash < -0.01) {
    healthStatus = 'Burn Alert';
  } else if (savingsRatePct >= 30) {
    healthStatus = 'Compounding';
  } else if (savingsRatePct >= 20) {
    healthStatus = 'Balanced';
  }

  return {
    monthlyIncome,
    fixedOutflow,
    variableOutflow,
    investmentOutflow,
    totalLivingExpenses,
    netUnallocatedCash,
    wealthRetained,
    savingsRatePct,
    runwayMonths,
    needsPct,
    wantsPct,
    wealthPct,
    healthStatus,
  };
}
