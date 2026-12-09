import { GAME_META } from '../config.js';
import { LEVEL_METADATA } from '../levels/index.js';

/**
 * Manages Main Menu, 10-Stage Level Selection, and Instructions screen navigation.
 */
export class MenuController {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.latestSaveData = null;

    this.screens = {
      mainMenu: document.getElementById('screen-main-menu'),
      levelSelect: document.getElementById('screen-level-select'),
      instructions: document.getElementById('screen-instructions')
    };

    this.elements = {
      bestScore: document.getElementById('menu-best-score'),
      unlockedLevel: document.getElementById('menu-unlocked-level'),
      levelGrid: document.getElementById('level-cards-grid'),
      btnStart: document.getElementById('btn-start-game'),
      btnLevelSelect: document.getElementById('btn-level-select'),
      btnInstructions: document.getElementById('btn-instructions'),
      btnLevelBack: document.getElementById('btn-level-back'),
      btnInstructionsBack: document.getElementById('btn-instructions-back')
    };

    this.bindEvents();
    this.renderLevelCards(null);
  }

  bindEvents() {
    this.elements.btnStart?.addEventListener('click', () => {
      const targetLevel = this.latestSaveData?.unlockedLevel || 1;
      this.handlers.onStartLevel?.(targetLevel);
    });

    this.elements.btnLevelSelect?.addEventListener('click', () => {
      this.handlers.onShowLevelSelect?.();
    });

    this.elements.btnInstructions?.addEventListener('click', () => {
      this.showInstructions();
    });

    this.elements.btnLevelBack?.addEventListener('click', () => {
      this.handlers.onBackToMenu?.();
    });

    this.elements.btnInstructionsBack?.addEventListener('click', () => {
      this.hideAllMenuOverlays();
      this.showMainMenu();
    });

    this.elements.levelGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-deploy-level]');
      if (!btn || btn.disabled) return;
      const levelNum = Number(btn.dataset.deployLevel);
      if (levelNum >= 1 && levelNum <= GAME_META.totalLevels) {
        this.handlers.onStartLevel?.(levelNum);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !this.screens.instructions?.classList.contains('hidden')) {
        this.hideAllMenuOverlays();
        this.showMainMenu();
      }
    });
  }

  renderLevelCards(saveData) {
    if (!this.elements.levelGrid) return;
    const unlockedMax = saveData?.unlockedLevel || 1;

    this.elements.levelGrid.innerHTML = LEVEL_METADATA.map((meta) => {
      const levelSave = saveData?.levels?.[meta.levelNumber] || {
        completed: false,
        bestScore: 0,
        bestTimeRemaining: 0
      };
      const unlocked = meta.levelNumber <= unlockedMax;
      const stageCode = String(meta.levelNumber).padStart(2, '0');
      const cardClasses = [
        'level-card',
        unlocked ? '' : 'level-card-locked',
        levelSave.completed ? 'level-card-cleared' : ''
      ]
        .filter(Boolean)
        .join(' ');

      const clearedBadge = levelSave.completed
        ? '<span class="cleared-badge">CLEARED</span>'
        : '';

      const buttonHtml = unlocked
        ? `<button id="btn-play-level-${meta.levelNumber}" class="btn btn-primary btn-sm" data-deploy-level="${meta.levelNumber}" type="button">DEPLOY STAGE ${meta.levelNumber}</button>`
        : `<button id="btn-play-level-${meta.levelNumber}" class="btn btn-locked btn-sm" data-deploy-level="${meta.levelNumber}" type="button" disabled>LOCKED</button>`;

      return `
        <article id="level-card-${meta.levelNumber}" class="${cardClasses}" data-level="${meta.levelNumber}">
          <div class="level-card-head">
            <span class="level-badge">STAGE ${stageCode}</span>
            <div class="level-card-badges">
              ${clearedBadge}
              <span class="diff-badge ${meta.difficultyClass}">${meta.difficulty}</span>
            </div>
          </div>
          <h3>${meta.name}</h3>
          <p>${meta.description}</p>
          <ul class="level-specs">
            <li>Ores: ${meta.oresSummary}</li>
            <li>Time Limit: ${meta.timeLimit}s | Quota: ${meta.quotaTotal} Ores</li>
          </ul>
          <div class="level-card-meta">
            <span>Best: <strong id="lvl${meta.levelNumber}-best-score">${levelSave.bestScore}</strong></span>
            ${buttonHtml}
          </div>
        </article>
      `;
    }).join('');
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
    this.latestSaveData = saveData;

    let totalBest = 0;
    for (let i = 1; i <= GAME_META.totalLevels; i++) {
      totalBest += saveData.levels?.[i]?.bestScore || 0;
    }
    const unlocked = saveData.unlockedLevel || 1;

    if (this.elements.bestScore) {
      this.elements.bestScore.textContent = String(totalBest);
    }
    if (this.elements.unlockedLevel) {
      this.elements.unlockedLevel.textContent = `LEVEL ${unlocked} / ${GAME_META.totalLevels}`;
    }
    if (this.elements.btnStart) {
      this.elements.btnStart.textContent =
        unlocked > 1 ? `CONTINUE (STAGE ${unlocked})` : 'START GAME';
    }

    this.renderLevelCards(saveData);
  }
}
