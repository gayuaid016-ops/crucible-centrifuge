import { COLORS } from '../config.js';
import { normalizeAngle, shortestAngleDiff } from '../core/physics.js';

/**
 * Represents a dangerous cooling slag crust obstacle around a centrifuge.
 * Can be mounted to a rotating ring or orbit independently in a slag lane.
 */
export class SlagCrust {
  constructor(options = {}) {
    this.id = options.id ?? 'slag-1';
    this.centrifugeId = options.centrifugeId ?? 1;
    this.ringId = options.ringId ?? null;

    this.radius = options.radius ?? 192;
    this.thickness = options.thickness ?? 24;
    this.localAngle = options.localAngle ?? 0;
    this.arcSpan = options.arcSpan ?? 0.56;
    this.angularSpeed = options.angularSpeed ?? 0; // Used when ringId is null

    this.flashTimer = 0;
    this.seed = options.seed ?? Math.abs(Math.round((this.localAngle + 1) * 37));
  }

  update(dt) {
    if (!this.ringId && this.angularSpeed !== 0) {
      this.localAngle = normalizeAngle(this.localAngle + this.angularSpeed * dt);
    }
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }
  }

  getWorldCenterAngle(centrifuge) {
    if (this.ringId && centrifuge) {
      const ring = centrifuge.rings.find((r) => r.id === this.ringId);
      if (ring) {
        return normalizeAngle(ring.angle + this.localAngle);
      }
    }
    return normalizeAngle(this.localAngle);
  }

  containsAngle(worldAngle, centrifuge) {
    const center = this.getWorldCenterAngle(centrifuge);
    return Math.abs(shortestAngleDiff(center, worldAngle)) <= this.arcSpan * 0.5;
  }

  triggerImpact() {
    this.flashTimer = 0.4;
  }

  render(ctx, centrifuge, time) {
    if (!centrifuge) return;
    const center = this.getWorldCenterAngle(centrifuge);
    const start = center - this.arcSpan * 0.5;
    const end = center + this.arcSpan * 0.5;

    ctx.save();
    ctx.translate(centrifuge.x, centrifuge.y);

    // Jagged obsidian rock polygon along the arc
    const steps = 6;
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = start + (end - start) * t;
      const jagOut = ((i + this.seed) % 2 === 0 ? 5 : -2);
      const jagIn = ((i + this.seed) % 2 === 1 ? -5 : 2);
      const rOut = this.radius + this.thickness * 0.5 + jagOut;
      const rIn = this.radius - this.thickness * 0.5 + jagIn;
      outerPts.push({ x: Math.cos(a) * rOut, y: Math.sin(a) * rOut });
      innerPts.push({ x: Math.cos(a) * rIn, y: Math.sin(a) * rIn });
    }

    ctx.beginPath();
    ctx.moveTo(outerPts[0].x, outerPts[0].y);
    for (let i = 1; i < outerPts.length; i++) {
      ctx.lineTo(outerPts[i].x, outerPts[i].y);
    }
    for (let i = innerPts.length - 1; i >= 0; i--) {
      ctx.lineTo(innerPts[i].x, innerPts[i].y);
    }
    ctx.closePath();

    const flash = this.flashTimer > 0;
    ctx.fillStyle = flash ? '#592018' : COLORS.slagCrust;
    ctx.fill();

    ctx.strokeStyle = flash ? '#ff9d2e' : '#70585e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing cooling magma fissures inside the crust
    const fissurePulse = 0.65 + Math.sin(time * 4 + this.seed) * 0.35;
    ctx.strokeStyle = `rgba(255, 72, 0, ${0.85 * fissurePulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 1; i < steps; i += 2) {
      ctx.moveTo(innerPts[i].x, innerPts[i].y);
      ctx.lineTo(outerPts[i].x, outerPts[i].y);
    }
    ctx.stroke();

    // Hazard warning arc tint
    ctx.strokeStyle = `rgba(255, 62, 48, ${0.35 * fissurePulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, start, end);
    ctx.stroke();

    ctx.restore();
  }
}
