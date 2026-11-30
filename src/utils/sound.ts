// Web Audio API synthesizer + embedded multi-track BGM crossfader

export type MatchBgmTheme = 'BGM' | 'PERSONA' | 'STRIDE' | 'STRIDE_LUARD' | 'ASTROEA_BICO';

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmAudio: HTMLAudioElement | null = null;
  private personaAudio: HTMLAudioElement | null = null;
  private strideAudio: HTMLAudioElement | null = null;
  private strideLuardAudio: HTMLAudioElement | null = null;
  private astroeaBicoAudio: HTMLAudioElement | null = null;

  private isBgmMuted: boolean = false;
  private bgmShouldPlay: boolean = false;
  private activeTheme: MatchBgmTheme = 'BGM';
  private fadeToken: number = 0;
  private activeFadeFrame: number | null = null;
  private bgmUnlockHandler: (() => void) | null = null;

  private readonly BGM_URL = '/assets/aistudio/Cardfight_Vanguard_Soundtrack_Showdown_Begins_41ae8d19.mp3';
  private readonly PERSONA_URL = '/assets/aistudio/Vanguard_Overdress_Willdress_OST_Collection_05.Caution_3a09ee96.mp3';
  private readonly STRIDE_URL = '/assets/aistudio/Cardfight_Vanguard_V_Soundtrack_Harmonic_Light_2acb96eb.mp3';
  private readonly STRIDE_LUARD_URL = '/assets/aistudio/Cardfight_Vanguard_G_NEXT_Kazuma_Shouji_and_Luard_1st_fight_theme_Full_ver_3a5fa10a.mp3';
  private readonly ASTROEA_BICO_URL = '/assets/aistudio/Y2Mate.is_-_Cardfight_Vanguard_Soundtrack___Stellar_Impact_04922a69.mp3';
  private readonly BGM_VOLUME = 0.3;
  private readonly THEME_VOLUME = 0.35;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private createLoopAudio(url: string, initialVolume = 0): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    const audio = new Audio(url);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = initialVolume;
    audio.muted = this.isBgmMuted;
    return audio;
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (!this.bgmAudio) {
      this.bgmAudio = this.createLoopAudio(this.BGM_URL, this.BGM_VOLUME);
    }
    return this.bgmAudio;
  }

  private ensureThemeAudio(theme: 'PERSONA' | 'STRIDE' | 'STRIDE_LUARD' | 'ASTROEA_BICO'): HTMLAudioElement | null {
    if (theme === 'PERSONA') {
      if (!this.personaAudio) {
        this.personaAudio = this.createLoopAudio(this.PERSONA_URL, 0);
      }
      return this.personaAudio;
    }
    if (theme === 'STRIDE_LUARD') {
      if (!this.strideLuardAudio) {
        this.strideLuardAudio = this.createLoopAudio(this.STRIDE_LUARD_URL, 0);
      }
      return this.strideLuardAudio;
    }
    if (theme === 'ASTROEA_BICO') {
      if (!this.astroeaBicoAudio) {
        this.astroeaBicoAudio = this.createLoopAudio(this.ASTROEA_BICO_URL, 0);
      }
      return this.astroeaBicoAudio;
    }
    if (!this.strideAudio) {
      this.strideAudio = this.createLoopAudio(this.STRIDE_URL, 0);
    }
    return this.strideAudio;
  }

  private cancelFadeFrame() {
    if (this.activeFadeFrame !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.activeFadeFrame);
      this.activeFadeFrame = null;
    }
  }

  private rampAudioVolume(
    audio: HTMLAudioElement,
    fromVol: number,
    toVol: number,
    durationMs: number,
    token: number
  ): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.fadeToken !== token) {
        resolve(false);
        return;
      }
      const start = performance.now();
      const clampedFrom = Math.max(0, Math.min(1, fromVol));
      const clampedTo = Math.max(0, Math.min(1, toVol));
      audio.volume = clampedFrom;

      const tick = (now: number) => {
        if (this.fadeToken !== token) {
          resolve(false);
          return;
        }
        const t = durationMs <= 0 ? 1 : Math.min(1, (now - start) / durationMs);
        audio.volume = Math.max(0, Math.min(1, clampedFrom + (clampedTo - clampedFrom) * t));
        if (t < 1) {
          this.activeFadeFrame = requestAnimationFrame(tick);
        } else {
          this.activeFadeFrame = null;
          resolve(true);
        }
      };
      this.activeFadeFrame = requestAnimationFrame(tick);
    });
  }

  private getAudioForTheme(theme: MatchBgmTheme): HTMLAudioElement | null {
    if (theme === 'BGM') return this.ensureBgmAudio();
    if (theme === 'PERSONA') return this.ensureThemeAudio('PERSONA');
    if (theme === 'STRIDE_LUARD') return this.ensureThemeAudio('STRIDE_LUARD');
    if (theme === 'ASTROEA_BICO') return this.ensureThemeAudio('ASTROEA_BICO');
    return this.ensureThemeAudio('STRIDE');
  }

  private detachBgmUnlock() {
    if (typeof window === 'undefined' || !this.bgmUnlockHandler) return;
    window.removeEventListener('pointerdown', this.bgmUnlockHandler, true);
    window.removeEventListener('keydown', this.bgmUnlockHandler, true);
    this.bgmUnlockHandler = null;
  }

  private attachBgmUnlock() {
    if (typeof window === 'undefined' || this.bgmUnlockHandler) return;
    const handler = () => {
      if (!this.bgmShouldPlay) {
        this.detachBgmUnlock();
        return;
      }
      const targetAudio = this.getAudioForTheme(this.activeTheme);
      if (!targetAudio) {
        this.detachBgmUnlock();
        return;
      }
      targetAudio.muted = this.isBgmMuted;
      targetAudio.volume = this.activeTheme === 'BGM' ? this.BGM_VOLUME : this.THEME_VOLUME;
      targetAudio
        .play()
        .then(() => {
          this.detachBgmUnlock();
        })
        .catch(() => {});
    };
    this.bgmUnlockHandler = handler;
    window.addEventListener('pointerdown', handler, true);
    window.addEventListener('keydown', handler, true);
  }

  public startMatchBgm() {
    this.bgmShouldPlay = true;
    this.activeTheme = 'BGM';
    // Preload Persona, Stride, Luard Stride & Astroea Bico Masques audio elements quietly so theme switch is instant
    this.ensureThemeAudio('PERSONA');
    this.ensureThemeAudio('STRIDE');
    this.ensureThemeAudio('STRIDE_LUARD');
    this.ensureThemeAudio('ASTROEA_BICO');
    const audio = this.ensureBgmAudio();
    if (!audio) return;
    audio.muted = this.isBgmMuted;
    audio.volume = this.BGM_VOLUME;
    audio
      .play()
      .then(() => {
        this.detachBgmUnlock();
      })
      .catch(() => {
        this.attachBgmUnlock();
      });
  }

  public async setMatchTheme(theme: MatchBgmTheme, forceRestart = false): Promise<void> {
    if (!this.bgmShouldPlay) {
      this.activeTheme = theme;
      return;
    }
    if (!forceRestart && this.activeTheme === theme) return;

    const prevTheme = this.activeTheme;
    this.activeTheme = theme;

    const token = ++this.fadeToken;
    this.cancelFadeFrame();

    // 1. Fade out outgoing track smoothly
    const outgoingAudio =
      prevTheme === 'BGM'
        ? this.bgmAudio
        : prevTheme === 'PERSONA'
          ? this.personaAudio
          : prevTheme === 'STRIDE_LUARD'
            ? this.strideLuardAudio
            : prevTheme === 'ASTROEA_BICO'
              ? this.astroeaBicoAudio
              : this.strideAudio;

    if (outgoingAudio && !outgoingAudio.paused && outgoingAudio.volume > 0.005) {
      const ok = await this.rampAudioVolume(outgoingAudio, outgoingAudio.volume, 0, 520, token);
      if (!ok) return;
      outgoingAudio.pause();
      if (prevTheme !== 'BGM') {
        try {
          outgoingAudio.currentTime = 0;
        } catch {}
      }
    } else if (outgoingAudio && !outgoingAudio.paused) {
      outgoingAudio.pause();
      if (prevTheme !== 'BGM') {
        try {
          outgoingAudio.currentTime = 0;
        } catch {}
      }
    }

    // Ensure non-target tracks are paused cleanly
    if (theme !== 'BGM' && this.bgmAudio && !this.bgmAudio.paused) {
      this.bgmAudio.pause();
    }
    if (theme !== 'PERSONA' && this.personaAudio && !this.personaAudio.paused) {
      this.personaAudio.pause();
      try {
        this.personaAudio.currentTime = 0;
      } catch {}
    }
    if (theme !== 'STRIDE' && this.strideAudio && !this.strideAudio.paused) {
      this.strideAudio.pause();
      try {
        this.strideAudio.currentTime = 0;
      } catch {}
    }
    if (theme !== 'STRIDE_LUARD' && this.strideLuardAudio && !this.strideLuardAudio.paused) {
      this.strideLuardAudio.pause();
      try {
        this.strideLuardAudio.currentTime = 0;
      } catch {}
    }
    if (theme !== 'ASTROEA_BICO' && this.astroeaBicoAudio && !this.astroeaBicoAudio.paused) {
      this.astroeaBicoAudio.pause();
      try {
        this.astroeaBicoAudio.currentTime = 0;
      } catch {}
    }

    if (this.fadeToken !== token || !this.bgmShouldPlay) return;

    // 2. Fade in target track smoothly (gradual 1.2s rise for Astroea Bico Masques theme)
    const targetAudio = this.getAudioForTheme(theme);
    const targetVolume = theme === 'BGM' ? this.BGM_VOLUME : this.THEME_VOLUME;
    const fadeInDurationMs = theme === 'ASTROEA_BICO' ? 1200 : 560;

    if (targetAudio) {
      if (theme !== 'BGM' || forceRestart) {
        try {
          targetAudio.currentTime = 0;
        } catch {}
      }
      targetAudio.muted = this.isBgmMuted;
      targetAudio.volume = 0;
      try {
        await targetAudio.play();
        this.detachBgmUnlock();
      } catch {
        this.attachBgmUnlock();
      }
      await this.rampAudioVolume(targetAudio, 0, targetVolume, fadeInDurationMs, token);
    }
  }

  public stopMatchBgm() {
    this.bgmShouldPlay = false;
    this.activeTheme = 'BGM';
    this.fadeToken += 1;
    this.cancelFadeFrame();
    this.detachBgmUnlock();

    [this.bgmAudio, this.personaAudio, this.strideAudio, this.strideLuardAudio, this.astroeaBicoAudio].forEach((audio) => {
      if (!audio) return;
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // ignore seek errors before metadata load
      }
    });
  }

  public setBgmMuted(muted: boolean) {
    this.isBgmMuted = muted;
    [this.bgmAudio, this.personaAudio, this.strideAudio, this.strideLuardAudio, this.astroeaBicoAudio].forEach((audio) => {
      if (audio) audio.muted = muted;
    });
    if (!muted && this.bgmShouldPlay) {
      const currentAudio = this.getAudioForTheme(this.activeTheme);
      if (currentAudio && currentAudio.paused) {
        currentAudio.volume = this.activeTheme === 'BGM' ? this.BGM_VOLUME : this.THEME_VOLUME;
        currentAudio.play().catch(() => this.attachBgmUnlock());
      }
    }
  }

  public toggleBgmMute(): boolean {
    const next = !this.isBgmMuted;
    this.setBgmMuted(next);
    return next;
  }

  public getBgmMuted(): boolean {
    return this.isBgmMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Card slide / tap
  public playCardPlace() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Ride fanfare
  public playRide() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const freqs = [392, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
    const now = this.ctx.currentTime;

    freqs.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = now + idx * 0.07;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  // Persona Ride impact pulse (no speech synthesis; pairs cleanly with Harmonic Light BGM crossfade)
  public playPersonaRide() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(120, now);
    subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.45);
    subGain.gain.setValueAtTime(0.28, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.6);
  }

  // Attack clash
  public playAttack() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.22);
  }

  // Drive trigger check chime
  public playTrigger() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const notes = [587.33, 880, 1174.66]; // D5, A5, D6
    const now = this.ctx.currentTime;

    notes.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  // Dramatic 3-layer lightning strike + thunderclap for Drive & Damage Checks
  public playLightningStrike() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const sampleRate = this.ctx.sampleRate;

    const createNoiseBuffer = (durationSec: number) => {
      const len = Math.max(1, Math.floor(sampleRate * durationSec));
      const buffer = this.ctx!.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    };

    // Layer 1: Dual sharp electric crackle bursts (0ms and 45ms)
    [0, 0.045].forEach((offset, idx) => {
      if (!this.ctx) return;
      const noise = this.ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.16);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.4, now + offset);
      filter.frequency.setValueAtTime(idx === 0 ? 3400 : 2600, now + offset);
      filter.frequency.exponentialRampToValueAtTime(750, now + offset + 0.14);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.38 : 0.28, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now + offset);
      noise.stop(now + offset + 0.16);
    });

    // Layer 2: Electric arc discharge sweep (1800Hz -> 180Hz)
    const arcFilter = this.ctx.createBiquadFilter();
    arcFilter.type = 'bandpass';
    arcFilter.Q.setValueAtTime(2.2, now);
    arcFilter.frequency.setValueAtTime(2100, now);
    arcFilter.frequency.exponentialRampToValueAtTime(240, now + 0.19);
    arcFilter.connect(this.ctx.destination);

    (['sawtooth', 'square'] as OscillatorType[]).forEach((wave, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(idx === 0 ? 1800 : 1260, now);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 180 : 140, now + 0.18);

      gain.gain.setValueAtTime(idx === 0 ? 0.16 : 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      osc.connect(gain);
      gain.connect(arcFilter);
      osc.start(now);
      osc.stop(now + 0.2);
    });

    // Layer 3: Deep thunder rumble + sub-bass boom (650ms)
    const rumbleNoise = this.ctx.createBufferSource();
    rumbleNoise.buffer = createNoiseBuffer(0.7);
    const rumbleFilter = this.ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(480, now + 0.02);
    rumbleFilter.frequency.exponentialRampToValueAtTime(75, now + 0.68);

    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.001, now);
    rumbleGain.gain.linearRampToValueAtTime(0.32, now + 0.035);
    rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    rumbleNoise.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(this.ctx.destination);
    rumbleNoise.start(now);
    rumbleNoise.stop(now + 0.7);

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(95, now + 0.01);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.62);
    subGain.gain.setValueAtTime(0.28, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.64);
    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(now + 0.01);
    subOsc.stop(now + 0.66);
  }

  // Over Trigger grand epic multi-voice cathedral choir ("Ah / Oh" formant choir + sub swell)
  public playOverTrigger() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const ctx = this.ctx;

    const choirMaster = ctx.createGain();
    choirMaster.gain.setValueAtTime(0.001, now);
    choirMaster.gain.linearRampToValueAtTime(0.42, now + 0.28);
    choirMaster.gain.setValueAtTime(0.42, now + 1.55);
    choirMaster.gain.exponentialRampToValueAtTime(0.0008, now + 2.75);
    choirMaster.connect(ctx.destination);

    const formantConfigs = [
      { freq: 480, q: 2.4, gain: 0.7 },
      { freq: 920, q: 2.8, gain: 0.62 },
      { freq: 2350, q: 3.4, gain: 0.34 },
    ];
    const formantInputs = formantConfigs.map(({ freq, q, gain }) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq, now);
      bp.Q.setValueAtTime(q, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, now);

      bp.connect(g);
      g.connect(choirMaster);
      return bp;
    });

    const vibratoLfo = ctx.createOscillator();
    const vibratoDepth = ctx.createGain();
    vibratoLfo.type = 'sine';
    vibratoLfo.frequency.setValueAtTime(5.2, now);
    vibratoDepth.gain.setValueAtTime(3.2, now);
    vibratoLfo.connect(vibratoDepth);
    vibratoLfo.start(now);
    vibratoLfo.stop(now + 2.85);

    const choirChords = [
      {
        start: 0.0,
        dur: 0.85,
        freqs: [174.61, 220.0, 261.63, 329.63, 392.0, 523.25],
        bass: 87.31,
      },
      {
        start: 0.68,
        dur: 2.05,
        freqs: [196.0, 261.63, 329.63, 392.0, 493.88, 587.33, 783.99],
        bass: 65.41,
      },
    ];

    choirChords.forEach((chord) => {
      const t = now + chord.start;

      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(chord.bass, t);
      bassGain.gain.setValueAtTime(0.001, t);
      bassGain.gain.linearRampToValueAtTime(0.24, t + 0.22);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + chord.dur);
      bassOsc.connect(bassGain);
      bassGain.connect(choirMaster);
      bassOsc.start(t);
      bassOsc.stop(t + chord.dur + 0.05);

      chord.freqs.forEach((freq) => {
        [-14, 0, 14].forEach((detuneCents, voiceIdx) => {
          const osc = ctx.createOscillator();
          const vGain = ctx.createGain();
          osc.type = voiceIdx === 1 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          osc.detune.setValueAtTime(detuneCents, t);
          vibratoDepth.connect(osc.detune);

          vGain.gain.setValueAtTime(0.001, t);
          vGain.gain.linearRampToValueAtTime(voiceIdx === 1 ? 0.065 : 0.05, t + 0.24);
          vGain.gain.exponentialRampToValueAtTime(0.0008, t + chord.dur);

          osc.connect(vGain);
          formantInputs.forEach((bp) => vGain.connect(bp));
          osc.start(t);
          osc.stop(t + chord.dur + 0.06);
        });
      });
    });
  }

  // Guard shield
  public playGuard() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Damage check
  public playDamage() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'square';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.3);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  // Phase transition
  public playPhase() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Crisp rapid tabletop riffle-shuffle cascade SFX
  public playDeckShuffle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const sampleRate = ctx.sampleRate;
    const burstCount = 11;

    for (let i = 0; i < burstCount; i++) {
      const startAt = now + i * 0.036;
      const len = Math.max(1, Math.floor(sampleRate * 0.028));
      const buffer = ctx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let s = 0; s < len; s++) {
        data[s] = (Math.random() * 2 - 1) * (1 - s / len);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.8, startAt);
      filter.frequency.setValueAtTime(1750 + (i % 2 === 0 ? 350 : -150) + i * 45, startAt);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.14, startAt + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.026);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(startAt);
      noise.stop(startAt + 0.028);
    }

    // Crisp final deck-cut tap
    const cutAt = now + 0.62;
    const osc = ctx.createOscillator();
    const cutGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, cutAt);
    osc.frequency.exponentialRampToValueAtTime(110, cutAt + 0.07);
    cutGain.gain.setValueAtTime(0.12, cutAt);
    cutGain.gain.exponentialRampToValueAtTime(0.001, cutAt + 0.075);
    osc.connect(cutGain);
    cutGain.connect(ctx.destination);
    osc.start(cutAt);
    osc.stop(cutAt + 0.08);
  }
}

export const soundFx = new SoundManager();
