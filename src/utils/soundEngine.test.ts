import { describe, it, expect, vi, beforeEach } from 'vitest';
import { soundEngine } from './soundEngine';

describe('Web Audio Sound Engine', () => {
  beforeEach(() => {
    soundEngine.setEnabled(true);
  });

  it('reports sound status correctly', () => {
    expect(soundEngine.isEnabled()).toBe(true);
    soundEngine.setEnabled(false);
    expect(soundEngine.isEnabled()).toBe(false);
  });

  it('toggles sound on and off', () => {
    soundEngine.setEnabled(true);
    const toggled = soundEngine.toggle();
    expect(toggled).toBe(false);
    expect(soundEngine.isEnabled()).toBe(false);

    const toggledAgain = soundEngine.toggle();
    expect(toggledAgain).toBe(true);
    expect(soundEngine.isEnabled()).toBe(true);
  });

  it('notifies subscribers on sound state change', () => {
    const listener = vi.fn();
    const unsubscribe = soundEngine.subscribe(listener);

    soundEngine.setEnabled(false);
    expect(listener).toHaveBeenCalledWith(false);

    soundEngine.setEnabled(true);
    expect(listener).toHaveBeenCalledWith(true);

    unsubscribe();
    soundEngine.setEnabled(false);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('executes audio methods safely without crashing in test environments', () => {
    soundEngine.setEnabled(true);
    expect(() => soundEngine.playTaskDone()).not.toThrow();
    expect(() => soundEngine.playStreak()).not.toThrow();
    expect(() => soundEngine.playLevelUp()).not.toThrow();
    expect(() => soundEngine.playZenChime()).not.toThrow();
    expect(() => soundEngine.playClick()).not.toThrow();
  });
});
