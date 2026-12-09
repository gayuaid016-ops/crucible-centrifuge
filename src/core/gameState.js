/**
 * Finite State Machine for G1531: Crucible Centrifuge.
 * Covers all 10 required game states and clean transitions.
 */

export const GAME_STATES = Object.freeze({
  MAIN_MENU: 'MAIN_MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  LEVEL_1_PLAYING: 'LEVEL_1_PLAYING',
  LEVEL_1_PAUSED: 'LEVEL_1_PAUSED',
  LEVEL_1_COMPLETED: 'LEVEL_1_COMPLETED',
  LEVEL_2_PLAYING: 'LEVEL_2_PLAYING',
  LEVEL_2_PAUSED: 'LEVEL_2_PAUSED',
  LEVEL_2_COMPLETED: 'LEVEL_2_COMPLETED',
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY'
});

const VALID_STATES = new Set(Object.values(GAME_STATES));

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

    if (nextState === GAME_STATES.LEVEL_1_PLAYING) this.activeLevel = 1;
    if (nextState === GAME_STATES.LEVEL_2_PLAYING) this.activeLevel = 2;

    for (const listener of this.listeners) {
      listener(this.current, this.previous);
    }
  }

  isPlaying() {
    return (
      this.current === GAME_STATES.LEVEL_1_PLAYING ||
      this.current === GAME_STATES.LEVEL_2_PLAYING
    );
  }

  isPaused() {
    return (
      this.current === GAME_STATES.LEVEL_1_PAUSED ||
      this.current === GAME_STATES.LEVEL_2_PAUSED
    );
  }

  isInLevel() {
    return this.isPlaying() || this.isPaused();
  }

  getPlayingStateForLevel(levelNum) {
    return levelNum === 2 ? GAME_STATES.LEVEL_2_PLAYING : GAME_STATES.LEVEL_1_PLAYING;
  }

  getPausedStateForLevel(levelNum) {
    return levelNum === 2 ? GAME_STATES.LEVEL_2_PAUSED : GAME_STATES.LEVEL_1_PAUSED;
  }

  getCompletedStateForLevel(levelNum) {
    return levelNum === 2 ? GAME_STATES.LEVEL_2_COMPLETED : GAME_STATES.LEVEL_1_COMPLETED;
  }

  togglePause() {
    if (this.current === GAME_STATES.LEVEL_1_PLAYING) {
      this.setState(GAME_STATES.LEVEL_1_PAUSED);
      return true;
    }
    if (this.current === GAME_STATES.LEVEL_1_PAUSED) {
      this.setState(GAME_STATES.LEVEL_1_PLAYING);
      return true;
    }
    if (this.current === GAME_STATES.LEVEL_2_PLAYING) {
      this.setState(GAME_STATES.LEVEL_2_PAUSED);
      return true;
    }
    if (this.current === GAME_STATES.LEVEL_2_PAUSED) {
      this.setState(GAME_STATES.LEVEL_2_PLAYING);
      return true;
    }
    return false;
  }
}
