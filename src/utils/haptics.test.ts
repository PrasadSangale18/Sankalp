import { describe, it, expect, vi } from 'vitest';
import { triggerHaptic, hapticTap, hapticSuccess, hapticMilestone } from './haptics';

describe('UI/UX Pro Max Haptic Engine', () => {
  it('executes without throwing in node environment when window is undefined', () => {
    expect(() => triggerHaptic(15)).not.toThrow();
    expect(() => hapticTap()).not.toThrow();
    expect(() => hapticSuccess()).not.toThrow();
    expect(() => hapticMilestone()).not.toThrow();
  });

  it('triggers vibration when window and navigator are mocked', () => {
    const vibrateMock = vi.fn();
    (globalThis as unknown as { window: unknown }).window = {
      navigator: { vibrate: vibrateMock }
    };

    triggerHaptic(15);
    expect(vibrateMock).toHaveBeenCalledWith(15);

    hapticTap();
    expect(vibrateMock).toHaveBeenCalledWith(8);

    hapticSuccess();
    expect(vibrateMock).toHaveBeenCalledWith(14);

    hapticMilestone();
    expect(vibrateMock).toHaveBeenCalledWith([15, 50, 20]);

    delete (globalThis as unknown as { window?: unknown }).window;
  });
});
