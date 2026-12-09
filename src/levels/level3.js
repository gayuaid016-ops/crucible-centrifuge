import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 3: Triple-Ring Core
 * One mega-centrifuge with three concentric counter-rotating collector rings,
 * three radial extraction chutes, planetary gears, and mid-lane slag patrols.
 */
export function createLevel3() {
  const cx = 600;
  const cy = 365;

  const centrifuge = new Centrifuge({
    id: 1,
    label: 'CORE 1',
    x: cx,
    y: cy,
    drumRadius: 72,
    outerRadius: 274,
    maxVelocity: 6.4,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.38,
    isActiveControl: true,
    rings: [
      { id: 'l3-r1', radius: 132, thickness: 22, gearRatio: -0.6 },
      { id: 'l3-r2', radius: 192, thickness: 24, gearRatio: 0.45 },
      { id: 'l3-r3', radius: 254, thickness: 26, gearRatio: -0.35 }
    ]
  });
  centrifuge.allowedOreTypes = ['iron', 'gold', 'cobalt'];

  const collectors = [
    new CollectorArc({ id: 'l3-fe-a', centrifugeId: 1, ringId: 'l3-r1', targetType: 'iron', localAngle: 0, arcSpan: 0.85, radius: 132, thickness: 22 }),
    new CollectorArc({ id: 'l3-fe-b', centrifugeId: 1, ringId: 'l3-r1', targetType: 'iron', localAngle: Math.PI, arcSpan: 0.85, radius: 132, thickness: 22 }),

    new CollectorArc({ id: 'l3-au-a', centrifugeId: 1, ringId: 'l3-r2', targetType: 'gold', localAngle: Math.PI * 0.5, arcSpan: 0.85, radius: 192, thickness: 24 }),
    new CollectorArc({ id: 'l3-au-b', centrifugeId: 1, ringId: 'l3-r2', targetType: 'gold', localAngle: Math.PI * 1.5, arcSpan: 0.85, radius: 192, thickness: 24 }),

    new CollectorArc({ id: 'l3-co-a', centrifugeId: 1, ringId: 'l3-r3', targetType: 'cobalt', localAngle: Math.PI * 0.25, arcSpan: 0.85, radius: 254, thickness: 26 }),
    new CollectorArc({ id: 'l3-co-b', centrifugeId: 1, ringId: 'l3-r3', targetType: 'cobalt', localAngle: Math.PI * 1.25, arcSpan: 0.85, radius: 254, thickness: 26 })
  ];

  const gears = [
    new Gear({ id: 'l3-g1', x: cx - 310, y: cy - 90, radius: 28, teeth: 11, driverCentrifugeId: 1, gearRatio: -1.4, accentColor: '#ff5238' }),
    new Gear({ id: 'l3-g2', x: cx + 310, y: cy - 90, radius: 28, teeth: 11, driverCentrifugeId: 1, gearRatio: -1.4, accentColor: '#ffca3a' }),
    new Gear({ id: 'l3-g3', x: cx - 310, y: cy + 90, radius: 28, teeth: 11, driverCentrifugeId: 1, gearRatio: 1.25, accentColor: '#38d9ff' }),
    new Gear({ id: 'l3-g4', x: cx + 310, y: cy + 90, radius: 28, teeth: 11, driverCentrifugeId: 1, gearRatio: 1.25, accentColor: '#ff9d2e' })
  ];

  const slags = [
    new SlagCrust({ id: 'l3-s1', centrifugeId: 1, ringId: 'l3-r2', localAngle: 0, radius: 192, thickness: 20, arcSpan: 0.36 }),
    new SlagCrust({ id: 'l3-s2', centrifugeId: 1, ringId: 'l3-r3', localAngle: Math.PI * 0.75, radius: 254, thickness: 22, arcSpan: 0.4 }),
    new SlagCrust({ id: 'l3-s3', centrifugeId: 1, ringId: 'l3-r3', localAngle: Math.PI * 1.75, radius: 254, thickness: 22, arcSpan: 0.4 }),
    new SlagCrust({ id: 'l3-s-orbit', centrifugeId: 1, ringId: null, localAngle: 1.1, radius: 162, thickness: 16, arcSpan: 0.36, angularSpeed: 0.55 })
  ];

  return {
    levelNumber: 3,
    name: 'TRIPLE-RING CORE',
    subtitle: 'LEVEL 3 — TRIPLE-RING CORE',
    timeLimit: 82,
    oreTypes: ['iron', 'gold', 'cobalt'],
    targets: { iron: 5, gold: 5, cobalt: 4 },
    spawnInterval: 1.7,
    maxInDrum: 3,
    centrifuges: [centrifuge],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
