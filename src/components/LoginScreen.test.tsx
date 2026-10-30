import { describe, it, expect } from 'vitest';
import { LoginScreen } from './LoginScreen';

describe('LoginScreen Component', () => {
  it('exports a valid LoginScreen functional component', () => {
    expect(typeof LoginScreen).toBe('function');
  });
});
