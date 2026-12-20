import { describe, expect, it } from 'vitest';
import {
  buildSankalpBackup,
  getBackupFilename,
  parseSankalpBackup,
  restoreSankalpBackup,
} from './backup';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('sankalp_* localStorage JSON backup & restore', () => {
  it('exports only sankalp_* keys and round-trips identically after wipe', () => {
    const source = createMemoryStorage({
      sankalp_theme_mode_v1: 'light',
      sankalp_util_todos_v2: JSON.stringify([{ id: '1', text: 'Ship tests' }]),
      unrelated_key: 'ignore-me',
    });

    const backup = buildSankalpBackup(source, new Date('2026-12-01T10:00:00Z'));
    expect(backup.version).toBe(1);
    expect(backup.data).toEqual({
      sankalp_theme_mode_v1: 'light',
      sankalp_util_todos_v2: JSON.stringify([{ id: '1', text: 'Ship tests' }]),
    });
    expect(getBackupFilename(new Date('2026-12-01T10:00:00Z'))).toBe('sankalp-backup-2026-12-01.json');

    const serialized = JSON.stringify(backup);
    const parsed = parseSankalpBackup(serialized);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.keyCount).toBe(2);

    const target = createMemoryStorage();
    const res = restoreSankalpBackup(parsed.backup, 'replace', target);
    expect(res.restoredCount).toBe(2);
    expect(target.getItem('sankalp_theme_mode_v1')).toBe('light');
    expect(target.getItem('sankalp_util_todos_v2')).toBe(source.getItem('sankalp_util_todos_v2'));
    expect(target.getItem('unrelated_key')).toBeNull();
  });

  it('supports merge vs replace without touching unrelated keys', () => {
    const target = createMemoryStorage({
      sankalp_existing: 'keep-on-merge',
      sankalp_theme_mode_v1: 'green-dark',
      other_app_key: 'stay',
    });

    const parsed = parseSankalpBackup(
      JSON.stringify({
        version: 1,
        exportedAt: '2026-12-01T10:00:00.000Z',
        data: { sankalp_theme_mode_v1: 'full-dark' },
      }),
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    restoreSankalpBackup(parsed.backup, 'merge', target);
    expect(target.getItem('sankalp_existing')).toBe('keep-on-merge');
    expect(target.getItem('sankalp_theme_mode_v1')).toBe('full-dark');
    expect(target.getItem('other_app_key')).toBe('stay');

    restoreSankalpBackup(parsed.backup, 'replace', target);
    expect(target.getItem('sankalp_existing')).toBeNull();
    expect(target.getItem('sankalp_theme_mode_v1')).toBe('full-dark');
    expect(target.getItem('other_app_key')).toBe('stay');
  });

  it('rejects malformed or invalid backup payloads cleanly', () => {
    expect(parseSankalpBackup('')).toEqual({ ok: false, error: 'Backup file is empty.' });
    expect(parseSankalpBackup('{bad json').ok).toBe(false);
    expect(parseSankalpBackup('[]').ok).toBe(false);
    expect(parseSankalpBackup(JSON.stringify({ version: 99, exportedAt: '2026-01-01', data: {} })).ok).toBe(false);
    expect(parseSankalpBackup(JSON.stringify({ version: 1, exportedAt: 'not-a-date', data: {} })).ok).toBe(false);
    expect(
      parseSankalpBackup(
        JSON.stringify({
          version: 1,
          exportedAt: '2026-12-01T00:00:00.000Z',
          data: { bad_prefix: '123' },
        }),
      ).ok,
    ).toBe(false);
  });
});

describe('Backup allowlist and credential exclusion (I-14)', () => {
  it('includes lifeos_canvas_boards_v3 and promptwise_* while excluding credentials and reminder keys', async () => {
    const { collectSankalpLocalStorage } = await import('./backup');
    const mockStorage = {
      length: 5,
      key: (i: number) => [
        'sankalp_cashflow_v1',
        'lifeos_canvas_boards_v3',
        'promptwise_favorites',
        'lifeos_user_ai_key',
        'sankalp_last_backup_at',
      ][i] ?? null,
      getItem: (k: string) => `val_${k}`,
    } as unknown as Storage;

    const collected = collectSankalpLocalStorage(mockStorage);
    expect(Object.keys(collected)).toEqual([
      'lifeos_canvas_boards_v3',
      'promptwise_favorites',
      'sankalp_cashflow_v1',
    ]);
  });
});
