import React, { useState, useMemo } from 'react';
import { 
  Grid, 
  Plus, 
  Trash2, 
  Download, 
  RotateCcw, 
  Check, 
  Sparkles, 
  ArrowUpRight, 
  Sliders, 
  Maximize2, 
  Minimize2, 
  Copy,
  BarChart2
} from 'lucide-react';
import { useStore } from '../../../store';
import { useToast } from '../../common/toastContext';

export type QuadrantType = 'quick-wins' | 'major-projects' | 'fill-ins' | 'time-wasters';

export interface ImpactEffortItem {
  id: string;
  title: string;
  category: string;
  impact: number; // 1.0 to 10.0
  effort: number; // 1.0 to 10.0
  isCompleted?: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'sankalp_util_impact_effort_items';

export const calculateLeverageRatio = (impact: number, effort: number): number => {
  const safeEffort = Math.max(0.5, effort);
  return Math.round((impact / safeEffort) * 10) / 10;
};

export const classifyQuadrant = (impact: number, effort: number): QuadrantType => {
  if (impact >= 5.5) {
    return effort < 5.5 ? 'quick-wins' : 'major-projects';
  } else {
    return effort < 5.5 ? 'fill-ins' : 'time-wasters';
  }
};

export interface CognitiveLoadDiagnosis {
  totalTasks: number;
  quickWinCount: number;
  majorProjectCount: number;
  fillInCount: number;
  timeSinkCount: number;
  decisionFatigueRisk: 'Low' | 'Moderate' | 'Severe';
  immediateAction: string;
  energyManagementTip: string;
  projectedFeedbackGainPercent: number;
}

export const evaluateCognitiveLoad = (
  items: Array<{ impact: number; effort: number }>
): CognitiveLoadDiagnosis => {
  let quickWins = 0;
  let majorProjects = 0;
  let fillIns = 0;
  let timeSinks = 0;

  items.forEach(it => {
    const q = classifyQuadrant(it.impact, it.effort);
    if (q === 'quick-wins') quickWins++;
    else if (q === 'major-projects') majorProjects++;
    else if (q === 'fill-ins') fillIns++;
    else timeSinks++;
  });

  const total = items.length;
  let risk: 'Low' | 'Moderate' | 'Severe' = 'Low';
  if (total > 15 || timeSinks >= 3 || (majorProjects > 4 && quickWins === 0)) {
    risk = 'Severe';
  } else if (total > 8 || timeSinks > 0) {
    risk = 'Moderate';
  }

  const immediateAction = quickWins > 0
    ? `Execute ${quickWins} Quick Win${quickWins > 1 ? 's' : ''} first to generate dopamine momentum and clear cognitive bandwidth.`
    : majorProjects > 0
    ? `Block 2-hour uninterrupted deep work window for ${majorProjects} Major Project${majorProjects > 1 ? 's' : ''}.`
    : 'Capture and define next physical actions for all vague tasks.';

  const energyManagementTip = 'Align demanding work with prefrontal glucose peak (morning) and batch fill-ins into circadian slumps.';

  return {
    totalTasks: total,
    quickWinCount: quickWins,
    majorProjectCount: majorProjects,
    fillInCount: fillIns,
    timeSinkCount: timeSinks,
    decisionFatigueRisk: risk,
    immediateAction,
    energyManagementTip,
    projectedFeedbackGainPercent: 25
  };
};

export type TenKWorkTier = '10' | '100' | '1000' | '10000';

export interface TenKWorkAnalysis {
  tierHours: Record<TenKWorkTier, number>;
  totalHours: number;
  totalLeverageValue: number;
  effectiveHourlyRate: number;
  highLeveragePercentage: number;
  recommendation: string;
}

export const calculateTenKWorkLeverage = (
  tierHours: { '10'?: number; '100'?: number; '1000'?: number; '10000'?: number }
): TenKWorkAnalysis => {
  const h10 = tierHours['10'] || 0;
  const h100 = tierHours['100'] || 0;
  const h1000 = tierHours['1000'] || 0;
  const h10000 = tierHours['10000'] || 0;

  const totalHours = Math.max(0.1, h10 + h100 + h1000 + h10000);
  const totalLeverageValue = (h10 * 10) + (h100 * 100) + (h1000 * 1000) + (h10000 * 10000);
  const effectiveHourlyRate = Math.round((totalLeverageValue / totalHours) * 10) / 10;
  const highLeveragePercentage = Math.round(((h1000 + h10000) / totalHours) * 100);

  let recommendation = 'High strategic leverage! Over 50% of your time is dedicated to compounding systems and $10K multipliers.';
  if (highLeveragePercentage < 20) {
    recommendation = 'Operational trap: Under 20% of effort is spent on $1K/$10K work. Automate $100 tasks and ruthlessly delegate $10 chores.';
  } else if (highLeveragePercentage < 50) {
    recommendation = 'Moderate leverage. Carve out a daily 90-minute morning focus window dedicated strictly to $10K systems or SOPs.';
  }

  return {
    tierHours: { '10': h10, '100': h100, '1000': h1000, '10000': h10000 },
    totalHours,
    totalLeverageValue,
    effectiveHourlyRate,
    highLeveragePercentage,
    recommendation
  };
};

export const QUADRANT_CONFIG: Record<QuadrantType, {
  label: string;
  tagline: string;
  strategy: string;
  badgeClass: string;
  borderClass: string;
  cardBgClass: string;
  accentHex: string;
}> = {
  'quick-wins': {
    label: 'Quick Wins',
    tagline: 'High Impact · Low Effort',
    strategy: 'Do First — High ROI momentum builders',
    badgeClass: 'status-badge-success',
    borderClass: 'border-[var(--status-success)]/35',
    cardBgClass: 'bg-[var(--bg-surface)]',
    accentHex: 'var(--status-success)'
  },
  'major-projects': {
    label: 'Major Projects',
    tagline: 'High Impact · High Effort',
    strategy: 'Strategic Scheduling — Plan and break down',
    badgeClass: 'ui-badge-accent',
    borderClass: 'border-[var(--border-focus)]/35',
    cardBgClass: 'bg-[var(--bg-surface)]',
    accentHex: 'var(--accent-ink)'
  },
  'fill-ins': {
    label: 'Fill-Ins',
    tagline: 'Low Impact · Low Effort',
    strategy: 'Batch or Delegate — Low-energy work',
    badgeClass: 'status-badge-info',
    borderClass: 'border-[var(--status-info)]/35',
    cardBgClass: 'bg-[var(--bg-surface)]',
    accentHex: 'var(--status-info)'
  },
  'time-wasters': {
    label: 'Time Wasters',
    tagline: 'Low Impact · High Effort',
    strategy: 'Eliminate or Decline — Thankless busywork',
    badgeClass: 'status-badge-danger',
    borderClass: 'border-[var(--status-danger)]/35',
    cardBgClass: 'bg-[var(--bg-surface)]',
    accentHex: 'var(--status-danger)'
  }
};

export type KamalnathActionLevel = 'critical' | 'high' | 'medium' | 'low';

export const KAMALNATH_ACTION_LEVELS: Record<KamalnathActionLevel, {
  label: string;
  action: string;
  meaning: string;
  badgeClass: string;
}> = {
  critical: {
    label: 'Critical',
    action: 'Do Immediately',
    meaning: 'Business stops without it',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  },
  high: {
    label: 'High',
    action: 'Schedule Today',
    meaning: 'Important with upcoming deadline',
    badgeClass: 'ui-badge-accent'
  },
  medium: {
    label: 'Medium',
    action: 'Plan This Week',
    meaning: 'Valuable but not urgent',
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
  },
  low: {
    label: 'Low',
    action: 'Complete Later',
    meaning: 'Nice to have / Eliminate',
    badgeClass: 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)]'
  }
};

export const getKamalnathActionLevel = (impact: number, effort: number): KamalnathActionLevel => {
  const quadrant = classifyQuadrant(impact, effort);
  if (quadrant === 'quick-wins') return 'critical';
  if (quadrant === 'major-projects') return 'high';
  if (quadrant === 'fill-ins') return 'medium';
  return 'low';
};

const DEFAULT_ITEMS: ImpactEffortItem[] = [
  {
    id: 'ie-1',
    title: 'Automate morning triage & notification mute rules',
    category: 'Productivity',
    impact: 8.5,
    effort: 2.0,
    isCompleted: false,
    createdAt: Date.now() - 4000
  },
  {
    id: 'ie-2',
    title: 'Architect multi-tenant event pipeline',
    category: 'Engineering',
    impact: 9.0,
    effort: 8.0,
    isCompleted: false,
    createdAt: Date.now() - 3000
  },
  {
    id: 'ie-3',
    title: 'Update team profile bios and avatars',
    category: 'Operations',
    impact: 2.5,
    effort: 1.5,
    isCompleted: false,
    createdAt: Date.now() - 2000
  },
  {
    id: 'ie-4',
    title: 'Manually reformat legacy spreadsheet headers',
    category: 'Operations',
    impact: 1.5,
    effort: 7.0,
    isCompleted: false,
    createdAt: Date.now() - 1000
  }
];

export const ImpactEffortUtil: React.FC = () => {
  const [items, setItems] = useState<ImpactEffortItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_ITEMS;
    } catch {
      return DEFAULT_ITEMS;
    }
  });

  // UI state
  const [viewMode, setViewMode] = useState<'matrix' | 'ranked' | 'scatter'>('matrix');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bridgedIds, setBridgedIds] = useState<Record<string, boolean>>({});

  const { addItem } = useStore();
  const { addToast } = useToast();

  const handleBridgeToMatrix = async (item: ImpactEffortItem) => {
    try {
      const q = classifyQuadrant(item.impact, item.effort);
      const quadrantMap: Record<QuadrantType, 'do' | 'decide' | 'delegate' | 'delete'> = {
        'quick-wins': 'do',
        'major-projects': 'decide',
        'fill-ins': 'delegate',
        'time-wasters': 'delete'
      };
      const assignedQuadrant = quadrantMap[q];
      const categoryPillars: Record<string, 'financial' | 'mental' | 'physical' | 'relational' | 'spiritual'> = {
        'Productivity': 'mental',
        'Engineering': 'mental',
        'Executive': 'mental',
        'Operations': 'financial',
        'Product': 'financial',
        'Personal': 'physical'
      };
      const pillar = categoryPillars[item.category] || 'financial';
      await addItem({
        title: item.title,
        type: 'task',
        quadrant: assignedQuadrant,
        pillar,
        status: 'todo',
        difficulty: item.effort > 6 ? 'Hard' : item.effort > 3 ? 'Medium' : 'Easy',
        estMinutes: Math.round(item.effort * 30),
        tags: ['impact-effort', q, `leverage-${calculateLeverageRatio(item.impact, item.effort)}x`],
        body: `Impact: ${item.impact}/10 | Effort: ${item.effort}/10 | Leverage: ${calculateLeverageRatio(item.impact, item.effort)}x | Category: ${item.category}`
      });
      setBridgedIds(prev => ({ ...prev, [item.id]: true }));
      addToast(
        'Bridged to Matrix',
        `Added "${item.title}" to ${assignedQuadrant.toUpperCase()} (${QUADRANT_CONFIG[q].label})`,
        'success'
      );
    } catch (err) {
      console.error('Failed to bridge Impact/Effort item:', err);
    }
  };

  // Form input state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Engineering');
  const [impact, setImpact] = useState<number>(7.5);
  const [effort, setEffort] = useState<number>(3.0);

  const saveItems = (newItems: ImpactEffortItem[]) => {
    setItems(newItems);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
    } catch (e) {
      console.error('Failed to save Impact-Effort items to localStorage', e);
    }
  };

  const handleAddItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) return;

    const newItem: ImpactEffortItem = {
      id: `ie-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: title.trim(),
      category: category.trim() || 'General',
      impact,
      effort,
      isCompleted: false,
      createdAt: Date.now()
    };

    saveItems([newItem, ...items]);
    setTitle('');
  };

  const toggleComplete = (id: string) => {
    saveItems(items.map(i => i.id === id ? { ...i, isCompleted: !i.isCompleted } : i));
  };

  const deleteItem = (id: string) => {
    saveItems(items.filter(i => i.id !== id));
  };

  const handleReset = () => {
    if (window.confirm('Reset Action Priority Matrix back to default seed tasks?')) {
      saveItems(DEFAULT_ITEMS);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => {
      if (i.category) set.add(i.category);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filterCategory === 'All') return items;
    return items.filter(i => i.category === filterCategory);
  }, [items, filterCategory]);

  const rankedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      const levA = calculateLeverageRatio(a.impact, a.effort);
      const levB = calculateLeverageRatio(b.impact, b.effort);
      return levB - levA;
    });
  }, [filteredItems]);

  const quadrantGroups = useMemo(() => {
    const groups: Record<QuadrantType, ImpactEffortItem[]> = {
      'quick-wins': [],
      'major-projects': [],
      'fill-ins': [],
      'time-wasters': []
    };
    filteredItems.forEach(item => {
      const q = classifyQuadrant(item.impact, item.effort);
      groups[q].push(item);
    });
    return groups;
  }, [filteredItems]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Title', 'Category', 'Impact (1-10)', 'Effort (1-10)', 'Leverage Ratio', 'Quadrant', 'Completed'];
    const rows = items.map(i => {
      const q = classifyQuadrant(i.impact, i.effort);
      const leverage = calculateLeverageRatio(i.impact, i.effort);
      return [
        `"${i.title.replace(/"/g, '""')}"`,
        `"${i.category}"`,
        i.impact,
        i.effort,
        leverage,
        `"${QUADRANT_CONFIG[q].label}"`,
        i.isCompleted ? 'Yes' : 'No'
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sankalp_Action_Priority_Matrix_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy ranked summary to clipboard
  const handleCopyRanked = () => {
    const summary = rankedItems.map((item, idx) => {
      const q = classifyQuadrant(item.impact, item.effort);
      const leverage = calculateLeverageRatio(item.impact, item.effort);
      return `#${idx + 1} [${QUADRANT_CONFIG[q].label}] ${item.title} (Impact: ${item.impact}/10 | Effort: ${item.effort}/10 | Leverage: ${leverage}x)`;
    }).join('\n');

    navigator.clipboard.writeText(summary).then(() => {
      setCopiedId('all');
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const previewQuadrant = classifyQuadrant(impact, effort);
  const previewLeverage = calculateLeverageRatio(impact, effort);

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 text-[var(--text-primary)] ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[var(--bg-base)] overflow-y-auto max-w-none' : ''
    }`}>
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="ui-icon-accent p-2 rounded-xl">
              <Grid className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                <span>Action Priority Matrix</span>
                <span className="ui-badge-accent text-[10px] font-mono px-2 py-0.5 rounded">
                  IMPACT VS EFFORT
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mt-0.5">
                ProofHub, HBS & Kamalnath 2026 Enterprise Model: Plot tasks on Impact vs. Effort to instantly reveal Quick Wins (Critical/Do Now), schedule Major Projects (High), batch Fill-Ins (Medium), and eliminate Time Wasters (Low).
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCopyRanked}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Copy ranked priority list to clipboard"
          >
            {copiedId === 'all' ? <Check size={13} className="text-[var(--status-success)]" /> : <Copy size={13} />}
            <span>{copiedId === 'all' ? 'Copied' : 'Copy Ranked'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export tasks to CSV"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Reset to default seed items"
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* 2. ADD TASK INTAKE CARD WITH LIVE QUADRANT PREVIEW */}
      <form onSubmit={handleAddItem} className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[var(--accent-ink)]" />
            <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono">
              Score & Slot New Task
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="text-slate-400">Classifies as:</span>
            <span className={`px-2 py-0.5 rounded font-bold border ${QUADRANT_CONFIG[previewQuadrant].badgeClass}`}>
              {QUADRANT_CONFIG[previewQuadrant].label} ({previewLeverage}x Leverage)
            </span>
            <span className={`px-2 py-0.5 rounded font-bold border ${KAMALNATH_ACTION_LEVELS[getKamalnathActionLevel(impact, effort)].badgeClass}`}>
              {KAMALNATH_ACTION_LEVELS[getKamalnathActionLevel(impact, effort)].label} • {KAMALNATH_ACTION_LEVELS[getKamalnathActionLevel(impact, effort)].action}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              Task Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Fix database connection pool leak, Launch pilot onboarding..."
              className="w-full bg-[var(--bg-base)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider font-mono">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Engineering, Ops..."
              className="w-full bg-[var(--bg-base)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans"
            />
          </div>
        </div>

        {/* Sliders for Impact & Effort */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Impact Slider */}
          <div className="p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <span>Expected Impact (Value / Return)</span>
              </span>
              <span className="ui-badge-accent text-xs font-mono font-bold px-2 py-0.5 rounded">
                {impact.toFixed(1)} / 10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={impact}
              onChange={(e) => setImpact(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent-primary)] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono">
              <span>1.0 (Marginal)</span>
              <span>5.5 (Threshold)</span>
              <span>10.0 (Transformative)</span>
            </div>
          </div>

          {/* Effort Slider */}
          <div className="p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <span>Required Effort (Time / Cost / Complexity)</span>
              </span>
              <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                {effort.toFixed(1)} / 10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={effort}
              onChange={(e) => setEffort(parseFloat(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono">
              <span>1.0 (&lt; 1 Hour)</span>
              <span>5.5 (Threshold)</span>
              <span>10.0 (Multi-Week)</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={!title.trim()}
            className="sankalp-btn-primary px-5 py-2.5 rounded-xl disabled:opacity-40 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <Plus size={16} />
            <span>Add to Action Priority Matrix</span>
          </button>
        </div>
      </form>

      {/* 3. VIEW MODE & CATEGORY FILTER STRIP */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        {/* View mode switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] self-start sm:self-auto">
          {[
            { id: 'matrix', label: '2x2 Matrix', icon: Grid },
            { id: 'ranked', label: 'Ranked Leaderboard', icon: BarChart2 },
            { id: 'scatter', label: '2D Coordinates', icon: Sliders }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Category:
          </span>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors shrink-0 ${
                filterCategory === cat
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-bold'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 4. CONTENT SECTIONS */}
      {viewMode === 'matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {([
            'quick-wins',
            'major-projects',
            'fill-ins',
            'time-wasters'
          ] as QuadrantType[]).map(qKey => {
            const conf = QUADRANT_CONFIG[qKey];
            const qItems = quadrantGroups[qKey];

            return (
              <div
                key={qKey}
                className={`p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border ${conf.borderClass} space-y-3.5 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-default)]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[var(--text-primary)]">
                          {conf.label}
                        </h3>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${conf.badgeClass}`}>
                          {qItems.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] font-mono mt-0.5">
                        {conf.tagline}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] text-right max-w-[140px] leading-tight hidden sm:block">
                      {conf.strategy}
                    </span>
                  </div>

                  <div className="space-y-2 mt-3 min-h-[140px]">
                    {qItems.length === 0 ? (
                      <div className="h-32 flex flex-col items-center justify-center text-center text-xs text-[var(--text-muted)] font-mono">
                        No tasks in {conf.label}
                      </div>
                    ) : (
                      qItems.map(item => {
                        const leverage = calculateLeverageRatio(item.impact, item.effort);
                        return (
                          <div
                            key={item.id}
                            className={`p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] hover:border-slate-500 transition-all flex flex-col gap-2 group ${
                              item.isCompleted ? 'opacity-50' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 flex-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleComplete(item.id)}
                                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                    item.isCompleted
                                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-text)]'
                                      : 'border-[var(--border-strong)] hover:border-[var(--border-focus)] bg-transparent'
                                  }`}
                                  title={item.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                                >
                                  {item.isCompleted && <Check size={11} className="stroke-[3]" />}
                                </button>
                                <span className={`text-xs font-semibold text-[var(--text-primary)] leading-snug break-words ${
                                  item.isCompleted ? 'line-through text-[var(--text-muted)]' : ''
                                }`}>
                                  {item.title}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => deleteItem(item.id)}
                                className="text-[var(--text-muted)] hover:text-[var(--status-danger)] p-1 rounded transition-colors cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 shrink-0"
                                title="Delete task"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-default)] text-[10px] font-mono">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-slate-500">
                                  {item.category}
                                </span>
                                {(() => {
                                  const kamal = KAMALNATH_ACTION_LEVELS[getKamalnathActionLevel(item.impact, item.effort)];
                                  return (
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${kamal.badgeClass}`}>
                                      {kamal.label}: {kamal.action}
                                    </span>
                                  );
                                })()}
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-[var(--accent-ink)] font-bold">
                                  I: {item.impact.toFixed(1)}
                                </span>
                                <span className="text-[var(--text-muted)]">|</span>
                                <span className="text-cyan-400 font-bold">
                                  E: {item.effort.toFixed(1)}
                                </span>
                                <span className="text-[var(--text-muted)]">|</span>
                                <span className="px-1.5 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] font-bold">
                                  {leverage}x ROI
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleBridgeToMatrix(item)}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer border flex items-center gap-1 ${
                                    bridgedIds[item.id]
                                      ? 'status-badge-success'
                                      : 'sankalp-btn-soft hover:scale-105'
                                  }`}
                                  title="Bridge to Life OS task matrix"
                                >
                                  {bridgedIds[item.id] ? <Check size={10} className="stroke-[3]" /> : <ArrowUpRight size={10} strokeWidth={2.5} />}
                                  <span>{bridgedIds[item.id] ? 'Synced' : '+ Matrix'}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-[var(--text-secondary)] font-mono flex items-center gap-1.5">
                  <ArrowUpRight size={13} className="text-[var(--accent-ink)]" />
                  <span>Rule: {conf.strategy}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RANKED LEADERBOARD VIEW */}
      {viewMode === 'ranked' && (
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                <span>Leverage Leaderboard (Impact ÷ Effort)</span>
                <span className="ui-badge-accent text-xs font-mono px-2 py-0.5 rounded">
                  Sorted by ROI
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Highest payoff tasks relative to effort expended. Tackle higher leverage scores first.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {rankedItems.length} Tasks
            </span>
          </div>

          <div className="space-y-2.5">
            {rankedItems.map((item, idx) => {
              const q = classifyQuadrant(item.impact, item.effort);
              const conf = QUADRANT_CONFIG[q];
              const leverage = calculateLeverageRatio(item.impact, item.effort);

              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] hover:border-slate-500 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleComplete(item.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        item.isCompleted
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-text)]'
                          : 'border-[var(--border-strong)] hover:border-[var(--border-focus)] bg-transparent'
                      }`}
                    >
                      {item.isCompleted && <Check size={11} className="stroke-[3]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <span className={`text-xs sm:text-sm font-semibold text-[var(--text-primary)] block truncate ${
                        item.isCompleted ? 'line-through text-[var(--text-muted)]' : ''
                      }`}>
                        {item.title}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">
                        {item.category} • Created {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 shrink-0 self-end sm:self-center flex-wrap">
                    {(() => {
                      const kamal = KAMALNATH_ACTION_LEVELS[getKamalnathActionLevel(item.impact, item.effort)];
                      return (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${kamal.badgeClass}`}>
                          {kamal.label} • {kamal.action}
                        </span>
                      );
                    })()}

                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${conf.badgeClass}`}>
                      {conf.label}
                    </span>

                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="text-[var(--accent-ink)]">I: {item.impact.toFixed(1)}</span>
                      <span className="text-slate-600">/</span>
                      <span className="text-cyan-400">E: {item.effort.toFixed(1)}</span>
                    </div>

                    <div className="ui-badge-accent px-2.5 py-1 rounded-lg font-mono font-bold text-xs">
                      {leverage}x
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBridgeToMatrix(item)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        bridgedIds[item.id]
                          ? 'status-badge-success font-bold'
                          : q === 'quick-wins'
                          ? 'sankalp-btn-primary border-transparent shadow-2xs hover:scale-105 active:scale-95'
                          : 'bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-base)] text-[var(--text-primary)] border-[var(--border-default)] hover:scale-105 active:scale-95'
                      }`}
                      title={`Add to ${conf.label} Matrix quadrant`}
                    >
                      {bridgedIds[item.id] ? (
                        <>
                          <Check size={12} className="stroke-[3]" />
                          <span>In Matrix</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight size={12} strokeWidth={2.5} />
                          <span>{q === 'quick-wins' ? '+ Q1 Quick Win' : q === 'major-projects' ? '+ Q2 Project' : '+ Q3 Delegate'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="text-[var(--text-muted)] hover:text-[var(--status-danger)] p-1 rounded transition-colors cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SCATTER 2D COORDINATE PLOT VIEW */}
      {viewMode === 'scatter' && (
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                <span>2D Impact vs. Effort Coordinate Space</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                X-Axis represents Effort (1 to 10), Y-Axis represents Impact (1 to 10). Hover points to inspect details.
              </p>
            </div>
          </div>

          <div className="relative w-full h-80 bg-[#0a0a0a] rounded-xl border border-[#414441] p-4 flex flex-col justify-between overflow-hidden">
            {/* Quadrant grid lines */}
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 pointer-events-none">
              <div className="border-r border-b border-[var(--border-default)] p-2 text-[10px] font-mono text-[var(--status-success)] opacity-75">
                QUICK WINS (High Impact, Low Effort)
              </div>
              <div className="border-b border-[var(--border-default)] p-2 text-[10px] font-mono text-[var(--accent-ink)] opacity-75 text-right">
                MAJOR PROJECTS (High Impact, High Effort)
              </div>
              <div className="border-r border-[var(--border-default)] p-2 text-[10px] font-mono text-sky-400/50 flex items-end">
                FILL-INS (Low Impact, Low Effort)
              </div>
              <div className="p-2 text-[10px] font-mono text-rose-400/50 flex items-end justify-end">
                TIME WASTERS (Low Impact, High Effort)
              </div>
            </div>

            {/* Render Items as Points */}
            <div className="absolute inset-6">
              {filteredItems.map(item => {
                const q = classifyQuadrant(item.impact, item.effort);
                const conf = QUADRANT_CONFIG[q];
                // Effort 1-10 -> left 0% to 100%
                const left = `${Math.min(95, Math.max(5, ((item.effort - 1) / 9) * 100))}%`;
                // Impact 1-10 -> bottom 0% to 100% (so top = 100 - bottom)
                const bottom = `${Math.min(95, Math.max(5, ((item.impact - 1) / 9) * 100))}%`;

                return (
                  <div
                    key={item.id}
                    style={{ left, bottom }}
                    className="absolute -translate-x-1/2 translate-y-1/2 group cursor-pointer"
                    title={`${item.title} (Impact: ${item.impact}, Effort: ${item.effort})`}
                  >
                    <div 
                      className="w-3.5 h-3.5 rounded-full border-2 border-[var(--bg-base)] shadow-md group-hover:scale-150 transition-transform"
                      style={{ backgroundColor: conf.accentHex }}
                    />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-20 pointer-events-none whitespace-nowrap">
                      <div className="p-2 rounded-lg bg-[var(--popover)] border border-[var(--border-default)] text-[10px] font-mono text-[var(--text-primary)] shadow-xl space-y-0.5">
                        <div className="font-bold text-[var(--text-primary)]">{item.title}</div>
                        <div className="text-[var(--text-secondary)]">Impact: {item.impact} | Effort: {item.effort}</div>
                        <div style={{ color: conf.accentHex }} className="font-bold">{conf.label}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
            <span>← Lower Effort (Quick)</span>
            <span>Higher Effort (Heavy) →</span>
          </div>
        </div>
      )}
    </div>
  );
};
