import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { selectStalledTasks } from '../utils/selectors';
import { PILLARS } from '../theme/tokens';
import {
  SKILLS_STORAGE_KEY,
  DEFAULT_SKILL_DRILLS,
  type SkillDrill,
} from '../utils/skillsPractice';
import { 
  CalendarCheck, 
  AlertTriangle, 
  Star, 
  Archive, 
  Check, 
  FastForward, 
  Users, 
  RotateCcw, 
  CheckCircle2, 
  ArrowRight,
  Target,
  BookOpen,
  Code2,
  Sparkles
} from 'lucide-react';

export interface WeeklyReviewProps {
  onFinish?: () => void;
  onNavigate?: (section: string) => void;
}

type ReviewHorizon = 'daily' | 'weekly' | 'monthly' | 'yearly';

const HORIZON_META: Record<
  ReviewHorizon,
  {
    title: string;
    subtitle: string;
    windowMs: number;
    prompts: string[];
  }
> = {
  daily: {
    title: 'Daily Operating Review',
    subtitle: 'Check off what finished today, spot unfinished commitments, capture lessons, and lock tomorrow’s #1 focus.',
    windowMs: 24 * 60 * 60 * 1000,
    prompts: [
      'What did I accomplish today?',
      'What remains unfinished and needs rescheduling?',
      'What did I learn today?',
      'What is the #1 priority tomorrow?',
    ],
  },
  weekly: {
    title: 'Weekly Operating Review',
    subtitle: 'Close the loop on your week: resolve stalled tasks, review top priorities, and calibrate pillar balance.',
    windowMs: 7 * 24 * 60 * 60 * 1000,
    prompts: [],
  },
  monthly: {
    title: 'Monthly Strategic Review',
    subtitle: 'Evaluate 30-day execution momentum, reassess life goals, spot friction patterns, and realign direction.',
    windowMs: 30 * 24 * 60 * 60 * 1000,
    prompts: [
      'Major achievements over the past 30 days',
      'Goals or pillars needing realignment',
      'Weak areas & repeated friction patterns',
      'Top 3 strategic focus areas next month',
    ],
  },
  yearly: {
    title: 'Yearly Life Operating Review',
    subtitle: 'Step back across 365 days: review milestones, projects completed, skills acquired, and next-year direction.',
    windowMs: 365 * 24 * 60 * 60 * 1000,
    prompts: [
      'Major milestones & projects completed this year',
      'Valuable skills acquired & demonstrated',
      'Biggest lessons learned across Body, Mind, Social, Money & Spiritual',
      'Core North Star direction for the year ahead',
    ],
  },
};

export const WeeklyReview: React.FC<WeeklyReviewProps> = ({ onFinish, onNavigate }) => {
  const items = useStore(s => s.items);
  const updateItem = useStore(s => s.updateItem);
  const archiveItem = useStore(s => s.archiveItem);
  const addItem = useStore(s => s.addItem);

  const [horizon, setHorizon] = useState<ReviewHorizon>('weekly');
  const [step, setStep] = useState<number>(1);
  const [now] = useState(() => Date.now());
  const [reflectionDrafts, setReflectionDrafts] = useState<Record<string, string>>({});
  const [reflectionSavedBanner, setReflectionSavedBanner] = useState<string | null>(null);

  const stalledTasks = useMemo(() => selectStalledTasks(items, now, true), [items, now]);

  const allActiveTasks = useMemo(() => {
    return items.filter(i => 
      i.type === 'task' && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status !== 'done' && 
      i.status !== 'dropped'
    );
  }, [items]);

  const priorityItems = useMemo(() => {
    return allActiveTasks.filter(t => t.isPriority);
  }, [allActiveTasks]);

  const finishedItems = useMemo(() => {
    return items.filter(i => 
      i.type === 'task' && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status === 'done'
    );
  }, [items]);

  // Pillar reflection stats
  const pillarStats = useMemo(() => {
    return PILLARS.map(p => {
      const pActive = allActiveTasks.filter(t => t.pillar === p.id).length;
      const pFinished = items.filter(t => 
        t.type === 'task' && 
        !t.deletedAt && 
        t.pillar === p.id && 
        t.status === 'done'
      ).length;
      return {
        pillar: p,
        active: pActive,
        finished: pFinished,
        total: pActive + pFinished
      };
    });
  }, [allActiveTasks, items]);

  const archiveAllFinished = async () => {
    for (const item of finishedItems) {
      await archiveItem(item.id);
    }
  };

  const horizonMetrics = useMemo(() => {
    const windowStart =
      horizon === 'daily'
        ? (() => {
            const d = new Date(now);
            d.setHours(0, 0, 0, 0);
            return d.getTime();
          })()
        : now - HORIZON_META[horizon].windowMs;

    const live = items.filter(i => !i.deletedAt);
    const completedTasks = live.filter(
      i =>
        i.type === 'task' &&
        i.status === 'done' &&
        (i.completedAt || i.updatedAt) >= windowStart
    );
    const unfinishedTasks = live.filter(
      i =>
        i.type === 'task' &&
        !i.isArchived &&
        i.status !== 'done' &&
        i.status !== 'dropped'
    );
    const overdueTasks = unfinishedTasks.filter(t => t.deadline && t.deadline < now);
    const completedProjects = live.filter(
      i =>
        i.type === 'project' &&
        i.status === 'done' &&
        (i.completedAt || i.updatedAt) >= windowStart
    );
    const activeGoals = live.filter(
      i => i.type === 'goal' && !i.isArchived && i.status !== 'done' && i.status !== 'dropped'
    );
    const journalEntries = live.filter(
      i => i.type === 'journal' && i.createdAt >= windowStart
    );
    const notesCaptured = live.filter(
      i => i.type === 'note' && i.createdAt >= windowStart
    );

    let drills: SkillDrill[] = DEFAULT_SKILL_DRILLS;
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(SKILLS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) drills = parsed as SkillDrill[];
        }
      } catch {
        drills = DEFAULT_SKILL_DRILLS;
      }
    }
    const solvedSkills = drills.filter(
      d => d.status === 'solved' && (!d.solvedAt || d.solvedAt >= windowStart)
    );
    const focusMinutes = completedTasks.reduce(
      (sum, t) => sum + (t.actualMinutes || t.estMinutes || 0),
      0
    );

    return {
      completedTasks,
      unfinishedTasks,
      overdueTasks,
      completedProjects,
      activeGoals,
      journalEntries,
      notesCaptured,
      solvedSkills,
      focusMinutes,
    };
  }, [items, horizon, now]);

  const handleSaveHorizonReflection = async () => {
    const meta = HORIZON_META[horizon];
    const sections = meta.prompts
      .map((prompt, idx) => {
        const val = (reflectionDrafts[`${horizon}-${idx}`] || '').trim();
        return val ? `### ${prompt}\n${val}` : '';
      })
      .filter(Boolean);
    if (sections.length === 0) return;

    const dateLabel = new Date(now).toISOString().slice(0, 10);
    await addItem({
      type: 'journal',
      title: `${meta.title} (${dateLabel})`,
      body: sections.join('\n\n'),
      tags: ['review', horizon],
      status: 'done',
      priority: 'normal',
      isPriority: false,
    });
    setReflectionSavedBanner(`Saved ${meta.title} to Daily Journal.`);
  };

  const STEPS = [
    { num: 1, title: 'Stalled Tasks', icon: AlertTriangle },
    { num: 2, title: 'Top Priorities', icon: Star },
    { num: 3, title: 'Pillars & Archive', icon: Archive },
    { num: 4, title: 'Summary', icon: CalendarCheck }
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Wizard Header & Steps */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "16px 20px", 
          display: "flex", 
          flexDirection: "column", 
          gap: 16,
          background: "var(--bg-surface)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(168,85,247,0.12)", color: "#a855f7", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CalendarCheck size={16} />
            </div>
            <div>
              <div className="card-title" style={{ fontSize: 16 }}>{HORIZON_META[horizon].title}</div>
              <div className="text-secondary" style={{ fontSize: 12 }}>{HORIZON_META[horizon].subtitle}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div className="segmented-nav" role="tablist" aria-label="Review horizon">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(h => (
                <button
                  key={h}
                  type="button"
                  role="tab"
                  aria-selected={horizon === h}
                  onClick={() => {
                    setHorizon(h);
                    setReflectionSavedBanner(null);
                  }}
                  className={`segmented-nav-btn ${horizon === h ? 'active' : ''}`}
                  style={{ textTransform: 'capitalize' }}
                >
                  {h}
                </button>
              ))}
            </div>
            {horizon === 'weekly' && (
              <button 
                onClick={() => setStep(1)} 
                className="btn-ghost" 
                style={{ fontSize: 12, padding: "5px 10px", gap: 4 }}
                title="Restart Review Process"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Step Buttons (Weekly Wizard) */}
        {horizon === 'weekly' && (
          <div className="flex sm:grid sm:grid-cols-4 gap-2 overflow-x-auto no-scrollbar pb-1">
            {STEPS.map(s => {
              const isActive = step === s.num;
              const isCompleted = step > s.num;
              return (
                <button 
                  key={s.num} 
                  onClick={() => setStep(s.num)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all cursor-pointer text-left shrink-0 min-w-[130px] sm:min-w-0 ${
                    isActive
                      ? 'bg-[var(--bg-surface-elevated)] border-[var(--accent-border)] text-[var(--text-primary)] shadow-xs'
                      : 'bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div 
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 font-mono ${
                      isActive 
                        ? 'sankalp-btn-primary' 
                        : (isCompleted ? 'bg-[var(--status-success)] text-white' : 'bg-[var(--bg-surface-elevated)] text-[var(--text-tertiary)]')
                    }`}
                  >
                    {isCompleted ? <Check size={11} strokeWidth={3} /> : s.num}
                  </div>
                  <div className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
                    <div className={`text-xs ${isActive ? 'font-bold' : 'font-medium'}`}>{s.title}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Daily / Monthly / Yearly Horizon Review Views */}
      {horizon !== 'weekly' && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
            <div className="glass-panel" style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#10b981" }}>
                <CheckCircle2 size={14} />
                <span>Tasks Completed</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)", marginTop: 4 }}>
                {horizonMetrics.completedTasks.length}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-tertiary)" }}>
                {horizonMetrics.focusMinutes}m tracked execution
              </div>
            </div>

            <div className="glass-panel" style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#f59e0b" }}>
                <AlertTriangle size={14} />
                <span>Unfinished / Overdue</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)", marginTop: 4 }}>
                {horizonMetrics.unfinishedTasks.length}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-tertiary)" }}>
                {horizonMetrics.overdueTasks.length} past deadline
              </div>
            </div>

            <div className="glass-panel" style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#8b5cf6" }}>
                <Target size={14} />
                <span>Projects &amp; Goals</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)", marginTop: 4 }}>
                {horizonMetrics.completedProjects.length} done / {horizonMetrics.activeGoals.length} active
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-tertiary)" }}>
                {horizonMetrics.notesCaptured.length} notes captured
              </div>
            </div>

            <div className="glass-panel" style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#0ea5e9" }}>
                <Code2 size={14} />
                <span>Journal &amp; Skills</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)", marginTop: 4 }}>
                {horizonMetrics.journalEntries.length} logs · {horizonMetrics.solvedSkills.length} solved
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-tertiary)" }}>
                Recorded in Sankalp Journal &amp; Skills OS
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
            <div className="glass-panel" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
                <CheckCircle2 size={15} color="#10b981" />
                <span>Completed in Window ({horizonMetrics.completedTasks.length})</span>
              </div>
              {horizonMetrics.completedTasks.length === 0 ? (
                <div style={{ fontSize: 12, color: "var(--text-tertiary)" }}>No tasks marked done in this window yet.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 200, overflowY: "auto" }}>
                  {horizonMetrics.completedTasks.slice(0, 8).map(t => (
                    <div key={t.id} style={{ fontSize: 12.5, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 6 }}>
                      <Check size={12} color="#10b981" />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
                <BookOpen size={15} color="#a855f7" />
                <span>Next Commitments &amp; Reflections</span>
              </div>
              {horizonMetrics.unfinishedTasks.slice(0, 5).map(t => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontSize: 12.5, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {t.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateItem(t.id, { isPriority: true })}
                    className="btn-ghost"
                    style={{ fontSize: 10.5, padding: "2px 8px", color: t.isPriority ? "#f59e0b" : "var(--text-tertiary)" }}
                  >
                    {t.isPriority ? 'Priority' : 'Make Priority'}
                  </button>
                </div>
              ))}
              {horizonMetrics.unfinishedTasks.length === 0 && (
                <div style={{ fontSize: 12, color: "var(--text-tertiary)" }}>Zero unfinished commitments remaining.</div>
              )}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: "18px 22px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
              <Sparkles size={15} color="var(--accent-primary)" />
              <span>{HORIZON_META[horizon].title} Prompts</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              {HORIZON_META[horizon].prompts.map((prompt, idx) => {
                const draftKey = `${horizon}-${idx}`;
                return (
                  <div key={draftKey} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>
                      {prompt}
                    </label>
                    <textarea
                      value={reflectionDrafts[draftKey] || ''}
                      onChange={e =>
                        setReflectionDrafts(prev => ({ ...prev, [draftKey]: e.target.value }))
                      }
                      placeholder="Write concise reflection..."
                      className="ui-input"
                      style={{ minHeight: 74, padding: "8px 10px", fontSize: 12.5, resize: "vertical" }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div style={{ fontSize: 12, color: "#10b981", fontWeight: 600 }}>
                {reflectionSavedBanner || ''}
              </div>
              <button
                type="button"
                onClick={handleSaveHorizonReflection}
                className="sankalp-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 size={14} />
                <span>Save Reflection to Journal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Overdue & Stalled */}
      {horizon === 'weekly' && step === 1 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>1. Review Overdue &amp; Stalled Tasks</div>
            <div className="text-secondary" style={{ fontSize: 13, marginTop: 2 }}>
              These <strong style={{ color: "var(--text-primary)" }}>{stalledTasks.length}</strong> tasks have seen zero updates in 14+ days. Make a conscious choice: reschedule, delegate, drop, or archive.
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {stalledTasks.map(t => (
              <div 
                key={t.id} 
                style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "space-between", 
                  padding: "12px 14px", 
                  borderRadius: 8, 
                  background: "rgba(255,255,255,0.03)", 
                  border: "1px solid var(--border-subtle)",
                  flexWrap: "wrap",
                  gap: 10
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, color: "var(--text-primary)", fontWeight: 500 }}>{t.title}</div>
                  <div className="text-meta" style={{ fontSize: 11, color: "#f43f5e", marginTop: 2 }}>
                    Stalled since {new Date(t.updatedAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Stalled Choice Actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    onClick={() => updateItem(t.id, { deadline: now + 7 * 86400000 })}
                    className="btn-secondary"
                    style={{ fontSize: 11.5, padding: "5px 9px", gap: 4 }}
                    title="Reschedule deadline by 7 days"
                  >
                    <FastForward size={11} />
                    <span>+7d</span>
                  </button>
                  <button
                    onClick={() => updateItem(t.id, { quadrant: 'delegate' })}
                    className="btn-secondary"
                    style={{ fontSize: 11.5, padding: "5px 9px", gap: 4 }}
                    title="Move to Delegate quadrant"
                  >
                    <Users size={11} />
                    <span>Delegate</span>
                  </button>
                  <button 
                    onClick={() => updateItem(t.id, { status: 'dropped' })} 
                    className="btn-danger"
                    style={{ fontSize: 11.5, padding: "5px 9px" }}
                    title="Drop task"
                  >
                    Drop
                  </button>
                  <button 
                    onClick={() => archiveItem(t.id)} 
                    className="btn-ghost"
                    style={{ fontSize: 11.5, padding: "5px 9px" }}
                    title="Archive task"
                  >
                    Archive
                  </button>
                </div>
              </div>
            ))}

            {stalledTasks.length === 0 && (
              <div style={{ color: "#10b981", fontSize: 13, padding: "20px 0", display: "flex", alignItems: "center", gap: 8 }}>
                <Check size={16} strokeWidth={2.5} />
                <span>Zero stalled tasks. Your workflow velocity is healthy!</span>
              </div>
            )}
          </div>

          <button onClick={() => setStep(2)} className="btn-primary" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6 }}>
            <span>Continue to Top Priorities</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 2: Top 3 Priorities */}
      {horizon === 'weekly' && step === 2 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>2. Pick Top 3 Weekly Priorities</div>
            <div className="text-secondary" style={{ fontSize: 13, marginTop: 2 }}>
              Focus beats volume. Select up to 3 needle-moving objectives ({priorityItems.length}/3 chosen).
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 360, overflowY: "auto" }}>
            {allActiveTasks.map(t => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, padding: "10px 14px", borderRadius: 8, background: t.isPriority ? "var(--status-warning-bg, rgba(245,158,11,0.08))" : "var(--bg-surface-elevated)", border: `1px solid ${t.isPriority ? "var(--status-warning-border, rgba(245,158,11,0.35))" : "var(--border-default)"}` }}>
                <span style={{ fontSize: 13.5, color: "var(--text-primary)", fontWeight: t.isPriority ? 600 : 450, minWidth: 0, flex: "1 1 180px" }}>{t.title}</span>
                <button 
                  type="button"
                  onClick={() => updateItem(t.id, { isPriority: !t.isPriority })} 
                  disabled={!t.isPriority && priorityItems.length >= 3}
                  className={t.isPriority ? "sankalp-btn-soft" : "btn-ghost"}
                  style={{ 
                    fontSize: 12, 
                    padding: "6px 12px", 
                    color: t.isPriority ? "var(--accent-ink)" : "var(--text-secondary)",
                    gap: 4
                  }}
                >
                  <Star size={12} fill={t.isPriority ? "currentColor" : "none"} />
                  <span>{t.isPriority ? 'Top Priority' : 'Select'}</span>
                </button>
              </div>
            ))}
          </div>

          <button type="button" onClick={() => setStep(3)} className="sankalp-btn-primary" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6, padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            <span>Continue to Pillar Balance & Archive</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 3: Pillar Balance Reflection & Archive Finished */}
      {horizon === 'weekly' && step === 3 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>3. Pillar Balance & Complete Work Archive</div>
            <div className="text-secondary" style={{ fontSize: 13, marginTop: 2 }}>
              Inspect distribution across all 5 life pillars and archive completed tasks ({finishedItems.length} items) for clean weekly momentum.
            </div>
          </div>

          {/* Pillar Distribution Visualizer */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            {pillarStats.map(({ pillar, active, finished, total }) => (
              <div 
                key={pillar.id}
                style={{ 
                  padding: "12px 14px", 
                  borderRadius: 8, 
                  background: "var(--bg-surface-elevated)", 
                  border: `1px solid ${pillar.border}`,
                  display: "flex", 
                  flexDirection: "column", 
                  gap: 6 
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: pillar.color }}>{pillar.name}</span>
                  <span className="text-meta" style={{ fontSize: 11 }}>{total} total</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11.5, color: "var(--text-secondary)" }}>
                  <span>{active} active</span>
                  <span>{finished} done</span>
                </div>
                <div style={{ height: 4, background: "var(--border-default)", borderRadius: 9999, overflow: "hidden" }}>
                  <div 
                    style={{ 
                      height: "100%", 
                      width: total > 0 ? `${Math.round((finished / total) * 100)}%` : '0%', 
                      background: pillar.color, 
                      borderRadius: 9999 
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Archive Action */}
          {finishedItems.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 6 }}>
              <button 
                type="button"
                onClick={archiveAllFinished} 
                className="sankalp-btn-primary"
                style={{ alignSelf: "flex-start", padding: "10px 18px", gap: 6, borderRadius: 10, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", cursor: "pointer" }}
              >
                <Archive size={14} />
                <span>Archive All {finishedItems.length} Finished Items</span>
              </button>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 200, overflowY: "auto" }}>
                {finishedItems.map(t => (
                  <div key={t.id} className="status-badge-success" style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, fontSize: 13 }}>
                    <Check size={14} strokeWidth={2.5} />
                    <span>{t.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {finishedItems.length === 0 && (
            <div style={{ color: "var(--text-muted)", fontSize: 13, padding: "12px 0" }}>
              No completed tasks currently pending archive.
            </div>
          )}

          <button type="button" onClick={() => setStep(4)} className="sankalp-btn-primary" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6, padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            <span>Complete Review & View Summary</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 4: Grounded Summary */}
      {horizon === 'weekly' && step === 4 && (
        <div className="glass-panel" style={{ padding: "22px 26px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="status-badge-success" style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CheckCircle2 size={20} strokeWidth={2.5} />
            </div>
            <div>
              <div className="card-title" style={{ fontSize: 16 }}>Weekly Operating Review Completed</div>
              <div className="text-secondary" style={{ fontSize: 12.5 }}>All loop closures recorded in local persistence.</div>
            </div>
          </div>

          {/* Summary Checklist Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <div style={{ padding: "14px 16px", borderRadius: 10, background: "var(--bg-surface-elevated)", border: "1px solid var(--border-default)", display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, color: stalledTasks.length === 0 ? "var(--status-success)" : "var(--status-danger)", fontSize: 13, fontWeight: 600 }}>
                <AlertTriangle size={15} />
                <span>Stalled Backlog</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {stalledTasks.length === 0 ? "Zero stagnant tasks older than 14 days." : `${stalledTasks.length} tasks still need decision.`}
              </div>
            </div>

            <div style={{ padding: "14px 16px", borderRadius: 10, background: "var(--bg-surface-elevated)", border: "1px solid var(--border-default)", display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--accent-ink)", fontSize: 13, fontWeight: 600 }}>
                <Star size={15} fill="currentColor" />
                <span>Weekly Priorities ({priorityItems.length}/3)</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
                {priorityItems.length > 0 ? (
                  priorityItems.map(p => (
                    <div key={p.id} style={{ fontSize: 12, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 5 }}>
                      <span>•</span>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</span>
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>No priorities locked yet.</span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 6, flexWrap: "wrap" }}>
            {(onFinish || onNavigate) && (
              <button
                type="button"
                onClick={() => {
                  if (onFinish) onFinish();
                  else if (onNavigate) onNavigate('tasks');
                }}
                className="sankalp-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
              >
                <CheckCircle2 size={15} />
                <span>Complete Review &amp; Return to Dashboard</span>
              </button>
            )}
            <button 
              type="button"
              onClick={() => setStep(1)} 
              className="btn-secondary" 
              style={{ padding: "8px 16px", fontSize: 13 }}
            >
              Start New Review Cycle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
