import { normalizeAngle } from '../core/physics.js';

/**
 * Represents a mechanical toothed gear visually and physically coupling
 * centrifuge drums, collector rings, and neighboring centrifuge systems.
 */
export class Gear {
  constructor(options = {}) {
    this.id = options.id ?? 'gear-1';
    this.x = options.x ?? 600;
    this.y = options.y ?? 360;
    this.radius = options.radius ?? 34;
    this.teeth = options.teeth ?? 12;
    this.angle = options.initialAngle ?? 0;
    this.angularVelocity = 0;

    // Coupling metadata
    this.driverCentrifugeId = options.driverCentrifugeId ?? 1;
    this.gearRatio = options.gearRatio ?? -1.0;
    this.targetCentrifugeId = options.targetCentrifugeId ?? null;
    this.transferRatio = options.transferRatio ?? 0;
    this.accentColor = options.accentColor ?? '#ff9d2e';
  }

  rotate(dt) {
    this.angle = normalizeAngle(this.angle + this.angularVelocity * dt);
  }

  render(ctx) {
    const speedRatio = Math.min(1, Math.abs(this.angularVelocity) / 6);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Subtle heat glow when turning rapidly
    if (speedRatio > 0.08) {
      ctx.shadowColor = this.accentColor;
      ctx.shadowBlur = 10 * speedRatio;
    }

    const innerR = this.radius - 6;
    const outerR = this.radius + 5;
    const step = (Math.PI * 2) / this.teeth;

    // Gear teeth perimeter
    ctx.fillStyle = '#5f514a';
    ctx.strokeStyle = '#9a877d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < this.teeth; i++) {
      const base = i * step;
      const a0 = base;
      const a1 = base + step * 0.2;
      const a2 = base + step * 0.45;
      const a3 = base + step * 0.65;
      const p0x = Math.cos(a0) * innerR;
      const p0y = Math.sin(a0) * innerR;
      if (i === 0) ctx.moveTo(p0x, p0y);
      else ctx.lineTo(p0x, p0y);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed gear body & spokes
    ctx.fillStyle = '#27201d';
    ctx.beginPath();
    ctx.arc(0, 0, innerR - 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#75635a';
    ctx.lineWidth = 4;
    for (let s = 0; s < 4; s++) {
      const sa = (s * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * (innerR - 4), Math.sin(sa) * (innerR - 4));
      ctx.stroke();
    }

    // Center brass axle pin
    ctx.fillStyle = speedRatio > 0.15 ? this.accentColor : '#b59b78';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Draws mechanical linkage bars and direction indicators connecting coupled gears.
 */
export function renderGearCouplingLinks(ctx, gears, centrifuges) {
  ctx.save();
  for (const gear of gears) {
    const driver = centrifuges.find((c) => c.id === gear.driverCentrifugeId);
    if (driver) {
      ctx.strokeStyle = 'rgba(255, 162, 58, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(driver.x, driver.y);
      ctx.lineTo(gear.x, gear.y);
      ctx.stroke();
    }
    if (gear.targetCentrifugeId) {
      const target = centrifuges.find((c) => c.id === gear.targetCentrifugeId);
      if (target) {
        ctx.strokeStyle = 'rgba(56, 217, 255, 0.28)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(gear.x, gear.y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}

/**
 * Updates all gear rotations and transfers angular momentum across coupled centrifuges.
 */
export function updateGearNetwork(gears, centrifuges, activeCentrifugeId, dt) {
  for (const gear of gears) {
    const driver = centrifuges.find((c) => c.id === gear.driverCentrifugeId);
    if (!driver) continue;

    gear.angularVelocity = driver.angularVelocity * gear.gearRatio;
    gear.rotate(dt);

    if (gear.targetCentrifugeId && gear.transferRatio !== 0) {
      const target = centrifuges.find((c) => c.id === gear.targetCentrifugeId);
      if (!target) continue;

      if (target.id === activeCentrifugeId && driver.id !== activeCentrifugeId) {
        // Reverse propagation when player actively drives the target centrifuge
        const desiredDriverOmega = target.angularVelocity / gear.transferRatio;
        const blend = Math.min(1, dt * 5.0);
        driver.angularVelocity += (desiredDriverOmega - driver.angularVelocity) * blend;
        const maxDriverVel = driver.maxVelocity ?? 7.5;
        driver.angularVelocity = Math.max(-maxDriverVel, Math.min(maxDriverVel, driver.angularVelocity));
      } else {
        // Active driver drives its coupled neighbor; otherwise equalize smoothly
        const couplingRate = driver.id === activeCentrifugeId ? 5.5 : 2.6;
        const desiredTargetOmega = driver.angularVelocity * gear.transferRatio;
        const blend = Math.min(1, dt * couplingRate);
        target.angularVelocity += (desiredTargetOmega - target.angularVelocity) * blend;

        const maxVel = target.maxVelocity ?? 7.5;
        target.angularVelocity = Math.max(-maxVel, Math.min(maxVel, target.angularVelocity));
      }
    }
  }
}

/**
 * Immediately transfers an angular velocity impulse across coupled gears (used by mouse drag).
 */
export function propagateMomentumImpulse(sourceCentrifugeId, deltaVelocity, gears, centrifuges) {
  for (const gear of gears) {
    if (gear.driverCentrifugeId === sourceCentrifugeId && gear.targetCentrifugeId && gear.transferRatio !== 0) {
      const target = centrifuges.find((c) => c.id === gear.targetCentrifugeId);
      if (!target) continue;
      target.angularVelocity += deltaVelocity * gear.transferRatio * 0.85;
      const maxVel = target.maxVelocity ?? 7.5;
      target.angularVelocity = Math.max(-maxVel, Math.min(maxVel, target.angularVelocity));
    } else if (gear.targetCentrifugeId === sourceCentrifugeId && gear.transferRatio !== 0) {
      const driver = centrifuges.find((c) => c.id === gear.driverCentrifugeId);
      if (!driver) continue;
      driver.angularVelocity += (deltaVelocity / gear.transferRatio) * 0.85;
      const maxVel = driver.maxVelocity ?? 7.5;
      driver.angularVelocity = Math.max(-maxVel, Math.min(maxVel, driver.angularVelocity));
    }
  }
}
