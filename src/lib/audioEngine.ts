"use client";

export type PadId = "kick" | "snare" | "hihat" | "bass808" | "stab" | "chord" | "blip" | "crackle";

export interface PadDefinition {
  id: PadId;
  keyLabel: string;
  keyCode: string;
  name: string;
  accent: string;
}

export const SAMPLE_PADS: PadDefinition[] = [
  { id: "kick", keyLabel: "Q", keyCode: "KeyQ", name: "TAPE KICK", accent: "#e0533c" },
  { id: "snare", keyLabel: "W", keyCode: "KeyW", name: "RIM SNARE", accent: "#f2a93b" },
  { id: "hihat", keyLabel: "E", keyCode: "KeyE", name: "GHUNGROO HAT", accent: "#3ea89c" },
  { id: "bass808", keyLabel: "R", keyCode: "KeyR", name: "TABLA BAYAN", accent: "#e0533c" },
  { id: "stab", keyLabel: "A", keyCode: "KeyA", name: "REED STAB", accent: "#f2a93b" },
  { id: "chord", keyLabel: "S", keyCode: "KeyS", name: "HARMONIUM", accent: "#3ea89c" },
  { id: "blip", keyLabel: "D", keyCode: "KeyD", name: "BANSURI BLIP", accent: "#d97757" },
  { id: "crackle", keyLabel: "F", keyCode: "KeyF", name: "RADIO STATIC", accent: "#c9a86a" },
];

class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private tapeBus: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private walkmanPlaying = false;
  private walkmanTimer: number | null = null;
  private walkmanStep = 0;
  private droneNodes: { stop: () => void } | null = null;
  private seqTimer: number | null = null;
  private seqStep = 0;
  private seqPattern: Record<PadId, boolean[]> = {
    kick: [true, false, false, false, true, false, true, false],
    snare: [false, false, true, false, false, false, true, false],
    hihat: [true, true, true, true, true, true, true, true],
    bass808: [false, false, false, true, false, true, false, false],
    stab: [false, false, false, false, false, true, false, false],
    chord: [true, false, false, false, false, false, false, false],
    blip: [false, false, false, true, false, false, false, true],
    crackle: [true, false, false, false, true, false, false, false],
  };

  private createSoftClipCurve(): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * 1.45);
    }
    return curve;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      // Shared Cassette Tape Bus: soft saturation + 3600 Hz warm lowpass
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.createSoftClipCurve();
      shaper.oversample = "2x";

      const tapeLp = this.ctx.createBiquadFilter();
      tapeLp.type = "lowpass";
      tapeLp.frequency.value = 3600;
      tapeLp.Q.value = 0.65;

      shaper.connect(tapeLp);
      tapeLp.connect(this.masterGain);
      this.tapeBus = shaper;

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOutputNode(): AudioNode | null {
    return this.tapeBus ?? this.masterGain;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): boolean {
    this.muted = mute;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.72, ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.muted);
  }

  public isWalkmanPlaying(): boolean {
    return this.walkmanPlaying;
  }

  public playMechanicalClick(eject = false): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(eject ? 230 : 410, now);
    osc.frequency.exponentialRampToValueAtTime(eject ? 92 : 135, now + 0.045);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = eject ? 1150 : 2250;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.04);
    }
  }

  public playKeyClack(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const pitchJitter = 0.92 + Math.random() * 0.16;

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2900 * pitchJitter;
      bp.Q.value = 1.5;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.22, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      noise.start(now);
      noise.stop(now + 0.03);
    }

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(205 * pitchJitter, now + 0.006);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.045);
    g.gain.setValueAtTime(0.24, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(out);
    osc.start(now + 0.006);
    osc.stop(now + 0.055);
  }

  public toggleWalkman(): boolean {
    if (this.walkmanPlaying) {
      this.stopWalkman();
      this.playMechanicalClick(true);
      return false;
    } else {
      this.playMechanicalClick(false);
      this.startWalkman();
      return true;
    }
  }

  private startTanpuraDrone(ctx: AudioContext, out: AudioNode): void {
    this.stopTanpuraDrone();
    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(290, now);
    lp.Q.value = 1.4;
    lp.connect(out);

    // Breathing filter LFO (0.16 Hz, ±90 Hz)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);

    // Sa (A1 = 55 Hz)
    const sa = ctx.createOscillator();
    const saGain = ctx.createGain();
    sa.type = "sawtooth";
    sa.frequency.value = 55;
    saGain.gain.setValueAtTime(0.001, now);
    saGain.gain.linearRampToValueAtTime(0.032, now + 0.8);
    sa.connect(saGain);
    saGain.connect(lp);

    // Pa (E2 = 82.41 Hz)
    const pa = ctx.createOscillator();
    const paGain = ctx.createGain();
    pa.type = "triangle";
    pa.frequency.value = 82.41;
    pa.detune.value = 3;
    paGain.gain.setValueAtTime(0.001, now);
    paGain.gain.linearRampToValueAtTime(0.028, now + 0.9);
    pa.connect(paGain);
    paGain.connect(lp);

    sa.start(now);
    pa.start(now);
    lfo.start(now);

    this.droneNodes = {
      stop: () => {
        try {
          const stopAt = ctx.currentTime + 0.12;
          saGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
          paGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
          sa.stop(stopAt);
          pa.stop(stopAt);
          lfo.stop(stopAt);
        } catch {
          // Ignore already-stopped oscillators
        }
      },
    };
  }

  private stopTanpuraDrone(): void {
    if (this.droneNodes) {
      this.droneNodes.stop();
      this.droneNodes = null;
    }
  }

  private startWalkman(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out) return;
    this.walkmanPlaying = true;
    this.walkmanStep = 0;

    this.startTanpuraDrone(ctx, out);

    // 82 BPM swung 8th-note pocket (Lifafa / PCRC 2 AM vibe)
    const stepMs = (60 / 82 / 2) * 1000;
    const chords = [
      [220, 261.63, 329.63, 392.0, 493.88], // Am9
      [174.61, 220, 261.63, 329.63], // Fmaj7
      [146.83, 220, 261.63, 329.63], // Dm9
      [164.81, 220, 246.94, 293.66], // E7sus4
    ];

    const tick = () => {
      if (!this.walkmanPlaying) return;
      const step = this.walkmanStep % 16;
      const bar = Math.floor(step / 4);
      const swingOffset = step % 2 === 1 ? 0.026 : 0;

      if (step === 0 || step === 8) {
        this.triggerPad("kick", 0.34, swingOffset);
      }
      if (step === 3 || step === 10 || step === 14) {
        this.triggerPad("bass808", 0.24, swingOffset);
      }
      if (step === 4 || step === 12) {
        this.triggerPad("snare", 0.22, swingOffset);
      }
      if (step % 2 === 0) {
        this.triggerPad("hihat", 0.13, swingOffset);
      } else if (step === 5 || step === 7 || step === 13 || step === 15) {
        this.triggerPad("hihat", 0.065, swingOffset);
      }
      if (step % 4 === 0) {
        this.playWarmChord(chords[bar % chords.length], 0.11, swingOffset);
      }
      if (step === 0) {
        this.triggerPad("crackle", 0.08, 0);
      }

      this.walkmanStep++;
    };

    tick();
    this.walkmanTimer = window.setInterval(tick, stepMs);
  }

  public stopWalkman(): void {
    this.walkmanPlaying = false;
    this.stopTanpuraDrone();
    if (this.walkmanTimer !== null) {
      window.clearInterval(this.walkmanTimer);
      this.walkmanTimer = null;
    }
  }

  private playWarmChord(freqs: number[], level: number, timeOffset = 0): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out) return;
    const now = ctx.currentTime + timeOffset;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(580, now + 1.4);
    lp.Q.value = 1.9;
    lp.connect(out);

    // Walkman tape wow/flutter LFO
    const wow = ctx.createOscillator();
    const wowGain = ctx.createGain();
    wow.type = "sine";
    wow.frequency.value = 0.42;
    wowGain.gain.value = 8;
    wow.connect(wowGain);
    wow.start(now);
    wow.stop(now + 1.55);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);
      wowGain.connect(osc.detune);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(level / freqs.length, now + 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      osc.connect(g);
      g.connect(lp);
      osc.start(now);
      osc.stop(now + 1.5);
    });
  }

  public triggerPad(pad: PadId, volume = 0.55, timeOffset = 0): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out) return;
    const now = ctx.currentTime + timeOffset;

    switch (pad) {
      case "kick": {
        // TAPE KICK: warm sine drop + subtle 8ms click
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 300;
        lp.connect(out);

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(43, now + 0.13);
        g.gain.setValueAtTime(volume, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g);
        g.connect(lp);
        osc.start(now);
        osc.stop(now + 0.26);

        const click = ctx.createOscillator();
        const cg = ctx.createGain();
        click.type = "triangle";
        click.frequency.setValueAtTime(260, now);
        click.frequency.exponentialRampToValueAtTime(80, now + 0.012);
        cg.gain.setValueAtTime(volume * 0.25, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
        click.connect(cg);
        cg.connect(out);
        click.start(now);
        click.stop(now + 0.018);
        break;
      }
      case "snare": {
        // RIM SNARE: tighter woody crack
        if (this.noiseBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = 1650;
          bp.Q.value = 1.5;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(volume * 0.68, now);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          noise.connect(bp);
          bp.connect(ng);
          ng.connect(out);
          noise.start(now);
          noise.stop(now + 0.15);
        }
        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(185, now);
        body.frequency.exponentialRampToValueAtTime(98, now + 0.08);
        bg.gain.setValueAtTime(volume * 0.48, now);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        body.connect(bg);
        bg.connect(out);
        body.start(now);
        body.stop(now + 0.11);
        break;
      }
      case "hihat": {
        // GHUNGROO HAT: crisp hat + 2 ankle-bell metallic partials
        if (this.noiseBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const hp = ctx.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.value = 7200;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(volume * 0.42, now);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
          noise.connect(hp);
          hp.connect(ng);
          ng.connect(out);
          noise.start(now);
          noise.stop(now + 0.075);
        }
        [4180, 6420].forEach((freq) => {
          const bell = ctx.createOscillator();
          const bg = ctx.createGain();
          bell.type = "triangle";
          bell.frequency.setValueAtTime(freq, now);
          bg.gain.setValueAtTime(volume * 0.13, now);
          bg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
          bell.connect(bg);
          bg.connect(out);
          bell.start(now);
          bell.stop(now + 0.085);
        });
        break;
      }
      case "bass808": {
        // TABLA BAYAN: 808-weight pitch-scoop up then down
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 360;
        lp.connect(out);

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(78, now);
        osc.frequency.exponentialRampToValueAtTime(124, now + 0.04);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.34);
        g.gain.setValueAtTime(volume * 0.85, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        osc.connect(g);
        g.connect(lp);
        osc.start(now);
        osc.stop(now + 0.46);

        const harm = ctx.createOscillator();
        const hg = ctx.createGain();
        harm.type = "triangle";
        harm.frequency.setValueAtTime(156, now);
        harm.frequency.exponentialRampToValueAtTime(248, now + 0.04);
        harm.frequency.exponentialRampToValueAtTime(116, now + 0.28);
        hg.gain.setValueAtTime(volume * 0.18, now);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        harm.connect(hg);
        hg.connect(lp);
        harm.start(now);
        harm.stop(now + 0.34);
        break;
      }
      case "stab": {
        // REED STAB: Am(maj7) Lifafa-tinged harmonium/brass stab
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2200, now);
        lp.frequency.exponentialRampToValueAtTime(480, now + 0.28);
        lp.Q.value = 2.0;
        lp.connect(out);

        [220, 261.63, 329.63, 415.3].forEach((freq) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(volume * 0.16, now + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(g);
          g.connect(lp);
          osc.start(now);
          osc.stop(now + 0.3);
        });
        break;
      }
      case "chord": {
        // HARMONIUM: warm Am9 chord with tape wow
        this.playWarmChord([220, 261.63, 329.63, 392.0, 493.88], volume * 0.52, timeOffset);
        break;
      }
      case "blip": {
        // BANSURI BLIP: breathy bamboo-flute meend ornament
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.07);
        osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.2);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(volume * 0.34, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.26);

        if (this.noiseBuffer) {
          const breath = ctx.createBufferSource();
          breath.buffer = this.noiseBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = 1400;
          bp.Q.value = 3;
          const bg = ctx.createGain();
          bg.gain.setValueAtTime(volume * 0.1, now);
          bg.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
          breath.connect(bp);
          bp.connect(bg);
          bg.connect(out);
          breath.start(now);
          breath.stop(now + 0.07);
        }
        break;
      }
      case "crackle": {
        // RADIO STATIC: warm AM radio bed + vinyl micro-pops
        if (this.noiseBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = 1350;
          bp.Q.value = 1.4;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(volume * 0.14, now);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
          noise.connect(bp);
          bp.connect(ng);
          ng.connect(out);
          noise.start(now);
          noise.stop(now + 0.75);

          [0.08, 0.31].forEach((offset) => {
            const pop = ctx.createBufferSource();
            pop.buffer = this.noiseBuffer!;
            const hp = ctx.createBiquadFilter();
            hp.type = "highpass";
            hp.frequency.value = 3800;
            const pg = ctx.createGain();
            pg.gain.setValueAtTime(volume * 0.18, now + offset);
            pg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.012);
            pop.connect(hp);
            hp.connect(pg);
            pg.connect(out);
            pop.start(now + offset);
            pop.stop(now + offset + 0.015);
          });
        }
        break;
      }
    }
  }

  public startSequencer(onStep: (step: number, triggered: PadId[]) => void): void {
    this.stopSequencer();
    this.ensureContext();
    this.seqStep = 0;
    const stepMs = 220;

    const runStep = () => {
      const step = this.seqStep % 8;
      const swingOffset = step % 2 === 1 ? 0.022 : 0;
      const triggered: PadId[] = [];
      (Object.keys(this.seqPattern) as PadId[]).forEach((padId) => {
        if (this.seqPattern[padId][step]) {
          this.triggerPad(padId, 0.36, swingOffset);
          triggered.push(padId);
        }
      });
      onStep(step, triggered);
      this.seqStep++;
    };

    runStep();
    this.seqTimer = window.setInterval(runStep, stepMs);
  }

  public stopSequencer(): void {
    if (this.seqTimer !== null) {
      window.clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
  }
}

export const audioEngine = new WebAudioEngine();
