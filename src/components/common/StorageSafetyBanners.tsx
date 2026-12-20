import React, { useState, useEffect } from 'react';
import { AlertTriangle, Download, X } from 'lucide-react';
import { useStore } from '../../store';

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
const LAST_BACKUP_KEY = 'sankalp_last_backup_at';
const DISMISSED_AT_KEY = 'sankalp_backup_reminder_dismissed_at';
const FIRST_SEEN_AT_KEY = 'sankalp_first_seen_at';

export function markBackupCompleted(): void {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}

interface StorageSafetyBannersProps {
  onOpenBackup: () => void;
}

export const StorageSafetyBanners: React.FC<StorageSafetyBannersProps> = ({ onOpenBackup }) => {
  const storageError = useStore((s) => s.storageError);
  const clearStorageError = useStore((s) => s.clearStorageError);
  const itemsCount = useStore((s) => s.items.length);
  const [showBackupReminder, setShowBackupReminder] = useState(false);

  useEffect(() => {
    if (itemsCount === 0) return;
    try {
      const now = Date.now();
      const lastBackup = Number(localStorage.getItem(LAST_BACKUP_KEY) || 0);
      const dismissedAt = Number(localStorage.getItem(DISMISSED_AT_KEY) || 0);
      const firstSeenAt = Number(localStorage.getItem(FIRST_SEEN_AT_KEY) || 0);

      // Initialize first-seen baseline without falsely recording a completed backup
      if (!lastBackup && !dismissedAt && !firstSeenAt) {
        localStorage.setItem(FIRST_SEEN_AT_KEY, String(now));
        return;
      }

      const latestAck = Math.max(lastBackup, dismissedAt, firstSeenAt);
      if (now - latestAck >= FOURTEEN_DAYS_MS) {
        setShowBackupReminder(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [itemsCount]);

  const handleDismissReminder = () => {
    try {
      localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    setShowBackupReminder(false);
  };

  if (!storageError && !showBackupReminder) return null;

  return (
    <div className="px-3 sm:px-6 pt-2 space-y-2 z-20">
      {storageError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-[var(--text-primary)]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle size={15} className="text-amber-500 shrink-0" />
            <span className="font-medium truncate">{storageError}</span>
          </div>
          <button
            type="button"
            onClick={clearStorageError}
            className="p-1 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] cursor-pointer shrink-0"
            aria-label="Dismiss storage warning"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {showBackupReminder && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-secondary)]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Download size={14} className="text-[var(--accent-ink)] shrink-0" />
            <span className="truncate">
              It has been 14+ days since your last local backup. Export a JSON snapshot to keep your data safe.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                markBackupCompleted();
                setShowBackupReminder(false);
                onOpenBackup();
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold hover:opacity-95 cursor-pointer"
            >
              Backup Now
            </button>
            <button
              type="button"
              onClick={handleDismissReminder}
              className="p-1 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] cursor-pointer"
              aria-label="Remind me in 14 days"
              title="Remind me in 14 days"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
