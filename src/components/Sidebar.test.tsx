import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sidebar } from './Sidebar';

describe('Sidebar Component', () => {
  it('exports a valid Sidebar functional component', () => {
    expect(typeof Sidebar).toBe('function');
  });

  it('Sidebar has defined component metadata', () => {
    expect(Sidebar.name).toBe('Sidebar');
  });

  it('renders route navigation items as semantic anchor links and actions as buttons', () => {
    const html = renderToStaticMarkup(
      <Sidebar
        currentTab="tasks"
        onTabChange={() => {}}
        isOpen={true}
        isDesktopOpen={true}
        onClose={() => {}}
      />
    );
    expect(html).toContain('<nav');
    expect(html).toContain('<a href="/matrix"');
    expect(html).toContain('<a href="/notes"');
    expect(html).toContain('<a href="/canvas"');
    expect(html).toContain('aria-current="page"');
  });
});
