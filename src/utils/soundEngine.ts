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
  private volume: number = 0.65;
  private categories: Record<'ui' | 'completion' | 'focus' | 'alerts', boolean> = {
    ui: true,
    completion: true,
    focus: true,
    alerts: true,
  };

  constructor() {
    // Read persisted preference from localStorage, default to TRUE
    try {
      const stored = localStorage.getItem('sankalp_sound_enabled');
      if (stored !== null) {
        this.soundEnabled = stored === 'true';
      } else {
        this.soundEnabled = true;
      }
      const storedVol = localStorage.getItem('sankalp_sound_volume');
      if (storedVol !== null) {
        const parsed = parseFloat(storedVol);
        if (!Number.isNaN(parsed)) this.volume = Math.min(1, Math.max(0, parsed));
      }
      const storedCats = localStorage.getItem('sankalp_sound_categories');
      if (storedCats) {
        this.categories = { ...this.categories, ...JSON.parse(storedCats) };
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
          // Create master gain with comfortable restrained volume ceiling
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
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

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    try {
      localStorage.setItem('sankalp_sound_volume', String(this.volume));
    } catch {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    this.notifyListeners();
  }

  public isCategoryEnabled(category: 'ui' | 'completion' | 'focus' | 'alerts'): boolean {
    return this.categories[category];
  }

  public setCategoryEnabled(category: 'ui' | 'completion' | 'focus' | 'alerts', enabled: boolean): void {
    this.categories[category] = enabled;
    try {
      localStorage.setItem('sankalp_sound_categories', JSON.stringify(this.categories));
    } catch {}
    this.notifyListeners();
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
   * Clear, warm ascending double-chime confirming audio is active (D5 -> A5)
   */
  public playTestSound(): void {
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, time: 0.0, dur: 0.16, vol: 0.22 }, // D5
        { freq: 880.00, time: 0.08, dur: 0.26, vol: 0.24 }, // A5
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.0001, now + time);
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
   * COOL SILKY TACTILE SOUND (Whisper-Soft Acoustic Bubble Tap)
   * Replaces harsh plastic "dat dat" with an elegant, satisfying acoustic pop:
   * - Smooth sine wave with exponential frequency glide (880Hz -> 420Hz in 24ms)
   * - Gentle warm resonance at 240Hz for depth
   * - Soft gain (0.13) prevents ear fatigue
   */
  public playClick(variant: 'default' | 'subtle' | 'tab' | 'sharp' = 'default'): void {
    this.withAudio((ctx, destination) => {
      const now = ctx.currentTime;
      const jitter = 0.98 + Math.random() * 0.04;

      // Primary Cool Acoustic Tap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startFreq = (variant === 'sharp' ? 1040 : variant === 'tab' ? 760 : 880) * jitter;
      const endFreq = (variant === 'sharp' ? 520 : variant === 'tab' ? 380 : 420) * jitter;
      const peakVol = variant === 'subtle' ? 0.08 : variant === 'sharp' ? 0.16 : 0.13;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.024);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakVol, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

      osc.connect(gain);
      gain.connect(destination);
      osc.start(now);
      osc.stop(now + 0.032);

      // Subtle warm acoustic undertone
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(240 * jitter, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(120 * jitter, now + 0.032);

      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.linearRampToValueAtTime(0.05, now + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.040);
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
   * Listens on pointerdown with 100ms debounce to prevent annoying double-clicks ("dat dat")!
   * Produces an ultra-cool, silky acoustic feedback on buttons, tabs, switches and controls.
   */
  public attachGlobalClickDelegation(): void {
    if (typeof window === 'undefined' || this.hasAttachedDelegation) return;
    this.hasAttachedDelegation = true;

    const handleInteraction = (e: Event) => {
      const now = Date.now();
      if (now - this.lastClickTime < 100) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Do not play click when typing in text fields
      if (target.tagName === 'INPUT' && !['checkbox', 'radio', 'submit', 'button'].includes((target as HTMLInputElement).type)) {
        return;
      }
      if (target.tagName === 'TEXTAREA') {
        return;
      }

      // Find closest interactive element
      const interactiveEl = target.closest(
        'button, [role="button"], [role="tab"], a, input[type="checkbox"], input[type="radio"], select, summary, label, [data-interactive="true"], .cursor-pointer, [tabindex="0"], .segmented-nav-btn'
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

      // Standard cool acoustic bubble-tap
      this.playClick('default');
    };

    // Listen on pointerdown only (zero double fire, works on touch & mouse)
    window.addEventListener('pointerdown', handleInteraction, { capture: true, passive: true });
  }
}

export const soundEngine = new SoundEngine();
