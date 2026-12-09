import { GAME_META } from '../config.js';

/**
 * Persists level progression (Levels 1-10), sequential unlocking, high scores,
 * best times, and audio settings in LocalStorage.
 */
export class SaveSystem {
  constructor(storage = null) {
    this.storage = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    this.storageKey = GAME_META.storageKey;
    this.totalLevels = GAME_META.totalLevels;
    this.data = this.load();
  }

  getDefaultData() {
    const levels = {};
    for (let i = 1; i <= this.totalLevels; i++) {
      levels[i] = { completed: false, bestScore: 0, bestTimeRemaining: 0 };
    }
    return {
      unlockedLevel: 1,
      muted: false,
      levels
    };
  }

  load() {
    const defaults = this.getDefaultData();
    if (!this.storage) return defaults;

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);

      const rawUnlocked = Number(parsed.unlockedLevel) || 1;
      const unlockedLevel = Math.max(1, Math.min(this.totalLevels, Math.floor(rawUnlocked)));

      const levels = {};
      for (let i = 1; i <= this.totalLevels; i++) {
        levels[i] = { ...defaults.levels[i], ...(parsed.levels?.[i] || {}) };
      }

      return {
        unlockedLevel,
        muted: Boolean(parsed.muted),
        levels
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

  isLevelUnlocked(levelNum) {
    return Number(levelNum) >= 1 && Number(levelNum) <= this.data.unlockedLevel;
  }

  recordLevelCompletion(levelNum, score, timeRemaining) {
    const key = Math.max(1, Math.min(this.totalLevels, Math.floor(Number(levelNum) || 1)));
    const entry = this.data.levels[key];
    entry.completed = true;
    if (score > entry.bestScore) {
      entry.bestScore = score;
    }
    if (timeRemaining > entry.bestTimeRemaining) {
      entry.bestTimeRemaining = Math.round(timeRemaining);
    }
    if (key < this.totalLevels && this.data.unlockedLevel <= key) {
      this.data.unlockedLevel = key + 1;
    }
    this.save();
    return this.data;
  }

  setMuted(muted) {
    this.data.muted = Boolean(muted);
    this.save();
  }

  getTotalBestScore() {
    let total = 0;
    for (let i = 1; i <= this.totalLevels; i++) {
      total += this.data.levels[i]?.bestScore || 0;
    }
    return total;
  }
}
