import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LoginScreen } from './LoginScreen';

describe('LoginScreen Component', () => {
  it('exports a valid LoginScreen functional component', () => {
    expect(typeof LoginScreen).toBe('function');
  });

  it('renders semantic navigation, main, pricing, privacy notice, FAQ, and footer landmarks', () => {
    const html = renderToStaticMarkup(<LoginScreen onSuccess={() => {}} />);
    expect(html).toContain('<nav');
    expect(html).toContain('<main');
    expect(html).toContain('<footer');
    expect(html).toContain('Privacy &amp; Cookie Notice');
    expect(html).toContain('$0 / Free');
    expect(html).toContain('Frequently Asked Questions');
    expect(html).toContain('https://github.com/PrasadSangale18/Sankalp');
  });
});
