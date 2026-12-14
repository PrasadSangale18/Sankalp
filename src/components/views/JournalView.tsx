import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Sparkles, 
  Copy, 
  Check, 
  Edit3, 
  Trash2, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  Flame, 
  Brain, 
  Heart, 
  Star, 
  TrendingUp
} from 'lucide-react';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import { soundEngine } from '../../utils/soundEngine';
import { hapticSuccess, hapticTap } from '../../utils/haptics';
import type { Item, PillarId } from '../../types';
import { PILLARS } from '../../theme/tokens';

const PILLAR_ICONS: Record<string, any> = {
  physical: Flame,
  mental: Brain,
  relational: Heart,
  spiritual: Star,
  financial: TrendingUp,
};

interface JournalViewProps {
  onEditTask: (item: Item) => void;
  onOpenEveningChronicle: () => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  onEditTask: _onEditTask,
  onOpenEveningChronicle,
}) => {
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);
  const updateItem = useStore(state => state.updateItem);
  const trashItem = useStore(state => state.trashItem);
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPillar, setFilterPillar] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedEntries, setExpandedEntries] = useState<Record<string, boolean>>({});
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editPillar, setEditPillar] = useState<PillarId>('mental');
  const [isQuickReflectOpen, setIsQuickReflectOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickBody, setQuickBody] = useState('');
  const [quickPillar, setQuickPillar] = useState<PillarId>('mental');

  // Filter all non-deleted journal items
  const journalEntries = useMemo(() => {
    return items
      .filter(i => !i.deletedAt && !i.isArchived && i.type === 'journal')
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [items]);

  const [referenceTime] = useState(() => Date.now());

  const filteredEntries = useMemo(() => {
    const startOfToday = new Date(referenceTime);
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();
    const weekAgoMs = todayMs - 6 * 24 * 60 * 60 * 1000;
    const monthStartMs = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1).getTime();

    return journalEntries.filter(entry => {
      if (filterPillar !== 'all' && entry.pillar !== filterPillar) return false;
      const entryTs = entry.createdAt || entry.updatedAt || 0;
      if (dateFilter === 'today' && entryTs < todayMs) return false;
      if (dateFilter === 'week' && entryTs < weekAgoMs) return false;
      if (dateFilter === 'month' && entryTs < monthStartMs) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = entry.title?.toLowerCase().includes(q);
        const inBody = entry.body?.toLowerCase().includes(q);
        const inTags = entry.tags?.some(t => t.toLowerCase().includes(q));
        if (!inTitle && !inBody && !inTags) return false;
      }
      return true;
    });
  }, [journalEntries, filterPillar, dateFilter, searchQuery, referenceTime]);

  const startEditingEntry = (entry: Item) => {
    setEditingEntryId(entry.id);
    setEditTitle(entry.title || '');
    setEditBody(entry.body || '');
    setEditPillar(entry.pillar || 'mental');
    setExpandedEntries(prev => ({ ...prev, [entry.id]: true }));
  };

  const handleSaveEntryEdit = async (entryId: string) => {
    if (!editTitle.trim() && !editBody.trim()) return;
    await updateItem(entryId, {
      title: editTitle.trim() || 'Daily Reflection',
      body: editBody.trim(),
      pillar: editPillar,
      updatedAt: Date.now(),
    });
    setEditingEntryId(null);
    soundEngine.playClick('sharp');
    hapticSuccess();
  };

  const toggleExpand = (id: string) => {
    setExpandedEntries(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (entry: Item) => {
    const textToCopy = `${entry.title}\n\n${entry.body || ''}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(entry.id);
    soundEngine.playClick();
    hapticTap();
    addToast('Reflection Copied', 'Journal entry copied to clipboard.', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (entry: Item) => {
    await trashItem(entry.id);
    soundEngine.playClick();
    addToast('Entry Moved to Trash', `"${entry.title}" moved to trash.`, 'info');
  };

  const handleSaveQuickReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() && !quickBody.trim()) return;

    const todayStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    await addItem({
      title: quickTitle.trim() || `Daily Reflection — ${todayStr}`,
      body: quickBody.trim(),
      type: 'journal',
      pillar: quickPillar,
      tags: ['reflection', 'daily-journal']
    });

    setQuickTitle('');
    setQuickBody('');
    setIsQuickReflectOpen(false);
    soundEngine.playLevelUp();
    hapticSuccess();
    addToast('Reflection Saved! 🌟 +75 XP', 'Entry recorded in your sovereign Life Journal.', 'success');
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-5 py-2">
      {/* Header Bar */}
      <div 
        className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border"
        style={{
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-default)'
        }}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0 shadow-xs">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="text-xl font-black text-[var(--text-primary)] tracking-tight">
              Daily Journal & Reflections
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Autonomous debriefs, evening chronicles, and mindful energy calibrations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setIsQuickReflectOpen(prev => !prev)}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Plus size={13} />
            <span>Quick Note</span>
          </button>

          <button
            type="button"
            onClick={onOpenEveningChronicle}
            className="px-3.5 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles size={13} />
            <span>Evening Chronicle</span>
          </button>
        </div>
      </div>

      {/* Quick Reflection Inline Drawer */}
      {isQuickReflectOpen && (
        <form
          onSubmit={handleSaveQuickReflection}
          className="p-5 rounded-2xl border space-y-3 shadow-md animate-in fade-in duration-150"
          style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--accent-border)'
          }}
        >
          <div className="flex items-center justify-between pb-1 border-b border-[var(--border-subtle)]">
            <span className="text-xs font-bold text-[var(--accent-ink)] flex items-center gap-1.5">
              <Sparkles size={12} />
              <span>Capture Daily Reflection</span>
            </span>
            <button
              type="button"
              onClick={() => setIsQuickReflectOpen(false)}
              className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
          </div>

          <input
            type="text"
            placeholder="Reflection Headline (e.g., Breakthrough on Architecture Design)..."
            value={quickTitle}
            onChange={e => setQuickTitle(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
          />

          <textarea
            placeholder="What went well today? What resistance was encountered? What is the main lever for tomorrow?"
            rows={3}
            value={quickBody}
            onChange={e => setQuickBody(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] leading-relaxed resize-y"
          />

          <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">Dimension:</span>
              <select
                value={quickPillar}
                onChange={e => setQuickPillar(e.target.value as PillarId)}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-primary)] focus:outline-none"
              >
                {PILLARS.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              Save Reflection (+75 XP)
            </button>
          </div>
        </form>
      )}

      {/* Summary Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs">
          <span className="text-[10px] font-mono uppercase text-[var(--text-tertiary)] font-bold block">
            Total Entries
          </span>
          <span className="text-xl font-black font-mono mt-0.5 block text-[var(--text-primary)]">
            {journalEntries.length}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Reflections logged</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs">
          <span className="text-[10px] font-mono uppercase text-[var(--text-tertiary)] font-bold block">
            This Month
          </span>
          <span className="text-xl font-black font-mono mt-0.5 block text-purple-600 dark:text-purple-400">
            {journalEntries.filter(e => {
              const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
              return (e.createdAt || 0) >= startOfMonth;
            }).length}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Monthly archives</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs">
          <span className="text-[10px] font-mono uppercase text-[var(--text-tertiary)] font-bold block">
            Primary Pillar
          </span>
          <span className="text-sm font-bold capitalize mt-1.5 block text-[var(--accent-ink)] truncate">
            {(() => {
              if (journalEntries.length === 0) return 'Mental';
              const counts: Record<string, number> = {};
              journalEntries.forEach(e => {
                const p = e.pillar || 'mental';
                counts[p] = (counts[p] || 0) + 1;
              });
              return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Mental';
            })()}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Dominant focus</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs">
          <span className="text-[10px] font-mono uppercase text-[var(--text-tertiary)] font-bold block">
            Total Reflection XP
          </span>
          <span className="text-xl font-black font-mono mt-0.5 block text-emerald-600 dark:text-emerald-400">
            +{(journalEntries.length * 75).toLocaleString()}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">Wisdom XP earned</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div 
        className="glass-panel p-3 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border"
        style={{
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-default)'
        }}
      >
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
          <input
            type="text"
            placeholder="Search journal reflections, keywords, or insights..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none]">
          {(
            [
              { id: 'all', label: 'All Dates' },
              { id: 'today', label: 'Today' },
              { id: 'week', label: '7d' },
              { id: 'month', label: 'Month' },
            ] as const
          ).map(d => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDateFilter(d.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer border transition-colors ${
                dateFilter === d.id
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                  : 'bg-transparent text-[var(--text-tertiary)] border-transparent hover:text-[var(--text-primary)]'
              }`}
            >
              {d.label}
            </button>
          ))}
          <span className="w-px h-4 bg-[var(--border-subtle)] mx-0.5 shrink-0" />
          <button
            type="button"
            onClick={() => setFilterPillar('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              filterPillar === 'all'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Pillars
          </button>
          {PILLARS.map(p => {
            const Icon = PILLAR_ICONS[p.id] || Flame;
            const isSel = filterPillar === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setFilterPillar(p.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  background: isSel ? p.bg : 'transparent',
                  color: isSel ? p.color : 'var(--text-secondary)',
                  border: `1px solid ${isSel ? p.border : 'transparent'}`,
                }}
              >
                <Icon size={11} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Journal Entries Timeline */}
      <div className="flex flex-col gap-3.5">
        {filteredEntries.map(entry => {
          const isExpanded = expandedEntries[entry.id] ?? true;
          const pillarObj = PILLARS.find(p => p.id === entry.pillar);
          const dateStr = entry.createdAt 
            ? new Date(entry.createdAt).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })
            : 'Archived Reflection';

          return (
            <div
              key={entry.id}
              className="glass-panel p-5 rounded-2xl border flex flex-col gap-3 shadow-xs hover:border-[var(--border-strong)] transition-all"
              style={{
                background: 'var(--bg-surface)',
                borderColor: pillarObj ? pillarObj.border : 'var(--border-default)',
              }}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {pillarObj && (
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"
                        style={{ background: pillarObj.bg, color: pillarObj.color, border: `1px solid ${pillarObj.border}` }}
                      >
                        <span>{pillarObj.name}</span>
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-[var(--text-tertiary)] flex items-center gap-1">
                      <Calendar size={11} />
                      <span>{dateStr}</span>
                    </span>
                    {entry.tags && entry.tags.map(tag => (
                      <span key={tag} className="text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.2 rounded-md">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                    {entry.title}
                  </h3>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(entry)}
                    className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                    title="Copy Reflection"
                  >
                    {copiedId === entry.id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editingEntryId === entry.id
                        ? setEditingEntryId(null)
                        : startEditingEntry(entry)
                    }
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      editingEntryId === entry.id
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)]'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]'
                    }`}
                    title={editingEntryId === entry.id ? 'Cancel editing' : 'Edit reflection inline'}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry)}
                    className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Delete Entry"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExpand(entry.id)}
                    className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    title={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>

              {/* Inline Reflection Editor or Read Body */}
              {editingEntryId === entry.id ? (
                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2.5">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    placeholder="Reflection title..."
                    className="ui-input w-full h-9 text-sm font-semibold"
                  />
                  <textarea
                    rows={4}
                    value={editBody}
                    onChange={e => setEditBody(e.target.value)}
                    placeholder="Write your reflection..."
                    className="ui-input w-full py-2.5 text-xs leading-relaxed resize-y"
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <select
                      value={editPillar}
                      onChange={e => setEditPillar(e.target.value as PillarId)}
                      className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] outline-none"
                    >
                      {PILLARS.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingEntryId(null)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveEntryEdit(entry.id)}
                        className="sankalp-btn-primary px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        Save Reflection
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                isExpanded && entry.body && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed font-sans">
                    {entry.body}
                  </div>
                )
              )}
            </div>
          );
        })}

        {filteredEntries.length === 0 && (
          <div 
            className="glass-panel text-center p-12 rounded-2xl border flex flex-col items-center justify-center gap-3 text-[var(--text-tertiary)]"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-default)'
            }}
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shadow-xs">
              <BookOpen size={24} />
            </div>
            <div className="text-base font-bold text-[var(--text-primary)]">
              No Journal Reflections Found
            </div>
            <p className="text-xs max-w-md mx-auto leading-relaxed">
              Capture your daily wins, cognitive energy rhythms, and closing thoughts with the Evening Chronicle synthesis or a quick reflection note.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenEveningChronicle}
                className="sankalp-btn-primary px-4 py-2 rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                Launch Evening Chronicle
              </button>
              <button
                type="button"
                onClick={() => setIsQuickReflectOpen(true)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer"
              >
                + Write Freeform Entry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
