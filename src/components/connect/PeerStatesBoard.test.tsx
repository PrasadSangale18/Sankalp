import { describe, expect, it } from 'vitest';
import { PeerStatesBoard } from './PeerStatesBoard';

describe('PeerStatesBoard', () => {
  it('exports a valid PeerStatesBoard React component', () => {
    expect(typeof PeerStatesBoard).toBe('function');
  });

  it('retains expected component name', () => {
    expect(PeerStatesBoard.name).toBe('PeerStatesBoard');
  });
});
