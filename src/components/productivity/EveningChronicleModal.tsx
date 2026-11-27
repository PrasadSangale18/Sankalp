import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  X, 
  Sparkles, 
  CheckCircle2, 
  Flame, 
  Copy, 
  Check, 
  Send,
  Zap,
  Layers
} from 'lucide-react';
import type { PillarId } from '../../types';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import { soundEngine } from '../../utils/soundEngine';

interface EveningChronicleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EveningChronicleModal: React.FC<EveningChronicleModalProps> = ({
  isOpen,
  onClose
}) => {
  const { items, addItem } = useStore();
  const { addToast } = useToast();
  const [today] = useState(() => new Date());

  const todayStr = useMemo(() => today.toISOString().split('T')[0], [today]);
  const todayFormatted = useMemo(() => {
    return today.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }, [today]);

  const startOfTodayMs = useMemo(() => {
    const d = new Date(today);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, [today]);

  // Today's Pulse
  const todayPulse = useMemo(() => {
    return items.find(i => 
      i.type === 'journal' && 
      !i.deletedAt && 
      i.title === `Pulse-${todayStr}`
    );
  }, [items, todayStr]);

  // Tasks completed today
  const completedToday = useMemo(() => {
    return items.filter(i => 
      (i.type === 'task' || !i.type) && 
      !i.deletedAt && 
      i.status === 'done' && 
      (i.updatedAt || 0) >= startOfTodayMs
    );
  }, [items, startOfTodayMs]);

  // Habits completed today
  const habitsDoneToday = useMemo(() => {
    return items.filter(i => 
      i.habitAnchor !== undefined && 
      !i.deletedAt && 
      i.habitHistory && 
      i.habitHistory[todayStr] === true
    );
  }, [items, todayStr]);

  // Parked thoughts / distractions saved today
  const parkedThoughts = useMemo(() => {
    return items.filter(i => 
      !i.deletedAt && 
      (i.createdAt || 0) >= startOfTodayMs && 
      (i.body && i.body.includes('Captured during deep work session'))
    );
  }, [items, startOfTodayMs]);

  // Dimensional breakdown
  const pillarBreakdown = useMemo(() => {
    const counts: Record<PillarId, number> = {
      physical: 0,
      mental: 0,
      financial: 0,
      relational: 0,
      spiritual: 0
    };
    completedToday.forEach(t => {
      const p = (t.pillar as PillarId) || 'mental';
      counts[p] = (counts[p] || 0) + 1;
    });
    habitsDoneToday.forEach(h => {
      const p = (h.pillar as PillarId) || 'mental';
      counts[p] = (counts[p] || 0) + 1;
    });
    return counts;
  }, [completedToday, habitsDoneToday]);

  // Top dominant dimension
  const dominantPillar = useMemo<PillarId>(() => {
    let topPillar: PillarId = 'mental';
    let max = -1;
    for (const [p, val] of Object.entries(pillarBreakdown) as [PillarId, number][]) {
      if (val > max) {
        max = val;
        topPillar = p;
      }
    }
    return topPillar;
  }, [pillarBreakdown]);

  // Generate deterministic synthesis narrative
  const synthesizedNarrative = useMemo(() => {
    const energyLevel = todayPulse?.energyRating || 3;
    const mood = todayPulse?.moodSentiment || 'good';
    const taskCount = completedToday.length;
    const habitCount = habitsDoneToday.length;
    const parkedCount = parkedThoughts.length;

    const energyWord = energyLevel >= 4 ? 'high cognitive energy' : energyLevel <= 2 ? 'calibrated gentle pace' : 'steady sustained focus';
    
    let lead = `Today (${todayFormatted}) was characterized by a ${energyWord} (rating ${energyLevel}/5, mood: ${mood}). Across all workspaces, you brought ${taskCount} tasks to the finish line and reinforced ${habitCount} core behavioral habit anchors.`;
    
    let pillarNarrative = `Your primary operational velocity was centered in the **${dominantPillar.toUpperCase()}** dimension, which accounted for the largest share of shipped work.`;
    if (completedToday.length > 0) {
      const highlights = completedToday.slice(0, 3).map(t => `"${t.title}"`).join(', ');
      pillarNarrative += ` Key shipped milestones included: ${highlights}.`;
    }

    let focusNarrative = '';
    if (parkedCount > 0) {
      focusNarrative = `During your deep focus sessions, you successfully protected your attention by parking ${parkedCount} wandering thoughts into the inbox instead of succumbing to context-switching.`;
    } else {
      focusNarrative = `Focus hygiene was clean throughout the day with minimal distraction leakage into your active sprint blocks.`;
    }

    const reflectionQuestion = dominantPillar === 'financial' 
      ? `Tomorrow's Focus Lever: What is the single most important financial or strategic deliverable that will move the needle?`
      : dominantPillar === 'physical'
      ? `Tomorrow's Focus Lever: How will you pair physical vitality with your highest-priority creative sprint?`
      : dominantPillar === 'relational'
      ? `Tomorrow's Focus Lever: Who is one person you can connect with or support tomorrow?`
      : `Tomorrow's Focus Lever: What is the first 2-minute micro-action you will execute upon sitting at your desk?`;

    return `${lead}\n\n${pillarNarrative}\n\n${focusNarrative}\n\n> **Evening Reflection**: ${reflectionQuestion}`;
  }, [todayFormatted, todayPulse, completedToday, habitsDoneToday, parkedThoughts, dominantPillar]);

  const [chronicleText, setChronicleText] = useState(synthesizedNarrative);
  const [copied, setCopied] = useState(false);
  const [savedToJournal, setSavedToJournal] = useState(false);

  // Sync state if synthesized narrative updates
  const [prevNarrative, setPrevNarrative] = useState(synthesizedNarrative);
  if (synthesizedNarrative !== prevNarrative) {
    setPrevNarrative(synthesizedNarrative);
    setChronicleText(synthesizedNarrative);
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(chronicleText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToJournal = async () => {
    await addItem({
      title: `Daily Chronicle — ${todayFormatted}`,
      type: 'journal',
      pillar: dominantPillar,
      body: chronicleText,
      tags: ['reflection', 'chronicle', 'daily-review'],
      isPriority: false
    });
    setSavedToJournal(true);
    soundEngine.playLevelUp();
    addToast('Daily Chronicle Saved! 🌟', '+75 XP • Reflection added to your Life Journal', 'success');
    setTimeout(() => {
      setSavedToJournal(false);
      onClose();
    }, 1800);
  };

  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <div 
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl relative overflow-hidden flex flex-col gap-5 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto text-[var(--text-primary)] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Mobile Grabber Handle */}
        <div className="w-12 h-1.5 rounded-full bg-[var(--border-default)] mx-auto mt-2.5 -mb-2 shrink-0 sm:hidden" />

        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 left-1/4 w-80 h-32 bg-[var(--accent-primary)]/10 blur-3xl pointer-events-none rounded-full" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)] relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] flex items-center justify-center shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-wide flex items-center gap-2">
                <span>Autonomous Daily Chronicle</span>
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] border border-[var(--border-subtle)]">
                  Evening Synthesis
                </span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Auto-compiled debrief of your tasks, habits, energy curves, and cognitive focus
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Telemetry Snapshot Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 relative z-10">
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase">Tasks Shipped</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {completedToday.length}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase">Habits Maintained</span>
            <span className="text-base font-bold text-[var(--accent-ink)] font-mono flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> {habitsDoneToday.length}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase">Energy Rating</span>
            <span className="text-base font-bold text-sky-600 dark:text-sky-400 font-mono flex items-center gap-1.5">
              <Zap className="w-4 h-4" /> {todayPulse?.energyRating || 3}/5
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex flex-col gap-1">
            <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase">Top Dimension</span>
            <span className="text-xs font-bold text-[var(--accent-ink)] uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> {dominantPillar}
            </span>
          </div>
        </div>

        {/* Narrative Textarea / Editor */}
        <div className="flex flex-col gap-2 relative z-10">
          <label className="text-xs font-mono text-[var(--text-secondary)] flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-ink)]" /> Synthesized Chronicle
            </span>
            <span className="text-[11px] text-[var(--text-tertiary)]">You can edit or annotate before saving</span>
          </label>
          <textarea
            value={chronicleText}
            onChange={e => setChronicleText(e.target.value)}
            rows={8}
            className="w-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] focus:border-[var(--accent-primary)] rounded-2xl p-4 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed outline-none resize-none font-sans transition-all"
            placeholder="Synthesizing daily chronicle..."
          />
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-default)] relative z-10">
          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Text'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleSaveToJournal}
              disabled={savedToJournal}
              className="px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-95 font-semibold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              {savedToJournal ? <Check className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
              <span>{savedToJournal ? 'Saved! +75 XP' : 'Commit to Life Journal (+75 XP)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
