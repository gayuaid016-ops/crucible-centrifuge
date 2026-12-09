/**
 * Collision detection routines for G1531: Crucible Centrifuge.
 * Handles ore-to-collector ring detection, slag crust impacts, and boundary containment.
 */

/**
 * Checks whether an ejecting ore collides with any cooling slag crust on its host centrifuge.
 */
export function detectOreSlagCollision(ore, centrifuge, slags) {
  if (!ore || !centrifuge || ore.state !== 'ejecting') return null;

  for (const slag of slags) {
    if (slag.centrifugeId !== centrifuge.id) continue;

    const radialHalfBand = slag.thickness * 0.5 + ore.radius * 0.55;
    if (Math.abs(ore.radialRadius - slag.radius) > radialHalfBand) {
      continue;
    }

    if (slag.containsAngle(ore.worldAngle, centrifuge)) {
      return {
        hit: true,
        kind: 'slag',
        slag,
        ore
      };
    }
  }

  return null;
}

/**
 * Checks whether an ejecting ore intersects any collector arc on its host centrifuge.
 */
export function detectOreCollectorCollision(ore, centrifuge, collectors) {
  if (!ore || !centrifuge || ore.state !== 'ejecting') return null;

  for (const collector of collectors) {
    if (collector.centrifugeId !== centrifuge.id) continue;

    const radialHalfBand = collector.thickness * 0.5 + ore.radius * 0.4;
    if (Math.abs(ore.radialRadius - collector.radius) > radialHalfBand) {
      continue;
    }

    const ring = centrifuge.rings.find((r) => r.id === collector.ringId);
    const ringAngle = ring ? ring.angle : 0;

    if (collector.containsAngle(ore.worldAngle, ringAngle)) {
      return {
        hit: true,
        kind: collector.targetType === ore.type ? 'correct' : 'wrong',
        collector,
        ore
      };
    }
  }

  return null;
}

/**
 * Evaluates all active collision checks for an ejecting ore in priority order.
 */
export function resolveOreCollisions(ore, centrifuge, collectors, slags) {
  if (!ore || !centrifuge || ore.state !== 'ejecting') return null;

  const slagHit = detectOreSlagCollision(ore, centrifuge, slags);
  if (slagHit) return slagHit;

  const collectorHit = detectOreCollectorCollision(ore, centrifuge, collectors);
  if (collectorHit) return collectorHit;

  if (ore.radialRadius >= centrifuge.outerRadius + 10) {
    return {
      hit: true,
      kind: 'boundary',
      ore
    };
  }

  return null;
}
