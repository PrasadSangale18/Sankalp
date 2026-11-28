/**
 * SANKALP AUDIO SYNTHESIS & TACTILE SOUND ENGINE
 * 
 * Generates low-latency, 100% offline acoustic feedback using native Web Audio API.
 * Features:
 * - Bulletproof browser AudioContext auto-unlock on user gestures
 * - Synchronous hardware activation within user gesture window
 * - Dual-tone mechanical tactile clicks (rich transient + woody resonant body)
 * - Guaranteed audibility on laptop speakers, mobile speakers, and Bluetooth devices
 * - Universal global click delegation across all interactive DOM elements
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private listeners: Set<(enabled: boolean) => void> = new Set();
  private hasAttachedDelegation: boolean = false;
  private lastClickTime: number = 0;
  private masterGain: GainNode | null = null;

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
      // Expose to window for direct testing and telemetry
      (window as unknown as { sankalpSound: SoundEngine }).sankalpSound = this;
    }
  }

  /**
   * Safe getter for Web Audio Context and Master Gain Node
   */
  public getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          // Create master gain with comfortable volume ceiling
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
          this.masterGain.connect(this.ctx.destination);
        } catch {
          this.ctx = null;
        }
      }
    }

    return this.ctx;
  }

  /**
   * Safe execution wrapper that ensures AudioContext is resumed synchronously
   * within the user activation tick.
   */
  private withAudio(fn: (ctx: AudioContext, destination: AudioNode) => void): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    // Wake up suspended context immediately
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const dest = this.masterGain || ctx.destination;
    try {
      fn(ctx, dest);
    } catch {
      // Audio scheduling safeguard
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
   * Clear, bright ascending double-chime confirming audio is active (D5 -> A5)
   */
  public playTestSound(): void {
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, time: 0.0, dur: 0.18, vol: 0.70 }, // D5
        { freq: 880.00, time: 0.09, dur: 0.32, vol: 0.75 }, // A5
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(vol, now + time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(destination);
        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    });
  }

  /**
   * TACTILE MECHANICAL CLICK (Audible, Punchy & Tactile)
   * High-presence multi-tone acoustic click:
   * 1. Transient Snap (2100Hz -> 650Hz in 28ms, volume 0.70)
   * 2. Woody Resonant Body (680Hz -> 240Hz in 55ms, volume 0.65)
   * 3. Warm Tactile Undertone (440Hz in 75ms, volume 0.40)
   * Micro-jitter prevents mechanical acoustic fatigue.
   */
  public playClick(variant: 'default' | 'subtle' | 'tab' | 'sharp' = 'default'): void {
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const jitter = 0.97 + Math.random() * 0.06;

      // 1. Transient Snap (Crisp Click)
      const snapOsc = ctx.createOscillator();
      const snapGain = ctx.createGain();
      const snapFreq = (variant === 'sharp' ? 2400 : variant === 'tab' ? 1800 : 2100) * jitter;

      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(snapFreq, now);
      snapOsc.frequency.exponentialRampToValueAtTime(550 * jitter, now + 0.025);

      const snapVol = variant === 'subtle' ? 0.35 : 0.70;
      snapGain.gain.setValueAtTime(0.001, now);
      snapGain.gain.linearRampToValueAtTime(snapVol, now + 0.003);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      snapOsc.connect(snapGain);
      snapGain.connect(destination);
      snapOsc.start(now);
      snapOsc.stop(now + 0.040);

      // 2. Woody Resonant Body (Physical Tick)
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      const bodyFreq = (variant === 'tab' ? 720 : 640) * jitter;

      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(bodyFreq, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(220 * jitter, now + 0.055);

      const bodyVol = variant === 'subtle' ? 0.30 : 0.65;
      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(bodyVol, now + 0.005);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.070);

      // 3. Tactile Warm Undertone (Presence on laptop speakers)
      const warmOsc = ctx.createOscillator();
      const warmGain = ctx.createGain();
      warmOsc.type = 'triangle';
      warmOsc.frequency.setValueAtTime(440 * jitter, now);
      warmOsc.frequency.exponentialRampToValueAtTime(160 * jitter, now + 0.070);

      const warmVol = variant === 'subtle' ? 0.18 : 0.40;
      warmGain.gain.setValueAtTime(0.001, now);
      warmGain.gain.linearRampToValueAtTime(warmVol, now + 0.008);
      warmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      warmOsc.connect(warmGain);
      warmGain.connect(destination);
      warmOsc.start(now);
      warmOsc.stop(now + 0.080);
    });
  }

  /**
   * TASK DONE SOUND
   * Uplifting harmonic quad-chime: C5 (523Hz) -> E5 (659Hz) -> G5 (784Hz) -> C6 (1046Hz)
   * Provides immediate dopamine reward on checking off a task.
   */
  public playTaskDone(): void {
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, time: 0.0, dur: 0.22, vol: 0.55 }, // C5
        { freq: 659.25, time: 0.06, dur: 0.26, vol: 0.60 }, // E5
        { freq: 783.99, time: 0.12, dur: 0.32, vol: 0.65 }, // G5
        { freq: 1046.50, time: 0.18, dur: 0.48, vol: 0.70 }, // C6
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(vol, now + time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(destination);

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
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 880.0, time: 0.0, dur: 0.20, vol: 0.60 },
        { freq: 1318.51, time: 0.07, dur: 0.40, vol: 0.70 },
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(vol, now + time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(destination);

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
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, time: 0.0, dur: 0.28, vol: 0.55 },
        { freq: 659.25, time: 0.08, dur: 0.32, vol: 0.60 },
        { freq: 783.99, time: 0.16, dur: 0.38, vol: 0.65 },
        { freq: 1046.50, time: 0.24, dur: 0.50, vol: 0.70 },
        { freq: 1318.51, time: 0.32, dur: 0.75, vol: 0.75 },
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.linearRampToValueAtTime(vol, now + time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        gain.connect(destination);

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
    this.withAudio((ctx, destination) => {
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
      gain1.gain.linearRampToValueAtTime(0.55, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      gain2.gain.setValueAtTime(0.001, now);
      gain2.gain.linearRampToValueAtTime(0.25, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      osc1.connect(gain1);
      gain1.connect(destination);

      osc2.connect(gain2);
      gain2.connect(destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.3);
      osc2.stop(now + 1.9);
    });
  }

  /**
   * TOGGLE / SWITCH SOUND
   */
  public playToggle(checked: boolean): void {
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const startFreq = checked ? 480 : 780;
      const endFreq = checked ? 920 : 420;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.045);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.60, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(gain);
      gain.connect(destination);
      osc.start(now);
      osc.stop(now + 0.060);
    });
  }

  /**
   * GLOBAL INTERACTION AUDIO DELEGATION
   * Listens across pointerdown and click with 35ms debounce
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
