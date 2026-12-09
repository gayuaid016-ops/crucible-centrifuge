/**
 * Procedural Web Audio API sound effects engine for G1531: Crucible Centrifuge.
 * Generates all metallic, molten, and UI sounds cleanly without external audio files.
 */
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', gain = 0.12, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(gain, now);
    vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this.playTone({ freq: 520, endFreq: 340, duration: 0.05, type: 'triangle', gain: 0.08 });
  }

  playEject() {
    this.playTone({ freq: 190, endFreq: 360, duration: 0.12, type: 'sine', gain: 0.06 });
  }

  playCollectSuccess() {
    this.playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.12, delay: 0 });
    this.playTone({ freq: 659.25, duration: 0.15, type: 'triangle', gain: 0.12, delay: 0.06 });
    this.playTone({ freq: 783.99, duration: 0.18, type: 'sine', gain: 0.1, delay: 0.12 });
  }

  playCollectWrong() {
    this.playTone({ freq: 210, endFreq: 130, duration: 0.22, type: 'sawtooth', gain: 0.11 });
  }

  playSlagImpact() {
    this.playTone({ freq: 145, endFreq: 55, duration: 0.28, type: 'square', gain: 0.14 });
    this.playTone({ freq: 95, endFreq: 42, duration: 0.3, type: 'sawtooth', gain: 0.12, delay: 0.03 });
  }

  playLevelComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      this.playTone({ freq, duration: 0.22, type: 'triangle', gain: 0.12, delay: idx * 0.09 });
    });
  }

  playGameOver() {
    const notes = [260, 210, 160, 110];
    notes.forEach((freq, idx) => {
      this.playTone({ freq, duration: 0.24, type: 'sawtooth', gain: 0.1, delay: idx * 0.11 });
    });
  }
}
