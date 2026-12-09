import { PHYSICS_CONFIG } from '../config.js';

const TWO_PI = Math.PI * 2;

/**
 * Wraps an angle in radians to the range [0, 2*PI).
 */
export function normalizeAngle(angle) {
  let a = angle % TWO_PI;
  if (a < 0) a += TWO_PI;
  return a;
}

/**
 * Computes signed shortest angular difference (target - current) in [-PI, PI].
 */
export function shortestAngleDiff(current, target) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

/**
 * Converts polar coordinates around (cx, cy) into cartesian (x, y).
 */
export function polarToCartesian(cx, cy, radius, angle) {
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius
  };
}

/**
 * Converts cartesian coordinates into polar (radius, angle) relative to (cx, cy).
 */
export function cartesianToPolar(cx, cy, x, y) {
  const dx = x - cx;
  const dy = y - cy;
  return {
    radius: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx)
  };
}

/**
 * Integrates angular acceleration, rotational friction, velocity clamping, and rotation angle.
 */
export function applyRotationalPhysics(body, torqueDirection, dt, config = {}) {
  const accel = config.angularAcceleration ?? PHYSICS_CONFIG.angularAcceleration;
  const friction = config.angularFriction ?? PHYSICS_CONFIG.angularFriction;
  const maxVel = config.maxAngularVelocity ?? body.maxVelocity ?? PHYSICS_CONFIG.maxAngularVelocity;

  if (torqueDirection !== 0) {
    body.angularAcceleration = torqueDirection * accel;
    body.angularVelocity += body.angularAcceleration * dt;
  } else {
    body.angularAcceleration = 0;
  }

  // Exponential rotational damping for smooth coasting
  const dampingFactor = Math.exp(-friction * dt);
  body.angularVelocity *= dampingFactor;

  if (Math.abs(body.angularVelocity) < 0.004 && torqueDirection === 0) {
    body.angularVelocity = 0;
  }

  if (body.angularVelocity > maxVel) body.angularVelocity = maxVel;
  if (body.angularVelocity < -maxVel) body.angularVelocity = -maxVel;

  const deltaAngle = body.angularVelocity * dt;
  body.angle = normalizeAngle(body.angle + deltaAngle);
  return deltaAngle;
}

/**
 * Computes outward centrifugal acceleration: F_c / m ~ density * omega^2 * r.
 */
export function computeCentrifugalAcceleration(angularVelocity, radius, density = 1.0, scale = PHYSICS_CONFIG.centrifugalScale) {
  const omegaSq = angularVelocity * angularVelocity;
  const normalizedRadius = Math.max(0.25, radius / 90);
  return density * omegaSq * normalizedRadius * (scale / 10);
}

/**
 * Updates concentric rings coupled directly to a centrifuge drum via gear ratios.
 */
export function updateAttachedRings(centrifuge, dt) {
  for (const ring of centrifuge.rings) {
    ring.angularVelocity = centrifuge.angularVelocity * ring.gearRatio;
    ring.angle = normalizeAngle(ring.angle + ring.angularVelocity * dt);
  }
}
