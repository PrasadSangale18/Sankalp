import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { selectInboxItems, selectStalledTasks } from '../utils/selectors';
import { PILLARS, QUADRANTS } from '../theme/tokens';
import type { PillarId, QuadrantId } from '../types';
import { 
  CalendarCheck, 
  Inbox, 
  AlertTriangle, 
  Star, 
  Archive, 
  Check, 
  Trash2, 
  FastForward, 
  Users, 
  RotateCcw, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react';

export interface WeeklyReviewProps {
  onFinish?: () => void;
  onNavigate?: (section: string) => void;
}

export const WeeklyReview: React.FC<WeeklyReviewProps> = ({ onFinish, onNavigate }) => {
  const items = useStore(s => s.items);
  const updateItem = useStore(s => s.updateItem);
  const trashItem = useStore(s => s.trashItem);
  const archiveItem = useStore(s => s.archiveItem);

  const [step, setStep] = useState<number>(1);
  const [now] = useState(() => Date.now());

  const inboxItems = useMemo(() => selectInboxItems(items, true), [items]);
  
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

  const STEPS = [
    { num: 1, title: 'Inbox Zero', icon: Inbox },
    { num: 2, title: 'Stalled Tasks', icon: AlertTriangle },
    { num: 3, title: 'Top Priorities', icon: Star },
    { num: 4, title: 'Pillars & Archive', icon: Archive },
    { num: 5, title: 'Summary', icon: CalendarCheck }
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
              <div className="card-title" style={{ fontSize: 16 }}>Weekly Operating Review</div>
              <div className="text-secondary" style={{ fontSize: 12 }}>Close the loop on your week: clear inbox, resolve stalled tasks, calibrate pillar balance.</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button 
              onClick={() => setStep(1)} 
              className="btn-ghost" 
              style={{ fontSize: 12, padding: "5px 10px", gap: 4 }}
              title="Restart Review Process"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Step Buttons */}
        <div className="flex sm:grid sm:grid-cols-5 gap-2 overflow-x-auto no-scrollbar pb-1">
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
      </div>

      {/* Step 1: Inbox Zero */}
      {step === 1 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>1. Process Inbox to Zero</div>
            <div className="text-secondary" style={{ fontSize: 13, marginTop: 2 }}>
              You have <strong style={{ color: "var(--text-primary)" }}>{inboxItems.length}</strong> unclassified items. Assign a pillar and quadrant to empty the inbox queue.
            </div>
          </div>
          
          <div className="flex flex-col gap-2.5">
            {inboxItems.map(i => (
              <div 
                key={i.id} 
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] gap-3"
              >
                <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                  <span className="text-sm font-semibold text-[var(--text-primary)] break-words">{i.title}</span>
                  <span className="self-start text-[10px] font-bold px-2 py-0.5 rounded-full ui-badge-accent font-mono">Needs Classification</span>
                </div>

                {/* 1-Click Triage Controls */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {/* Pillar Selector */}
                  <select
                    value={i.pillar || ''}
                    onChange={e => updateItem(i.id, { pillar: (e.target.value as PillarId) || undefined })}
                    className="flex-1 sm:w-36 h-9 px-2.5 py-1 text-xs rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] font-medium cursor-pointer"
                  >
                    <option value="">Select Pillar...</option>
                    {PILLARS.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>

                  {/* Quadrant Selector */}
                  <select
                    value={i.quadrant || ''}
                    onChange={e => updateItem(i.id, { quadrant: (e.target.value as QuadrantId) || undefined })}
                    className="flex-1 sm:w-40 h-9 px-2.5 py-1 text-xs rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] font-medium cursor-pointer"
                  >
                    <option value="">Assign Quadrant...</option>
                    {QUADRANTS.map(q => (
                      <option key={q.id} value={q.id}>{q.name} ({q.label})</option>
                    ))}
                  </select>

                  {/* Trash button */}
                  <button
                    type="button"
                    onClick={() => trashItem(i.id)}
                    className="w-9 h-9 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-[var(--text-tertiary)] hover:text-[var(--status-danger)] hover:border-[var(--status-danger-border)] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                    title="Move to Trash"
                    aria-label={`Move ${i.title} to trash`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            {inboxItems.length === 0 && (
              <div style={{ color: "#10b981", fontSize: 13, padding: "20px 0", display: "flex", alignItems: "center", gap: 8 }}>
                <Check size={16} strokeWidth={2.5} />
                <span>Inbox is zero! You have processed all unclassified capture items.</span>
              </div>
            )}
          </div>

          <button onClick={() => setStep(2)} className="btn-primary whitespace-nowrap" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6, padding: "8px 16px" }}>
            <span>Continue to Stalled Tasks</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 2: Overdue & Stalled */}
      {step === 2 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>2. Review Overdue & Stalled Tasks</div>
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

          <button onClick={() => setStep(3)} className="btn-primary" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6 }}>
            <span>Continue to Top Priorities</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 3: Top 3 Priorities */}
      {step === 3 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>3. Pick Top 3 Weekly Priorities</div>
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

          <button type="button" onClick={() => setStep(4)} className="sankalp-btn-primary" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6, padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            <span>Continue to Pillar Balance & Archive</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 4: Pillar Balance Reflection & Archive Finished */}
      {step === 4 && (
        <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <div className="card-title" style={{ fontSize: 15 }}>4. Pillar Balance & Complete Work Archive</div>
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

          <button type="button" onClick={() => setStep(5)} className="sankalp-btn-primary" style={{ alignSelf: "flex-start", marginTop: 8, gap: 6, padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600, display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            <span>Complete Review & View Summary</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Step 5: Grounded Summary */}
      {step === 5 && (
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
              <div style={{ display: "flex", alignItems: "center", gap: 7, color: inboxItems.length === 0 ? "var(--status-success)" : "var(--status-info)", fontSize: 13, fontWeight: 600 }}>
                <Inbox size={15} />
                <span>Inbox Status</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {inboxItems.length === 0 ? "Inbox is zero. All captured items sorted." : `${inboxItems.length} items remain in inbox.`}
              </div>
            </div>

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
