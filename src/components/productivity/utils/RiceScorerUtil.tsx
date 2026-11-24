import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Plus, 
  Trash2, 
  Download, 
  RotateCcw, 
  Check, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { useStore } from '../../../store';
import { useToast } from '../../common/toastContext';

export interface RiceItem {
  id: string;
  title: string;
  category: string;
  reach: number;       // Number of people or instances affected
  impact: number;      // 3 = Massive, 2 = High, 1 = Medium, 0.5 = Low, 0.25 = Minimal
  confidence: number;  // 1.0 = High (100%), 0.8 = Medium (80%), 0.5 = Low (50%)
  effort: number;      // Person-weeks, days, or units (min 0.5)
  createdAt: number;
}

const STORAGE_KEY = 'sankalp_util_rice_scorer_items';

const IMPACT_OPTIONS = [
  { value: 3.0, label: '3x · Massive Impact', desc: 'Transformational outcome' },
  { value: 2.0, label: '2x · High Impact', desc: 'Significant measurable needle-mover' },
  { value: 1.0, label: '1x · Medium Impact', desc: 'Noticeable step forward' },
  { value: 0.5, label: '0.5x · Low Impact', desc: 'Minor quality of life improvement' },
  { value: 0.25, label: '0.25x · Minimal', desc: 'Barely perceptible change' },
];

const CONFIDENCE_OPTIONS = [
  { value: 1.0, label: '100% · High Confidence', desc: 'Validated with data / prototypes' },
  { value: 0.8, label: '80% · Medium Confidence', desc: 'Strong qualitative evidence & intuition' },
  { value: 0.5, label: '50% · Low (Moonshot)', desc: 'Educated guess or exploratory bet' },
];

const DEFAULT_ITEMS: RiceItem[] = [
  {
    id: 'rice-1',
    title: 'Automate Daily Focus Timeblocking & Rituals',
    category: 'Productivity',
    reach: 120,
    impact: 3.0,
    confidence: 1.0,
    effort: 1.5,
    createdAt: Date.now() - 3000
  },
  {
    id: 'rice-2',
    title: 'Migrate Weekly Review to Double-Loop Questions',
    category: 'Executive',
    reach: 52,
    impact: 2.0,
    confidence: 0.8,
    effort: 1.0,
    createdAt: Date.now() - 2000
  },
  {
    id: 'rice-3',
    title: 'Reorganize Digital Download Folders',
    category: 'Operations',
    reach: 20,
    impact: 0.5,
    confidence: 0.8,
    effort: 2.0,
    createdAt: Date.now() - 1000
  }
];

export const calculateRiceScore = (reach: number, impact: number, confidence: number, effort: number): number => {
  const safeEffort = Math.max(0.25, effort);
  return Math.round(((reach * impact * confidence) / safeEffort) * 10) / 10;
};

export const calculateIceScore = (impact: number, confidence: number, ease: number): number => {
  return Math.round(((impact + confidence + ease) / 3) * 10) / 10;
};

export interface WsjfResult {
  businessValue: number;
  urgency: number;
  jobSize: number;
  wsjfScore: number;
  costOfDelay: number;
}

export const calculateWsjfScore = (businessValue: number, urgency: number, jobSize: number): WsjfResult => {
  const safeJobSize = Math.max(0.25, jobSize);
  const costOfDelay = businessValue + urgency;
  const wsjfScore = Math.round((costOfDelay / safeJobSize) * 10) / 10;
  return {
    businessValue,
    urgency,
    jobSize: safeJobSize,
    wsjfScore,
    costOfDelay
  };
};

export const RiceScorerUtil: React.FC = () => {
  const [items, setItems] = useState<RiceItem[]>(() => {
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

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [reach, setReach] = useState<number>(100);
  const [impact, setImpact] = useState<number>(2.0);
  const [confidence, setConfidence] = useState<number>(0.8);
  const [effort, setEffort] = useState<number>(1.0);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bridgedIds, setBridgedIds] = useState<Record<string, boolean>>({});

  const { addItem } = useStore();
  const { addToast } = useToast();

  const handleBridgeToMatrix = async (item: RiceItem & { score: number }, quadrant: 'do' | 'decide' = 'decide') => {
    try {
      const pillarMap: Record<string, 'financial' | 'mental' | 'physical' | 'relational' | 'spiritual'> = {
        'Productivity': 'mental',
        'Executive': 'mental',
        'Engineering': 'mental',
        'Product': 'financial',
        'Marketing': 'financial',
        'Sales': 'financial',
        'Finance': 'financial',
        'Health': 'physical'
      };
      const assignedPillar = pillarMap[item.category] || 'financial';
      await addItem({
        title: item.title,
        type: 'task',
        quadrant,
        pillar: assignedPillar,
        status: 'todo',
        estMinutes: Math.round(Math.max(15, item.effort * 120)),
        tags: ['rice-priority', `score-${item.score}`, item.category.toLowerCase()],
        body: `RICE Score: ${item.score} (Reach: ${item.reach}, Impact: ${item.impact}x, Confidence: ${Math.round(item.confidence * 100)}%, Effort: ${item.effort}w)`
      });
      setBridgedIds(prev => ({ ...prev, [item.id]: true }));
      addToast(
        'Bridged to Matrix',
        `Added "${item.title}" to ${quadrant === 'do' ? 'Q1 Do First' : 'Q2 Strategic Schedule'} (+100 XP)`,
        'success'
      );
    } catch (err) {
      console.error('Failed to bridge RICE item to matrix:', err);
    }
  };

  const saveItems = (updated: RiceItem[]) => {
    setItems(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save RICE items', e);
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newItem: RiceItem = {
      id: `rice-${Date.now()}`,
      title: title.trim(),
      category: category.trim() || 'General',
      reach: Math.max(1, reach),
      impact,
      confidence,
      effort: Math.max(0.25, effort),
      createdAt: Date.now()
    };

    saveItems([newItem, ...items]);
    setTitle('');
    setReach(100);
    setImpact(2.0);
    setConfidence(0.8);
    setEffort(1.0);
  };

  const handleDeleteItem = (id: string) => {
    saveItems(items.filter(item => item.id !== id));
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all items to sample RICE template?')) {
      saveItems(DEFAULT_ITEMS);
    }
  };

  // Sorted items by score descending
  const scoredItems = useMemo(() => {
    return items
      .map(item => ({
        ...item,
        score: calculateRiceScore(item.reach, item.impact, item.confidence, item.effort)
      }))
      .filter(item => filterCategory === 'All' || item.category === filterCategory)
      .sort((a, b) => b.score - a.score);
  }, [items, filterCategory]);

  const maxScore = useMemo(() => {
    if (scoredItems.length === 0) return 1;
    return Math.max(...scoredItems.map(i => i.score), 1);
  }, [scoredItems]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => set.add(i.category));
    return ['All', ...Array.from(set)];
  }, [items]);

  const handleExportCSV = () => {
    const headers = ['Rank', 'Title', 'Category', 'Reach', 'Impact', 'Confidence (%)', 'Effort', 'RICE Score'];
    const rows = scoredItems.map((item, idx) => [
      idx + 1,
      `"${item.title.replace(/"/g, '""')}"`,
      `"${item.category}"`,
      item.reach,
      item.impact,
      `${Math.round(item.confidence * 100)}%`,
      item.effort,
      item.score
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sankalp_rice_priorities_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyAsTask = (item: RiceItem & { score: number }) => {
    const text = `[RICE #${scoredItems.findIndex(i => i.id === item.id) + 1} | Score: ${item.score}] ${item.title} (Reach: ${item.reach}, Effort: ${item.effort}w)`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#EAF2E8] dark:bg-[#202A21] border border-[#A3B89B]/40 dark:border-[#303B30] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center shrink-0 border border-[#2E7D5B]/20">
            <Calculator size={20} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>RICE &amp; ICE Scoring Prioritizer</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                Formula: (R × I × C) / E | (I + C + E) / 3
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Rank competing tasks and feature investments with mathematical objectivity. Prioritize by calculated ROI rather than emotional urgency.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#191a19] hover:bg-slate-200 dark:hover:bg-[#2a2b2a] text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-white/[0.08]"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#191a19] hover:bg-slate-200 dark:hover:bg-[#2a2b2a] text-slate-400 hover:text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-white/[0.08]"
            title="Reset to sample RICE items"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Creation Form & Quick Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Creator Form */}
        <form 
          onSubmit={handleAddItem}
          className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3">
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Plus size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              Score a New Task / Feature
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              Live Preview: <strong className="text-emerald-400">{calculateRiceScore(reach, impact, confidence, effort)} pts</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Task / Project Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Build Automated Weekly Review Pipeline"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[#2E7D5B] dark:focus:border-[#39845A]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Product, Marketing"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[#2E7D5B] dark:focus:border-[#39845A]"
              />
            </div>
          </div>

          {/* RICE Sliders & Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {/* Reach */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">Reach (R)</span>
                <span className="font-mono text-[#2E7D5B] dark:text-[#72C68B] font-bold">{reach}</span>
              </div>
              <input
                type="range"
                min="5"
                max="1000"
                step="5"
                value={reach}
                onChange={(e) => setReach(Number(e.target.value))}
                className="w-full accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block leading-tight">
                Users or instances impacted in 1 month
              </span>
            </div>

            {/* Impact */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">Impact (I)</span>
                <span className="font-mono text-emerald-400 font-bold">{impact}x</span>
              </div>
              <select
                value={impact}
                onChange={(e) => setImpact(Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#191a19] border border-slate-200 dark:border-white/[0.08] text-xs font-medium text-slate-900 dark:text-white outline-none"
              >
                {IMPACT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <span className="text-[10px] text-slate-400 block leading-tight">
                Scale of outcome per affected user
              </span>
            </div>

            {/* Confidence */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">Confidence (C)</span>
                <span className="font-mono text-cyan-400 font-bold">{Math.round(confidence * 100)}%</span>
              </div>
              <select
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#191a19] border border-slate-200 dark:border-white/[0.08] text-xs font-medium text-slate-900 dark:text-white outline-none"
              >
                {CONFIDENCE_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <span className="text-[10px] text-slate-400 block leading-tight">
                Certainty level based on evidence
              </span>
            </div>

            {/* Effort */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">Effort (E)</span>
                <span className="font-mono text-rose-400 font-bold">{effort}w</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={effort}
                onChange={(e) => setEffort(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block leading-tight">
                Person-weeks or time cost to complete
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400 font-mono">
              Score: <strong className="text-[#2E7D5B] dark:text-[#72C68B]">({reach} × {impact} × {confidence}) / {effort} = {calculateRiceScore(reach, impact, confidence, effort)}</strong>
            </span>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-4 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Plus size={14} />
              <span>Add to Leaderboard</span>
            </button>
          </div>
        </form>

        {/* Methodology Summary Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              <Sparkles size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
              <span>RICE & ICE Frameworks</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Popularized by Intercom and validated by <strong>actiTIME Research</strong>. Solves the <em>&ldquo;everything is top priority&rdquo;</em> paradox through quantitative ROI and ease calibration.
            </p>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] text-[11px] font-mono space-y-1">
              <div className="text-[#2E7D5B] dark:text-[#72C68B] font-bold">RICE = (Reach × Impact × Confidence) ÷ Effort</div>
              <div className="text-cyan-400 font-bold">ICE = (Impact + Confidence + Ease) ÷ 3</div>
              <div className="text-slate-400 text-[10px]">Axiom: &ldquo;If everything is a priority, nothing is.&rdquo;</div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/[0.04]">
              <div className="text-[11px] text-slate-300 flex items-center justify-between">
                <span className="font-semibold text-slate-400">Total Items Scored:</span>
                <span className="font-mono font-bold text-white">{items.length}</span>
              </div>
              <div className="text-[11px] text-slate-300 flex items-center justify-between">
                <span className="font-semibold text-slate-400">Top RICE Score:</span>
                <span className="font-mono font-bold text-emerald-400">{maxScore}</span>
              </div>
              <div className="text-[11px] text-slate-300 flex items-center justify-between">
                <span className="font-semibold text-slate-400">Categories:</span>
                <span className="font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B]">{categories.length - 1}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] text-[11px] text-slate-400 italic">
            &ldquo;Prioritization gives structure to our efforts and helps us invest time where it counts.&rdquo;
          </div>
        </div>
      </div>

      {/* Filter and Category Pills */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mr-1">
            Category:
          </span>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filterCategory === cat
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-[#191a19] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/[0.06]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 font-mono shrink-0">
          Ranked by highest RICE score descending
        </span>
      </div>

      {/* Scored Items Leaderboard */}
      <div className="space-y-3">
        {scoredItems.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] text-slate-400 text-xs">
            No items in this category. Add a task above to calculate its RICE priority.
          </div>
        ) : (
          scoredItems.map((item, index) => {
            const percentOfMax = Math.round((item.score / maxScore) * 100);
            const isTopRank = index === 0;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl bg-white dark:bg-[#191a19] border transition-all space-y-3 ${
                  isTopRank
                    ? 'border-emerald-500/40 shadow-sm shadow-emerald-500/5'
                    : 'border-slate-200 dark:border-[#414441]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 border ${
                      isTopRank 
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : index === 1
                        ? 'bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] border-[#2E7D5B]/30 dark:border-[#39845A]/30'
                        : 'bg-slate-100 dark:bg-[#0a0a0a] text-slate-500 border-slate-200 dark:border-white/[0.08]'
                    }`}>
                      #{index + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{item.title}</span>
                        {isTopRank && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Highest ROI
                          </span>
                        )}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Category: {item.category} • Created {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Score & Actions */}
                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">RICE Score</span>
                      <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
                        {item.score}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBridgeToMatrix(item, isTopRank ? 'do' : 'decide')}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        bridgedIds[item.id]
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold'
                          : isTopRank
                          ? 'bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white border-transparent shadow-2xs hover:scale-105 active:scale-95'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:scale-105 active:scale-95'
                      }`}
                      title={isTopRank ? "Add top ROI item to Q1 Urgent Do" : "Add to Q2 Strategic Schedule"}
                    >
                      {bridgedIds[item.id] ? (
                        <>
                          <Check size={13} className="stroke-[3]" />
                          <span>In Matrix</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight size={13} strokeWidth={2.5} />
                          <span>{isTopRank ? '+ Q1 Do' : '+ Q2 Plan'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyAsTask(item)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 dark:hover:bg-[#2a2b2a] text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border border-slate-200 dark:border-white/[0.08]"
                      title="Copy structured task format"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check size={13} className="text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copied</span>
                        </>
                      ) : (
                        <span>Copy Task</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Score Formula Breakdown Pills & Progress Bar */}
                <div className="pt-2 border-t border-slate-100 dark:border-white/[0.04] space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0a0a0a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06]">
                      Reach: <strong className="text-[#2E7D5B] dark:text-[#72C68B]">{item.reach}</strong>
                    </span>
                    <span className="text-slate-400">×</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0a0a0a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06]">
                      Impact: <strong className="text-emerald-400">{item.impact}x</strong>
                    </span>
                    <span className="text-slate-400">×</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0a0a0a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06]">
                      Confidence: <strong className="text-cyan-400">{Math.round(item.confidence * 100)}%</strong>
                    </span>
                    <span className="text-slate-400">÷</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0a0a0a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06]">
                      Effort: <strong className="text-rose-400">{item.effort}w</strong>
                    </span>
                  </div>

                  {/* Relative Score Bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isTopRank ? 'bg-emerald-500' : 'bg-[#2E7D5B] dark:bg-[#39845A]'
                      }`}
                      style={{ width: `${percentOfMax}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
