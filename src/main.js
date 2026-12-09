import { Game } from './game.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Failed to locate #game-canvas element.');
  }

  const game = new Game(canvas);
  window.addEventListener('resize', () => game.resizeCanvas());
  game.start();

  // Expose instance for debugging/inspection in dev tools without polluting gameplay
  window.__CRUCIBLE_GAME__ = game;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
