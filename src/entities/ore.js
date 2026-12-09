import { ORE_TYPES } from '../config.js';
import { polarToCartesian } from '../core/physics.js';

let nextOreId = 1;

/**
 * Represents a glowing molten ore particle undergoing centrifugal separation.
 */
export class Ore {
  constructor(options = {}) {
    this.id = options.id ?? nextOreId++;
    this.type = options.type ?? 'iron';
    this.spec = ORE_TYPES[this.type] || ORE_TYPES.iron;
    this.centrifugeId = options.centrifugeId ?? 1;

    this.radius = options.radius ?? 14;
    this.localAngle = options.localAngle ?? 0;
    this.worldAngle = options.worldAngle ?? 0;
    this.radialRadius = options.orbitRadius ?? 42;
    this.radialVelocity = 0;

    this.x = options.x ?? 0;
    this.y = options.y ?? 0;
    this.vx = 0;
    this.vy = 0;

    // States: 'drum' | 'ejecting' | 'collected' | 'destroyed'
    this.state = 'drum';
    this.age = 0;
    this.trail = [];
    this.primed = false;
  }

  syncPositionFromCentrifuge(centrifuge) {
    this.worldAngle = centrifuge.angle + this.localAngle;
    const pos = polarToCartesian(centrifuge.x, centrifuge.y, this.radialRadius, this.worldAngle);
    this.x = pos.x;
    this.y = pos.y;
  }

  recordTrailPoint() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 10) {
      this.trail.shift();
    }
  }

  render(ctx, centrifuge, time) {
    if (this.state === 'collected' || this.state === 'destroyed') return;

    ctx.save();

    // Motion trail while ejecting outward
    if (this.state === 'ejecting' && this.trail.length > 1) {
      for (let i = 0; i < this.trail.length - 1; i++) {
        const pt = this.trail[i];
        const alpha = ((i + 1) / this.trail.length) * 0.45;
        ctx.fillStyle = this.spec.glowColor;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, this.radius * 0.55 * ((i + 1) / this.trail.length), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Trajectory preview arrow if primed inside drum near rim
    if (this.state === 'drum' && this.primed && centrifuge) {
      const start = polarToCartesian(centrifuge.x, centrifuge.y, this.radialRadius, this.worldAngle);
      const end = polarToCartesian(centrifuge.x, centrifuge.y, centrifuge.outerRadius - 10, this.worldAngle);
      ctx.save();
      ctx.strokeStyle = this.spec.glowColor;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.restore();
    }

    // Outer radiant glow
    const pulse = 1 + Math.sin(time * 6 + this.id) * 0.1;
    const glow = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, this.radius * 2.1 * pulse);
    glow.addColorStop(0, this.spec.coreColor);
    glow.addColorStop(0.4, this.spec.color);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2.1 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Faceted molten ore body
    ctx.fillStyle = this.spec.color;
    ctx.strokeStyle = this.spec.coreColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const sidesMap = { iron: 5, titanium: 4, gold: 6, cobalt: 8, mithril: 7 };
    const sides = sidesMap[this.type] ?? 5;
    for (let i = 0; i < sides; i++) {
      const a = (i * Math.PI * 2) / sides + this.age * 1.4;
      const r = this.radius * (i % 2 === 0 ? 1 : 0.86);
      const px = this.x + Math.cos(a) * r;
      const py = this.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Element chemical symbol
    ctx.fillStyle = '#140c08';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.spec.shortLabel, this.x, this.y + 0.5);

    ctx.restore();
  }
}

/**
 * Manages ore spawning queues and active crucible replenishment across centrifuges.
 */
export class OreSpawner {
  constructor(options = {}) {
    this.ores = [];
    this.spawnInterval = options.spawnInterval ?? 1.9;
    this.maxInDrum = options.maxInDrum ?? 3;
    this.spawnTimer = 0.4;
    this.oreTypes = options.oreTypes ?? ['iron', 'gold'];
    this.typeCursor = 0;
    this.targets = options.targets ?? { iron: 5, gold: 5 };
    this.collected = {};
    for (const t of Object.keys(this.targets)) {
      this.collected[t] = 0;
    }
  }

  reset(options = {}) {
    this.ores = [];
    this.spawnInterval = options.spawnInterval ?? this.spawnInterval;
    this.maxInDrum = options.maxInDrum ?? this.maxInDrum;
    this.oreTypes = options.oreTypes ?? this.oreTypes;
    this.targets = options.targets ?? this.targets;
    this.collected = {};
    for (const t of Object.keys(this.targets)) {
      this.collected[t] = 0;
    }
    this.spawnTimer = 0.25;
    this.typeCursor = 0;
  }

  /**
   * Selects the next needed ore type while prioritizing unfulfilled targets.
   */
  pickNextOreType(allowedTypes = this.oreTypes) {
    const needed = allowedTypes.filter(
      (t) => (this.collected[t] ?? 0) < (this.targets[t] ?? 0)
    );
    const pool = needed.length > 0 ? needed : allowedTypes;
    const type = pool[this.typeCursor % pool.length];
    this.typeCursor++;
    return type;
  }

  spawnInCentrifuge(centrifuge, allowedTypes = this.oreTypes) {
    const activeInDrum = this.ores.filter(
      (o) => o.centrifugeId === centrifuge.id && o.state === 'drum'
    );
    if (activeInDrum.length >= this.maxInDrum) return null;

    const type = this.pickNextOreType(allowedTypes);
    // Align near a chute with a slight angular offset so player rotation matters
    const chuteIdx = activeInDrum.length % centrifuge.chuteAngles.length;
    const baseChute = centrifuge.chuteAngles[chuteIdx];
    const offset = ((activeInDrum.length % 2 === 0 ? 1 : -1) * 0.22);
    const orbitRadius = 32 + (activeInDrum.length % 3) * 10;

    const ore = new Ore({
      type,
      centrifugeId: centrifuge.id,
      localAngle: baseChute + offset,
      orbitRadius
    });
    ore.syncPositionFromCentrifuge(centrifuge);
    this.ores.push(ore);
    return ore;
  }

  update(dt, centrifuges) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.spawnInterval;
      for (const centrifuge of centrifuges) {
        const allowed = centrifuge.allowedOreTypes || this.oreTypes;
        this.spawnInCentrifuge(centrifuge, allowed);
      }
    }

    // Prune resolved ores
    this.ores = this.ores.filter((o) => o.state !== 'collected' && o.state !== 'destroyed');
  }
}
