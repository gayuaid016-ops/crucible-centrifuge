import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 10: Crucible Apex (Final Stage)
 * Master-tier triple-centrifuge reactor with all 5 molten ore alloys,
 * full triangular momentum coupling, rapid slag shields, and tight timing.
 */
export function createLevel10() {
  const topDrum = new Centrifuge({
    id: 1,
    label: 'APEX 1',
    x: 600,
    y: 205,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 8.6,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.32,
    isActiveControl: true,
    rings: [
      { id: 'l10-1-in', radius: 96, thickness: 18, gearRatio: -0.75 },
      { id: 'l10-1-out', radius: 134, thickness: 20, gearRatio: 0.58 }
    ]
  });
  topDrum.allowedOreTypes = ['iron', 'titanium'];

  const leftDrum = new Centrifuge({
    id: 2,
    label: 'APEX 2',
    x: 325,
    y: 495,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 8.6,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.32,
    isActiveControl: false,
    rings: [
      { id: 'l10-2-in', radius: 96, thickness: 18, gearRatio: 0.78 },
      { id: 'l10-2-out', radius: 134, thickness: 20, gearRatio: -0.6 }
    ]
  });
  leftDrum.allowedOreTypes = ['gold', 'cobalt'];

  const rightDrum = new Centrifuge({
    id: 3,
    label: 'APEX 3',
    x: 875,
    y: 495,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 8.8,
    chuteAngles: [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5],
    chuteWidth: 0.3,
    isActiveControl: false,
    rings: [
      { id: 'l10-3-in', radius: 96, thickness: 18, gearRatio: -0.8 },
      { id: 'l10-3-out', radius: 134, thickness: 20, gearRatio: 0.62 }
    ]
  });
  rightDrum.allowedOreTypes = ['cobalt', 'mithril'];

  const collectors = [
    new CollectorArc({ id: 'l10-1-fe-a', centrifugeId: 1, ringId: 'l10-1-in', targetType: 'iron', localAngle: 0, arcSpan: 0.74, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l10-1-fe-b', centrifugeId: 1, ringId: 'l10-1-in', targetType: 'iron', localAngle: Math.PI, arcSpan: 0.74, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l10-1-ti-a', centrifugeId: 1, ringId: 'l10-1-out', targetType: 'titanium', localAngle: Math.PI * 0.5, arcSpan: 0.74, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l10-1-ti-b', centrifugeId: 1, ringId: 'l10-1-out', targetType: 'titanium', localAngle: Math.PI * 1.5, arcSpan: 0.74, radius: 134, thickness: 20 }),

    new CollectorArc({ id: 'l10-2-au-a', centrifugeId: 2, ringId: 'l10-2-in', targetType: 'gold', localAngle: Math.PI * 0.25, arcSpan: 0.72, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l10-2-au-b', centrifugeId: 2, ringId: 'l10-2-in', targetType: 'gold', localAngle: Math.PI * 1.25, arcSpan: 0.72, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l10-2-co-a', centrifugeId: 2, ringId: 'l10-2-out', targetType: 'cobalt', localAngle: Math.PI * 0.75, arcSpan: 0.74, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l10-2-co-b', centrifugeId: 2, ringId: 'l10-2-out', targetType: 'cobalt', localAngle: Math.PI * 1.75, arcSpan: 0.74, radius: 134, thickness: 20 }),

    new CollectorArc({ id: 'l10-3-co-a', centrifugeId: 3, ringId: 'l10-3-in', targetType: 'cobalt', localAngle: 0, arcSpan: 0.7, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l10-3-co-b', centrifugeId: 3, ringId: 'l10-3-in', targetType: 'cobalt', localAngle: Math.PI, arcSpan: 0.7, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l10-3-mi-a', centrifugeId: 3, ringId: 'l10-3-out', targetType: 'mithril', localAngle: Math.PI * 0.5, arcSpan: 0.72, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l10-3-mi-b', centrifugeId: 3, ringId: 'l10-3-out', targetType: 'mithril', localAngle: Math.PI * 1.5, arcSpan: 0.72, radius: 134, thickness: 20 })
  ];

  const gears = [
    new Gear({
      id: 'l10-g-12',
      x: 462,
      y: 350,
      radius: 26,
      teeth: 12,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.5,
      transferRatio: -0.9,
      accentColor: '#ff5238'
    }),
    new Gear({
      id: 'l10-g-23',
      x: 600,
      y: 495,
      radius: 28,
      teeth: 12,
      driverCentrifugeId: 2,
      targetCentrifugeId: 3,
      gearRatio: -1.5,
      transferRatio: -0.88,
      accentColor: '#38d9ff'
    }),
    new Gear({
      id: 'l10-g-31',
      x: 738,
      y: 350,
      radius: 26,
      teeth: 12,
      driverCentrifugeId: 3,
      targetCentrifugeId: 1,
      gearRatio: 1.5,
      transferRatio: 0.92,
      accentColor: '#d966ff'
    })
  ];

  const slags = [
    new SlagCrust({ id: 'l10-s1', centrifugeId: 1, ringId: 'l10-1-out', localAngle: 0, radius: 134, thickness: 18, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l10-s2', centrifugeId: 1, ringId: 'l10-1-out', localAngle: Math.PI, radius: 134, thickness: 18, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l10-s3', centrifugeId: 2, ringId: 'l10-2-out', localAngle: Math.PI * 0.25, radius: 134, thickness: 18, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l10-s4', centrifugeId: 2, ringId: 'l10-2-out', localAngle: Math.PI * 1.25, radius: 134, thickness: 18, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l10-s5', centrifugeId: 3, ringId: 'l10-3-out', localAngle: 0, radius: 134, thickness: 18, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l10-s6', centrifugeId: 3, ringId: 'l10-3-out', localAngle: Math.PI, radius: 134, thickness: 18, arcSpan: 0.52 }),

    new SlagCrust({ id: 'l10-o1', centrifugeId: 1, ringId: null, localAngle: 0.4, radius: 115, thickness: 14, arcSpan: 0.44, angularSpeed: 0.92 }),
    new SlagCrust({ id: 'l10-o2', centrifugeId: 2, ringId: null, localAngle: 1.5, radius: 115, thickness: 14, arcSpan: 0.44, angularSpeed: -0.95 }),
    new SlagCrust({ id: 'l10-o3', centrifugeId: 3, ringId: null, localAngle: 2.6, radius: 115, thickness: 14, arcSpan: 0.46, angularSpeed: 1.02 })
  ];

  return {
    levelNumber: 10,
    name: 'CRUCIBLE APEX',
    subtitle: 'LEVEL 10 — CRUCIBLE APEX',
    timeLimit: 80,
    oreTypes: ['iron', 'titanium', 'gold', 'cobalt', 'mithril'],
    targets: { iron: 4, titanium: 5, gold: 5, cobalt: 5, mithril: 6 },
    spawnInterval: 1.6,
    maxInDrum: 3,
    centrifuges: [topDrum, leftDrum, rightDrum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
