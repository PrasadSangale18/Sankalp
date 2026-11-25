import { describe, expect, it } from 'vitest';
import { normalizeThemeMode } from '../types/theme';
import { classesForTheme, prepaintBackgroundForTheme } from './themePersistence';

describe('theme persistence helpers', () => {
  it('normalizes supported and historic values', () => {
    expect(normalizeThemeMode('green-dark')).toBe('green-dark');
    expect(normalizeThemeMode('full-dark')).toBe('full-dark');
    expect(normalizeThemeMode('oled-dark')).toBe('full-dark');
    expect(normalizeThemeMode('light')).toBe('light');
    expect(normalizeThemeMode('unexpected')).toBe('green-dark');
  });

  it('maps every mode to one mode class and one theme class', () => {
    expect(classesForTheme('green-dark')).toEqual(['dark', 'theme-green-dark']);
    expect(classesForTheme('full-dark')).toEqual(['dark', 'theme-full-dark']);
    expect(classesForTheme('light')).toEqual(['light', 'theme-light']);
  });

  it('uses the correct pre-paint background for each mode', () => {
    expect(prepaintBackgroundForTheme('green-dark')).toBe('#101510');
    expect(prepaintBackgroundForTheme('full-dark')).toBe('#000000');
    expect(prepaintBackgroundForTheme('light')).toBe('#F8FAFC');
  });
});
