/**
 * Collision detection routines for G1531: Crucible Centrifuge.
 * Handles ore-to-collector ring detection and boundary/obstacle checks.
 */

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
