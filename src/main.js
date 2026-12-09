import { Game } from './game.js';
import { MenuController } from './ui/menu.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Failed to locate #game-canvas element.');
  }

  const game = new Game(canvas);
  const menu = new MenuController({
    onStartLevel: (levelNum) => {
      menu.hideAllMenuOverlays();
      game.startLevel(levelNum);
    },
    onShowLevelSelect: () => {
      game.openLevelSelect();
      menu.showLevelSelect();
    },
    onBackToMenu: () => {
      game.returnToMenu();
      menu.showMainMenu();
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
