import { describe, it, expect } from 'vitest';
import { sanitizeHttpUrl } from './urlSafety';

describe('urlSafety', () => {
  it('allows valid http/https and safe relative paths', () => {
    expect(sanitizeHttpUrl('https://www.youtube.com/watch?v=7xTGNNLPyMI')).toBe(
      'https://www.youtube.com/watch?v=7xTGNNLPyMI'
    );
    expect(sanitizeHttpUrl('http://localhost:5173/notes')).toBe('http://localhost:5173/notes');
    expect(sanitizeHttpUrl('/favicon.svg')).toBe('/favicon.svg');
  });

  it('blocks dangerous or malformed URL schemes', () => {
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeUndefined();
    expect(sanitizeHttpUrl('  JaVaScRiPt:alert(document.cookie)')).toBeUndefined();
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(sanitizeHttpUrl('vbscript:msgbox(1)')).toBeUndefined();
    expect(sanitizeHttpUrl('//evil.example/phish')).toBeUndefined();
    expect(sanitizeHttpUrl('')).toBeUndefined();
  });
});
