import { describe, it, expect } from 'vitest';
import { normalizePillarId, getUserInitials } from './domainHelpers';

describe('domainHelpers', () => {
  it('preserves all 5 active pillars and defaults empty pillars to mental (Mind)', () => {
    expect(normalizePillarId('physical')).toBe('physical');
    expect(normalizePillarId('mental')).toBe('mental');
    expect(normalizePillarId('relational')).toBe('relational');
    expect(normalizePillarId('spiritual')).toBe('spiritual');
    expect(normalizePillarId('financial')).toBe('financial');
    expect(normalizePillarId(undefined)).toBe('mental');
    expect(normalizePillarId(null)).toBe('mental');
  });

  it('extracts consistent 2-letter initials from display names', () => {
    expect(getUserInitials('Prasad Sangale')).toBe('PS');
    expect(getUserInitials('Alex')).toBe('AL');
    expect(getUserInitials('')).toBe('PS');
    expect(getUserInitials(undefined)).toBe('PS');
  });
});
