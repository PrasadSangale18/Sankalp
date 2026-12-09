import React, { useEffect, useState } from 'react';
import { Briefcase, TrendingUp, CheckCircle2, Send, Clock, Sparkles, ArrowRight, Wallet } from 'lucide-react';
import { useStore } from '../../store';

interface CareerStep {
  id: string;
  stage: string;
  title: string;
  detail: string;
  done: boolean;
}

const CAREER_KEY = 'sankalp_career_chain_v1';

const DEFAULT_CHAIN: CareerStep[] = [
  { id: 'cs-1', stage: '1. Direction', title: 'Lock 1 Primary Career Track', detail: 'Software / AI / Quant / Product — eliminate competing distractions', done: false },
  { id: 'cs-2', stage: '2. Productivity', title: '25m Deep Work + 2-Min Start Rule', detail: 'Beat procrastination & brain fog before checking messages', done: false },
  { id: 'cs-3', stage: '3. Valuable Skill', title: 'Build Core Technical Mastery', detail: 'Python, DSA, Systems, or Domain Skill — 90m daily deliberate practice', done: false },
  { id: 'cs-4', stage: '4. Proof of Ability', title: 'Ship Public Projects & Portfolio', detail: 'GitHub repos, case studies, live demos, measurable benchmarks', done: false },
  { id: 'cs-5', stage: '5. Market Demand', title: 'Align With High-Value Problems', detail: 'Target roles, freelance niches, or products people actively pay for', done: false },
  { id: 'cs-6', stage: '6. Work & Income', title: 'Outreach, Interviews & Execution', detail: 'Consistent applications, referrals, client delivery & feedback loops', done: false },
  { id: 'cs-7', stage: '7. Wealth', title: 'Convert Income into Productive Assets', detail: 'Save, invest, build compounding equity & skills', done: false },
];

interface CareerWealthTabProps {
  onOpenCashFlow?: () => void;
}

export const CareerWealthTab: React.FC<CareerWealthTabProps> = ({ onOpenCashFlow }) => {
  const addItem = useStore((s) => s.addItem);

  const [chain, setChain] = useState<CareerStep[]>(() => {
    try {
      const saved = localStorage.getItem(CAREER_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CHAIN;
    } catch {
      return DEFAULT_CHAIN;
    }
  });

  const [promptInput, setPromptInput] = useState('');
  const [promptKind, setPromptKind] = useState<'task' | 'note'>('task');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CAREER_KEY, JSON.stringify(chain));
    } catch {
      // ignore
    }
  }, [chain]);

  const toggleStep = (id: string) => {
    setChain((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const handleSaveDatedPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = promptInput.trim();
    if (!text) return;
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const stampedTitle = `[${dateStr} · ${timeStr}] ${text}`;

    await addItem({
      type: promptKind,
      title: stampedTitle,
      pillar: 'financial',
      quadrant: promptKind === 'task' ? 'do' : 'decide',
      priority: 'high',
      category: promptKind === 'note' ? 'Improvements' : undefined,
    });

    setPromptInput('');
    setSavedNotice(`Saved ${promptKind} with date: ${stampedTitle}`);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Direction -> Skill -> Proof -> Income -> Wealth */}
      <div className="lg:col-span-7 space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Career Path & Skill-to-Wealth Engine</h3>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Direction → Productivity → Valuable Skill → Proof → Demand → Income → Wealth
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400">
              {chain.filter((c) => c.done).length}/{chain.length}
            </span>
          </div>

          <div className="space-y-2">
            {chain.map((step) => (
              <div
                key={step.id}
                onClick={() => toggleStep(step.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  step.done
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${
                      step.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-[var(--border-strong)]'
                    }`}
                  >
                    {step.done && <CheckCircle2 className="w-3 h-3" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">{step.stage}</span>
                      <span className={`text-xs font-bold ${step.done ? 'line-through text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]'}`}>
                        {step.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{step.detail}</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0 mt-1" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Auto-Dated Improvement Prompt & Frameworks */}
      <div className="lg:col-span-5 space-y-4">
        {onOpenCashFlow && (
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-bg)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] truncate">Personal Cash-Flow Engine</div>
                <div className="text-[11px] text-[var(--text-tertiary)] truncate">Income, Burn, 50/30/20 &amp; Runway</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCashFlow}
              className="px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold shrink-0 cursor-pointer transition-colors"
            >
              Open Engine
            </button>
          </div>
        )}

        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Auto-Dated Improvement Prompt</h3>
              <p className="text-xs text-[var(--text-tertiary)]">
                Log what to improve in your workflow or website — auto-adds date & time
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveDatedPrompt} className="space-y-3">
            <div className="flex gap-2">
              {(['task', 'note'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPromptKind(k)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    promptKind === k
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  Save as {k === 'task' ? 'Priority Task' : 'Dated Note'}
                </button>
              ))}
            </div>

            <textarea
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              rows={3}
              placeholder="Write improvement prompt, career move, or task... Date & time will be prepended automatically."
              className="ui-input w-full py-2 text-xs"
            />

            <button
              type="submit"
              disabled={!promptInput.trim()}
              className="w-full py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Save with Auto Date & Time</span>
              <Send className="w-3.5 h-3.5" />
            </button>

            {savedNotice && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-medium">
                {savedNotice}
              </div>
            )}
          </form>

          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
              <span>Core Execution Rules</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-[var(--text-secondary)]">
              <li>• <strong>Eat That Frog:</strong> Hardest high-leverage task first before noon.</li>
              <li>• <strong>2-Minute Rule:</strong> Shrink any intimidating task to a 2-min start.</li>
              <li>• <strong>1-3-5 Rule:</strong> 1 Big thing, 3 Medium things, 5 Small wins daily.</li>
              <li>• <strong>Ivy Lee Method:</strong> Pick 6 tasks tonight; execute #1 until done tomorrow.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
