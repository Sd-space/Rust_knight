const AUDIO_REGISTRY_KEY = "audio:muted";

export class AudioSystem {
  static get(scene) {
    if (!scene.game.rustKnightAudioSystem) {
      scene.game.rustKnightAudioSystem = new AudioSystem(scene.game);
    }

    return scene.game.rustKnightAudioSystem;
  }

  constructor(game) {
    this.game = game;
    this.soundManager = game.sound;
    this.registry = game.registry;
    this.context = this.soundManager?.context ?? null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.ambienceNodes = [];
    this.noiseBuffer = null;
    this.lastConveyorAt = 0;
    this.lastLaserWarningAt = 0;
    this.lastLaserActiveAt = 0;
    this.lastCrusherAt = 0;

    if (this.registry.get(AUDIO_REGISTRY_KEY) === undefined) {
      this.registry.set(AUDIO_REGISTRY_KEY, false);
    }

    if (this.canUseWebAudio()) {
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = this.isMuted() ? 0 : 1.35;
      this.masterGain.connect(this.context.destination);
      this.noiseBuffer = this.createNoiseBuffer();
    }
  }

  canUseWebAudio() {
    return !!(this.context && typeof this.context.createOscillator === "function");
  }

  ensureUnlocked() {
    if (!this.canUseWebAudio()) return false;

    try {
      if (this.soundManager?.locked) {
        this.soundManager.unlock();
      }

      if (this.context.state === "suspended") {
        this.context.resume();
      }
    } catch (_error) {
      return false;
    }

    return this.context.state !== "closed";
  }

  isMuted() {
    return !!this.registry.get(AUDIO_REGISTRY_KEY);
  }

  setMuted(muted) {
    this.registry.set(AUDIO_REGISTRY_KEY, muted);

    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1.35, this.context.currentTime);
    }
  }

  toggleMuted() {
    const nextMuted = !this.isMuted();
    this.setMuted(nextMuted);
    return nextMuted;
  }

  startAmbience(mode = "menu") {
    if (!this.ensureUnlocked() || this.isMuted()) return;

    this.stopAmbience();

    const now = this.context.currentTime;
    const gain = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    const lfo = this.context.createOscillator();
    const lfoGain = this.context.createGain();
    const lowOsc = this.context.createOscillator();
    const midOsc = this.context.createOscillator();

    gain.gain.value = mode === "game" ? 0.11 : 0.07;
    filter.type = "lowpass";
    filter.frequency.value = mode === "game" ? 740 : 520;
    lfo.type = "sine";
    lfo.frequency.value = mode === "game" ? 0.18 : 0.11;
    lfoGain.gain.value = mode === "game" ? 0.024 : 0.018;
    lowOsc.type = "sawtooth";
    lowOsc.frequency.value = mode === "game" ? 46 : 38;
    midOsc.type = "triangle";
    midOsc.frequency.value = mode === "game" ? 91 : 68;

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lowOsc.connect(filter);
    midOsc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    lfo.start(now);
    lowOsc.start(now);
    midOsc.start(now);

    this.ambienceGain = gain;
    this.ambienceNodes = [lfo, lfoGain, lowOsc, midOsc, filter];
  }

  stopAmbience() {
    if (!this.canUseWebAudio()) return;

    const now = this.context.currentTime;

    if (this.ambienceGain) {
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setValueAtTime(this.ambienceGain.gain.value, now);
      this.ambienceGain.gain.linearRampToValueAtTime(0.0001, now + 0.18);
    }

    this.ambienceNodes.forEach((node) => {
      if (typeof node.stop === "function") {
        try {
          node.stop(now + 0.2);
        } catch (_error) {
          // no-op
        }
      }
    });

    this.ambienceNodes = [];
    this.ambienceGain = null;
  }

  playStart() {
    this.playTone(240, 0.09, "triangle", { sweepTo: 390, volume: 0.08 });
    this.playTone(520, 0.12, "sine", { volume: 0.03, startOffset: 0.03 });
  }

  playJump() {
    this.playTone(480, 0.11, "square", { sweepTo: 700, volume: 0.11 });
    this.playTone(740, 0.08, "triangle", { volume: 0.05, startOffset: 0.02 });
  }

  playLand(intensity = 0.55) {
    this.playNoise(0.09, 0.03 * intensity, { lowpass: 980 });
    this.playTone(110, 0.08, "triangle", { volume: 0.03 * intensity, sweepTo: 82 });
  }

  playOverheat() {
    this.playTone(260, 0.46, "sawtooth", { sweepTo: 72, volume: 0.13 });
    this.playTone(140, 0.32, "square", { sweepTo: 60, volume: 0.08, startOffset: 0.02 });
    this.playNoise(0.24, 0.095, { lowpass: 1400, startOffset: 0.03 });
  }

  playRecovered() {
    this.playTone(230, 0.12, "triangle", { sweepTo: 340, volume: 0.05 });
    this.playTone(460, 0.1, "sine", { volume: 0.03, startOffset: 0.04 });
  }

  playPickup() {
    this.playTone(530, 0.1, "square", { sweepTo: 760, volume: 0.045 });
    this.playTone(920, 0.08, "sine", { volume: 0.02, startOffset: 0.05 });
  }

  playHazardHit() {
    this.playNoise(0.24, 0.12, { lowpass: 1000 });
    this.playTone(180, 0.18, "sawtooth", { sweepTo: 76, volume: 0.09 });
    this.playTone(96, 0.12, "triangle", { sweepTo: 52, volume: 0.06, startOffset: 0.03 });
  }

  playExit() {
    this.playTone(260, 0.12, "triangle", { sweepTo: 390, volume: 0.05 });
    this.playTone(392, 0.15, "triangle", { sweepTo: 590, volume: 0.045, startOffset: 0.05 });
    this.playTone(590, 0.2, "sine", { volume: 0.035, startOffset: 0.1 });
  }

  playGameOver() {
    this.stopAmbience();
    this.playTone(180, 0.18, "sawtooth", { sweepTo: 108, volume: 0.07 });
    this.playNoise(0.24, 0.04, { lowpass: 700, startOffset: 0.03 });
  }

  playLaserWarning() {
    const now = this.getNow();
    if (now - this.lastLaserWarningAt < 0.18) return;
    this.lastLaserWarningAt = now;

    this.playTone(740, 0.05, "square", { volume: 0.02 });
  }

  playLaserActive() {
    const now = this.getNow();
    if (now - this.lastLaserActiveAt < 0.3) return;
    this.lastLaserActiveAt = now;

    this.playTone(1200, 0.08, "square", { volume: 0.025 });
  }

  playCrusherImpact() {
    const now = this.getNow();
    if (now - this.lastCrusherAt < 0.3) return;
    this.lastCrusherAt = now;

    this.playNoise(0.18, 0.055, { lowpass: 820 });
    this.playTone(96, 0.12, "triangle", { volume: 0.035, sweepTo: 70 });
  }

  playConveyor() {
    const now = this.getNow();
    if (now - this.lastConveyorAt < 0.22) return;
    this.lastConveyorAt = now;

    this.playTone(320, 0.04, "triangle", { volume: 0.014, sweepTo: 280 });
  }

  getNow() {
    return this.canUseWebAudio() ? this.context.currentTime : 0;
  }

  playTone(frequency, duration, type, options = {}) {
    if (!this.ensureUnlocked() || this.isMuted()) return;

    const now = this.context.currentTime + (options.startOffset ?? 0);
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    const filter = options.lowpass ? this.context.createBiquadFilter() : null;
    const attack = options.attack ?? 0.005;
    const release = options.release ?? duration;
    const volume = options.volume ?? 0.04;

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    if (options.sweepTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, options.sweepTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + release);

    if (filter) {
      filter.type = "lowpass";
      filter.frequency.value = options.lowpass;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, volume, options = {}) {
    if (!this.ensureUnlocked() || this.isMuted() || !this.noiseBuffer) return;

    const now = this.context.currentTime + (options.startOffset ?? 0);
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    const filter = this.context.createBiquadFilter();

    source.buffer = this.noiseBuffer;
    filter.type = "lowpass";
    filter.frequency.value = options.lowpass ?? 1200;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  createNoiseBuffer() {
    const length = Math.max(1, Math.floor(this.context.sampleRate * 0.25));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    return buffer;
  }
}
