import { describe, it, expect } from 'vitest';
import { SankalpConnectView } from './SankalpConnectView';

describe('SankalpConnectView', () => {
  it('exports a valid SankalpConnectView component', () => {
    expect(typeof SankalpConnectView).toBe('function');
  });

  it('has expected display/function name', () => {
    expect(SankalpConnectView.name).toBe('SankalpConnectView');
  });
});
