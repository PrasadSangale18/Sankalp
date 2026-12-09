import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import {
  computeCashFlowMetrics,
  CURRENCY_META,
  formatMoney,
  type CashFlowCurrency,
  type CashFlowEntry,
  type CashFlowKind,
} from './cashFlowCalculations';

const CASHFLOW_STORAGE_KEY = 'sankalp_cashflow_v1';

interface CashFlowState {
  currency: CashFlowCurrency;
  liquidReserve: number;
  entries: CashFlowEntry[];
}

const DEFAULT_ENTRIES: CashFlowEntry[] = [
  { id: 'cf-1', title: 'Primary Salary / Retainer', amount: 120000, kind: 'income', category: 'Salary / Freelance', date: '2026-12-01' },
  { id: 'cf-2', title: 'Side Product / Consulting', amount: 25000, kind: 'income', category: 'Salary / Freelance', date: '2026-12-03' },
  { id: 'cf-3', title: 'Housing, Fiber & Utilities', amount: 34000, kind: 'fixed_expense', category: 'Housing / Bills', date: '2026-12-02' },
  { id: 'cf-4', title: 'Core Software & Cloud Tools', amount: 4500, kind: 'fixed_expense', category: 'Subscriptions / SaaS', date: '2026-12-04' },
  { id: 'cf-5', title: 'High-Protein Nutrition & Gym', amount: 14000, kind: 'variable_expense', category: 'Health / Nutrition', date: '2026-12-05' },
  { id: 'cf-6', title: 'Dining, Transit & Discretionary', amount: 11500, kind: 'variable_expense', category: 'Lifestyle', date: '2026-12-06' },
  { id: 'cf-7', title: 'Index Funds & Sovereign Equity SIP', amount: 45000, kind: 'investment', category: 'Index / Equity', date: '2026-12-07' },
];

const DEFAULT_STATE: CashFlowState = {
  currency: 'INR',
  liquidReserve: 420000,
  entries: DEFAULT_ENTRIES,
};

const KIND_LABELS: Record<CashFlowKind, { label: string; short: string; colorClass: string }> = {
  income: { label: 'Income Inflow', short: 'Inflow', colorClass: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25' },
  fixed_expense: { label: 'Fixed Need', short: 'Fixed', colorClass: 'text-sky-500 bg-sky-500/10 border-sky-500/25' },
  variable_expense: { label: 'Variable Want', short: 'Variable', colorClass: 'text-amber-500 bg-amber-500/10 border-amber-500/25' },
  investment: { label: 'Wealth / Invest', short: 'Invest', colorClass: 'text-purple-400 bg-purple-500/10 border-purple-500/25' },
};

const CATEGORIES_BY_KIND: Record<CashFlowKind, string[]> = {
  income: ['Salary / Freelance', 'Client / Equity', 'Dividends / Yield', 'Other'],
  fixed_expense: ['Housing / Bills', 'Subscriptions / SaaS', 'Insurance / EMIs', 'Other'],
  variable_expense: ['Health / Nutrition', 'Lifestyle', 'Travel / Social', 'Other'],
  investment: ['Index / Equity', 'Emergency Reserve', 'Skill / Business CapEx', 'Other'],
};

function loadCashFlowState(): CashFlowState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(CASHFLOW_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CashFlowState>;
    if (!Array.isArray(parsed.entries)) return DEFAULT_STATE;
    return {
      currency: parsed.currency && CURRENCY_META[parsed.currency] ? parsed.currency : 'INR',
      liquidReserve: typeof parsed.liquidReserve === 'number' && parsed.liquidReserve >= 0 ? parsed.liquidReserve : 420000,
      entries: parsed.entries,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export const CashFlowEngine: React.FC = () => {
  const addItem = useStore((s) => s.addItem);
  const { addToast } = useToast();

  const [state, setState] = useState<CashFlowState>(loadCashFlowState);
  const [filterKind, setFilterKind] = useState<CashFlowKind | 'all'>('all');

  // Add Entry Form state
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [kind, setKind] = useState<CashFlowKind>('income');
  const [category, setCategory] = useState<string>(CATEGORIES_BY_KIND.income[0]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(CASHFLOW_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota warnings
    }
  }, [state]);

  const metrics = useMemo(
    () => computeCashFlowMetrics(state.entries, state.liquidReserve),
    [state.entries, state.liquidReserve],
  );

  const visibleEntries = useMemo(() => {
    if (filterKind === 'all') return state.entries;
    return state.entries.filter((e) => e.kind === filterKind);
  }, [state.entries, filterKind]);

  const handleKindChange = (nextKind: CashFlowKind) => {
    setKind(nextKind);
    setCategory(CATEGORIES_BY_KIND[nextKind][0]);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    const numeric = Number(amountInput);
    if (!trimmed || !Number.isFinite(numeric) || numeric <= 0) {
      addToast('Invalid Entry', 'Enter a clear title and a positive amount.', 'warning');
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const nextEntry: CashFlowEntry = {
      id: `cf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      amount: Math.round(numeric),
      kind,
      category,
      date: today,
    };

    setState((prev) => ({
      ...prev,
      entries: [nextEntry, ...prev.entries],
    }));
    setTitle('');
    setAmountInput('');
    addToast(
      'Ledger Updated',
      `${trimmed} (${formatMoney(nextEntry.amount, state.currency)}) recorded.`,
      'success',
    );
  };

  const handleDeleteEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((entry) => entry.id !== id),
    }));
  };

  const handleResetDemo = () => {
    setState(DEFAULT_STATE);
    addToast(
      'Cash-Flow Baseline Restored',
      'Sample monthly ledger & runway defaults loaded.',
      'info',
    );
  };

  const handlePushFinancialTask = (taskTitle: string, body: string) => {
    addItem({
      title: taskTitle,
      body,
      type: 'task',
      status: 'todo',
      pillar: 'financial',
      quadrant: metrics.healthStatus === 'Burn Alert' ? 'do' : 'decide',
      priority: metrics.healthStatus === 'Burn Alert' ? 'high' : 'normal',
    });
    addToast(
      'Sent to Tasks & Matrix',
      `"${taskTitle}" queued under Money pillar.`,
      'success',
    );
  };

  const healthBadgeClass =
    metrics.healthStatus === 'Compounding'
      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
      : metrics.healthStatus === 'Balanced'
        ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
        : metrics.healthStatus === 'Tight Margin'
          ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
          : 'bg-rose-500/15 text-rose-500 border-rose-500/30';

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Engine Header Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="p-2 rounded-xl bg-[var(--accent-bg)] text-[var(--accent-ink)]">
              <Wallet className="w-4 h-4" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
              Personal Cash-Flow Engine
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${healthBadgeClass}`}>
              {metrics.healthStatus}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Track monthly inflows, fixed burn, discretionary spend, emergency runway, and 50/30/20 allocation locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
            {(Object.keys(CURRENCY_META) as CashFlowCurrency[]).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, currency: cur }))}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                  state.currency === cur
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {CURRENCY_META[cur].symbol} {cur}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Restore sample monthly ledger"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Monthly Inflow</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] tabular-nums">
            {formatMoney(metrics.monthlyIncome, state.currency)}
          </div>
          <div className="text-[11px] text-[var(--text-tertiary)]">
            All recorded active &amp; passive streams
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Living Burn (Fixed + Var)</span>
            <ArrowDownRight className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] tabular-nums">
            {formatMoney(metrics.totalLivingExpenses, state.currency)}
          </div>
          <div className="text-[11px] text-[var(--text-tertiary)]">
            Fixed {formatMoney(metrics.fixedOutflow, state.currency)} · Var {formatMoney(metrics.variableOutflow, state.currency)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Wealth Retained / Savings</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                metrics.wealthRetained >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {formatMoney(metrics.wealthRetained, state.currency)}
            </span>
            <span className="text-xs font-mono font-bold text-[var(--text-secondary)]">
              ({metrics.savingsRatePct}%)
            </span>
          </div>
          <div className="text-[11px] text-[var(--text-tertiary)]">
            SIP/Deployed: {formatMoney(metrics.investmentOutflow, state.currency)} · Idle Cash: {formatMoney(metrics.netUnallocatedCash, state.currency)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Emergency Runway</span>
            <ShieldCheck className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)] tabular-nums">
              {metrics.runwayMonths >= 99 ? '99+' : metrics.runwayMonths}
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">months</span>
          </div>
          <label className="flex items-center gap-1.5 pt-0.5 text-[11px] text-[var(--text-tertiary)]">
            <span>Reserve:</span>
            <input
              type="number"
              min={0}
              step={1000}
              value={state.liquidReserve}
              onChange={(e) => {
                const v = Math.max(0, Number(e.target.value) || 0);
                setState((prev) => ({ ...prev, liquidReserve: v }));
              }}
              aria-label="Liquid emergency reserve"
              className="w-28 px-2 py-0.5 rounded-md bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[11px] font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)]"
            />
          </label>
        </div>
      </div>

      {/* Main Split Grid: Allocation + Action Triggers (Left) & Interactive Ledger (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: 50/30/20 Discipline & 1-Click Financial Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-[var(--accent-ink)]" />
                <h4 className="text-sm font-bold text-[var(--text-primary)]">50 / 30 / 20 Cash Discipline</h4>
              </div>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">vs Target Ratio</span>
            </div>

            {[
              {
                label: 'Fixed Needs (Rent, Bills, Ops)',
                actualPct: metrics.needsPct,
                targetPct: 50,
                amount: metrics.fixedOutflow,
                barColor: metrics.needsPct <= 50 ? 'bg-sky-500' : 'bg-rose-500',
              },
              {
                label: 'Variable Lifestyle (Wants)',
                actualPct: metrics.wantsPct,
                targetPct: 30,
                amount: metrics.variableOutflow,
                barColor: metrics.wantsPct <= 30 ? 'bg-amber-500' : 'bg-rose-500',
              },
              {
                label: 'Wealth & Future (Invested + Retained)',
                actualPct: metrics.wealthPct,
                targetPct: 20,
                amount: Math.max(0, metrics.wealthRetained),
                barColor: metrics.wealthPct >= 20 ? 'bg-emerald-500' : 'bg-amber-500',
              },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[var(--text-primary)] truncate">{row.label}</span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)] shrink-0">
                    {formatMoney(row.amount, state.currency)} · <strong>{row.actualPct}%</strong> / {row.targetPct}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden relative">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${row.barColor}`}
                    style={{ width: `${Math.min(100, Math.max(2, row.actualPct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Smart Money Action Generator -> Feeds Sankalp Matrix */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-bold text-[var(--text-primary)]">Turn Metrics into Execution</h4>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Convert your cash-flow state directly into scheduled Money pillar tasks on your Eisenhower Matrix.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  handlePushFinancialTask(
                    metrics.netUnallocatedCash > 0
                      ? `Deploy ${formatMoney(metrics.netUnallocatedCash, state.currency)} unallocated surplus into high-conviction index/reserve`
                      : 'Audit fixed & variable burn to restore positive monthly cash flow',
                    `Generated from Personal Cash-Flow Engine · Savings Rate: ${metrics.savingsRatePct}% · Runway: ${metrics.runwayMonths} mo`,
                  )
                }
                className="w-full p-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {metrics.netUnallocatedCash > 0
                    ? `Queue Surplus Sweep (${formatMoney(metrics.netUnallocatedCash, state.currency)})`
                    : 'Queue Burn Audit Task to Matrix'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handlePushFinancialTask(
                    `Review recurring subscriptions (${formatMoney(metrics.fixedOutflow, state.currency)} fixed/mo)`,
                    'Eliminate unused SaaS subscriptions & renegotiate top fixed bills.',
                  )
                }
                className="w-full p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-default)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                <span>Queue Monthly Subscription &amp; Leak Audit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Add Entry + Filterable Cash-Flow Ledger */}
        <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[var(--text-primary)]">Monthly Cash-Flow Ledger</h4>
            <div className="flex flex-wrap items-center gap-1">
              {(['all', 'income', 'fixed_expense', 'variable_expense', 'investment'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilterKind(k)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                    filterKind === k
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {k === 'all' ? 'All' : KIND_LABELS[k].short}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Add Entry Form */}
          <form onSubmit={handleAddEntry} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Line item (e.g. Client Milestone, AWS, Groceries)"
              className="ui-input sm:col-span-4 py-1.5 text-xs"
            />
            <input
              type="number"
              min={1}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={`Amount (${CURRENCY_META[state.currency].symbol})`}
              className="ui-input sm:col-span-2 py-1.5 text-xs font-mono"
            />
            <select
              value={kind}
              onChange={(e) => handleKindChange(e.target.value as CashFlowKind)}
              className="ui-select sm:col-span-3 py-1.5 text-xs"
              aria-label="Transaction flow kind"
            >
              <option value="income">Income Inflow</option>
              <option value="fixed_expense">Fixed Need</option>
              <option value="variable_expense">Variable Want</option>
              <option value="investment">Wealth / Invest</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="ui-select sm:col-span-2 py-1.5 text-xs"
              aria-label="Category"
            >
              {CATEGORIES_BY_KIND[kind].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="sm:col-span-1 py-1.5 px-2.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              title="Add cash-flow item"
              aria-label="Add cash-flow item"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {/* Entries List */}
          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-0.5">
            {visibleEntries.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-tertiary)] border border-dashed border-[var(--border-default)] rounded-xl">
                No entries in this flow category yet.
              </div>
            ) : (
              visibleEntries.map((entry) => {
                const meta = KIND_LABELS[entry.kind];
                const isPositive = entry.kind === 'income';
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                          {entry.title}
                        </span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${meta.colorClass}`}>
                          {meta.short}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                        {entry.category} · {entry.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-mono font-bold tabular-nums ${
                          isPositive
                            ? 'text-emerald-500'
                            : entry.kind === 'investment'
                              ? 'text-purple-400'
                              : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {isPositive ? '+' : '-'}
                        {formatMoney(entry.amount, state.currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Remove entry"
                        aria-label={`Remove ${entry.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
