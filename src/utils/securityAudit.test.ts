import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  evaluatePasswordStrength,
  maskEmail,
  isValidEmailFormat,
  logSecurityEvent,
  getSecurityAuditLog,
  getSafeAuthRedirectUrl,
} from './securityAudit';

describe('Security Audit & Auth Utilities', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
    });
    vi.stubGlobal('window', {
      location: { origin: 'https://aisankalp.vercel.app' },
    });
  });

  it('rejects short and common weak passwords', () => {
    expect(evaluatePasswordStrength('abc').valid).toBe(false);
    expect(evaluatePasswordStrength('password123').valid).toBe(false);
    expect(evaluatePasswordStrength('12345678').valid).toBe(false);
  });

  it('accepts strong mixed passphrases', () => {
    const res = evaluatePasswordStrength('Sankalp#Focus2026');
    expect(res.valid).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(3);
  });

  it('masks email identifiers without leaking full local-part', () => {
    expect(maskEmail('prasad@gmail.com')).toBe('pr***@gmail.com');
    expect(maskEmail('a@b.com')).toBe('***');
  });

  it('validates email format properly', () => {
    expect(isValidEmailFormat('user@gmail.com')).toBe(true);
    expect(isValidEmailFormat('not-an-email')).toBe(false);
  });

  it('logs sanitized security events without storing passwords or tokens', () => {
    logSecurityEvent('login_failed', 'cloud_pkce', 'prasad@gmail.com');
    const log = getSecurityAuditLog();
    expect(log.length).toBe(1);
    expect(log[0].event).toBe('login_failed');
    expect(log[0].maskedIdentifier).toBe('pr***@gmail.com');
  });

  it('returns same-origin safe redirect URL', () => {
    const url = getSafeAuthRedirectUrl();
    expect(url.startsWith('https://aisankalp.vercel.app')).toBe(true);
  });
});
