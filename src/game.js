import { CANVAS_CONFIG, COLORS } from './config.js';
import { GAME_STATES, GameStateManager } from './core/gameState.js';

/**
 * Core Game engine managing the HTML5 Canvas, animation loop, and rendering pipeline.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.logicalWidth = CANVAS_CONFIG.logicalWidth;
    this.logicalHeight = CANVAS_CONFIG.logicalHeight;

    this.stateManager = new GameStateManager(GAME_STATES.MAIN_MENU);
    this.currentLevelNumber = 1;

    this.running = false;
    this.rafId = null;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.fps = 60;
    this.screenShake = 0;

    this.resizeCanvas();
  }

  get state() {
    return this.stateManager.current;
  }

  startLevel(levelNum = 1) {
    this.currentLevelNumber = levelNum === 2 ? 2 : 1;
    this.stateManager.setState(this.stateManager.getPlayingStateForLevel(this.currentLevelNumber));
  }

  togglePause() {
    return this.stateManager.togglePause();
  }

  returnToMenu() {
    this.stateManager.setState(GAME_STATES.MAIN_MENU);
  }

  openLevelSelect() {
    this.stateManager.setState(GAME_STATES.LEVEL_SELECT);
  }

  /**
   * Configures internal canvas buffer for crisp HiDPI rendering while keeping logical coordinates fixed.
   */
  resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.logicalWidth * dpr);
    this.canvas.height = Math.round(this.logicalHeight * dpr);
    this.dpr = dpr;
  }

  /**
   * Converts client pointer coordinates to logical canvas coordinates (1200x720).
   */
  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.logicalWidth / Math.max(rect.width, 1);
    const scaleY = this.logicalHeight / Math.max(rect.height, 1);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), CANVAS_CONFIG.maxDeltaSeconds);
      if (rawDt > 0) {
        this.fps = Math.round(this.fps * 0.9 + (1 / Math.max(rawDt, 0.001)) * 0.1);
      }

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  triggerShake(intensity = 6) {
    this.screenShake = Math.max(this.screenShake, intensity);
  }

  update(dt) {
    this.elapsedTime += dt;
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 28);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Clear logical viewport
    ctx.fillStyle = COLORS.bgDeep;
    ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    if (this.screenShake > 0.2) {
      const dx = (Math.random() - 0.5) * this.screenShake * 2;
      const dy = (Math.random() - 0.5) * this.screenShake * 2;
      ctx.translate(dx, dy);
    }

    this.renderScene(ctx);
    ctx.restore();
  }

  renderScene(ctx) {
    const grad = ctx.createRadialGradient(
      this.logicalWidth / 2,
      this.logicalHeight / 2,
      40,
      this.logicalWidth / 2,
      this.logicalHeight / 2,
      this.logicalWidth * 0.65
    );
    grad.addColorStop(0, '#2a160f');
    grad.addColorStop(0.6, '#150d0b');
    grad.addColorStop(1, COLORS.bgDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
  }
}
