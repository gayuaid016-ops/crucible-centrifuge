import { PHYSICS_CONFIG } from '../config.js';

/**
 * Manages score, combo multiplier, countdown timer, crucible integrity, and accuracy stats.
 */
export class ScoringSystem {
  constructor() {
    this.reset(90);
  }

  reset(timeLimit = 90) {
    this.score = 0;
    this.combo = 1.0;
    this.maxCombo = 3.0;
    this.integrity = PHYSICS_CONFIG.integrityMax;
    this.timeLimit = timeLimit;
    this.timeRemaining = timeLimit;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.slagHits = 0;
    this.timeBonusAwarded = 0;
  }

  updateTimer(dt) {
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    return this.timeRemaining <= 0;
  }

  recordCorrectCollection(oreSpec) {
    const basePoints = oreSpec?.points ?? 100;
    const earned = Math.round(basePoints * this.combo);
    this.score += earned;
    this.correctCount += 1;
    this.combo = Math.min(this.maxCombo, Number((this.combo + 0.25).toFixed(2)));
    return earned;
  }

  recordWrongCollection() {
    this.score = Math.max(0, this.score - PHYSICS_CONFIG.wrongCollectorScorePenalty);
    this.combo = 1.0;
    this.wrongCount += 1;
    this.integrity = Math.max(0, this.integrity - PHYSICS_CONFIG.wrongCollectorIntegrityPenalty);
    return PHYSICS_CONFIG.wrongCollectorScorePenalty;
  }

  recordSlagHit() {
    this.score = Math.max(0, this.score - PHYSICS_CONFIG.slagScorePenalty);
    this.combo = 1.0;
    this.slagHits += 1;
    this.integrity = Math.max(0, this.integrity - PHYSICS_CONFIG.slagIntegrityPenalty);
    return PHYSICS_CONFIG.slagScorePenalty;
  }

  applyTimeBonus() {
    const bonus = Math.round(this.timeRemaining * 15);
    this.timeBonusAwarded = bonus;
    this.score += bonus;
    return bonus;
  }

  getAccuracy() {
    const total = this.correctCount + this.wrongCount + this.slagHits;
    if (total === 0) return 100;
    return Math.round((this.correctCount / total) * 100);
  }

  isIntegrityDepleted() {
    return this.integrity <= 0;
  }

  static formatTime(seconds) {
    const clamped = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
}
