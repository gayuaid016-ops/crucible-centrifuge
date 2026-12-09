import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 6: Tandem Gear Train
 * Three horizontal coupled centrifuge drums linked in series: spinning any drum
 * drives neighboring chambers across the smelting line.
 */
export function createLevel6() {
  const cy = 365;

  const drum1 = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: 235,
    y: cy,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 7.4,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.4,
    isActiveControl: true,
    rings: [
      { id: 'l6-d1-in', radius: 96, thickness: 18, gearRatio: -0.6 },
      { id: 'l6-d1-out', radius: 134, thickness: 20, gearRatio: 0.45 }
    ]
  });
  drum1.allowedOreTypes = ['iron', 'titanium'];

  const drum2 = new Centrifuge({
    id: 2,
    label: 'DRUM 2',
    x: 600,
    y: cy,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 7.6,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.36,
    isActiveControl: false,
    rings: [
      { id: 'l6-d2-in', radius: 96, thickness: 18, gearRatio: 0.65 },
      { id: 'l6-d2-out', radius: 134, thickness: 20, gearRatio: -0.48 }
    ]
  });
  drum2.allowedOreTypes = ['gold', 'cobalt'];

  const drum3 = new Centrifuge({
    id: 3,
    label: 'DRUM 3',
    x: 965,
    y: cy,
    drumRadius: 56,
    outerRadius: 148,
    maxVelocity: 7.6,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.4,
    isActiveControl: false,
    rings: [
      { id: 'l6-d3-in', radius: 96, thickness: 18, gearRatio: -0.65 },
      { id: 'l6-d3-out', radius: 134, thickness: 20, gearRatio: 0.5 }
    ]
  });
  drum3.allowedOreTypes = ['titanium', 'cobalt'];

  const collectors = [
    new CollectorArc({ id: 'l6-1-fe-a', centrifugeId: 1, ringId: 'l6-d1-in', targetType: 'iron', localAngle: 0, arcSpan: 0.9, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l6-1-fe-b', centrifugeId: 1, ringId: 'l6-d1-in', targetType: 'iron', localAngle: Math.PI, arcSpan: 0.9, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l6-1-ti-a', centrifugeId: 1, ringId: 'l6-d1-out', targetType: 'titanium', localAngle: Math.PI * 0.5, arcSpan: 0.9, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l6-1-ti-b', centrifugeId: 1, ringId: 'l6-d1-out', targetType: 'titanium', localAngle: Math.PI * 1.5, arcSpan: 0.9, radius: 134, thickness: 20 }),

    new CollectorArc({ id: 'l6-2-au-a', centrifugeId: 2, ringId: 'l6-d2-in', targetType: 'gold', localAngle: Math.PI * 0.25, arcSpan: 0.85, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l6-2-au-b', centrifugeId: 2, ringId: 'l6-d2-in', targetType: 'gold', localAngle: Math.PI * 1.25, arcSpan: 0.85, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l6-2-co-a', centrifugeId: 2, ringId: 'l6-d2-out', targetType: 'cobalt', localAngle: Math.PI * 0.75, arcSpan: 0.88, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l6-2-co-b', centrifugeId: 2, ringId: 'l6-d2-out', targetType: 'cobalt', localAngle: Math.PI * 1.75, arcSpan: 0.88, radius: 134, thickness: 20 }),

    new CollectorArc({ id: 'l6-3-ti-a', centrifugeId: 3, ringId: 'l6-d3-in', targetType: 'titanium', localAngle: 0, arcSpan: 0.9, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l6-3-ti-b', centrifugeId: 3, ringId: 'l6-d3-in', targetType: 'titanium', localAngle: Math.PI, arcSpan: 0.9, radius: 96, thickness: 18 }),
    new CollectorArc({ id: 'l6-3-co-a', centrifugeId: 3, ringId: 'l6-d3-out', targetType: 'cobalt', localAngle: Math.PI * 0.5, arcSpan: 0.9, radius: 134, thickness: 20 }),
    new CollectorArc({ id: 'l6-3-co-b', centrifugeId: 3, ringId: 'l6-d3-out', targetType: 'cobalt', localAngle: Math.PI * 1.5, arcSpan: 0.9, radius: 134, thickness: 20 })
  ];

  const gears = [
    new Gear({
      id: 'l6-g-left',
      x: 417,
      y: cy,
      radius: 26,
      teeth: 11,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.3,
      transferRatio: -0.85,
      accentColor: '#ffca3a'
    }),
    new Gear({
      id: 'l6-g-right',
      x: 783,
      y: cy,
      radius: 26,
      teeth: 11,
      driverCentrifugeId: 2,
      targetCentrifugeId: 3,
      gearRatio: -1.3,
      transferRatio: -0.85,
      accentColor: '#38d9ff'
    })
  ];

  const slags = [
    new SlagCrust({ id: 'l6-s1', centrifugeId: 1, ringId: 'l6-d1-out', localAngle: 0, radius: 134, thickness: 18, arcSpan: 0.45 }),
    new SlagCrust({ id: 'l6-s2', centrifugeId: 1, ringId: 'l6-d1-out', localAngle: Math.PI, radius: 134, thickness: 18, arcSpan: 0.45 }),
    new SlagCrust({ id: 'l6-s3', centrifugeId: 2, ringId: 'l6-d2-out', localAngle: Math.PI * 0.25, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l6-s4', centrifugeId: 2, ringId: 'l6-d2-out', localAngle: Math.PI * 1.25, radius: 134, thickness: 18, arcSpan: 0.48 }),
    new SlagCrust({ id: 'l6-s5', centrifugeId: 3, ringId: 'l6-d3-out', localAngle: 0, radius: 134, thickness: 18, arcSpan: 0.46 }),
    new SlagCrust({ id: 'l6-s-orb', centrifugeId: 2, ringId: null, localAngle: 1.4, radius: 115, thickness: 14, arcSpan: 0.4, angularSpeed: 0.75 })
  ];

  return {
    levelNumber: 6,
    name: 'TANDEM GEAR TRAIN',
    subtitle: 'LEVEL 6 — TANDEM GEAR TRAIN',
    timeLimit: 80,
    oreTypes: ['iron', 'titanium', 'gold', 'cobalt'],
    targets: { iron: 4, titanium: 4, gold: 5, cobalt: 5 },
    spawnInterval: 1.75,
    maxInDrum: 3,
    centrifuges: [drum1, drum2, drum3],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
