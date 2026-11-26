import React, { useState } from 'react';
import { Trash2, Scale, Download } from 'lucide-react';

interface WeightedFactor {
  id: string;
  text: string;
  weight: number; // 1 to 5
}

interface DecisionRecord {
  id: string;
  title: string;
  pros: WeightedFactor[];
  cons: WeightedFactor[];
  createdAt: number;
}

const DEFAULT_DECISION: DecisionRecord = {
  id: 'demo-1',
  title: 'Adopt Local-First Architecture for Personal Operating System',
  pros: [
    { id: 'p1', text: 'Zero latency instant offline responsiveness', weight: 5 },
    { id: 'p2', text: 'Complete user data privacy and local ownership', weight: 5 },
    { id: 'p3', text: 'Immune to remote cloud server downtime', weight: 4 }
  ],
  cons: [
    { id: 'c1', text: 'Requires robust IndexedDB conflict resolution', weight: 3 },
    { id: 'c2', text: 'Multi-device sync edge cases require outbox queue', weight: 3 }
  ],
  createdAt: Date.now()
};

export const ProsConsUtil: React.FC = () => {
  const [decisions, setDecisions] = useState<DecisionRecord[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_pros_cons_decisions');
      return saved ? JSON.parse(saved) : [DEFAULT_DECISION];
    } catch {
      return [DEFAULT_DECISION];
    }
  });

  const [activeDecisionId, setActiveDecisionId] = useState<string>(() => decisions[0]?.id || 'demo-1');
  const [proInput, setProInput] = useState('');
  const [proWeight, setProWeight] = useState(3);
  const [conInput, setConInput] = useState('');
  const [conWeight, setConWeight] = useState(3);
  const [newDecisionTitle, setNewDecisionTitle] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const activeDecision = decisions.find(d => d.id === activeDecisionId) || decisions[0] || DEFAULT_DECISION;

  const saveDecisions = (updated: DecisionRecord[]) => {
    setDecisions(updated);
    localStorage.setItem('sankalp_util_pros_cons_decisions', JSON.stringify(updated));
  };

  const handleAddPro = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proInput.trim()) return;
    const newPro: WeightedFactor = {
      id: Date.now().toString(),
      text: proInput.trim(),
      weight: proWeight
    };
    const updated = decisions.map(d => d.id === activeDecision.id ? { ...d, pros: [...d.pros, newPro] } : d);
    saveDecisions(updated);
    setProInput('');
  };

  const handleAddCon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conInput.trim()) return;
    const newCon: WeightedFactor = {
      id: Date.now().toString(),
      text: conInput.trim(),
      weight: conWeight
    };
    const updated = decisions.map(d => d.id === activeDecision.id ? { ...d, cons: [...d.cons, newCon] } : d);
    saveDecisions(updated);
    setConInput('');
  };

  const deleteFactor = (type: 'pro' | 'con', factorId: string) => {
    const updated = decisions.map(d => {
      if (d.id !== activeDecision.id) return d;
      return {
        ...d,
        pros: type === 'pro' ? d.pros.filter(p => p.id !== factorId) : d.pros,
        cons: type === 'con' ? d.cons.filter(c => c.id !== factorId) : d.cons
      };
    });
    saveDecisions(updated);
  };

  const handleCreateDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDecisionTitle.trim()) return;
    const newDec: DecisionRecord = {
      id: Date.now().toString(),
      title: newDecisionTitle.trim(),
      pros: [],
      cons: [],
      createdAt: Date.now()
    };
    const updated = [newDec, ...decisions];
    saveDecisions(updated);
    setActiveDecisionId(newDec.id);
    setNewDecisionTitle('');
    setIsCreatingNew(false);
  };

  const handleDeleteActiveDecision = () => {
    if (decisions.length <= 1) return;
    const updated = decisions.filter(d => d.id !== activeDecision.id);
    saveDecisions(updated);
    setActiveDecisionId(updated[0].id);
  };

  // Calculations
  const totalProsScore = activeDecision.pros.reduce((acc, p) => acc + p.weight, 0);
  const totalConsScore = activeDecision.cons.reduce((acc, c) => acc + c.weight, 0);
  const netScore = totalProsScore - totalConsScore;

  let recommendation = {
    verdict: 'Neutral Balance',
    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    description: 'Pros and cons are evenly weighted. Gather more leverage data or seek a tie-breaker.'
  };

  if (netScore >= 5) {
    recommendation = {
      verdict: 'Decisive Go (Highly Favorable)',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      description: 'The upside significantly outweighs the risks. Proceed with execution.'
    };
  } else if (netScore > 0) {
    recommendation = {
      verdict: 'Leaning Favorable',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      description: 'Net positive expectation. Address identified caveats during rollout.'
    };
  } else if (netScore <= -5) {
    recommendation = {
      verdict: 'Strong No-Go (Severe Risk)',
      color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      description: 'The downsides and costs heavily outweigh the value. Reject or substantially redesign.'
    };
  } else if (netScore < 0) {
    recommendation = {
      verdict: 'Leaning Unfavorable',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
      description: 'Caution advised. Significant drawbacks must be mitigated before proceeding.'
    };
  }

  const exportDecisionMarkdown = () => {
    const md = `# Decision Manifesto: ${activeDecision.title}
Date: ${new Date(activeDecision.createdAt).toLocaleDateString()}
Net Weighted Score: ${netScore > 0 ? `+${netScore}` : netScore} (${recommendation.verdict})

## Pros (+${totalProsScore})
${activeDecision.pros.map(p => `- [Weight ${p.weight}/5] ${p.text}`).join('\n') || '- None listed'}

## Cons (-${totalConsScore})
${activeDecision.cons.map(c => `- [Weight ${c.weight}/5] ${c.text}`).join('\n') || '- None listed'}

## Recommendation
${recommendation.verdict}: ${recommendation.description}
`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decision_${activeDecision.title.toLowerCase().replace(/\s+/g, '_').slice(0, 30)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header and Decision Switcher */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-[var(--accent-ink)]" />
            <span>Weighted Pros & Cons Decision Matrix</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Algorithmic decision-making with importance weights and net verdict</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeDecision.id}
            onChange={(e) => setActiveDecisionId(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none max-w-[200px] truncate"
          >
            {decisions.map(d => (
              <option key={d.id} value={d.id}>{d.title}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsCreatingNew(!isCreatingNew)}
            className="px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs cursor-pointer transition-colors"
          >
            + New
          </button>

          <button
            type="button"
            onClick={exportDecisionMarkdown}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
            title="Export Markdown"
          >
            <Download size={15} />
          </button>
        </div>
      </div>

      {/* New Decision Form */}
      {isCreatingNew && (
        <form onSubmit={handleCreateDecision} className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-[var(--accent-primary)]/30 dark:border-[#39845A]/30 shadow-md flex items-center gap-2">
          <input
            type="text"
            value={newDecisionTitle}
            onChange={(e) => setNewDecisionTitle(e.target.value)}
            placeholder="What decision or dilemma are you evaluating?"
            autoFocus
            className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
          />
          <button
            type="submit"
            disabled={!newDecisionTitle.trim()}
            className="px-4 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#39845A] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
          >
            Create
          </button>
        </form>
      )}

      {/* Decision Title & Verdict Banner */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {activeDecision.title}
          </h3>
          {decisions.length > 1 && (
            <button
              type="button"
              onClick={handleDeleteActiveDecision}
              className="text-xs text-slate-400 hover:text-rose-500 cursor-pointer self-start sm:self-auto"
            >
              Delete Decision
            </button>
          )}
        </div>

        {/* Verdict Badge & Score */}
        <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${recommendation.color}`}>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider block opacity-75">
              Net Algorithmic Verdict
            </span>
            <div className="text-base font-bold mt-0.5">{recommendation.verdict}</div>
            <p className="text-xs mt-0.5 opacity-90">{recommendation.description}</p>
          </div>

          <div className="flex items-center gap-4 shrink-0 font-mono">
            <div className="text-center">
              <span className="text-[10px] uppercase block text-emerald-500">Pros Score</span>
              <span className="text-lg font-extrabold text-emerald-500">+{totalProsScore}</span>
            </div>
            <div className="text-center">
              <span className="text-[10px] uppercase block text-rose-500">Cons Score</span>
              <span className="text-lg font-extrabold text-rose-500">-{totalConsScore}</span>
            </div>
            <div className="text-center pl-2 border-l border-current/20">
              <span className="text-[10px] uppercase block font-bold">Net</span>
              <span className="text-xl font-black">{netScore > 0 ? `+${netScore}` : netScore}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2 Columns: Pros vs Cons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* PROS COLUMN */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-emerald-500/20 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-500 font-mono">
              PROS & ADVANTAGES (+{totalProsScore})
            </h4>
            <span className="text-xs font-mono font-bold text-slate-400">{activeDecision.pros.length} items</span>
          </div>

          {/* Add Pro Form */}
          <form onSubmit={handleAddPro} className="flex gap-2">
            <input
              type="text"
              value={proInput}
              onChange={(e) => setProInput(e.target.value)}
              placeholder="Add positive factor / upside..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />
            <select
              value={proWeight}
              onChange={(e) => setProWeight(Number(e.target.value))}
              className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-700 dark:text-slate-300 outline-none"
              title="Weight importance 1 to 5"
            >
              <option value={1}>1 ★</option>
              <option value={2}>2 ★★</option>
              <option value={3}>3 ★★★</option>
              <option value={4}>4 ★★★★</option>
              <option value={5}>5 ★★★★★</option>
            </select>
            <button
              type="submit"
              disabled={!proInput.trim()}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              +
            </button>
          </form>

          {/* Pro Items List */}
          <div className="space-y-2">
            {activeDecision.pros.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No pros added yet.</p>
            ) : (
              activeDecision.pros.map(p => (
                <div
                  key={p.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-emerald-500/10 flex items-center justify-between gap-2 text-xs group"
                >
                  <span className="flex-1 text-slate-800 dark:text-slate-200">{p.text}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-1.5 py-0.5 rounded font-mono font-bold text-[10px] bg-emerald-500/10 text-emerald-500">
                      +{p.weight} ★
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteFactor('pro', p.id)}
                      className="text-slate-300 hover:text-rose-500 p-0.5 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CONS COLUMN */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-rose-500/20 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
            <h4 className="text-xs font-black uppercase tracking-wider text-rose-500 font-mono">
              CONS & DRAWBACKS (-{totalConsScore})
            </h4>
            <span className="text-xs font-mono font-bold text-slate-400">{activeDecision.cons.length} items</span>
          </div>

          {/* Add Con Form */}
          <form onSubmit={handleAddCon} className="flex gap-2">
            <input
              type="text"
              value={conInput}
              onChange={(e) => setConInput(e.target.value)}
              placeholder="Add downside / risk factor..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-rose-500"
            />
            <select
              value={conWeight}
              onChange={(e) => setConWeight(Number(e.target.value))}
              className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-700 dark:text-slate-300 outline-none"
              title="Weight importance 1 to 5"
            >
              <option value={1}>1 ★</option>
              <option value={2}>2 ★★</option>
              <option value={3}>3 ★★★</option>
              <option value={4}>4 ★★★★</option>
              <option value={5}>5 ★★★★★</option>
            </select>
            <button
              type="submit"
              disabled={!conInput.trim()}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              +
            </button>
          </form>

          {/* Con Items List */}
          <div className="space-y-2">
            {activeDecision.cons.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No cons added yet.</p>
            ) : (
              activeDecision.cons.map(c => (
                <div
                  key={c.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-rose-500/10 flex items-center justify-between gap-2 text-xs group"
                >
                  <span className="flex-1 text-slate-800 dark:text-slate-200">{c.text}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-1.5 py-0.5 rounded font-mono font-bold text-[10px] bg-rose-500/10 text-rose-500">
                      -{c.weight} ★
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteFactor('con', c.id)}
                      className="text-slate-300 hover:text-rose-500 p-0.5 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
