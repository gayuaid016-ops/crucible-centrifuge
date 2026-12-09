import { ScoringSystem } from '../systems/scoring.js';

/**
 * Manages gameplay overlay screens: Pause, Level Complete, Game Over, and Final Victory.
 */
export class ScreenController {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.screens = {
      pause: document.getElementById('screen-pause'),
      levelComplete: document.getElementById('screen-level-complete'),
      gameOver: document.getElementById('screen-game-over'),
      victory: document.getElementById('screen-victory')
    };

    this.el = {
      btnResume: document.getElementById('btn-resume'),
      btnPauseRestart: document.getElementById('btn-pause-restart'),
      btnPauseMenu: document.getElementById('btn-pause-menu'),

      completeTitle: document.getElementById('complete-title'),
      completeScore: document.getElementById('complete-score'),
      completeTime: document.getElementById('complete-time'),
      completeAccuracy: document.getElementById('complete-accuracy'),
      completeIntegrity: document.getElementById('complete-integrity'),
      btnNextLevel: document.getElementById('btn-next-level'),
      btnCompleteReplay: document.getElementById('btn-complete-replay'),
      btnCompleteMenu: document.getElementById('btn-complete-menu'),

      gameoverReason: document.getElementById('gameover-reason'),
      gameoverScore: document.getElementById('gameover-score'),
      gameoverOres: document.getElementById('gameover-ores'),
      btnGameoverRetry: document.getElementById('btn-gameover-retry'),
      btnGameoverMenu: document.getElementById('btn-gameover-menu'),

      victoryScore: document.getElementById('victory-score'),
      victoryTotalScore: document.getElementById('victory-total-score'),
      victoryTime: document.getElementById('victory-time'),
      victoryAccuracy: document.getElementById('victory-accuracy'),
      btnVictoryReplay: document.getElementById('btn-victory-replay'),
      btnVictoryLevels: document.getElementById('btn-victory-levels'),
      btnVictoryMenu: document.getElementById('btn-victory-menu')
    };

    this.bindEvents();
  }

  bindEvents() {
    this.el.btnResume?.addEventListener('click', () => this.handlers.onResume?.());
    this.el.btnPauseRestart?.addEventListener('click', () => this.handlers.onRestart?.());
    this.el.btnPauseMenu?.addEventListener('click', () => this.handlers.onMenu?.());

    this.el.btnNextLevel?.addEventListener('click', () => this.handlers.onNextLevel?.());
    this.el.btnCompleteReplay?.addEventListener('click', () => this.handlers.onRestart?.());
    this.el.btnCompleteMenu?.addEventListener('click', () => this.handlers.onMenu?.());

    this.el.btnGameoverRetry?.addEventListener('click', () => this.handlers.onRestart?.());
    this.el.btnGameoverMenu?.addEventListener('click', () => this.handlers.onMenu?.());

    this.el.btnVictoryReplay?.addEventListener('click', () => this.handlers.onRestart?.());
    this.el.btnVictoryLevels?.addEventListener('click', () => this.handlers.onLevelSelect?.());
    this.el.btnVictoryMenu?.addEventListener('click', () => this.handlers.onMenu?.());
  }

  hideAll() {
    Object.values(this.screens).forEach((s) => s?.classList.add('hidden'));
  }

  showPause() {
    this.hideAll();
    this.screens.pause?.classList.remove('hidden');
  }

  showLevelComplete(levelNum, scoring) {
    this.hideAll();
    const padded = String(levelNum).padStart(2, '0');
    if (this.el.completeTitle) {
      this.el.completeTitle.textContent = `STAGE ${padded} CLEARED`;
    }
    if (this.el.btnNextLevel) {
      this.el.btnNextLevel.textContent = `PROCEED TO STAGE ${levelNum + 1}`;
    }
    if (this.el.completeScore) {
      this.el.completeScore.textContent = String(scoring.score);
    }
    if (this.el.completeTime) {
      this.el.completeTime.textContent = ScoringSystem.formatTime(scoring.timeRemaining);
    }
    if (this.el.completeAccuracy) {
      this.el.completeAccuracy.textContent = `${scoring.getAccuracy()}%`;
    }
    if (this.el.completeIntegrity) {
      this.el.completeIntegrity.textContent = `${scoring.integrity}%`;
    }
    this.screens.levelComplete?.classList.remove('hidden');
  }

  showGameOver({ reason, scoring, oreSpawner }) {
    this.hideAll();
    if (this.el.gameoverReason) {
      this.el.gameoverReason.textContent = reason || 'Containment failure.';
    }
    if (this.el.gameoverScore) {
      this.el.gameoverScore.textContent = String(scoring.score);
    }
    if (this.el.gameoverOres && oreSpawner) {
      const totalTarget = Object.values(oreSpawner.targets).reduce((a, b) => a + b, 0);
      const totalCollected = Object.entries(oreSpawner.targets).reduce(
        (sum, [type, target]) => sum + Math.min(target, oreSpawner.collected[type] ?? 0),
        0
      );
      this.el.gameoverOres.textContent = `${totalCollected} / ${totalTarget}`;
    }
    this.screens.gameOver?.classList.remove('hidden');
  }

  showVictory({ scoring, totalHighScore }) {
    this.hideAll();
    if (this.el.victoryScore) {
      this.el.victoryScore.textContent = String(scoring.score);
    }
    if (this.el.victoryTotalScore) {
      this.el.victoryTotalScore.textContent = String(totalHighScore ?? scoring.score);
    }
    if (this.el.victoryTime) {
      this.el.victoryTime.textContent = ScoringSystem.formatTime(scoring.timeRemaining);
    }
    if (this.el.victoryAccuracy) {
      this.el.victoryAccuracy.textContent = `${scoring.getAccuracy()}%`;
    }
    this.screens.victory?.classList.remove('hidden');
  }
}
