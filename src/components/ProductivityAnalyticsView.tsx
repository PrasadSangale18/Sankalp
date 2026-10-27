import React, { useMemo, useState } from 'react';
import { useStore } from '../store';
import { PILLARS, QUADRANTS } from '../theme/tokens';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Flame, 
  Target, 
  Layers, 
  AlertTriangle, 
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';

interface ProductivityAnalyticsViewProps {
  onNavigate?: (section: string) => void;
}

export const ProductivityAnalyticsView: React.FC<ProductivityAnalyticsViewProps> = ({ onNavigate }) => {
  const items = useStore(state => state.items);
  const [timeWindow, setTimeWindow] = useState<'7d' | '30d' | 'all'>('7d');

  const now = useMemo(() => Date.now(), []);
  const ONE_DAY = 24 * 60 * 60 * 1000;

  // Active non-deleted items
  const activeItems = useMemo(() => {
    return items.filter(i => !i.deletedAt && !i.isArchived);
  }, [items]);

  // Tasks
  const allTasks = useMemo(() => {
    return activeItems.filter(i => i.type === 'task' || !i.type);
  }, [activeItems]);

  const completedTasks = useMemo(() => {
    return allTasks.filter(t => t.status === 'done');
  }, [allTasks]);

  const pendingTasks = useMemo(() => {
    return allTasks.filter(t => t.status !== 'done' && t.status !== 'dropped');
  }, [allTasks]);

  // Velocity in selected window
  const windowDays = timeWindow === '7d' ? 7 : timeWindow === '30d' ? 30 : 90;
  const windowStart = now - windowDays * ONE_DAY;

  const windowCompletedTasks = useMemo(() => {
    return completedTasks.filter(t => (t.completedAt || t.updatedAt) >= windowStart);
  }, [completedTasks, windowStart]);

  // Prior window for comparison trend
  const priorWindowStart = windowStart - windowDays * ONE_DAY;
  const priorWindowCompletedTasks = useMemo(() => {
    return completedTasks.filter(t => {
      const time = t.completedAt || t.updatedAt;
      return time >= priorWindowStart && time < windowStart;
    });
  }, [completedTasks, priorWindowStart, windowStart]);

  const velocityDiff = windowCompletedTasks.length - priorWindowCompletedTasks.length;

  // Daily completions for the 7-day bar chart
  const dailyVelocityData = useMemo(() => {
    const days: Array<{ label: string; dateStr: string; count: number; dayName: string }> = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * ONE_DAY);
      d.setHours(0, 0, 0, 0);
      const dayStart = d.getTime();
      const dayEnd = dayStart + ONE_DAY - 1;
      const dateStr = d.toISOString().split('T')[0];

      const count = completedTasks.filter(t => {
        const time = t.completedAt || t.updatedAt;
        return time >= dayStart && time <= dayEnd;
      }).length;

      days.push({
        label: i === 0 ? 'Today' : dayNames[d.getDay()],
        dateStr,
        count,
        dayName: dayNames[d.getDay()]
      });
    }
    return days;
  }, [completedTasks, now]);

  const maxDailyCount = useMemo(() => {
    return Math.max(...dailyVelocityData.map(d => d.count), 4);
  }, [dailyVelocityData]);

  // Focus capacity minutes
  const totalEstimatedMinutes = useMemo(() => {
    return pendingTasks.reduce((acc, t) => acc + (t.estMinutes || 25), 0);
  }, [pendingTasks]);

  const focusHours = (totalEstimatedMinutes / 60).toFixed(1);

  // Eisenhower Quadrants Breakdown
  const quadrantStats = useMemo(() => {
    return QUADRANTS.map(q => {
      const qAll = allTasks.filter(t => t.quadrant === q.id);
      const qDone = qAll.filter(t => t.status === 'done');
      const qActive = qAll.filter(t => t.status !== 'done' && t.status !== 'dropped');
      const ratio = allTasks.length > 0 ? Math.round((qAll.length / allTasks.length) * 100) : 0;
      return {
        quadrant: q,
        total: qAll.length,
        done: qDone.length,
        active: qActive.length,
        ratio
      };
    });
  }, [allTasks]);

  // 5 Life Pillars Balance Distribution
  const pillarStats = useMemo(() => {
    return PILLARS.map(p => {
      const pTasks = allTasks.filter(t => t.pillar === p.id);
      const pDone = pTasks.filter(t => t.status === 'done');
      const pActive = pTasks.filter(t => t.status !== 'done' && t.status !== 'dropped');
      const percent = allTasks.length > 0 ? Math.round((pTasks.length / allTasks.length) * 100) : 0;
      const completionRate = pTasks.length > 0 ? Math.round((pDone.length / pTasks.length) * 100) : 0;
      return {
        pillar: p,
        total: pTasks.length,
        done: pDone.length,
        active: pActive.length,
        percent,
        completionRate
      };
    });
  }, [allTasks]);

  // Pillar Balance Score (Variance index: 100% when evenly distributed across all 5)
  const balanceScore = useMemo(() => {
    if (allTasks.length === 0) return 100;
    const target = 100 / PILLARS.length; // 20%
    const deviations = pillarStats.map(ps => Math.abs(ps.percent - target));
    const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
    return Math.max(10, Math.round(100 - avgDeviation * 2.5));
  }, [allTasks, pillarStats]);

  // Habit metrics
  const habits = useMemo(() => {
    return activeItems.filter(i => i.type === 'habit');
  }, [activeItems]);

  const activeHabitsCount = habits.length;
  const maxHabitStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map(h => h.habitStreak || 0), 0);
  }, [habits]);

  // Bottlenecks & Attention alerts
  const overdueTasks = useMemo(() => {
    const todayStart = new Date(now).setHours(0, 0, 0, 0);
    return pendingTasks.filter(t => t.deadline && t.deadline < todayStart);
  }, [pendingTasks, now]);

  const stalledTasks = useMemo(() => {
    const fourteenDaysAgo = now - 14 * ONE_DAY;
    return pendingTasks.filter(t => t.updatedAt < fourteenDaysAgo);
  }, [pendingTasks, now]);

  return (
    <div className="flex flex-col gap-6 max-w-6xl w-full mx-auto pb-16 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] bg-[#EAF2E8] dark:bg-[#202A21] px-2.5 py-0.5 rounded-full border border-[#DCE5D8] dark:border-[#303B30]">
              Productivity Intelligence
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1.5 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#2E7D5B] dark:text-[#72C68B]" />
            Productivity Analytics & Telemetry
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Real-time execution velocity, 5-Pillar life balance radar, and Eisenhower attention telemetry.
          </p>
        </div>

        {/* Time Window Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200 dark:border-white/[0.08] self-start sm:self-auto">
          {(['7d', '30d', 'all'] as const).map(w => (
            <button
              key={w}
              type="button"
              onClick={() => setTimeWindow(w)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                timeWindow === w
                  ? 'bg-white dark:bg-[#202A21] text-[#2E7D5B] dark:text-[#72C68B] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {w === '7d' ? 'Last 7 Days' : w === '30d' ? 'Last 30 Days' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Top Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Velocity */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              {timeWindow === '7d' ? '7D Velocity' : timeWindow === '30d' ? '30D Velocity' : 'All Velocity'}
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center">
              <TrendingUp size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {windowCompletedTasks.length}
            </div>
            <div className="flex items-center gap-1 text-[11px] mt-1 text-slate-500 dark:text-slate-400">
              <span className={`font-semibold ${velocityDiff >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                {velocityDiff >= 0 ? `+${velocityDiff}` : velocityDiff}
              </span>
              <span>vs prior window</span>
            </div>
          </div>
        </div>

        {/* Card 2: Focus Capacity */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              Focus Capacity
            </span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {focusHours}h
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {pendingTasks.length} pending tasks • ~{totalEstimatedMinutes} mins
            </div>
          </div>
        </div>

        {/* Card 3: 5-Pillar Balance */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              Pillar Balance Index
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {balanceScore}%
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Harmonized across 5 Life Pillars
            </div>
          </div>
        </div>

        {/* Card 4: Habit Consistency */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              Habit Peak Streak
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {maxHabitStreak}d
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {activeHabitsCount} atomic daily routines tracked
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid: 7-Day Completion Velocity Chart & Attention Bottlenecks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 7-Day Completion Bar Chart */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                  7-Day Output & Execution Cadence
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tasks crossed off per day across the past 7 days
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                {dailyVelocityData.reduce((acc, d) => acc + d.count, 0)} Total
              </span>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="mt-8 flex items-end justify-between gap-2 h-44 px-2">
              {dailyVelocityData.map(d => {
                const heightPct = Math.max(12, Math.round((d.count / maxDailyCount) * 100));
                const isToday = d.label === 'Today';

                return (
                  <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    {/* Tooltip / Counter */}
                    <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 transition-opacity">
                      {d.count}
                    </span>

                    {/* Bar Pillar */}
                    <div className="w-full max-w-[42px] bg-slate-100 dark:bg-white/[0.04] rounded-xl flex items-end overflow-hidden h-32 p-1">
                      <div 
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-lg transition-all duration-500 ${
                          isToday 
                            ? 'bg-gradient-to-t from-[#2E7D5B] to-[#72C68B]' 
                            : 'bg-gradient-to-t from-slate-300 dark:from-white/10 to-slate-400 dark:to-white/20 group-hover:from-[#2E7D5B]/70 group-hover:to-[#72C68B]/70'
                        }`}
                      />
                    </div>

                    {/* Day Label */}
                    <span className={`text-[11px] font-mono ${isToday ? 'font-bold text-[#2E7D5B] dark:text-[#72C68B]' : 'text-slate-500 dark:text-slate-400'}`}>
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span>Steady daily momentum compounds higher than episodic sprints.</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">Target: 3+ tasks/day</span>
          </div>
        </div>

        {/* Right 1 Col: Attention & Triage Radar */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                Attention & Bottlenecks
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Items at risk of causing cognitive friction
            </p>

            <div className="mt-4 flex flex-col gap-3">
              {/* Overdue */}
              <div className="p-3 rounded-2xl bg-rose-500/[0.06] border border-rose-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
                    {overdueTasks.length}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">Overdue Tasks</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Past target deadlines</div>
                  </div>
                </div>
                {onNavigate && (
                  <button 
                    onClick={() => onNavigate('tasks')}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Review tasks"
                  >
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </div>

              {/* Stalled */}
              <div className="p-3 rounded-2xl bg-amber-500/[0.06] border border-amber-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                    {stalledTasks.length}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">Stalled Tasks</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">&gt; 14 days without activity</div>
                  </div>
                </div>
                {onNavigate && (
                  <button 
                    onClick={() => onNavigate('tasks')}
                    className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-500/10 transition-colors cursor-pointer"
                    title="Review tasks"
                  >
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </div>

              {/* Eisenhower Q1 Cap */}
              {(() => {
                const q1Count = pendingTasks.filter(t => t.quadrant === 'do').length;
                const isOverCap = q1Count > 7;
                return (
                  <div className={`p-3 rounded-2xl border flex items-center justify-between ${
                    isOverCap 
                      ? 'bg-rose-500/[0.06] border-rose-500/20' 
                      : 'bg-emerald-500/[0.06] border-emerald-500/20'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isOverCap ? 'bg-rose-500/10 text-rose-600' : 'bg-emerald-500/10 text-emerald-600'
                      }`}>
                        {q1Count}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">Q1 Urgent Queue</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {isOverCap ? 'Over 5-7 MIT cap! Delegate or defer.' : 'Within healthy 5-7 MIT capacity.'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-white/[0.06]">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('review')}
                className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Launch Weekly Review Triage</span>
                <ArrowUpRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: 5 Life Pillars Balance Radar & Eisenhower Matrix Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5 Life Pillars Allocation */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                5 Life Pillars Balance Radar
              </h3>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                {allTasks.length} total tasks
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Task distribution and completion rates across all 5 life pillars
            </p>

            <div className="mt-5 space-y-3.5">
              {pillarStats.map(ps => (
                <div key={ps.pillar.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ps.pillar.color }} />
                      <span>{ps.pillar.name}</span>
                      <span className="text-[10px] font-normal text-slate-400">({ps.pillar.subtitle})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{ps.done}/{ps.total} done</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{ps.percent}%</span>
                    </div>
                  </div>

                  {/* Progress Track */}
                  <div className="h-2 w-full bg-slate-100 dark:bg-white/[0.04] rounded-full overflow-hidden flex">
                    <div 
                      style={{ 
                        width: `${ps.percent}%`,
                        backgroundColor: ps.pillar.color
                      }}
                      className="h-full rounded-full transition-all duration-500 opacity-90"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Eisenhower Matrix Distribution */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                Eisenhower Decision Quadrants
              </h3>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                Executive Prioritization
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ratio of urgent fires (Q1) vs high-leverage proactive investment (Q2)
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {quadrantStats.map(qs => (
                <div 
                  key={qs.quadrant.id}
                  className="p-3.5 rounded-2xl border flex flex-col justify-between"
                  style={{
                    backgroundColor: qs.quadrant.bg,
                    borderColor: qs.quadrant.border
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase font-mono" style={{ color: qs.quadrant.color }}>
                        {qs.quadrant.name}
                      </span>
                      <span className="text-xs font-mono font-bold" style={{ color: qs.quadrant.color }}>
                        {qs.ratio}%
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-1">
                      {qs.quadrant.label}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>{qs.active} active</span>
                    <span>{qs.done} done</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-mono">
            <span>High performers spend &gt; 60% of focus in Q2 (Decide).</span>
          </div>
        </div>
      </div>
    </div>
  );
};
