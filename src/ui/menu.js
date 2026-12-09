/**
 * Manages Main Menu, Level Selection, and Instructions screen navigation.
 */
export class MenuController {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.screens = {
      mainMenu: document.getElementById('screen-main-menu'),
      levelSelect: document.getElementById('screen-level-select'),
      instructions: document.getElementById('screen-instructions')
    };

    this.elements = {
      bestScore: document.getElementById('menu-best-score'),
      unlockedLevel: document.getElementById('menu-unlocked-level'),
      lvl1Best: document.getElementById('lvl1-best-score'),
      lvl2Best: document.getElementById('lvl2-best-score'),
      btnStart: document.getElementById('btn-start-game'),
      btnLevelSelect: document.getElementById('btn-level-select'),
      btnInstructions: document.getElementById('btn-instructions'),
      btnPlayLevel1: document.getElementById('btn-play-level-1'),
      btnPlayLevel2: document.getElementById('btn-play-level-2'),
      btnLevelBack: document.getElementById('btn-level-back'),
      btnInstructionsBack: document.getElementById('btn-instructions-back')
    };

    this.bindEvents();
  }

  bindEvents() {
    this.elements.btnStart?.addEventListener('click', () => {
      this.handlers.onStartLevel?.(1);
    });

    this.elements.btnLevelSelect?.addEventListener('click', () => {
      this.handlers.onShowLevelSelect?.();
    });

    this.elements.btnInstructions?.addEventListener('click', () => {
      this.showInstructions();
    });

    this.elements.btnPlayLevel1?.addEventListener('click', () => {
      this.handlers.onStartLevel?.(1);
    });

    this.elements.btnPlayLevel2?.addEventListener('click', () => {
      this.handlers.onStartLevel?.(2);
    });

    this.elements.btnLevelBack?.addEventListener('click', () => {
      this.handlers.onBackToMenu?.();
    });

    this.elements.btnInstructionsBack?.addEventListener('click', () => {
      this.hideAllMenuOverlays();
      this.showMainMenu();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !this.screens.instructions?.classList.contains('hidden')) {
        this.hideAllMenuOverlays();
        this.showMainMenu();
      }
    });
  }

  hideAllMenuOverlays() {
    this.screens.mainMenu?.classList.add('hidden');
    this.screens.levelSelect?.classList.add('hidden');
    this.screens.instructions?.classList.add('hidden');
  }

  showMainMenu() {
    this.hideAllMenuOverlays();
    this.screens.mainMenu?.classList.remove('hidden');
  }

  showLevelSelect() {
    this.hideAllMenuOverlays();
    this.screens.levelSelect?.classList.remove('hidden');
  }

  showInstructions() {
    this.hideAllMenuOverlays();
    this.screens.instructions?.classList.remove('hidden');
  }

  updateStats(saveData) {
    if (!saveData) return;
    const lvl1 = saveData.levels?.[1]?.bestScore || 0;
    const lvl2 = saveData.levels?.[2]?.bestScore || 0;
    const totalBest = lvl1 + lvl2;
    const unlocked = saveData.unlockedLevel || 1;

    if (this.elements.bestScore) {
      this.elements.bestScore.textContent = String(totalBest);
    }
    if (this.elements.unlockedLevel) {
      this.elements.unlockedLevel.textContent = `LEVEL ${unlocked}`;
    }
    if (this.elements.lvl1Best) {
      this.elements.lvl1Best.textContent = String(lvl1);
    }
    if (this.elements.lvl2Best) {
      this.elements.lvl2Best.textContent = String(lvl2);
    }
  }
}
