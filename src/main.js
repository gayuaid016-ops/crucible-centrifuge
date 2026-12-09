import { Game } from './game.js';
import { GAME_STATES } from './core/gameState.js';
import { MenuController } from './ui/menu.js';
import { HudController } from './ui/hud.js';
import { ScreenController } from './ui/screens.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Failed to locate #game-canvas element.');
  }

  const game = new Game(canvas);
  const hud = new HudController({
    onTogglePause: () => game.togglePause(),
    onRestart: () => game.restartLevel(),
    onMenu: () => game.returnToMenu(),
    onToggleMute: () => {
      const muted = game.audio.toggleMute();
      hud.setMuteLabel(muted);
    }
  });
  game.attachHud(hud);

  const screens = new ScreenController({
    onResume: () => game.togglePause(),
    onRestart: () => {
      screens.hideAll();
      game.restartLevel();
    },
    onNextLevel: () => {
      screens.hideAll();
      game.startLevel(2);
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
      menu.showMainMenu();
    } else if (nextState === GAME_STATES.LEVEL_SELECT) {
      screens.hideAll();
      menu.showLevelSelect();
    } else if (nextState === GAME_STATES.LEVEL_1_PLAYING || nextState === GAME_STATES.LEVEL_2_PLAYING) {
      menu.hideAllMenuOverlays();
      screens.hideAll();
    } else if (nextState === GAME_STATES.LEVEL_1_PAUSED || nextState === GAME_STATES.LEVEL_2_PAUSED) {
      screens.showPause();
    } else if (nextState === GAME_STATES.LEVEL_1_COMPLETED) {
      screens.showLevelComplete(1, game.scoring);
    } else if (nextState === GAME_STATES.GAME_OVER) {
      screens.showGameOver({
        reason: game.gameOverReason,
        scoring: game.scoring,
        oreSpawner: game.oreSpawner
      });
    } else if (nextState === GAME_STATES.FINAL_VICTORY) {
      screens.showVictory({
        scoring: game.scoring,
        totalHighScore: game.scoring.score
      });
    }
  });

  menu.showMainMenu();
  window.addEventListener('resize', () => game.resizeCanvas());
  game.start();

  window.__CRUCIBLE_GAME__ = game;
  window.__CRUCIBLE_MENU__ = menu;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
