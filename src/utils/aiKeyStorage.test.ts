import { describe, it, expect, beforeEach } from 'vitest';
import { getSessionAiKey, setSessionAiKey, clearSessionAiKey } from './aiKeyStorage';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(idx: number) {
      return Array.from(store.keys())[idx] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, val: string) {
      store.set(key, String(val));
    },
  };
}

describe('aiKeyStorage', () => {
  beforeEach(() => {
    const mockWin: any = {
      localStorage: createMemoryStorage(),
      sessionStorage: createMemoryStorage(),
    };
    (globalThis as any).window = mockWin;
  });

  it('stores keys in sessionStorage and never persists them in localStorage', () => {
    setSessionAiKey('  AIzaTestKey123  ');
    expect(window.sessionStorage.getItem('lifeos_user_ai_key')).toBe('AIzaTestKey123');
    expect(window.localStorage.getItem('lifeos_user_ai_key')).toBeNull();
    expect(getSessionAiKey()).toBe('AIzaTestKey123');
  });

  it('migrates and scrubs legacy persistent localStorage keys', () => {
    window.localStorage.setItem('lifeos_user_ai_key', 'sk-legacy-key');
    expect(getSessionAiKey()).toBe('sk-legacy-key');
    expect(window.localStorage.getItem('lifeos_user_ai_key')).toBeNull();
    expect(window.sessionStorage.getItem('lifeos_user_ai_key')).toBe('sk-legacy-key');

    clearSessionAiKey();
    expect(getSessionAiKey()).toBe('');
    expect(window.sessionStorage.getItem('lifeos_user_ai_key')).toBeNull();
  });
});
