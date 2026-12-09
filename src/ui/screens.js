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
      btnPauseMenu: document.getElementById('btn-pause-menu')
    };

    this.el.btnResume?.addEventListener('click', () => this.handlers.onResume?.());
    this.el.btnPauseRestart?.addEventListener('click', () => this.handlers.onRestart?.());
    this.el.btnPauseMenu?.addEventListener('click', () => this.handlers.onMenu?.());
  }

  hideAll() {
    Object.values(this.screens).forEach((s) => s?.classList.add('hidden'));
  }

  showPause() {
    this.hideAll();
    this.screens.pause?.classList.remove('hidden');
  }
}
