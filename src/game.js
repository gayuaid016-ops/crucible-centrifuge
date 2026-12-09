import { CANVAS_CONFIG, COLORS } from './config.js';
import { GAME_STATES, GameStateManager } from './core/gameState.js';
import {
  applyRotationalPhysics,
  updateAttachedRings,
  stepOreCentrifugalPhysics,
  normalizeAngle
} from './core/physics.js';
import { resolveOreCollisions } from './core/collision.js';
import { InputController } from './core/input.js';
import { FoundryRenderer } from './systems/foundryRenderer.js';
import { Centrifuge } from './entities/centrifuge.js';
import { OreSpawner } from './entities/ore.js';
import { CollectorArc } from './entities/collector.js';
import {
  Gear,
  renderGearCouplingLinks,
  updateGearNetwork,
  propagateMomentumImpulse
} from './entities/gear.js';
import { SlagCrust } from './entities/slag.js';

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
    this.foundryRenderer = new FoundryRenderer(this.logicalWidth, this.logicalHeight);
    this.centrifuges = [
      new Centrifuge({
        id: 1,
        label: 'DRUM 1',
        x: 600,
        y: 360,
        isActiveControl: true,
        rings: [
          { id: 'ring-inner', radius: 158, thickness: 26, gearRatio: -0.5 },
          { id: 'ring-outer', radius: 228, thickness: 28, gearRatio: 0.35 }
        ]
      })
    ];
    this.activeCentrifugeIndex = 0;
    this.oreSpawner = new OreSpawner();
    this.collectors = [
      new CollectorArc({ id: 'c1', centrifugeId: 1, ringId: 'ring-inner', targetType: 'iron', localAngle: 0, radius: 158 }),
      new CollectorArc({ id: 'c2', centrifugeId: 1, ringId: 'ring-outer', targetType: 'gold', localAngle: Math.PI, radius: 228 })
    ];
    this.gears = [
      new Gear({ id: 'g1', x: 600 + 255 + 24, y: 360, radius: 28, teeth: 12, driverCentrifugeId: 1, gearRatio: -1.4 })
    ];
    this.slags = [
      new SlagCrust({ id: 's1', centrifugeId: 1, ringId: 'ring-outer', localAngle: 0, radius: 228, arcSpan: 0.55 })
    ];

    this.input = new InputController(this.canvas, {
      canInteract: () => this.stateManager.isPlaying(),
      clientToLogical: (cx, cy) => this.clientToLogical(cx, cy),
      findCentrifugeAt: (x, y) => this.findCentrifugeAt(x, y),
      getCentrifugeByIndex: (idx) => this.centrifuges[idx],
      onDragRotate: (idx, deltaAngle, dt) => this.handleDragRotate(idx, deltaAngle, dt),
      onTogglePause: () => this.togglePause(),
      onRestart: () => {
        if (this.stateManager.isInLevel() || this.state === GAME_STATES.GAME_OVER) {
          this.restartLevel();
        }
      },
      onReturnToMenu: () => this.returnToMenu(),
      onSelectCentrifuge: (idx) => this.selectCentrifuge(idx),
      onCycleCentrifuge: () => this.selectCentrifuge((this.activeCentrifugeIndex + 1) % this.centrifuges.length)
    });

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

  findCentrifugeAt(x, y) {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.centrifuges.length; i++) {
      const c = this.centrifuges[i];
      const d = Math.hypot(x - c.x, y - c.y);
      if (c.containsPoint(x, y) && d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx === -1 && this.centrifuges.length > 0) {
      // Fall back to nearest centrifuge if user drags near the arena margin
      for (let i = 0; i < this.centrifuges.length; i++) {
        const c = this.centrifuges[i];
        const d = Math.hypot(x - c.x, y - c.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
    }
    return bestIdx >= 0 ? { index: bestIdx, centrifuge: this.centrifuges[bestIdx] } : null;
  }

  handleDragRotate(index, deltaAngle, dt) {
    const centrifuge = this.centrifuges[index];
    if (!centrifuge) return;

    const prevVel = centrifuge.angularVelocity;
    const clampedDelta = Math.max(-0.45, Math.min(0.45, deltaAngle));
    centrifuge.angle = normalizeAngle(centrifuge.angle + clampedDelta);

    const instantVel = Math.max(
      -centrifuge.maxVelocity,
      Math.min(centrifuge.maxVelocity, clampedDelta / Math.max(0.012, dt))
    );
    centrifuge.angularVelocity = centrifuge.angularVelocity * 0.45 + instantVel * 0.55;
    const deltaVel = centrifuge.angularVelocity - prevVel;
    propagateMomentumImpulse(centrifuge.id, deltaVel, this.gears, this.centrifuges);
  }

  selectCentrifuge(index) {
    if (index >= 0 && index < this.centrifuges.length) {
      this.activeCentrifugeIndex = index;
    }
  }

  restartLevel() {
    this.startLevel(this.currentLevelNumber);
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
    this.foundryRenderer.update(dt);

    if (this.stateManager.isPlaying()) {
      const torqueDir = this.input.getTorqueDirection();
      for (let i = 0; i < this.centrifuges.length; i++) {
        const centrifuge = this.centrifuges[i];
        const dir = i === this.activeCentrifugeIndex ? torqueDir : 0;
        applyRotationalPhysics(centrifuge, dir, dt);
      }
      const activeCentrifuge = this.centrifuges[this.activeCentrifugeIndex];
      updateGearNetwork(this.gears, this.centrifuges, activeCentrifuge?.id ?? 1, dt);
      for (const centrifuge of this.centrifuges) {
        updateAttachedRings(centrifuge, dt);
      }
      for (const collector of this.collectors) {
        collector.update(dt);
      }
      for (const slag of this.slags) {
        slag.update(dt);
      }
      this.oreSpawner.update(dt, this.centrifuges);
      for (const ore of this.oreSpawner.ores) {
        const host = this.centrifuges.find((c) => c.id === ore.centrifugeId);
        stepOreCentrifugalPhysics(ore, host, dt);
        const colResult = resolveOreCollisions(ore, host, this.collectors, this.slags);
        if (colResult) {
          this.handleOreCollision(colResult);
        }
      }
    }
  }

  handleOreCollision(result) {
    const { kind, collector, slag, ore } = result;
    if (kind === 'slag') {
      ore.state = 'destroyed';
      slag?.triggerImpact();
      this.triggerShake(8);
      return;
    }
    if (kind === 'boundary') {
      ore.state = 'destroyed';
      return;
    }
    ore.state = 'collected';
    collector.triggerFlash(kind === 'correct');
    if (kind === 'correct') {
      collector.collectedCount++;
      this.oreSpawner.collected[ore.type] = (this.oreSpawner.collected[ore.type] ?? 0) + 1;
    } else {
      this.triggerShake(5);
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
    this.foundryRenderer.render(ctx, this.elapsedTime, this.currentLevelNumber);
    renderGearCouplingLinks(ctx, this.gears, this.centrifuges);
    for (const gear of this.gears) {
      gear.render(ctx);
    }
    for (let i = 0; i < this.centrifuges.length; i++) {
      this.centrifuges[i].render(ctx, this.elapsedTime, i === this.activeCentrifugeIndex);
    }
    for (const collector of this.collectors) {
      const host = this.centrifuges.find((c) => c.id === collector.centrifugeId);
      const ring = host?.rings.find((r) => r.id === collector.ringId);
      if (host) {
        collector.render(ctx, host.x, host.y, ring ? ring.angle : 0);
      }
    }
    for (const slag of this.slags) {
      const host = this.centrifuges.find((c) => c.id === slag.centrifugeId);
      slag.render(ctx, host, this.elapsedTime);
    }
    for (const ore of this.oreSpawner.ores) {
      const host = this.centrifuges.find((c) => c.id === ore.centrifugeId);
      ore.render(ctx, host, this.elapsedTime);
    }
  }
}
