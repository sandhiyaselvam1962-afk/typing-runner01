/**
 * Typing Runner - Real-Time Typing & Word Validation Engine
 */
export class TypingEngine {
  constructor() {
    this.targetWord = '';
    this.typed = '';
    this.hadMistake = false;
    this.errorFlash = 0;
    this.lastCharCorrect = null;
  }

  setTarget(word) {
    const normalized = (word || '').toUpperCase().trim();
    if (this.targetWord === normalized) return;
    this.targetWord = normalized;
    this.typed = '';
    this.hadMistake = false;
    this.errorFlash = 0;
    this.lastCharCorrect = null;
  }

  clearTarget() {
    this.targetWord = '';
    this.typed = '';
    this.hadMistake = false;
    this.errorFlash = 0;
    this.lastCharCorrect = null;
  }

  update(dt) {
    if (this.errorFlash > 0) {
      this.errorFlash = Math.max(0, this.errorFlash - dt);
    }
  }

  processKey(rawKey) {
    if (!this.targetWord) return { status: 'ignored' };
    if (!rawKey || rawKey.length !== 1) return { status: 'ignored' };

    const ch = rawKey.toUpperCase();
    if (!/^[A-Z]$/.test(ch)) return { status: 'ignored' };

    const expected = this.targetWord[this.typed.length];
    if (ch === expected) {
      this.typed += ch;
      this.lastCharCorrect = true;
      if (this.typed.length === this.targetWord.length) {
        const result = {
          status: 'complete',
          word: this.targetWord,
          perfect: !this.hadMistake,
          char: ch,
        };
        this.clearTarget();
        return result;
      }
      return { status: 'correct', char: ch, progress: this.getProgress() };
    }

    this.hadMistake = true;
    this.errorFlash = 0.28;
    this.lastCharCorrect = false;
    return { status: 'incorrect', char: ch, expected };
  }

  getProgress() {
    if (!this.targetWord) return 0;
    return this.typed.length / this.targetWord.length;
  }

  getDisplayState() {
    return {
      word: this.targetWord,
      typed: this.typed,
      remaining: this.targetWord.slice(this.typed.length),
      errorFlash: this.errorFlash > 0,
      progress: this.getProgress(),
    };
  }
}
