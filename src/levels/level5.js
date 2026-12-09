import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 5: Mithril Crucible
 * High-speed 4-chute precision drum with three rapid counter-rotating collector rings,
 * counter-orbiting slag shields, and dense Aether Mithril (Mi).
 */
export function createLevel5() {
  const cx = 600;
  const cy = 365;

  const drum = new Centrifuge({
    id: 1,
    label: 'CRUCIBLE 5',
    x: cx,
    y: cy,
    drumRadius: 72,
    outerRadius: 274,
    maxVelocity: 7.8,
    chuteAngles: [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5],
    chuteWidth: 0.34,
    isActiveControl: true,
    rings: [
      { id: 'l5-r1', radius: 132, thickness: 22, gearRatio: -0.75 },
      { id: 'l5-r2', radius: 192, thickness: 24, gearRatio: 0.62 },
      { id: 'l5-r3', radius: 254, thickness: 26, gearRatio: -0.5 }
    ]
  });
  drum.allowedOreTypes = ['titanium', 'gold', 'mithril'];

  const collectors = [
    new CollectorArc({ id: 'l5-ti-a', centrifugeId: 1, ringId: 'l5-r1', targetType: 'titanium', localAngle: 0, arcSpan: 0.72, radius: 132, thickness: 22 }),
    new CollectorArc({ id: 'l5-ti-b', centrifugeId: 1, ringId: 'l5-r1', targetType: 'titanium', localAngle: Math.PI, arcSpan: 0.72, radius: 132, thickness: 22 }),

    new CollectorArc({ id: 'l5-au-a', centrifugeId: 1, ringId: 'l5-r2', targetType: 'gold', localAngle: Math.PI * 0.5, arcSpan: 0.72, radius: 192, thickness: 24 }),
    new CollectorArc({ id: 'l5-au-b', centrifugeId: 1, ringId: 'l5-r2', targetType: 'gold', localAngle: Math.PI * 1.5, arcSpan: 0.72, radius: 192, thickness: 24 }),

    new CollectorArc({ id: 'l5-mi-a', centrifugeId: 1, ringId: 'l5-r3', targetType: 'mithril', localAngle: Math.PI * 0.25, arcSpan: 0.74, radius: 254, thickness: 26 }),
    new CollectorArc({ id: 'l5-mi-b', centrifugeId: 1, ringId: 'l5-r3', targetType: 'mithril', localAngle: Math.PI * 1.25, arcSpan: 0.74, radius: 254, thickness: 26 })
  ];

  const gears = [
    new Gear({ id: 'l5-g1', x: cx - 315, y: cy, radius: 34, teeth: 14, driverCentrifugeId: 1, gearRatio: -1.6, accentColor: '#d966ff' }),
    new Gear({ id: 'l5-g2', x: cx + 315, y: cy, radius: 34, teeth: 14, driverCentrifugeId: 1, gearRatio: -1.6, accentColor: '#4dff9e' })
  ];

  const slags = [
    new SlagCrust({ id: 'l5-s1', centrifugeId: 1, ringId: 'l5-r2', localAngle: 0, radius: 192, thickness: 20, arcSpan: 0.36 }),
    new SlagCrust({ id: 'l5-s2', centrifugeId: 1, ringId: 'l5-r2', localAngle: Math.PI, radius: 192, thickness: 20, arcSpan: 0.36 }),
    new SlagCrust({ id: 'l5-s3', centrifugeId: 1, ringId: 'l5-r3', localAngle: Math.PI * 0.75, radius: 254, thickness: 22, arcSpan: 0.4 }),
    new SlagCrust({ id: 'l5-s4', centrifugeId: 1, ringId: 'l5-r3', localAngle: Math.PI * 1.75, radius: 254, thickness: 22, arcSpan: 0.4 }),
    new SlagCrust({ id: 'l5-orb1', centrifugeId: 1, ringId: null, localAngle: 0.4, radius: 162, thickness: 16, arcSpan: 0.38, angularSpeed: 0.78 }),
    new SlagCrust({ id: 'l5-orb2', centrifugeId: 1, ringId: null, localAngle: 2.8, radius: 223, thickness: 16, arcSpan: 0.4, angularSpeed: -0.68 })
  ];

  return {
    levelNumber: 5,
    name: 'MITHRIL CRUCIBLE',
    subtitle: 'LEVEL 5 — MITHRIL CRUCIBLE',
    timeLimit: 75,
    oreTypes: ['titanium', 'gold', 'mithril'],
    targets: { titanium: 5, gold: 6, mithril: 5 },
    spawnInterval: 1.5,
    maxInDrum: 4,
    centrifuges: [drum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
