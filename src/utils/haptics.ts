/**
 * SANKALP HAPTIC FEEDBACK UTILITY (UI/UX PRO MAX)
 * 
 * Provides subtle tactile haptic vibrations on mobile and PWA touch interactions.
 * Completely safe and gracefully falls back to no-op on non-vibrating/desktop hardware.
 */

export function triggerHaptic(durationMs: number = 10): void {
  if (typeof window === 'undefined') return;
  try {
    const nav = (window as unknown as { navigator?: Navigator }).navigator || (typeof navigator !== 'undefined' ? navigator : undefined);
    if (nav && typeof nav.vibrate === 'function') {
      nav.vibrate(durationMs);
    }
  } catch {}
}

export function hapticTap(): void {
  triggerHaptic(8);
}

export function hapticSuccess(): void {
  triggerHaptic(14);
}

export function hapticMilestone(): void {
  if (typeof window === 'undefined') return;
  try {
    const nav = (window as unknown as { navigator?: Navigator }).navigator || (typeof navigator !== 'undefined' ? navigator : undefined);
    if (nav && typeof nav.vibrate === 'function') {
      nav.vibrate([15, 50, 20]);
    }
  } catch {}
}
