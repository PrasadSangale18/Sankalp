import React from 'react';
import { 
  BarChart2, 
  PieChart as PieChartIcon, 
  ArrowRight,
  Zap
} from 'lucide-react';
import type { Item } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

interface PrahariVisualAnalyticsProps {
  items: Item[];
  lifeProgression: {
    mental: { total: number; done: number; pct: number };
    physical: { total: number; done: number; pct: number };
    financial: { total: number; done: number; pct: number };
    relational: { total: number; done: number; pct: number };
    spiritual: { total: number; done: number; pct: number };
    maxHabitStreak: number;
  };
  stats: {
    totalActive: number;
    q1DoTasks: number;
    doneThisWeek: number;
    completionRate: number;
  };
  onNavigateSection?: (section: string) => void;
}

export const PrahariVisualAnalytics: React.FC<PrahariVisualAnalyticsProps> = ({
  items,
  lifeProgression,
  stats,
  onNavigateSection,
}) => {
  // Calculate Eisenhower distribution
  const activeTasks = items.filter(i => !i.deletedAt && !i.isArchived && (i.type === 'task' || !i.type));
  const q1Count = activeTasks.filter(t => t.quadrant === 'do' && t.status !== 'done').length;
  const q2Count = activeTasks.filter(t => t.quadrant === 'decide' && t.status !== 'done').length;
  const q3Count = activeTasks.filter(t => t.quadrant === 'delegate' && t.status !== 'done').length;
  const q4Count = activeTasks.filter(t => (t.quadrant === 'delete' || (t.quadrant as string) === 'dump') && t.status !== 'done').length;
  const totalActive = Math.max(1, activeTasks.filter(t => t.status !== 'done').length);

  // Donut chart math
  const radius = 54;
  const circumference = 2 * Math.PI * radius; // ~339.29
  const p1 = (q1Count / totalActive) * circumference;
  const p2 = (q2Count / totalActive) * circumference;
  const p3 = (q3Count / totalActive) * circumference;
  const p4 = (q4Count / totalActive) * circumference;

  // Pillar comparative metrics
  const pillarRows = [
    { name: 'Body (Fitness)', active: lifeProgression.physical.total - lifeProgression.physical.done, done: lifeProgression.physical.done, total: lifeProgression.physical.total },
    { name: 'Mind (Study)', active: lifeProgression.mental.total - lifeProgression.mental.done, done: lifeProgression.mental.done, total: lifeProgression.mental.total },
    { name: 'Social (Charisma)', active: lifeProgression.relational.total - lifeProgression.relational.done, done: lifeProgression.relational.done, total: lifeProgression.relational.total },
    { name: 'Spirit (Purpose)', active: lifeProgression.spiritual.total - lifeProgression.spiritual.done, done: lifeProgression.spiritual.done, total: lifeProgression.spiritual.total },
    { name: 'Money (Wealth)', active: lifeProgression.financial.total - lifeProgression.financial.done, done: lifeProgression.financial.done, total: lifeProgression.financial.total },
  ];

  const maxPillarVal = Math.max(10, ...pillarRows.map(p => Math.max(p.active, p.done)));

  // Habit Discipline Protocols (Real habits using habitStreak; honest zero state if none added)
  const habits = items.filter(i => (i.type === 'habit' || i.habitAnchor !== undefined) && !i.deletedAt && !i.isArchived);
  const topProtocols = [...habits]
    .sort((a, b) => (b.habitStreak ?? 0) - (a.habitStreak ?? 0))
    .slice(0, 4)
    .map(h => {
      const streakDays = h.habitStreak ?? 0;
      const pct = streakDays > 0 ? Math.min(100, Math.max(10, Math.round((streakDays / 21) * 100))) : 0;
      return {
        id: h.id,
        name: h.title,
        streak: `${streakDays}d streak`,
        pct,
      };
    });

  return (
    <div className="flex flex-col gap-5 sm:gap-6 w-full">
      {/* Row 1: Dual Visual Analytics Cards (Direct 1:1 Match with Prahari) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
        {/* Left Card (7 cols / ~58% width): PILLAR VELOCITY DENSITY */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-default)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart2 size={16} className="text-amber-500" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] font-mono">
                    PILLAR VELOCITY DENSITY BY DOMAIN
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Completed vs Active queue load across 5 Life Pillars
                </p>
              </div>

              {/* Legend (Prahari Style) */}
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
                  <span>Active</span>
                </span>
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                  <span>Completed</span>
                </span>
              </div>
            </div>

            {/* Horizontal Grouped Bar Chart */}
            <div className="space-y-3 pt-1">
              {pillarRows.map((pillar) => {
                const activeWidth = pillar.active > 0 ? Math.max(4, Math.round((pillar.active / maxPillarVal) * 100)) : 0;
                const doneWidth = pillar.done > 0 ? Math.max(4, Math.round((pillar.done / maxPillarVal) * 100)) : 0;

                return (
                  <div key={pillar.name} className="flex items-center gap-3 text-xs">
                    <span className="w-32 shrink-0 truncate text-right font-medium text-[var(--text-secondary)]">
                      {pillar.name}
                    </span>
                    <div className="flex-1 space-y-1">
                      {/* Active Bar (Red/Rose) */}
                      <div className="w-full bg-[var(--border-subtle)]/50 h-2.5 rounded-full overflow-hidden flex items-center">
                        <div
                          className="bg-rose-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${activeWidth}%` }}
                          title={`Active: ${pillar.active}`}
                        />
                      </div>
                      {/* Done Bar (Emerald Green) */}
                      <div className="w-full bg-[var(--border-subtle)]/50 h-2.5 rounded-full overflow-hidden flex items-center">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${doneWidth}%` }}
                          title={`Completed: ${pillar.done}`}
                        />
                      </div>
                    </div>
                    <span className="w-14 text-right font-mono text-[11px] text-[var(--text-tertiary)] shrink-0">
                      {pillar.done}/{pillar.total}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* X-Axis Scale Markers (aligned exactly with w-32 + gap-3 left and gap-3 + w-14 right) */}
          <div className="flex justify-between items-center pl-[140px] pr-[68px] pt-3 mt-2 border-t border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-tertiary)]">
            <span>0</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Right Card (5 cols / ~42% width): EISENHOWER RISK & TIME DISTRIBUTION */}
        <div className="lg:col-span-5 p-5 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-default)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PieChartIcon size={16} className="text-purple-500" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] font-mono">
                EISENHOWER RISK DISTRIBUTION
              </h3>
            </div>
            <p className="text-xs text-[var(--text-tertiary)] mb-3">
              Multi-tier classification across active focus queue
            </p>

            {/* Donut Chart with Center Total */}
            <div className="flex items-center justify-center py-2 relative">
              <svg width="150" height="150" viewBox="0 0 150 150" className="transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="var(--border-subtle)"
                  strokeWidth="14"
                />
                {/* Q1 Arc (Rose) */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#ef4444"
                  strokeWidth="14"
                  strokeDasharray={`${p1} ${circumference - p1}`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                />
                {/* Q2 Arc (Emerald) */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="14"
                  strokeDasharray={`${p2} ${circumference - p2}`}
                  strokeDashoffset={-p1}
                  strokeLinecap="round"
                />
                {/* Q3 Arc (Amber) */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="14"
                  strokeDasharray={`${p3} ${circumference - p3}`}
                  strokeDashoffset={-(p1 + p2)}
                  strokeLinecap="round"
                />
                {/* Q4 Arc (Indigo) */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#6366f1"
                  strokeWidth="14"
                  strokeDasharray={`${p4} ${circumference - p4}`}
                  strokeDashoffset={-(p1 + p2 + p3)}
                  strokeLinecap="round"
                />
              </svg>

              {/* Center Counter */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-2xl font-black font-mono text-[var(--text-primary)] tracking-tight">
                  {stats.totalActive}
                </span>
                <span className="text-[9px] font-mono uppercase tracking-widest text-[var(--text-tertiary)] font-bold">
                  TASKS
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Donut Legend */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
              <span className="truncate text-[var(--text-secondary)]">Q1 Do First: <strong className="text-[var(--text-primary)]">{q1Count}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate text-[var(--text-secondary)]">Q2 Decide: <strong className="text-[var(--text-primary)]">{q2Count}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              <span className="truncate text-[var(--text-secondary)]">Q3 Delegate: <strong className="text-[var(--text-primary)]">{q3Count}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
              <span className="truncate text-[var(--text-secondary)]">Q4 Eliminate: <strong className="text-[var(--text-primary)]">{q4Count}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Full-Width Card - TOP RECURRING BARRIER / DISCIPLINE PROTOCOLS (Matching Prahari) */}
      <div className="p-5 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-default)] shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-amber-500" />
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] font-mono">
              TOP RECURRING DISCIPLINE PROTOCOLS
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
              CRITICAL COGNITIVE DRILLS
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (onNavigateSection) onNavigateSection('habits');
            }}
            className="text-xs font-mono font-bold text-amber-500 hover:text-amber-600 transition-colors flex items-center gap-1 cursor-pointer group"
          >
            <span>Discipline Analytics Deep Dive</span>
            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
        <p className="text-xs text-[var(--text-tertiary)] mb-4">
          Core routines and resilience protocols with highest correlation to daily focus retention
        </p>

        {/* Horizontal Protocol Bars */}
        {topProtocols.length > 0 ? (
          <div className="space-y-3">
            {topProtocols.map((protocol, idx) => {
              const barColors = ['#ef4444', '#f59e0b', '#8b5cf6', '#10b981'];
              const barColor = barColors[idx % barColors.length];

              return (
                <div key={protocol.id} className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs">
                  <span className="w-full sm:w-64 truncate font-medium text-[var(--text-secondary)] shrink-0">
                    {protocol.name}
                  </span>
                  <div className="flex-1 bg-[var(--border-subtle)]/50 h-3 rounded-full overflow-hidden flex items-center">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${protocol.pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[var(--text-tertiary)] w-20 text-right shrink-0">
                    {protocol.streak}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[var(--bg-surface-elevated)] border border-dashed border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[var(--text-secondary)]">
              No daily habit protocols tracked yet. Add atomic habits to measure real 21-day streak consistency.
            </span>
            {onNavigateSection && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateSection('habits');
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold cursor-pointer"
              >
                Create Habits
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
