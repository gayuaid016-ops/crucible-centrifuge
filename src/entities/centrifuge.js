import { COLORS } from '../config.js';

/**
 * Represents a molten-slag centrifuge machine with an inner rotating density drum,
 * radial extraction chutes, and concentric mechanical housings.
 */
export class Centrifuge {
  constructor(options = {}) {
    this.id = options.id ?? 1;
    this.label = options.label ?? `DRUM ${this.id}`;
    this.x = options.x ?? 600;
    this.y = options.y ?? 360;
    this.drumRadius = options.drumRadius ?? 92;
    this.outerRadius = options.outerRadius ?? 255;

    this.angle = options.initialAngle ?? 0;
    this.angularVelocity = 0;
    this.angularAcceleration = 0;
    this.maxVelocity = options.maxVelocity ?? 7.5;

    // Radial ejection chutes (angles relative to drum rotation)
    this.chuteAngles = options.chuteAngles ?? [0, Math.PI];
    this.chuteWidth = options.chuteWidth ?? 0.38;

    // Concentric rings attached to or coupled with this centrifuge
    this.rings = [];
    this.isActiveControl = Boolean(options.isActiveControl);
    this.pulsePhase = 0;
  }

  containsPoint(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    return Math.hypot(dx, dy) <= this.outerRadius + 24;
  }

  getRPM() {
    return Math.round((Math.abs(this.angularVelocity) * 60) / (Math.PI * 2));
  }

  render(ctx, time, isSelected = false) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer structural mounting cradle & support struts
    this.drawMountingFrame(ctx, isSelected);

    // Molten containment basin glow under the centrifuge
    const glowPulse = 0.78 + Math.sin(time * 3 + this.id) * 0.22;
    const basinGrad = ctx.createRadialGradient(0, 0, this.drumRadius * 0.3, 0, 0, this.outerRadius + 14);
    basinGrad.addColorStop(0, `rgba(255, 110, 28, ${0.35 * glowPulse})`);
    basinGrad.addColorStop(0.45, 'rgba(65, 22, 12, 0.45)');
    basinGrad.addColorStop(1, 'rgba(15, 10, 9, 0.85)');
    ctx.fillStyle = basinGrad;
    ctx.beginPath();
    ctx.arc(0, 0, this.outerRadius + 10, 0, Math.PI * 2);
    ctx.fill();

    // Draw outer safety rim
    ctx.strokeStyle = isSelected ? '#ff9d2e' : '#574740';
    ctx.lineWidth = isSelected ? 4 : 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.outerRadius + 10, 0, Math.PI * 2);
    ctx.stroke();

    // Inner density drum (rotated by this.angle)
    this.drawDensityDrum(ctx, time, glowPulse);

    // Center axle cap & label
    this.drawCenterHub(ctx, isSelected);

    ctx.restore();
  }

  drawMountingFrame(ctx, isSelected) {
    ctx.save();
    const strutAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    for (const a of strutAngles) {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = '#2c2421';
      ctx.strokeStyle = '#5a4942';
      ctx.lineWidth = 2;
      ctx.fillRect(this.drumRadius - 6, -8, this.outerRadius - this.drumRadius + 30, 16);
      ctx.strokeRect(this.drumRadius - 6, -8, this.outerRadius - this.drumRadius + 30, 16);

      // Rivet bolts
      ctx.fillStyle = '#8b776d';
      ctx.beginPath();
      ctx.arc(this.outerRadius + 14, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (isSelected) {
      ctx.strokeStyle = 'rgba(255, 170, 43, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, this.outerRadius + 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  drawDensityDrum(ctx, time, glowPulse) {
    ctx.save();
    ctx.rotate(this.angle);

    // Molten crucible interior
    const coreGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, this.drumRadius);
    coreGrad.addColorStop(0, `rgba(255, 224, 110, ${0.9 * glowPulse})`);
    coreGrad.addColorStop(0.5, '#d9480f');
    coreGrad.addColorStop(1, '#36130a');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, this.drumRadius - 8, 0, Math.PI * 2);
    ctx.fill();

    // Swirl vanes inside the molten drum
    ctx.strokeStyle = 'rgba(255, 180, 75, 0.32)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.drumRadius * 0.56, a, a + 0.85);
      ctx.stroke();
    }

    // Thick metallic drum rim with open extraction chutes
    const rimRadius = this.drumRadius - 4;
    ctx.lineWidth = 12;
    ctx.strokeStyle = COLORS.metalMid;
    ctx.beginPath();
    ctx.arc(0, 0, rimRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Cut out / highlight extraction chutes on the drum rim
    for (const chuteAngle of this.chuteAngles) {
      const half = this.chuteWidth / 2;
      ctx.save();
      ctx.strokeStyle = '#ff9d2e';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, rimRadius, chuteAngle - half, chuteAngle + half);
      ctx.stroke();

      // Chute nozzle flanges
      for (const edge of [chuteAngle - half, chuteAngle + half]) {
        const nx = Math.cos(edge) * (rimRadius + 7);
        const ny = Math.sin(edge) * (rimRadius + 7);
        ctx.fillStyle = '#b8a59b';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Drum rivets around metallic ring
    ctx.fillStyle = '#a08e84';
    for (let i = 0; i < 12; i++) {
      const ra = (i * Math.PI * 2) / 12;
      const isNearChute = this.chuteAngles.some(
        (ca) => Math.abs(Math.atan2(Math.sin(ra - ca), Math.cos(ra - ca))) < this.chuteWidth * 0.65
      );
      if (isNearChute) continue;
      ctx.beginPath();
      ctx.arc(Math.cos(ra) * rimRadius, Math.sin(ra) * rimRadius, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawCenterHub(ctx, isSelected) {
    ctx.save();
    ctx.fillStyle = '#241c1a';
    ctx.strokeStyle = isSelected ? COLORS.lavaGlow : '#7d6b63';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f3e5dc';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.label, 0, 0);
    ctx.restore();
  }
}
