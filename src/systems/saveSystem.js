import { GAME_META } from '../config.js';

/**
 * Persists level progression, high scores, best times, and audio settings in LocalStorage.
 */
export class SaveSystem {
  constructor(storage = null) {
    this.storage = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    this.storageKey = GAME_META.storageKey;
    this.data = this.load();
  }

  getDefaultData() {
    return {
      unlockedLevel: 1,
      muted: false,
      levels: {
        1: { completed: false, bestScore: 0, bestTimeRemaining: 0 },
        2: { completed: false, bestScore: 0, bestTimeRemaining: 0 }
      }
    };
  }

  load() {
    const defaults = this.getDefaultData();
    if (!this.storage) return defaults;

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Number(parsed.unlockedLevel) >= 2 ? 2 : 1,
        muted: Boolean(parsed.muted),
        levels: {
          1: { ...defaults.levels[1], ...(parsed.levels?.[1] || {}) },
          2: { ...defaults.levels[2], ...(parsed.levels?.[2] || {}) }
        }
      };
    } catch {
      return defaults;
    }
  }

  save() {
    if (!this.storage) return false;
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(this.data));
      return true;
    } catch {
      return false;
    }
  }

  recordLevelCompletion(levelNum, score, timeRemaining) {
    const key = levelNum === 2 ? 2 : 1;
    const entry = this.data.levels[key];
    entry.completed = true;
    if (score > entry.bestScore) {
      entry.bestScore = score;
    }
    if (timeRemaining > entry.bestTimeRemaining) {
      entry.bestTimeRemaining = Math.round(timeRemaining);
    }
    if (key === 1 && this.data.unlockedLevel < 2) {
      this.data.unlockedLevel = 2;
    }
    this.save();
    return this.data;
  }

  setMuted(muted) {
    this.data.muted = Boolean(muted);
    this.save();
  }

  getTotalBestScore() {
    return (this.data.levels[1]?.bestScore || 0) + (this.data.levels[2]?.bestScore || 0);
  }
}
