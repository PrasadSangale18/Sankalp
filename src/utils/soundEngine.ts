/**
 * SANKALP AUDIO SYNTHESIS & TACTILE SOUND ENGINE
 * 
 * Generates low-latency, 100% offline acoustic feedback using the native Web Audio API.
 * Features:
 * - Bulletproof browser AudioContext auto-unlock on user gestures
 * - Asynchronous suspended context resumption before scheduling
 * - Dual-tone mechanical tactile clicks (rich transient + woody resonant body)
 * - Harmonious dopamine chimes for task completions, streaks, and milestones
 * - Universal global click delegation across all interactive DOM elements
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private listeners: Set<(enabled: boolean) => void> = new Set();
  private hasAttachedDelegation: boolean = false;
  private lastClickTime: number = 0;

  constructor() {
    // Read persisted preference from localStorage, default to TRUE
    try {
      const stored = localStorage.getItem('sankalp_sound_enabled');
      if (stored !== null) {
        this.soundEnabled = stored === 'true';
      } else {
        this.soundEnabled = true;
      }
    } catch {
      this.soundEnabled = true;
    }

    if (typeof window !== 'undefined') {
      this.initAutoUnlock();
      this.attachGlobalClickDelegation();
    }
  }

  /**
   * Safe getter for Web Audio Context
   */
  public getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    return this.ctx;
  }

  /**
   * Safe execution wrapper that handles browser suspended AudioContext state
   */
  private withAudio(fn: (ctx: AudioContext) => void): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (ctx.state === 'running') {
          fn(ctx);
        }
      }).catch(() => {});
    } else {
      fn(ctx);
    }
  }

  /**
   * Auto-unlocks AudioContext on the first user interaction
   */
  private initAutoUnlock(): void {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      const ctx = this.getContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      // Play a 1-sample silent buffer to unlock hardware audio routing
      if (ctx) {
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch {}
      }
    };

    ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(evt => {
      window.addEventListener(evt, unlock, { once: true, capture: true, passive: true });
    });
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
    const next = !this.soundEnabled;
    this.setEnabled(next);
    if (next) {
      this.playTestSound();
    }
    return next;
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
   * TEST SOUND / AUDIO CONFIRMATION
   * Clear, bright ascending double-chime confirming audio is active
   */
  public playTestSound(): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, time: 0.0, dur: 0.15 }, // D5
        { freq: 880.00, time: 0.08, dur: 0.28 }, // A5
      ];

      notes.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(0.40, now + time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    });
  }

  /**
   * TACTILE MECHANICAL CLICK (Audible & Crisp)
   * High-presence dual acoustic click:
   * 1. Transient Snap (1400Hz -> 500Hz in 15ms)
   * 2. Resonant Body (280Hz -> 90Hz in 35ms)
   * Micro-jitter prevents mechanical fatigue.
   */
  public playClick(variant: 'default' | 'subtle' | 'tab' | 'sharp' = 'default'): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const jitter = 0.96 + Math.random() * 0.08;

      // 1. Transient Snap (Crisp Click)
      const snapOsc = ctx.createOscillator();
      const snapGain = ctx.createGain();
      const snapFreq = (variant === 'sharp' ? 1800 : variant === 'tab' ? 1400 : 1600) * jitter;

      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(snapFreq, now);
      snapOsc.frequency.exponentialRampToValueAtTime(380 * jitter, now + 0.018);

      const snapVol = variant === 'subtle' ? 0.20 : 0.42;
      snapGain.gain.setValueAtTime(0.001, now);
      snapGain.gain.linearRampToValueAtTime(snapVol, now + 0.004);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      snapOsc.connect(snapGain);
      snapGain.connect(ctx.destination);
      snapOsc.start(now);
      snapOsc.stop(now + 0.025);

      // 2. Woody Resonant Body (Physical Tick)
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      const bodyFreq = (variant === 'tab' ? 320 : 260) * jitter;

      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(bodyFreq, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(75 * jitter, now + 0.038);

      const bodyVol = variant === 'subtle' ? 0.22 : 0.45;
      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(bodyVol, now + 0.006);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.045);
    });
  }

  /**
   * TASK DONE SOUND
   * Uplifting harmonic triple-chime: C5 (523Hz) -> E5 (659Hz) -> G5 (784Hz)
   * Provides immediate dopamine reward on checking off a task.
   */
  public playTaskDone(): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, time: 0.0, dur: 0.25 }, // C5
        { freq: 659.25, time: 0.06, dur: 0.30 }, // E5
        { freq: 783.99, time: 0.12, dur: 0.45 }, // G5
      ];

      notes.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(0.35, now + time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    });
  }

  /**
   * HABIT STREAK SOUND
   * Energetic bright ping: A5 (880Hz) -> E6 (1318Hz)
   */
  public playStreak(): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 880.0, time: 0.0, dur: 0.18 },
        { freq: 1318.51, time: 0.06, dur: 0.35 },
      ];

      notes.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(0.32, now + time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    });
  }

  /**
   * LEVEL UP & SOVEREIGN VICTORY FANFARE
   * Ascending celebratory chord arpeggio: C5 -> E5 -> G5 -> C6 -> E6
   */
  public playLevelUp(): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, time: 0.0, dur: 0.28 },
        { freq: 659.25, time: 0.08, dur: 0.32 },
        { freq: 783.99, time: 0.16, dur: 0.38 },
        { freq: 1046.50, time: 0.24, dur: 0.50 },
        { freq: 1318.51, time: 0.32, dur: 0.70 },
      ];

      notes.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(0.36, now + time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    });
  }

  /**
   * MEDITATIVE MINDFUL / FOCUS TIMER CHIME
   * Solfeggio 528Hz singing bowl tone
   */
  public playZenChime(): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const baseFreq = 528;

      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, now);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 2, now);

      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.linearRampToValueAtTime(0.35, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.linearRampToValueAtTime(0.12, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.1);
      osc2.stop(now + 1.7);
    });
  }

  /**
   * TOGGLE / SWITCH SOUND
   */
  public playToggle(checked: boolean): void {
    this.withAudio((ctx) => {
      const now = ctx.currentTime;
      const startFreq = checked ? 480 : 720;
      const endFreq = checked ? 880 : 420;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.035);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.35, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    });
  }

  /**
   * GLOBAL INTERACTION AUDIO DELEGATION
   * Listens across pointerdown, mousedown, and click with 35ms debounce
   * to guarantee EVERY interactive element makes sound!
   */
  public attachGlobalClickDelegation(): void {
    if (typeof window === 'undefined' || this.hasAttachedDelegation) return;
    this.hasAttachedDelegation = true;

    const handleInteraction = (e: Event) => {
      const now = Date.now();
      if (now - this.lastClickTime < 35) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Find closest interactive element
      const interactiveEl = target.closest(
        'button, [role="button"], [role="tab"], a, input, select, summary, label, [data-interactive="true"], .cursor-pointer, [tabindex="0"], .segmented-nav-btn'
      ) as HTMLElement | null;

      if (!interactiveEl) return;

      // Respect data-no-sound or disabled
      if (
        interactiveEl.hasAttribute('data-no-sound') ||
        interactiveEl.hasAttribute('disabled') ||
        interactiveEl.classList.contains('disabled')
      ) {
        return;
      }

      this.lastClickTime = now;

      // Check if it's a checkbox or radio
      if (
        interactiveEl.tagName === 'INPUT' &&
        ((interactiveEl as HTMLInputElement).type === 'checkbox' ||
         (interactiveEl as HTMLInputElement).type === 'radio')
      ) {
        this.playClick('sharp');
        return;
      }

      // Check if it's a tab
      if (interactiveEl.getAttribute('role') === 'tab') {
        this.playClick('tab');
        return;
      }

      // Standard audible tactile click
      this.playClick('default');
    };

    // Listen on both pointerdown AND click for 100% device compatibility
    window.addEventListener('pointerdown', handleInteraction, { capture: true, passive: true });
    window.addEventListener('click', handleInteraction, { capture: true, passive: true });
  }
}

export const soundEngine = new SoundEngine();
