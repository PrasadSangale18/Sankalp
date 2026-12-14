import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  TrendingUp,
  CheckCircle2,
  Send,
  Clock,
  Sparkles,
  ArrowRight,
  Wallet,
  Plus,
  Trash2,
  FolderGit2,
  Code2,
} from 'lucide-react';
import { useStore } from '../../store';
import { SKILLS_STORAGE_KEY, DEFAULT_SKILL_DRILLS, computeSkillStats, type SkillDrill } from '../../utils/skillsPractice';

interface CareerStep {
  id: string;
  stage: string;
  title: string;
  detail: string;
  done: boolean;
}

export type ApplicationStage = 'Wishlist' | 'Applied' | 'Interviewing' | 'Offer' | 'Closed';

export interface CareerApplication {
  id: string;
  company: string;
  role: string;
  stage: ApplicationStage;
  nextStep?: string;
  updatedAt: number;
}

const CAREER_KEY = 'sankalp_career_chain_v1';
const APPLICATIONS_KEY = 'sankalp_career_applications_v1';

const DEFAULT_CHAIN: CareerStep[] = [
  { id: 'cs-1', stage: '1. Direction', title: 'Lock 1 Primary Career Track', detail: 'Software / AI / Quant / Product — eliminate competing distractions', done: false },
  { id: 'cs-2', stage: '2. Productivity', title: '25m Deep Work + 2-Min Start Rule', detail: 'Beat procrastination & brain fog before checking messages', done: false },
  { id: 'cs-3', stage: '3. Valuable Skill', title: 'Build Core Technical Mastery', detail: 'Python, DSA, Systems, or Domain Skill — 90m daily deliberate practice', done: false },
  { id: 'cs-4', stage: '4. Proof of Ability', title: 'Ship Public Projects & Portfolio', detail: 'GitHub repos, case studies, live demos, measurable benchmarks', done: false },
  { id: 'cs-5', stage: '5. Market Demand', title: 'Align With High-Value Problems', detail: 'Target roles, freelance niches, or products people actively pay for', done: false },
  { id: 'cs-6', stage: '6. Work & Income', title: 'Outreach, Interviews & Execution', detail: 'Consistent applications, referrals, client delivery & feedback loops', done: false },
  { id: 'cs-7', stage: '7. Wealth', title: 'Convert Income into Productive Assets', detail: 'Save, invest, build compounding equity & skills', done: false },
];

const STAGE_BADGES: Record<ApplicationStage, string> = {
  Wishlist: 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-default)]',
  Applied: 'bg-sky-500/12 text-sky-400 border-sky-500/30',
  Interviewing: 'bg-amber-500/12 text-amber-400 border-amber-500/30',
  Offer: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/30',
  Closed: 'bg-rose-500/12 text-rose-400 border-rose-500/30',
};

interface CareerWealthTabProps {
  onOpenCashFlow?: () => void;
}

export const CareerWealthTab: React.FC<CareerWealthTabProps> = ({ onOpenCashFlow }) => {
  const items = useStore((s) => s.items);
  const addItem = useStore((s) => s.addItem);

  const [chain, setChain] = useState<CareerStep[]>(() => {
    try {
      const saved = localStorage.getItem(CAREER_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CHAIN;
    } catch {
      return DEFAULT_CHAIN;
    }
  });

  const [applications, setApplications] = useState<CareerApplication[]>(() => {
    try {
      const saved = localStorage.getItem(APPLICATIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  const [showAddApp, setShowAddApp] = useState(false);
  const [appCompany, setAppCompany] = useState('');
  const [appRole, setAppRole] = useState('');
  const [appStage, setAppStage] = useState<ApplicationStage>('Applied');
  const [appNextStep, setAppNextStep] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | ApplicationStage>('All');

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

  useEffect(() => {
    try {
      localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
    } catch {
      // ignore
    }
  }, [applications]);

  const skillSummary = useMemo(() => {
    try {
      const raw = localStorage.getItem(SKILLS_STORAGE_KEY);
      const drills: SkillDrill[] = raw ? JSON.parse(raw) : DEFAULT_SKILL_DRILLS;
      return computeSkillStats(Array.isArray(drills) && drills.length > 0 ? drills : DEFAULT_SKILL_DRILLS);
    } catch {
      return computeSkillStats(DEFAULT_SKILL_DRILLS);
    }
  }, []);

  const portfolioProjects = useMemo(
    () => items.filter((i) => i.type === 'project' && !i.deletedAt && !i.isArchived),
    [items]
  );

  const visibleApplications = useMemo(
    () =>
      applications.filter((a) => stageFilter === 'All' || a.stage === stageFilter),
    [applications, stageFilter]
  );

  const toggleStep = (id: string) => {
    setChain((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appCompany.trim() || !appRole.trim()) return;
    const entry: CareerApplication = {
      id: `app-${Date.now()}`,
      company: appCompany.trim(),
      role: appRole.trim(),
      stage: appStage,
      nextStep: appNextStep.trim() || undefined,
      updatedAt: Date.now(),
    };
    setApplications((prev) => [entry, ...prev]);
    setAppCompany('');
    setAppRole('');
    setAppNextStep('');
    setShowAddApp(false);
  };

  const handleStageChange = (id: string, nextStage: ApplicationStage) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, stage: nextStage, updatedAt: Date.now() } : a))
    );
  };

  const handleQueuePrepTask = async (app: CareerApplication) => {
    await addItem({
      type: 'task',
      title: `Career Prep (${app.stage}): ${app.company} — ${app.role}`,
      body: app.nextStep ? `Next Action: ${app.nextStep}` : undefined,
      pillar: 'financial',
      quadrant: 'do',
      priority: 'high',
      estMinutes: 35,
      tags: ['career', 'interview-prep'],
    });
    setSavedNotice(`Queued interview prep for ${app.company} (${app.role}) in DO Matrix`);
    setTimeout(() => setSavedNotice(null), 3200);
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
      pillar: promptKind === 'task' ? 'financial' : undefined,
      quadrant: promptKind === 'task' ? 'do' : undefined,
      priority: promptKind === 'task' ? 'high' : undefined,
      category: promptKind === 'note' ? 'Career Notes' : undefined,
    });

    setPromptInput('');
    setSavedNotice(`Saved ${promptKind} with date: ${stampedTitle}`);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="space-y-5">
      {/* Top Career OS Connected Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Skill Readiness</div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-0.5">
              {skillSummary.solved}/{skillSummary.total} Drills
            </div>
            <div className="text-[11px] text-[var(--accent-ink)]">{skillSummary.completionRate}% track mastery</div>
          </div>
          <Code2 className="w-6 h-6 text-[var(--accent-ink)] opacity-80" />
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Proof of Work</div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-0.5">
              {portfolioProjects.length} Projects
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              {portfolioProjects.filter((p) => p.status === 'done').length} shipped · {portfolioProjects.filter((p) => p.status !== 'done').length} active
            </div>
          </div>
          <FolderGit2 className="w-6 h-6 text-sky-400 opacity-80" />
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Active Pipeline</div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-0.5">
              {applications.filter((a) => a.stage !== 'Closed').length} Roles
            </div>
            <div className="text-[11px] text-amber-400">
              {applications.filter((a) => a.stage === 'Interviewing').length} interviewing · {applications.filter((a) => a.stage === 'Offer').length} offers
            </div>
          </div>
          <Briefcase className="w-6 h-6 text-amber-400 opacity-80" />
        </div>
      </div>

      {/* Applications & Interview Pipeline */}
      <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Applications, Outreach &amp; Interview Pipeline
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Track roles &amp; market feedback locally and queue interview prep straight to your Matrix.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddApp((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-semibold cursor-pointer"
          >
            <Plus size={13} />
            <span>Add Opportunity</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Wishlist', 'Applied', 'Interviewing', 'Offer', 'Closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                stageFilter === st
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                  : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {showAddApp && (
          <form
            onSubmit={handleAddApplication}
            className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] grid grid-cols-1 sm:grid-cols-12 gap-2.5"
          >
            <input
              type="text"
              required
              value={appCompany}
              onChange={(e) => setAppCompany(e.target.value)}
              placeholder="Company / Client"
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            />
            <input
              type="text"
              required
              value={appRole}
              onChange={(e) => setAppRole(e.target.value)}
              placeholder="Role (e.g. Software Engineer)"
              className="sm:col-span-4 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            />
            <select
              value={appStage}
              onChange={(e) => setAppStage(e.target.value as ApplicationStage)}
              className="sm:col-span-2 px-2 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)]"
            >
              <option value="Wishlist">Wishlist</option>
              <option value="Applied">Applied</option>
              <option value="Interviewing">Interviewing</option>
              <option value="Offer">Offer</option>
              <option value="Closed">Closed</option>
            </select>
            <input
              type="text"
              value={appNextStep}
              onChange={(e) => setAppNextStep(e.target.value)}
              placeholder="Next step (e.g. System design round)"
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            />
            <div className="sm:col-span-12 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddApp(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-default)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-text)] cursor-pointer"
              >
                Save Application
              </button>
            </div>
          </form>
        )}

        {visibleApplications.length === 0 ? (
          <div className="p-6 rounded-xl bg-[var(--bg-surface-elevated)]/60 border border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
            No career applications logged yet. Click &ldquo;Add Opportunity&rdquo; to track roles, interviews, or freelance leads.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
            {visibleApplications.map((app) => (
              <div key={app.id} className="p-3 bg-[var(--bg-surface-elevated)]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[var(--text-primary)]">
                    {app.company} <span className="font-normal text-[var(--text-secondary)]">· {app.role}</span>
                  </div>
                  {app.nextStep && (
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Next: {app.nextStep}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Stage for ${app.company}`}
                    value={app.stage}
                    onChange={(e) => handleStageChange(app.id, e.target.value as ApplicationStage)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold border outline-none cursor-pointer ${STAGE_BADGES[app.stage]}`}
                  >
                    <option value="Wishlist">Wishlist</option>
                    <option value="Applied">Applied</option>
                    <option value="Interviewing">Interviewing</option>
                    <option value="Offer">Offer</option>
                    <option value="Closed">Closed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleQueuePrepTask(app)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--accent-bg)] hover:bg-[var(--accent-bg-strong)] text-[var(--accent-ink)] border border-[var(--accent-border)] text-[11px] font-semibold cursor-pointer"
                  >
                    Queue Prep
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplications((prev) => prev.filter((a) => a.id !== app.id))}
                    className="p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    aria-label={`Remove ${app.company}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Career Path &amp; Skill-to-Wealth Engine</h3>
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

        {/* Right: Cash-Flow Bridge, Dated Capture & Execution Rules */}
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
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Auto-Dated Career Action Log</h3>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Capture next move or proof-of-work milestone with automatic timestamp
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
                placeholder="Write next career move, portfolio deliverable, or outreach target..."
                className="ui-input w-full py-2 text-xs"
              />

              <button
                type="submit"
                disabled={!promptInput.trim()}
                className="w-full py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Save with Auto Date &amp; Time</span>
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
    </div>
  );
};
