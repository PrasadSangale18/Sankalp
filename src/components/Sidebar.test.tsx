import { describe, it, expect } from 'vitest';
import { Sidebar } from './Sidebar';

describe('Sidebar Component', () => {
  it('exports a valid Sidebar functional component', () => {
    expect(typeof Sidebar).toBe('function');
  });

  it('Sidebar has defined component metadata', () => {
    expect(Sidebar.name).toBe('Sidebar');
  });
});
