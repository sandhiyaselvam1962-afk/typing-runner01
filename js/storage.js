/**
 * Typing Runner - Level Progression & Persistent Storage
 */
const STORAGE_KEY = 'typing_runner_progress_v1';

const DEFAULT_DATA = {
  unlockedLevel: 1,
  completedLevels: [],
  highScores: {},
  stars: {},
  settings: {
    sfx: true,
    music: true,
  },
};

export class StorageManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_DATA,
        ...parsed,
        settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
        highScores: { ...(parsed.highScores || {}) },
        stars: { ...(parsed.stars || {}) },
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  isLevelUnlocked(levelId) {
    return levelId <= this.data.unlockedLevel;
  }

  isLevelCompleted(levelId) {
    return this.data.completedLevels.includes(levelId);
  }

  getHighScore(levelId) {
    return this.data.highScores[levelId] || 0;
  }

  getStars(levelId) {
    return this.data.stars[levelId] || 0;
  }

  recordLevelComplete(levelId, score, stars) {
    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
    }
    if (levelId >= this.data.unlockedLevel && levelId < 6) {
      this.data.unlockedLevel = levelId + 1;
    }
    if (score > (this.data.highScores[levelId] || 0)) {
      this.data.highScores[levelId] = score;
    }
    if (stars > (this.data.stars[levelId] || 0)) {
      this.data.stars[levelId] = stars;
    }
    this.save();
  }

  setSetting(key, value) {
    this.data.settings[key] = Boolean(value);
    this.save();
  }

  getSettings() {
    return { ...this.data.settings };
  }

  resetAll() {
    this.data = structuredClone(DEFAULT_DATA);
    this.save();
  }
}
