import { describe, it, expect } from 'vitest';
import { TopBar } from './TopBar';

describe('TopBar Component', () => {
  it('exports a valid TopBar functional component', () => {
    expect(typeof TopBar).toBe('function');
  });

  it('TopBar has defined component metadata', () => {
    expect(TopBar.name).toBe('TopBar');
  });
});
