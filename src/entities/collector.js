import { ORE_TYPES } from '../config.js';
import { normalizeAngle, shortestAngleDiff } from '../core/physics.js';

/**
 * Represents a color-coded ore collector pocket mounted on a rotating CentrifugeRing.
 */
export class CollectorArc {
  constructor(options = {}) {
    this.id = options.id ?? 'col-1';
    this.centrifugeId = options.centrifugeId ?? 1;
    this.ringId = options.ringId ?? 'ring-1';
    this.targetType = options.targetType ?? 'iron';
    this.spec = ORE_TYPES[this.targetType] || ORE_TYPES.iron;

    this.localAngle = options.localAngle ?? 0; // Center angle on the ring
    this.arcSpan = options.arcSpan ?? 0.95; // Radians
    this.radius = options.radius ?? 162;
    this.thickness = options.thickness ?? 26;

    this.flashTimer = 0;
    this.flashColor = this.spec.coreColor;
    this.collectedCount = 0;
  }

  getWorldCenterAngle(ringAngle) {
    return normalizeAngle(ringAngle + this.localAngle);
  }

  containsAngle(worldAngle, ringAngle) {
    const center = this.getWorldCenterAngle(ringAngle);
    return Math.abs(shortestAngleDiff(center, worldAngle)) <= this.arcSpan * 0.5;
  }

  triggerFlash(isCorrect = true) {
    this.flashTimer = 0.38;
    this.flashColor = isCorrect ? '#ffffff' : '#ff3e30';
  }

  update(dt) {
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }
  }

  render(ctx, centrifugeX, centrifugeY, ringAngle) {
    const center = ringAngle + this.localAngle;
    const start = center - this.arcSpan * 0.5;
    const end = center + this.arcSpan * 0.5;

    ctx.save();
    ctx.translate(centrifugeX, centrifugeY);

    // Outer glow when active or flashing
    const flashBoost = this.flashTimer > 0 ? this.flashTimer / 0.38 : 0;
    ctx.strokeStyle = flashBoost > 0 ? this.flashColor : this.spec.color;
    ctx.lineWidth = this.thickness + flashBoost * 6;
    ctx.lineCap = 'butt';
    ctx.globalAlpha = 0.32 + flashBoost * 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, start, end);
    ctx.stroke();

    // Solid metallic collector basin arc
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = this.spec.color;
    ctx.lineWidth = this.thickness - 6;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, start, end);
    ctx.stroke();

    // Inner bright rail
    ctx.strokeStyle = this.spec.coreColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius - (this.thickness - 6) * 0.5, start, end);
    ctx.stroke();

    // End-cap brackets
    for (const edge of [start, end]) {
      const rIn = this.radius - this.thickness * 0.55;
      const rOut = this.radius + this.thickness * 0.55;
      ctx.strokeStyle = '#d4c3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(edge) * rIn, Math.sin(edge) * rIn);
      ctx.lineTo(Math.cos(edge) * rOut, Math.sin(edge) * rOut);
      ctx.stroke();
    }

    // Label badge at arc center
    const lx = Math.cos(center) * this.radius;
    const ly = Math.sin(center) * this.radius;
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.arc(lx, ly, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.spec.coreColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = this.spec.coreColor;
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.spec.shortLabel, lx, ly + 0.5);

    ctx.restore();
  }
}
