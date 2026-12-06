import React, { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X, BookMarked, Plus, FileText } from 'lucide-react';
import type { Item } from '../../types';

interface JournalCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: Item[];
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onSelectNote: (noteId: string) => void;
  onCreateJournalForDate: (dateStr: string) => void;
}

const toLocalYMD = (ms: number): string => {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const JournalCalendarModal: React.FC<JournalCalendarModalProps> = ({
  isOpen,
  onClose,
  notes,
  selectedDate,
  onSelectDate,
  onSelectNote,
  onCreateJournalForDate,
}) => {
  const [todayStr] = useState(() => toLocalYMD(Date.now()));
  const [viewMonth, setViewMonth] = useState(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return new Date(y || new Date().getFullYear(), (m ? m - 1 : new Date().getMonth()), 1);
  });

  const entriesByDate = useMemo(() => {
    const map = new Map<string, Item[]>();
    notes.forEach((note) => {
      if (note.deletedAt) return;
      const dates = new Set<string>();
      if (note.createdAt) dates.add(toLocalYMD(note.createdAt));
      if (note.updatedAt) dates.add(toLocalYMD(note.updatedAt));
      const titleMatch = note.title.match(/\b(\d{4}-\d{2}-\d{2})\b/);
      if (titleMatch) dates.add(titleMatch[1]);
      if (note.body) {
        const bodyMatches = note.body.match(/\b\d{4}-\d{2}-\d{2}\b/g);
        bodyMatches?.forEach((d) => dates.add(d));
      }
      dates.forEach((d) => {
        const arr = map.get(d) || [];
        if (!arr.some((x) => x.id === note.id)) arr.push(note);
        map.set(d, arr);
      });
    });
    return map;
  }, [notes]);

  if (!isOpen) return null;

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const selectedEntries = entriesByDate.get(selectedDate) || [];

  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthLabel = viewMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xl overflow-hidden flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Calendar Grid */}
        <div className="p-5 flex-1 border-b md:border-b-0 md:border-r border-[var(--border-subtle)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--accent-primary)]" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Journal Calendar</h3>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMonth(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-[var(--text-primary)] min-w-[115px] text-center">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => setViewMonth(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="text-[10px] font-semibold uppercase text-[var(--text-tertiary)] py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-9" />;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasEntries = (entriesByDate.get(dateStr)?.length || 0) > 0;
              const isSelected = selectedDate === dateStr;
              const isToday = todayStr === dateStr;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => onSelectDate(dateStr)}
                  className={`h-9 rounded-lg text-xs font-medium relative flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-white font-bold shadow-sm'
                      : isToday
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-primary)] border border-[var(--accent-border)] font-semibold'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <span>{day}</span>
                  {hasEntries && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                        isSelected ? 'bg-white' : 'bg-emerald-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Date-Wise Entries */}
        <div className="p-5 w-full md:w-72 bg-[var(--bg-surface-elevated)] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">
                  Selected Date
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)]">{selectedDate}</div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] cursor-pointer"
                aria-label="Close calendar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {selectedEntries.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-[var(--border-default)] text-center text-xs text-[var(--text-tertiary)]">
                  No journal entries or notes recorded on {selectedDate}.
                </div>
              ) : (
                selectedEntries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      onSelectNote(entry.id);
                      onClose();
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-all cursor-pointer space-y-1"
                  >
                    <div className="flex items-center gap-1.5">
                      {entry.type === 'journal' ? (
                        <BookMarked className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {entry.title || 'Untitled Note'}
                      </span>
                    </div>
                    {entry.body && (
                      <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {entry.body}
                      </p>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onCreateJournalForDate(selectedDate);
              onClose();
            }}
            className="w-full py-2 px-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open / Add Journal for {selectedDate}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
