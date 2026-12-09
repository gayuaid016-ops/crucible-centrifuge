import { Game } from './game.js';
import { GAME_META } from './config.js';
import { GAME_STATES } from './core/gameState.js';
import { SaveSystem } from './systems/saveSystem.js';
import { MenuController } from './ui/menu.js';
import { HudController } from './ui/hud.js';
import { ScreenController } from './ui/screens.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Failed to locate #game-canvas element.');
  }

  const saveSystem = new SaveSystem();
  const game = new Game(canvas);
  game.audio.setMuted(saveSystem.data.muted);

  const hud = new HudController({
    onTogglePause: () => game.togglePause(),
    onRestart: () => game.restartLevel(),
    onMenu: () => game.returnToMenu(),
    onToggleMute: () => {
      const muted = game.audio.toggleMute();
      saveSystem.setMuted(muted);
      hud.setMuteLabel(muted);
    }
  });
  hud.setMuteLabel(saveSystem.data.muted);
  game.attachHud(hud);

  const screens = new ScreenController({
    onResume: () => game.togglePause(),
    onRestart: () => {
      screens.hideAll();
      game.restartLevel();
    },
    onNextLevel: () => {
      screens.hideAll();
      const nextLevel = Math.min(GAME_META.totalLevels, game.currentLevelNumber + 1);
      game.startLevel(nextLevel);
    },
    onLevelSelect: () => {
      screens.hideAll();
      game.openLevelSelect();
    },
    onMenu: () => {
      screens.hideAll();
      game.returnToMenu();
    }
  });

  const menu = new MenuController({
    onStartLevel: (levelNum) => {
      if (!saveSystem.isLevelUnlocked(levelNum)) {
        hud.showToast(`STAGE ${levelNum} LOCKED — CLEAR STAGE ${levelNum - 1} FIRST`);
        return;
      }
      menu.hideAllMenuOverlays();
      screens.hideAll();
      game.audio.playClick();
      game.startLevel(levelNum);
    },
    onShowLevelSelect: () => {
      game.audio.playClick();
      game.openLevelSelect();
      menu.showLevelSelect();
    },
    onBackToMenu: () => {
      game.audio.playClick();
      game.returnToMenu();
      menu.showMainMenu();
    }
  });

  game.stateManager.onChange((nextState) => {
    game.syncHud();
    if (nextState === GAME_STATES.MAIN_MENU) {
      screens.hideAll();
      menu.updateStats(saveSystem.data);
      menu.showMainMenu();
    } else if (nextState === GAME_STATES.LEVEL_SELECT) {
      screens.hideAll();
      menu.updateStats(saveSystem.data);
      menu.showLevelSelect();
    } else if (game.stateManager.isPlaying()) {
      menu.hideAllMenuOverlays();
      screens.hideAll();
    } else if (game.stateManager.isPaused()) {
      screens.showPause();
    } else if (nextState === GAME_STATES.GAME_OVER) {
      screens.showGameOver({
        reason: game.gameOverReason,
        scoring: game.scoring,
        oreSpawner: game.oreSpawner
      });
    } else if (nextState === GAME_STATES.FINAL_VICTORY) {
      saveSystem.recordLevelCompletion(GAME_META.totalLevels, game.scoring.score, game.scoring.timeRemaining);
      menu.updateStats(saveSystem.data);
      screens.showVictory({
        scoring: game.scoring,
        totalHighScore: saveSystem.getTotalBestScore()
      });
    } else {
      const match = /^LEVEL_(\d+)_COMPLETED$/.exec(nextState);
      if (match) {
        const clearedLevel = Number(match[1]);
        if (clearedLevel < GAME_META.totalLevels) {
          saveSystem.recordLevelCompletion(clearedLevel, game.scoring.score, game.scoring.timeRemaining);
          menu.updateStats(saveSystem.data);
          screens.showLevelComplete(clearedLevel, game.scoring);
        }
      }
    }
  });

  menu.updateStats(saveSystem.data);
  menu.showMainMenu();
  window.addEventListener('resize', () => game.resizeCanvas());
  window.addEventListener('orientationchange', () => game.resizeCanvas());
  game.start();

  window.__CRUCIBLE_GAME__ = game;
  window.__CRUCIBLE_MENU__ = menu;
  window.__CRUCIBLE_SAVE__ = saveSystem;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
