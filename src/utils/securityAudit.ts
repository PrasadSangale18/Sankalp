/**
 * Client-side Security Utilities & Sanitized Auth Event Telemetry
 * Note: Never logs passwords, tokens, API keys, or full raw credentials.
 */

export type SecurityEventType =
  | 'login_success'
  | 'login_failed'
  | 'signup_attempt'
  | 'oauth_initiated'
  | 'magic_link_requested'
  | 'password_reset_requested'
  | 'verification_resent'
  | 'logout'
  | 'throttle_triggered';

export interface SecurityAuditEntry {
  id: string;
  timestamp: string;
  event: SecurityEventType;
  maskedIdentifier?: string;
  mode: 'cloud_pkce' | 'local_first';
}

const AUDIT_STORAGE_KEY = 'sankalp_security_audit_v1';
const MAX_AUDIT_ENTRIES = 50;

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password123',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty123',
  'admin123',
  'letmein1',
  'welcome1',
  'iloveyou',
  'sankalp123',
]);

export function maskEmail(email?: string): string | undefined {
  if (!email) return undefined;
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 1) return '***';
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  return `${local.slice(0, 2)}***@${domain}`;
}

export function logSecurityEvent(
  event: SecurityEventType,
  mode: 'cloud_pkce' | 'local_first',
  identifier?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    const list: SecurityAuditEntry[] = raw ? JSON.parse(raw) : [];
    const entry: SecurityAuditEntry = {
      id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      event,
      maskedIdentifier: maskEmail(identifier),
      mode,
    };
    const next = [entry, ...list].slice(0, MAX_AUDIT_ENTRIES);
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSecurityAuditLog(): SecurityAuditEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  valid: boolean;
  reason?: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password || password.length < 8) {
    return {
      score: 0,
      label: 'Too weak',
      valid: false,
      reason: 'Use at least 8 characters (12+ recommended).',
    };
  }
  if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase())) {
    return {
      score: 1,
      label: 'Weak',
      valid: false,
      reason: 'This password is too common. Choose a unique passphrase.',
    };
  }

  let score = 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrengthResult['label']> = {
    0: 'Too weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Strong',
    4: 'Very strong',
  };

  return {
    score: clamped,
    label: labels[clamped],
    valid: clamped >= 2,
    reason: clamped < 2 ? 'Mix uppercase/lowercase letters, numbers, or symbols.' : undefined,
  };
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Validates that a post-auth redirect stays strictly on the current origin.
 */
export function getSafeAuthRedirectUrl(): string {
  if (typeof window === 'undefined') return '/';
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') + '/';
  return new URL(base, window.location.origin).toString();
}
