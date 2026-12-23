/**
 * Typing Runner - Web Audio API Sound Effects & Ambient Music
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (!this.musicEnabled) {
      this.stopMusic();
    } else if (this.ctx) {
      this.startMusic();
    }
  }

  playTone(freq, duration = 0.08, type = 'sine', volume = 0.12, slideTo = null) {
    if (!this.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playTypeCorrect() {
    this.playTone(620 + Math.random() * 80, 0.05, 'triangle', 0.08);
  }

  playTypeIncorrect() {
    this.playTone(190, 0.12, 'sawtooth', 0.09, 130);
  }

  playWordComplete(isSpecial = false) {
    if (isSpecial) {
      this.playTone(523, 0.12, 'triangle', 0.14);
      setTimeout(() => this.playTone(659, 0.12, 'triangle', 0.14), 80);
      setTimeout(() => this.playTone(784, 0.14, 'triangle', 0.14), 160);
      setTimeout(() => this.playTone(1046, 0.28, 'triangle', 0.16), 240);
      return;
    }
    this.playTone(523, 0.08, 'triangle', 0.11);
    setTimeout(() => this.playTone(784, 0.12, 'triangle', 0.11), 65);
  }

  playJump() {
    this.playTone(260, 0.12, 'sine', 0.09, 520);
  }

  playCollision() {
    this.playTone(150, 0.24, 'sawtooth', 0.15, 55);
  }

  playGameOver() {
    this.playTone(392, 0.18, 'triangle', 0.12);
    setTimeout(() => this.playTone(330, 0.18, 'triangle', 0.12), 160);
    setTimeout(() => this.playTone(262, 0.35, 'triangle', 0.14), 320);
  }

  playLevelComplete() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.18, 'triangle', 0.13), i * 110);
    });
  }

  playVictory() {
    const notes = [523, 659, 784, 1046, 784, 1046, 1318];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.2, 'triangle', 0.15), i * 120);
    });
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer !== null) return;
    this.unlock();
    const melody = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 349.2];
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = melody[this.musicStep % melody.length];
      this.musicStep += 1;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    }, 420);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
