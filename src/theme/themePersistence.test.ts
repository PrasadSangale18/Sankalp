import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  LEGACY_THEME_STORAGE_KEYS,
  normalizeThemeMode,
  SANKALP_THEME_STORAGE_KEY,
} from '../types/theme';
import {
  applyThemeToDocument,
  classesForTheme,
  getStoredTheme,
  persistTheme,
  prepaintBackgroundForTheme,
} from './themePersistence';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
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

function createMockRoot(initialClasses: string[] = []) {
  const classSet = new Set<string>(initialClasses);
  const attributes = new Map<string, string>();
  const styleProps = new Map<string, string>();
  const style = {
    backgroundColor: '',
    setProperty(name: string, value: string) {
      styleProps.set(name, value);
    },
    getPropertyValue(name: string) {
      return styleProps.get(name) ?? '';
    },
  };
  return {
    classList: {
      add(...tokens: string[]) {
        tokens.forEach((t) => classSet.add(t));
      },
      remove(...tokens: string[]) {
        tokens.forEach((t) => classSet.delete(t));
      },
      contains(token: string) {
        return classSet.has(token);
      },
      values() {
        return Array.from(classSet);
      },
    },
    style,
    setAttribute(name: string, value: string) {
      attributes.set(name, value);
    },
    getAttribute(name: string) {
      return attributes.get(name) ?? null;
    },
    hasAttribute(name: string) {
      return attributes.has(name);
    },
  };
}

describe('theme persistence helpers', () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalLocalStorage = globalThis.localStorage;
  const originalSessionStorage = globalThis.sessionStorage;

  let localMock: Storage;
  let sessionMock: Storage;
  let rootMock: ReturnType<typeof createMockRoot>;
  let metaThemeAttr: string | null;

  beforeEach(() => {
    localMock = createMemoryStorage();
    sessionMock = createMemoryStorage();
    rootMock = createMockRoot(['custom-shell-marker']);
    metaThemeAttr = null;

    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: localMock, configurable: true });
    Object.defineProperty(globalThis, 'sessionStorage', { value: sessionMock, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: {
        documentElement: rootMock,
        querySelector(selector: string) {
          if (selector === 'meta[name="theme-color"]') {
            return {
              setAttribute(_name: string, value: string) {
                metaThemeAttr = value;
              },
            };
          }
          return null;
        },
      },
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
    Object.defineProperty(globalThis, 'document', { value: originalDocument, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: originalLocalStorage, configurable: true });
    Object.defineProperty(globalThis, 'sessionStorage', { value: originalSessionStorage, configurable: true });
  });

  it('normalizes supported and historic values', () => {
    expect(normalizeThemeMode('green-dark')).toBe('green-dark');
    expect(normalizeThemeMode('full-dark')).toBe('full-dark');
    expect(normalizeThemeMode('oled-dark')).toBe('full-dark');
    expect(normalizeThemeMode('light')).toBe('light');
    expect(normalizeThemeMode('unexpected')).toBe('green-dark');
    expect(normalizeThemeMode(null)).toBe('green-dark');
  });

  it('maps every mode to one mode class and one theme class', () => {
    expect(classesForTheme('green-dark')).toEqual(['dark', 'theme-green-dark']);
    expect(classesForTheme('full-dark')).toEqual(['dark', 'theme-full-dark']);
    expect(classesForTheme('light')).toEqual(['light', 'theme-light']);
  });

  it('uses the correct pre-paint background for each mode', () => {
    expect(prepaintBackgroundForTheme('green-dark')).toBe('#101510');
    expect(prepaintBackgroundForTheme('full-dark')).toBe('#191919');
    expect(prepaintBackgroundForTheme('light')).toBe('#F8FAFC');
  });

  it('defaults to green-dark when storage is empty', () => {
    expect(getStoredTheme()).toBe('green-dark');
    expect(localMock.getItem(SANKALP_THEME_STORAGE_KEY)).toBeNull();
  });

  it('gives canonical key precedence over all legacy keys', () => {
    localMock.setItem(SANKALP_THEME_STORAGE_KEY, 'light');
    sessionMock.setItem('lifeos_user_theme', 'full-dark');
    localMock.setItem('lifeos_theme_mode', 'green-dark');
    localMock.setItem('lifeos_theme', 'oled-dark');

    expect(getStoredTheme()).toBe('light');
  });

  it('migrates legacy keys read-only by precedence without rewriting any key', () => {
    localMock.setItem('lifeos_theme', 'oled-dark');
    expect(getStoredTheme()).toBe('full-dark');

    localMock.setItem('lifeos_theme_mode', 'light');
    expect(getStoredTheme()).toBe('light');

    sessionMock.setItem('lifeos_user_theme', 'green-dark');
    expect(getStoredTheme()).toBe('green-dark');

    // Reading legacy keys must not write canonical key or mutate legacy keys
    expect(localMock.getItem(SANKALP_THEME_STORAGE_KEY)).toBeNull();
    expect(localMock.getItem('lifeos_theme')).toBe('oled-dark');
  });

  it('persistTheme writes only the canonical key and never legacy keys', () => {
    persistTheme('light');
    expect(localMock.getItem(SANKALP_THEME_STORAGE_KEY)).toBe('light');
    for (const key of LEGACY_THEME_STORAGE_KEYS) {
      expect(localMock.getItem(key)).toBeNull();
      expect(sessionMock.getItem(key)).toBeNull();
    }
  });

  it('enforces single root theme class invariant and never sets data-theme', () => {
    for (const mode of ['light', 'full-dark', 'green-dark', 'light'] as const) {
      applyThemeToDocument(mode);
      const classes = rootMock.classList.values();
      const themeClasses = classes.filter((c) => c.startsWith('theme-'));
      const modeClasses = classes.filter((c) => c === 'dark' || c === 'light');

      expect(themeClasses).toHaveLength(1);
      expect(modeClasses).toHaveLength(1);
      expect(classes).toContain('custom-shell-marker');
      expect(rootMock.hasAttribute('data-theme')).toBe(false);
      expect(rootMock.style.backgroundColor).toBe(prepaintBackgroundForTheme(mode));
      expect(metaThemeAttr).toBe(prepaintBackgroundForTheme(mode));
    }
  });
});
