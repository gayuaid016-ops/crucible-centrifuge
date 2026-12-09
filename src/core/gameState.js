import { GAME_META } from '../config.js';

/**
 * Finite State Machine for G1531: Crucible Centrifuge.
 * Supports Main Menu, Level Selection, Playing/Paused/Completed states for Levels 1–10,
 * Game Over, and Final Victory.
 */

const stateEntries = {
  MAIN_MENU: 'MAIN_MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY'
};

for (let level = 1; level <= GAME_META.totalLevels; level++) {
  stateEntries[`LEVEL_${level}_PLAYING`] = `LEVEL_${level}_PLAYING`;
  stateEntries[`LEVEL_${level}_PAUSED`] = `LEVEL_${level}_PAUSED`;
  stateEntries[`LEVEL_${level}_COMPLETED`] = `LEVEL_${level}_COMPLETED`;
}

export const GAME_STATES = Object.freeze(stateEntries);

const VALID_STATES = new Set(Object.values(GAME_STATES));
const LEVEL_STATE_REGEX = /^LEVEL_(\d+)_(PLAYING|PAUSED|COMPLETED)$/;

export class GameStateManager {
  constructor(initialState = GAME_STATES.MAIN_MENU) {
    this.current = VALID_STATES.has(initialState) ? initialState : GAME_STATES.MAIN_MENU;
    this.previous = null;
    this.activeLevel = 1;
    this.listeners = new Set();
  }

  onChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  setState(nextState) {
    if (!VALID_STATES.has(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    if (this.current === nextState) return;
    this.previous = this.current;
    this.current = nextState;

    const match = LEVEL_STATE_REGEX.exec(nextState);
    if (match) {
      this.activeLevel = Number(match[1]);
    }

    for (const listener of this.listeners) {
      listener(this.current, this.previous);
    }
  }

  isPlaying() {
    const match = LEVEL_STATE_REGEX.exec(this.current);
    return Boolean(match && match[2] === 'PLAYING');
  }

  isPaused() {
    const match = LEVEL_STATE_REGEX.exec(this.current);
    return Boolean(match && match[2] === 'PAUSED');
  }

  isInLevel() {
    return this.isPlaying() || this.isPaused();
  }

  clampLevel(levelNum) {
    const n = Number(levelNum) || 1;
    return Math.max(1, Math.min(GAME_META.totalLevels, Math.floor(n)));
  }

  getPlayingStateForLevel(levelNum) {
    return GAME_STATES[`LEVEL_${this.clampLevel(levelNum)}_PLAYING`];
  }

  getPausedStateForLevel(levelNum) {
    return GAME_STATES[`LEVEL_${this.clampLevel(levelNum)}_PAUSED`];
  }

  getCompletedStateForLevel(levelNum) {
    return GAME_STATES[`LEVEL_${this.clampLevel(levelNum)}_COMPLETED`];
  }

  togglePause() {
    const match = LEVEL_STATE_REGEX.exec(this.current);
    if (!match) return false;
    const level = Number(match[1]);
    const phase = match[2];
    if (phase === 'PLAYING') {
      this.setState(this.getPausedStateForLevel(level));
      return true;
    }
    if (phase === 'PAUSED') {
      this.setState(this.getPlayingStateForLevel(level));
      return true;
    }
    return false;
  }
}
