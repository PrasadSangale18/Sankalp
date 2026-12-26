export const SANKALP_BACKUP_VERSION = 1;
export const SANKALP_KEY_PREFIX = 'sankalp_';

const EXPLICIT_BACKUP_KEYS = new Set<string>([
  'lifeos_canvas_boards_v3',
  'promptwise_favorites',
  'promptwise_custom_prompts',
]);

const EXCLUDED_BACKUP_KEYS = new Set<string>([
  'sankalp_last_backup_at',
  'sankalp_backup_reminder_dismissed_at',
  'sankalp_first_seen_at',
  'sankalp_last_backup',
  'lifeos_last_backup',
  'lifeos_user_ai_key',
  'lifeos_active_user',
  'lifeos_sync_private',
  'sankalp_db_migrated_v1',
  'sankalp_security_audit_v1',
  'sankalp_active_focus_timer_v1',
  'sankalp_util_running_timer',
]);

export function isBackupEligibleKey(key: string): boolean {
  if (EXCLUDED_BACKUP_KEYS.has(key)) return false;
  if (key.startsWith('sankalp_active_mindmap_note_')) return false;
  return key.startsWith(SANKALP_KEY_PREFIX) || EXPLICIT_BACKUP_KEYS.has(key);
}

export interface SankalpLocalBackup {
  version: number;
  exportedAt: string;
  data: Record<string, string>;
}

export type BackupParseResult =
  | { ok: true; backup: SankalpLocalBackup; keyCount: number }
  | { ok: false; error: string };

export function collectSankalpLocalStorage(
  storage: Storage = window.localStorage,
): Record<string, string> {
  const data: Record<string, string> = {};
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && isBackupEligibleKey(key)) {
      keys.push(key);
    }
  }
  keys.sort();
  for (const key of keys) {
    const val = storage.getItem(key);
    if (val !== null) {
      data[key] = val;
    }
  }
  return data;
}

export function buildSankalpBackup(
  storage: Storage = window.localStorage,
  now: Date = new Date(),
): SankalpLocalBackup {
  return {
    version: SANKALP_BACKUP_VERSION,
    exportedAt: now.toISOString(),
    data: collectSankalpLocalStorage(storage),
  };
}

export function getBackupFilename(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `sankalp-backup-${yyyy}-${mm}-${dd}.json`;
}

export function downloadSankalpBackup(
  storage: Storage = window.localStorage,
): SankalpLocalBackup {
  const backup = buildSankalpBackup(storage);
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = getBackupFilename();
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return backup;
}

export function parseSankalpBackup(rawJson: string): BackupParseResult {
  if (!rawJson || typeof rawJson !== 'string') {
    return { ok: false, error: 'Backup file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON file. Could not parse backup.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Malformed backup: root value must be a JSON object.' };
  }

  const record = parsed as Record<string, unknown>;
  if (record.version !== SANKALP_BACKUP_VERSION) {
    return {
      ok: false,
      error: `Unsupported backup version (${String(record.version)}). Expected version ${SANKALP_BACKUP_VERSION}.`,
    };
  }

  if (typeof record.exportedAt !== 'string' || Number.isNaN(Date.parse(record.exportedAt))) {
    return { ok: false, error: 'Malformed backup: missing or invalid exportedAt timestamp.' };
  }

  if (!record.data || typeof record.data !== 'object' || Array.isArray(record.data)) {
    return { ok: false, error: 'Malformed backup: missing data dictionary.' };
  }

  const cleanData: Record<string, string> = {};
  for (const [key, value] of Object.entries(record.data as Record<string, unknown>)) {
    if (!isBackupEligibleKey(key)) {
      return {
        ok: false,
        error: `Invalid key "${key}": key is not an eligible Sankalp backup key.`,
      };
    }
    if (typeof value !== 'string') {
      return {
        ok: false,
        error: `Invalid value for "${key}": expected string.`,
      };
    }
    cleanData[key] = value;
  }

  const keyCount = Object.keys(cleanData).length;
  return {
    ok: true,
    keyCount,
    backup: {
      version: SANKALP_BACKUP_VERSION,
      exportedAt: record.exportedAt,
      data: cleanData,
    },
  };
}

export function restoreSankalpBackup(
  backup: SankalpLocalBackup,
  mode: 'merge' | 'replace',
  storage: Storage = window.localStorage,
): { restoredCount: number } {
  if (mode === 'replace') {
    const existingKeys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && isBackupEligibleKey(key)) {
        existingKeys.push(key);
      }
    }
    for (const key of existingKeys) {
      storage.removeItem(key);
    }
  }

  const entries = Object.entries(backup.data);
  for (const [key, value] of entries) {
    if (isBackupEligibleKey(key)) {
      storage.setItem(key, value);
    }
  }

  return { restoredCount: entries.length };
}
