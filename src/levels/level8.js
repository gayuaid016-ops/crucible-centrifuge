import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 8: Foundry Triad
 * Closed triangular 3-centrifuge gear loop where rotational momentum propagates
 * around all three drums simultaneously across four alloy targets.
 */
export function createLevel8() {
  const topDrum = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: 600,
    y: 205,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 7.8,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.38,
    isActiveControl: true,
    rings: [
      { id: 'l8-1-in', radius: 96, thickness: 18, gearRatio: -0.65 },
      { id: 'l8-1-out', radius: 134, thickness: 20, gearRatio: 0.5 }
    ]
  });
  topDrum.allowedOreTypes = ['iron', 'gold'];

  const leftDrum = new Centrifuge({
    id: 2,
    label: 'DRUM 2',
    x: 325,
    y: 495,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 7.8,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.36,
    isActiveControl: false,
    rings: [
      { id: 'l8-2-in', radius: 96, thickness: 18, gearRatio: 0.65 },
      { id: 'l8-2-out', radius: 134, thickness: 20, gearRatio: -0.5 }
    ]
  });
  leftDrum.allowedOreTypes = ['gold', 'cobalt'];

  const rightDrum = new Centrifuge({
    id: 3,
    label: 'DRUM 3',
    x: 875,
    y: 495,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 7.8,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.36,
    isActiveControl: false,
    rings: [
      { id: 'l8-3-in', radius: 96, thickness: 18, gearRatio: -0.68 },
      { id: 'l8-3-out', radius: 134, thickness: 20, gearRatio: 0.52 }
    ]
  });
  rightDrum.allowedOreTypes = ['cobalt', 'mithril'];

  const collectors = [
    new CollectorArc({ id: 'l8-1-fe-a', centrifugeId: 1, ringId: 'l8-1-in', targetType: 'iron', localAngle: 0, arcSpan: 0.86, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l8-1-fe-b', centrifugeId: 1, ringId: 'l8-1-in', targetType: 'iron', localAngle: Math.PI, arcSpan: 0.86, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l8-1-au-a', centrifugeId: 1, ringId: 'l8-1-out', targetType: 'gold', localAngle: Math.PI * 0.5, arcSpan: 0.86, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l8-1-au-b', centrifugeId: 1, ringId: 'l8-1-out', targetType: 'gold', localAngle: Math.PI * 1.5, arcSpan: 0.86, radius: 134, thickness: 20 }),

    new CollectorArc({ id: 'l8-2-au-a', centrifugeId: 2, ringId: 'l8-2-in', targetType: 'gold', localAngle: Math.PI * 0.25, arcSpan: 0.82, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l8-2-au-b', centrifugeId: 2, ringId: 'l8-2-in', targetType: 'gold', localAngle: Math.PI * 1.25, arcSpan: 0.82, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l8-2-co-a', centrifugeId: 2, ringId: 'l8-2-out', targetType: 'cobalt', localAngle: Math.PI * 0.75, arcSpan: 0.84, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l8-2-co-b', centrifugeId: 2, ringId: 'l8-2-out', targetType: 'cobalt', localAngle: Math.PI * 1.75, arcSpan: 0.84, radius: 134, thickness: 20 }),

    new CollectorArc({ id: 'l8-3-co-a', centrifugeId: 3, ringId: 'l8-3-in', targetType: 'cobalt', localAngle: 0, arcSpan: 0.82, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l8-3-co-b', centrifugeId: 3, ringId: 'l8-3-in', targetType: 'cobalt', localAngle: Math.PI, arcSpan: 0.82, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l8-3-mi-a', centrifugeId: 3, ringId: 'l8-3-out', targetType: 'mithril', localAngle: Math.PI * 0.5, arcSpan: 0.84, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l8-3-mi-b', centrifugeId: 3, ringId: 'l8-3-out', targetType: 'mithril', localAngle: Math.PI * 1.5, arcSpan: 0.84, radius: 134, thickness: 20 })
  ];

  const gears = [
    new Gear({
      id: 'l8-g-12',
      x: 462,
      y: 350,
      radius: 26,
      teeth: 11,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.35,
      transferRatio: -0.82,
      accentColor: '#ffca3a'
    }),
    new Gear({
      id: 'l8-g-23',
      x: 600,
      y: 495,
      radius: 28,
      teeth: 12,
      driverCentrifugeId: 2,
      targetCentrifugeId: 3,
      gearRatio: -1.35,
      transferRatio: -0.82,
      accentColor: '#38d9ff'
    }),
    new Gear({
      id: 'l8-g-31',
      x: 738,
      y: 350,
      radius: 26,
      teeth: 11,
      driverCentrifugeId: 3,
      targetCentrifugeId: 1,
      gearRatio: 1.35,
      transferRatio: 0.82,
      accentColor: '#d966ff'
    })
  ];

  const slags = [
    new SlagCrust({ id: 'l8-s1', centrifugeId: 1, ringId: 'l8-1-out', localAngle: 0, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l8-s2', centrifugeId: 1, ringId: 'l8-1-out', localAngle: Math.PI, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l8-s3', centrifugeId: 2, ringId: 'l8-2-out', localAngle: Math.PI * 0.25, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l8-s4', centrifugeId: 2, ringId: 'l8-2-out', localAngle: Math.PI * 1.25, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l8-s5', centrifugeId: 3, ringId: 'l8-3-out', localAngle: 0, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l8-s6', centrifugeId: 3, ringId: 'l8-3-out', localAngle: Math.PI, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l8-orb-2', centrifugeId: 2, ringId: null, localAngle: 0.7, radius: 115, thickness: 14, arcSpan: 0.42, angularSpeed: 0.78 }),
    new SlagCrust({ id: 'l8-orb-3', centrifugeId: 3, ringId: null, localAngle: 2.1, radius: 115, thickness: 14, arcSpan: 0.42, angularSpeed: -0.82 })
  ];

  return {
    levelNumber: 8,
    name: 'FOUNDRY TRIAD',
    subtitle: 'LEVEL 8 — FOUNDRY TRIAD',
    timeLimit: 78,
    oreTypes: ['iron', 'gold', 'cobalt', 'mithril'],
    targets: { iron: 5, gold: 5, cobalt: 5, mithril: 5 },
    spawnInterval: 1.7,
    maxInDrum: 3,
    centrifuges: [topDrum, leftDrum, rightDrum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
