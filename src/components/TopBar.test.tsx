import { describe, it, expect } from 'vitest';
import { TopBar } from './TopBar';
import { THEME_MODES } from '../types';

describe('TopBar Component', () => {
  it('exports a valid TopBar functional component', () => {
    expect(typeof TopBar).toBe('function');
  });

  it('TopBar has defined component metadata', () => {
    expect(TopBar.name).toBe('TopBar');
  });

  it('supports the 3 visual theme modes (Green Dark, Full Dark OLED, Full Light)', () => {
    expect(THEME_MODES).toHaveLength(3);
    const ids = THEME_MODES.map(t => t.id);
    expect(ids).toContain('green-dark');
    expect(ids).toContain('full-dark');
    expect(ids).toContain('light');

    const greenDark = THEME_MODES.find(t => t.id === 'green-dark');
    expect(greenDark?.accentColor).toBe('#2E7D5B');
    expect(greenDark?.canvasBg).toBe('#101510');

    const fullDark = THEME_MODES.find(t => t.id === 'full-dark');
    expect(fullDark?.accentColor).toBe('#F5F5F5');
    expect(fullDark?.canvasBg).toBe('#000000');

    const fullLight = THEME_MODES.find(t => t.id === 'light');
    expect(fullLight?.canvasBg).toBe('#F8FAFC');
  });
});
