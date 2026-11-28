/**
 * SANKALP AUDIO SYNTHESIS & SOUND EFFECTS ENGINE
 * 
 * Generates low-latency, 100% offline harmonic sound effects using the native Web Audio API.
 * Zero external audio files, zero network latency, zero MP3 dependencies.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private listeners: Set<(enabled: boolean) => void> = new Set();

  constructor() {
    // Read persisted preference from localStorage
    try {
      const stored = localStorage.getItem('sankalp_sound_enabled');
      if (stored !== null) {
        this.soundEnabled = stored === 'true';
      }
    } catch {
      this.soundEnabled = true;
    }
  }

  /**
   * Initializes or resumes the AudioContext on user interaction
   */
  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  /**
   * Check whether sound effects are currently enabled
   */
  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  /**
   * Enable or disable sound effects
   */
  public setEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    try {
      localStorage.setItem('sankalp_sound_enabled', enabled ? 'true' : 'false');
    } catch {}
    this.notifyListeners();
  }

  /**
   * Toggle sound effects on/off
   */
  public toggle(): boolean {
    this.setEnabled(!this.soundEnabled);
    return this.soundEnabled;
  }

  /**
   * Subscribe to sound toggle changes
   */
  public subscribe(listener: (enabled: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      try {
        listener(this.soundEnabled);
      } catch {}
    }
  }

  /**
   * TASK DONE SOUND
   * Uplifting harmonic triple-chime: C5 (523.25Hz) -> E5 (659.25Hz) -> G5 (783.99Hz)
   * Provides immediate dopamine reward on checking off a task.
   */
  public playTaskDone(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, time: 0.0, dur: 0.28 }, // C5
      { freq: 659.25, time: 0.06, dur: 0.32 }, // E5
      { freq: 783.99, time: 0.12, dur: 0.45 }, // G5
    ];

    notes.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);

      // Warm attack & smooth exponential decay
      gain.gain.setValueAtTime(0.0001, now + time);
      gain.gain.linearRampToValueAtTime(0.18, now + time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + dur);
    });
  }

  /**
   * HABIT STREAK SOUND
   * Energetic bright ping: A5 (880Hz) -> E6 (1318.5Hz)
   * Reinforces daily behavioral habit anchor.
   */
  public playStreak(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 880.0, time: 0.0, dur: 0.2 }, // A5
      { freq: 1318.51, time: 0.07, dur: 0.35 }, // E6
    ];

    notes.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.0001, now + time);
      gain.gain.linearRampToValueAtTime(0.15, now + time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + dur);
    });
  }

  /**
   * LEVEL UP & SOVEREIGN VICTORY FANFARE
   * Ascending celebratory chord arpeggio: C5 -> E5 -> G5 -> C6 -> E6
   * Celebrates major milestones, XP thresholds, and rank increases.
   */
  public playLevelUp(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, time: 0.0, dur: 0.3 }, // C5
      { freq: 659.25, time: 0.08, dur: 0.35 }, // E5
      { freq: 783.99, time: 0.16, dur: 0.4 }, // G5
      { freq: 1046.50, time: 0.24, dur: 0.55 }, // C6
      { freq: 1318.51, time: 0.32, dur: 0.75 }, // E6
    ];

    notes.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.0001, now + time);
      gain.gain.linearRampToValueAtTime(0.2, now + time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + dur);
    });
  }

  /**
   * MEDITATIVE MINDFUL / FOCUS TIMER CHIME
   * Tibetan singing bowl tone (528 Hz Solfeggio frequency with gentle harmonic vibrato)
   * Used for Focus sprints, Pomodoro completion, and Mindful resets.
   */
  public playZenChime(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseFreq = 528; // Transformation & DNA repair Solfeggio frequency

    // Primary bell tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);

    // Subtle harmonic overtone (1056Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 2, now);

    // Warm gain envelopes with gentle 2-second decay
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(0.22, now + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.linearRampToValueAtTime(0.06, now + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.25);
    osc2.stop(now + 1.85);
  }

  /**
   * TACTILE MICRO-CLICK
   * Crisp, high-end dual-tone mechanical click (Apple Taptic / Leica shutter aesthetic).
   * Layer 1: High crisp mechanical snap (2100Hz -> 750Hz in 9ms)
   * Layer 2: Warm resonant woody/thud body (320Hz -> 80Hz in 28ms)
   * Organic micro-jitter ensures rapid clicking feels natural and physical.
   */
  public playClick(variant: 'default' | 'subtle' | 'tab' | 'sharp' = 'default'): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Micro-jitter (+- 3.5%) prevents robotic machine-gun effect
    const jitter = 0.965 + Math.random() * 0.07;

    // 1. Transient snap (sharp crisp top)
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    const snapFreq = (variant === 'sharp' ? 2400 : variant === 'tab' ? 1600 : 2100) * jitter;
    
    snapOsc.type = 'sine';
    snapOsc.frequency.setValueAtTime(snapFreq, now);
    snapOsc.frequency.exponentialRampToValueAtTime(600 * jitter, now + 0.012);

    const snapVolume = variant === 'subtle' ? 0.08 : 0.16;
    snapGain.gain.setValueAtTime(snapVolume, now);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    snapOsc.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapOsc.start(now);
    snapOsc.stop(now + 0.015);

    // 2. Resonant body (wood-tick punch)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    const bodyFreq = (variant === 'tab' ? 360 : 280) * jitter;

    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(bodyFreq, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(70 * jitter, now + 0.028);

    const bodyVolume = variant === 'subtle' ? 0.09 : 0.18;
    bodyGain.gain.setValueAtTime(bodyVolume, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.035);
  }

  /**
   * TOGGLE / SWITCH SOUND
   * Crisp flip sound when toggling switches or filters.
   */
  public playToggle(checked: boolean): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const startFreq = checked ? 480 : 640;
    const endFreq = checked ? 880 : 380;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.03);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /**
   * GLOBAL INTERACTION AUDIO DELEGATION
   * Automatically plays satisfying tactile sound effects on any interactive element
   * without needing manual onClick handlers on thousands of buttons!
   */
  private hasAttachedDelegation = false;
  private lastClickTime = 0;

  public attachGlobalClickDelegation(): void {
    if (typeof window === 'undefined' || this.hasAttachedDelegation) return;
    this.hasAttachedDelegation = true;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const now = Date.now();
      // 30ms debounce prevents double fire on pointerdown + click
      if (now - this.lastClickTime < 30) return;
      this.lastClickTime = now;

      // Resume context on first interaction
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Check if element or parent wants silence
      const interactiveEl = target.closest(
        'button, [role="button"], [role="tab"], a, input[type="checkbox"], input[type="radio"], input[type="submit"], select, summary, [data-interactive="true"], .cursor-pointer'
      ) as HTMLElement | null;

      if (!interactiveEl) return;

      // Skip elements marked with data-no-sound or disabled
      if (
        interactiveEl.hasAttribute('data-no-sound') ||
        interactiveEl.hasAttribute('disabled') ||
        interactiveEl.classList.contains('disabled')
      ) {
        return;
      }

      // Check if it's a checkbox or done action
      if (
        interactiveEl.tagName === 'INPUT' &&
        (interactiveEl as HTMLInputElement).type === 'checkbox'
      ) {
        this.playClick('sharp');
        return;
      }

      // Check if it's a tab
      if (interactiveEl.getAttribute('role') === 'tab') {
        this.playClick('tab');
        return;
      }

      // Standard tactile micro-click
      this.playClick('default');
    };

    window.addEventListener('pointerdown', handlePointerDown as EventListener, { capture: true, passive: true });
  }
}

export const soundEngine = new SoundEngine();

// Auto-attach global tactile click delegation in browser environment
if (typeof window !== 'undefined') {
  soundEngine.attachGlobalClickDelegation();
}
