/**
 * Ephemeral Session Storage helper for user-supplied BYO AI API keys.
 * Avoids writing long-lived credentials into persistent disk localStorage
 * and automatically migrates/scrubs any legacy persistent key entry.
 */

const AI_KEY_STORAGE = 'lifeos_user_ai_key';

export function getSessionAiKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    const sessionVal = window.sessionStorage?.getItem(AI_KEY_STORAGE);
    if (sessionVal) return sessionVal;

    // Migrate & remove any legacy persistent localStorage entry
    const legacyVal = window.localStorage?.getItem(AI_KEY_STORAGE);
    if (legacyVal) {
      window.sessionStorage?.setItem(AI_KEY_STORAGE, legacyVal);
      window.localStorage?.removeItem(AI_KEY_STORAGE);
      return legacyVal;
    }
  } catch {
    // Ignore storage quota/security exceptions in locked-down browsers
  }
  return '';
}

export function setSessionAiKey(rawKey: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = rawKey.trim();
  try {
    if (trimmed) {
      window.sessionStorage?.setItem(AI_KEY_STORAGE, trimmed);
    } else {
      window.sessionStorage?.removeItem(AI_KEY_STORAGE);
    }
    window.localStorage?.removeItem(AI_KEY_STORAGE);
  } catch {
    // Ignore storage quota/security exceptions
  }
}

export function clearSessionAiKey(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage?.removeItem(AI_KEY_STORAGE);
    window.localStorage?.removeItem(AI_KEY_STORAGE);
  } catch {
    // Ignore storage errors
  }
}
