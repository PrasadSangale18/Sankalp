import type { PillarId } from '../types';

export type ActivePillarId = 'physical' | 'mental' | 'relational' | 'spiritual' | 'financial';

/**
 * Normalizes any persisted PillarId into one of the 5 active Sankalp Life Pillars:
 * Body, Mind, Social, Spirit, or Money.
 */
export function normalizePillarId(pillar?: PillarId | string | null): ActivePillarId {
  if (
    pillar === 'physical' ||
    pillar === 'mental' ||
    pillar === 'relational' ||
    pillar === 'spiritual' ||
    pillar === 'financial'
  ) {
    return pillar;
  }
  return 'mental';
}

/**
 * Derives 2-letter uppercase initials from a user's display name.
 */
export function getUserInitials(name?: string | null, fallback = 'PS'): string {
  if (!name || !name.trim()) return fallback;
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase() || fallback;
}
