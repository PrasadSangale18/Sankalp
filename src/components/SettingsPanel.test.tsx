import { describe, it, expect } from 'vitest';
import { ESSENTIAL_SETTINGS, ADVANCED_SETTINGS, SettingsPanel } from './SettingsPanel';

describe('SettingsPanel', () => {
  it('exports the SettingsPanel component', () => {
    expect(typeof SettingsPanel).toBe('function');
  });

  it('ESSENTIAL_SETTINGS has at most 5 items', () => {
    expect(ESSENTIAL_SETTINGS.length).toBeGreaterThan(0);
    expect(ESSENTIAL_SETTINGS.length).toBeLessThanOrEqual(5);
  });

  it('ADVANCED_SETTINGS is non-empty', () => {
    expect(ADVANCED_SETTINGS.length).toBeGreaterThan(0);
  });

  it('every essential setting has id, label, and description', () => {
    for (const s of ESSENTIAL_SETTINGS) {
      expect(typeof s.id).toBe('string');
      expect(s.id.length).toBeGreaterThan(0);
      expect(typeof s.label).toBe('string');
      expect(typeof s.description).toBe('string');
    }
  });

  it('every advanced setting has id, label, and description', () => {
    for (const s of ADVANCED_SETTINGS) {
      expect(typeof s.id).toBe('string');
      expect(typeof s.label).toBe('string');
      expect(typeof s.description).toBe('string');
    }
  });

  it('no duplicate ids across essential and advanced settings', () => {
    const allIds = [...ESSENTIAL_SETTINGS, ...ADVANCED_SETTINGS].map(s => s.id);
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });
});
