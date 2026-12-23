/**
 * Typing Runner - Scoring, Accuracy, WPM & Combo System
 */
export class ScoringSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctChars = 0;
    this.totalChars = 0;
    this.wordsCleared = 0;
    this.elapsedSeconds = 0;
  }

  tick(dt) {
    this.elapsedSeconds += dt;
  }

  recordChar(isCorrect) {
    this.totalChars += 1;
    if (isCorrect) {
      this.correctChars += 1;
    } else {
      this.combo = 0;
    }
  }

  recordWordComplete(isPerfect, isSpecial = false) {
    this.wordsCleared += 1;
    this.combo += 1;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    let points = 100;
    if (isPerfect) points += 50;
    points += Math.min(this.combo * 15, 150); // Combo bonus
    if (isSpecial) points += 300;

    this.score += points;
    return points;
  }

  recordLevelComplete(livesRemaining, maxLives) {
    let bonus = 500;
    if (livesRemaining === maxLives) bonus += 250;
    this.score += bonus;
    return bonus;
  }

  getAccuracy() {
    if (this.totalChars === 0) return 100;
    return Math.round((this.correctChars / this.totalChars) * 100);
  }

  getWPM() {
    const minutes = Math.max(this.elapsedSeconds / 60, 1 / 60);
    return Math.round((this.correctChars / 5) / minutes);
  }

  getStars(livesRemaining, maxLives) {
    const acc = this.getAccuracy();
    if (livesRemaining === maxLives && acc >= 92) return 3;
    if (livesRemaining >= 2 && acc >= 75) return 2;
    return 1;
  }

  getSnapshot() {
    return {
      score: this.score,
      combo: this.combo,
      maxCombo: this.maxCombo,
      wordsCleared: this.wordsCleared,
      accuracy: this.getAccuracy(),
      wpm: this.getWPM(),
    };
  }
}
