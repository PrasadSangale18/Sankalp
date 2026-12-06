import {
  LEGACY_THEME_STORAGE_KEYS,
  normalizeThemeMode,
  SANKALP_THEME_STORAGE_KEY,
  type ThemeMode,
} from '../types/theme';

const THEME_ROOT_CLASSES = ['dark', 'light', 'theme-green-dark', 'theme-full-dark', 'theme-light'];

export function classesForTheme(mode: ThemeMode): readonly string[] {
  if (mode === 'light') return ['light', 'theme-light'];
  if (mode === 'full-dark') return ['dark', 'theme-full-dark'];
  return ['dark', 'theme-green-dark'];
}

export function prepaintBackgroundForTheme(mode: ThemeMode): string {
  if (mode === 'light') return '#F8FAFC';
  if (mode === 'full-dark') return '#191919';
  return '#101510';
}

export function prepaintForegroundForTheme(mode: ThemeMode): string {
  if (mode === 'light') return '#0F172A';
  if (mode === 'full-dark') return '#ECECEC';
  return '#F1F5EF';
}

export function prepaintAccentForTheme(mode: ThemeMode): string {
  if (mode === 'light') return '#0F172A';
  if (mode === 'full-dark') return '#4EAA78';
  return '#2E7D5B';
}

/** Reads the canonical key first, then supports legacy keys without rewriting them. */
export function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'green-dark';

  try {
    const canonical = localStorage.getItem(SANKALP_THEME_STORAGE_KEY);
    if (canonical !== null) return normalizeThemeMode(canonical);

    for (const key of LEGACY_THEME_STORAGE_KEYS) {
      const legacy = sessionStorage.getItem(key) ?? localStorage.getItem(key);
      if (legacy !== null) return normalizeThemeMode(legacy);
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[Sankalp Theme] Unable to read saved theme; using Green Dark.', error);
    }
  }

  return 'green-dark';
}

/** Applies only Sankalp-owned root classes, preserving unrelated document classes. */
export function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const bg = prepaintBackgroundForTheme(mode);
  root.classList.remove(...THEME_ROOT_CLASSES);
  root.classList.add(...classesForTheme(mode));
  root.style.backgroundColor = bg;
  root.style.setProperty('--sankalp-prepaint-background', bg);
  root.style.setProperty('--sankalp-prepaint-foreground', prepaintForegroundForTheme(mode));
  root.style.setProperty('--sankalp-prepaint-accent', prepaintAccentForTheme(mode));

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', bg);
  }
}

/** Persists only the canonical key; legacy values remain read-only migration inputs. */
export function persistTheme(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(SANKALP_THEME_STORAGE_KEY, mode);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[Sankalp Theme] Theme changed for this session but could not be saved.', error);
    }
  }
}
