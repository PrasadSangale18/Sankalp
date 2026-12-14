import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Filter,
  Flame,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useStore } from '../../store';
import {
  SKILLS_STORAGE_KEY,
  DEFAULT_SKILL_DRILLS,
  computeSkillStats,
  cycleSkillStatus,
  type SkillDifficulty,
  type SkillDrill,
  type SkillStatus,
} from '../../utils/skillsPractice';

const DIFFICULTY_STYLES: Record<
  SkillDifficulty,
  { badge: string; bar: string }
> = {
  Easy: {
    badge: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/30',
    bar: '#22c55e',
  },
  Medium: {
    badge: 'bg-amber-500/12 text-amber-500 border-amber-500/30',
    bar: '#f59e0b',
  },
  Hard: {
    badge: 'bg-rose-500/12 text-rose-500 border-rose-500/30',
    bar: '#ef4444',
  },
};

export const SkillsPracticeArena: React.FC = () => {
  const addItem = useStore((s) => s.addItem);

  const [drills, setDrills] = useState<SkillDrill[]>(() => {
    try {
      const raw = localStorage.getItem(SKILLS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return DEFAULT_SKILL_DRILLS;
  });

  const [selectedTrack, setSelectedTrack] = useState<string>('All');
  const [selectedDiff, setSelectedDiff] = useState<'All' | SkillDifficulty>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | SkillStatus>('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newTrack, setNewTrack] = useState('Algorithms & DSA');
  const [newPattern, setNewPattern] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<SkillDifficulty>('Medium');
  const [newMinutes, setNewMinutes] = useState(25);
  const [loggedFeedback, setLoggedFeedback] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(drills));
    } catch {
      // ignore quota errors
    }
  }, [drills]);

  const tracks = useMemo(() => {
    const set = new Set<string>(drills.map((d) => d.track));
    return ['All', ...Array.from(set)];
  }, [drills]);

  const stats = useMemo(() => computeSkillStats(drills), [drills]);

  const filteredDrills = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drills.filter((d) => {
      if (selectedTrack !== 'All' && d.track !== selectedTrack) return false;
      if (selectedDiff !== 'All' && d.difficulty !== selectedDiff) return false;
      if (selectedStatus !== 'All' && d.status !== selectedStatus) return false;
      if (
        q &&
        !d.title.toLowerCase().includes(q) &&
        !d.pattern.toLowerCase().includes(q) &&
        !d.track.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [drills, selectedTrack, selectedDiff, selectedStatus, query]);

  const handleToggleStatus = (id: string, explicit?: SkillStatus) => {
    setDrills((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nextStatus = explicit ?? cycleSkillStatus(d.status);
        return {
          ...d,
          status: nextStatus,
          solvedAt: nextStatus === 'solved' ? Date.now() : d.solvedAt,
        };
      })
    );
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setDrills((prev) => prev.map((d) => (d.id === id ? { ...d, notes } : d)));
  };

  const handleDeleteDrill = (id: string) => {
    setDrills((prev) => prev.filter((d) => d.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleAddDrill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: SkillDrill = {
      id: `sk-${Date.now()}`,
      title: newTitle.trim(),
      track: newTrack.trim() || 'Algorithms & DSA',
      pattern: newPattern.trim() || 'Core Practice',
      difficulty: newDifficulty,
      status: 'todo',
      estMinutes: Math.max(5, Number(newMinutes) || 25),
      notes: '',
    };
    setDrills((prev) => [item, ...prev]);
    setNewTitle('');
    setNewPattern('');
    setShowAddForm(false);
    setExpandedId(item.id);
  };

  const handleQueuePracticeTask = async (drill: SkillDrill) => {
    await addItem({
      type: 'task',
      title: `Skill Practice [${drill.difficulty}]: ${drill.title}`,
      body: `Track: ${drill.track} | Pattern: ${drill.pattern}\n${drill.notes || ''}`.trim(),
      pillar: 'mental',
      quadrant: 'do',
      difficulty: drill.difficulty,
      estMinutes: drill.estMinutes,
      tags: ['skills-practice', drill.track.toLowerCase().replace(/[^a-z0-9]+/g, '-')],
    });
    setLoggedFeedback(`Added "${drill.title}" to today's Do First queue`);
    setTimeout(() => setLoggedFeedback(null), 2600);
  };

  const nextDrill = stats.nextRecommended;

  return (
    <div className="space-y-4">
      {/* Top Hero Strip: Mastery Progress + Difficulty Bars + Next Recommended Drill */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Progress & Acceptance Breakdown */}
        <div className="xl:col-span-7 p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] flex items-center justify-center shrink-0">
                <Code2 size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Skills Practice &amp; Problem Tracker
                </h3>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Structured deliberate drills · Track difficulty, pattern mastery &amp; solution notes
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-primary)]">
                <Flame size={12} className="text-amber-500" />
                <span>{stats.solvedToday} solved today</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-[var(--accent-bg)] border border-[var(--accent-border)] text-[var(--accent-ink)]">
                {stats.solved}/{stats.total} ({stats.completionRate}%)
              </span>
            </div>
          </div>

          {/* Segmented Difficulty Progress Bars */}
          <div className="grid grid-cols-3 gap-2.5">
            {(['Easy', 'Medium', 'Hard'] as SkillDifficulty[]).map((diff) => {
              const bucket = stats.byDifficulty[diff];
              const pct = bucket.total > 0 ? Math.round((bucket.solved / bucket.total) * 100) : 0;
              return (
                <div
                  key={diff}
                  className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[var(--text-secondary)]">{diff}</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {bucket.solved}/{bucket.total}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: DIFFICULTY_STYLES[diff].bar }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Recommended Drill Card (Prevents getting stuck deciding what to practice) */}
        <div className="xl:col-span-5 p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent-border)] shadow-[var(--shadow-sm)] flex flex-col justify-between gap-3">
          {nextDrill ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-[var(--accent-ink)]">
                    <Sparkles size={12} />
                    <span>Next Recommended Drill</span>
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${DIFFICULTY_STYLES[nextDrill.difficulty].badge}`}>
                    {nextDrill.difficulty} · {nextDrill.estMinutes}m
                  </span>
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  {nextDrill.title}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {nextDrill.track} · Pattern: <span className="font-medium text-[var(--text-primary)]">{nextDrill.pattern}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(nextDrill.id, 'solved')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-semibold cursor-pointer transition-colors"
                >
                  <CheckCircle2 size={13} />
                  <span>Mark Solved</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQueuePracticeTask(nextDrill)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-default)] text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Play size={12} />
                  <span>Send to Matrix</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-4 space-y-1.5">
              <CheckCircle2 size={24} className="text-emerald-500" />
              <div className="text-sm font-bold text-[var(--text-primary)]">All Drills Completed</div>
              <p className="text-xs text-[var(--text-secondary)]">
                Add a harder challenge or new problem below to keep compounding.
              </p>
            </div>
          )}
        </div>
      </div>

      {loggedFeedback && (
        <div className="px-3.5 py-2 rounded-xl bg-[var(--accent-bg)] border border-[var(--accent-border)] text-xs font-semibold text-[var(--accent-ink)]">
          {loggedFeedback}
        </div>
      )}

      {/* Filter Bar + Track Selector + Add Custom Drill */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Track Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {tracks.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  selectedTrack === track
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                }`}
              >
                {track}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-semibold cursor-pointer shrink-0"
          >
            <Plus size={13} />
            <span>Add Skill Problem</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problem title, pattern (e.g. Sliding Window)..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <Filter size={12} className="text-[var(--text-muted)]" />
            <select
              aria-label="Filter by difficulty"
              value={selectedDiff}
              onChange={(e) => setSelectedDiff(e.target.value as 'All' | SkillDifficulty)}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as 'All' | SkillStatus)}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="All">All Status</option>
              <option value="todo">Todo</option>
              <option value="attempted">Attempted</option>
              <option value="solved">Solved</option>
            </select>
          </div>
        </div>

        {/* Add Custom Drill Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddDrill}
            className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-3"
          >
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Problem or Drill Title (e.g. Merge K Sorted Lists)"
              className="sm:col-span-5 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
            <input
              type="text"
              value={newTrack}
              onChange={(e) => setNewTrack(e.target.value)}
              placeholder="Track (e.g. Algorithms & DSA)"
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            />
            <input
              type="text"
              value={newPattern}
              onChange={(e) => setNewPattern(e.target.value)}
              placeholder="Pattern (e.g. Heap)"
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
            />
            <select
              value={newDifficulty}
              onChange={(e) => setNewDifficulty(e.target.value as SkillDifficulty)}
              className="sm:col-span-2 px-2 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)]"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <div className="sm:col-span-12 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>Est. Minutes:</span>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)]"
                />
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-default)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-text)] cursor-pointer"
                >
                  Save Drill
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Problem List (LeetCode-inspired Clean Interactive Table) */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] overflow-hidden shadow-[var(--shadow-sm)]">
        <div className="hidden sm:grid grid-cols-12 px-4 py-2.5 text-[10.5px] font-mono uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-surface-elevated)] border-b border-[var(--border-subtle)]">
          <div className="col-span-1">Status</div>
          <div className="col-span-5">Problem / Skill Drill</div>
          <div className="col-span-2">Pattern</div>
          <div className="col-span-2">Difficulty</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {filteredDrills.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            No skill drills match the active filters. Reset filters or add a new drill above.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredDrills.map((drill) => {
              const isExpanded = expandedId === drill.id;
              return (
                <div key={drill.id} className="transition-colors hover:bg-[var(--bg-surface-elevated)]/45">
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 px-4 py-3 text-xs">
                    {/* Status Button */}
                    <div className="sm:col-span-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(drill.id)}
                        title={`Status: ${drill.status} (click to cycle Todo -> Attempted -> Solved)`}
                        aria-label={`Cycle status for ${drill.title}`}
                        className="p-1 rounded-full cursor-pointer transition-transform hover:scale-110"
                      >
                        {drill.status === 'solved' ? (
                          <CheckCircle2 size={17} className="text-emerald-500" />
                        ) : drill.status === 'attempted' ? (
                          <Clock size={17} className="text-amber-500" />
                        ) : (
                          <Circle size={17} className="text-[var(--text-muted)]" />
                        )}
                      </button>
                    </div>

                    {/* Title & Track */}
                    <div
                      onClick={() => setExpandedId(isExpanded ? null : drill.id)}
                      className="sm:col-span-5 min-w-0 cursor-pointer"
                    >
                      <div className="font-semibold text-[var(--text-primary)] truncate">
                        {drill.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {drill.track} · ~{drill.estMinutes}m
                      </div>
                    </div>

                    {/* Pattern */}
                    <div className="sm:col-span-2">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                        {drill.pattern}
                      </span>
                    </div>

                    {/* Difficulty */}
                    <div className="sm:col-span-2">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${DIFFICULTY_STYLES[drill.difficulty].badge}`}>
                        {drill.difficulty}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="sm:col-span-2 flex items-center sm:justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleQueuePracticeTask(drill)}
                        className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent-ink)] hover:bg-[var(--accent-bg)] cursor-pointer"
                        title="Send drill to Today's Do First Matrix"
                        aria-label={`Queue ${drill.title}`}
                      >
                        <Play size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : drill.id)}
                        className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                        title="Toggle Approach Notes"
                        aria-label={`Toggle notes for ${drill.title}`}
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDrill(drill.id)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                        title="Delete drill"
                        aria-label={`Delete ${drill.title}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Approach & Key Insights Editor */}
                  {isExpanded && (
                    <div className="px-4 pb-3.5 pt-1 bg-[var(--bg-surface-elevated)]/65 border-t border-[var(--border-subtle)] space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                        <span className="font-semibold">Solution Approach, Complexity &amp; Key Insights</span>
                        <div className="flex items-center gap-1.5">
                          {(['todo', 'attempted', 'solved'] as SkillStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleToggleStatus(drill.id, st)}
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold capitalize cursor-pointer border ${
                                drill.status === st
                                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent'
                                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        value={drill.notes || ''}
                        onChange={(e) => handleUpdateNotes(drill.id, e.target.value)}
                        rows={3}
                        placeholder="Record approach, time/space complexity O(...), edge cases, or mistakes to avoid..."
                        className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-primary)]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
