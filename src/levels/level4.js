import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 4: Counter-Torque Twin Mills
 * Diagonal dual-centrifuge layout linked by an overdrive gear train (-1.12x transfer ratio),
 * introducing light Void Titanium (Ti) alongside Iron and Gold.
 */
export function createLevel4() {
  const leftDrum = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: 335,
    y: 265,
    drumRadius: 70,
    outerRadius: 196,
    maxVelocity: 7.2,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.38,
    isActiveControl: true,
    rings: [
      { id: 'l4-l-in', radius: 126, thickness: 22, gearRatio: -0.58 },
      { id: 'l4-l-out', radius: 178, thickness: 24, gearRatio: 0.46 }
    ]
  });
  leftDrum.allowedOreTypes = ['titanium', 'iron'];

  const rightDrum = new Centrifuge({
    id: 2,
    label: 'DRUM 2',
    x: 865,
    y: 455,
    drumRadius: 70,
    outerRadius: 196,
    maxVelocity: 7.8,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.35,
    isActiveControl: false,
    rings: [
      { id: 'l4-r-in', radius: 126, thickness: 22, gearRatio: 0.62 },
      { id: 'l4-r-out', radius: 178, thickness: 24, gearRatio: -0.5 }
    ]
  });
  rightDrum.allowedOreTypes = ['iron', 'gold'];

  const collectors = [
    new CollectorArc({ id: 'l4-l-ti-a', centrifugeId: 1, ringId: 'l4-l-in', targetType: 'titanium', localAngle: 0, arcSpan: 0.88, radius: 126, thickness: 22 }),
    new CollectorArc({ id: 'l4-l-ti-b', centrifugeId: 1, ringId: 'l4-l-in', targetType: 'titanium', localAngle: Math.PI, arcSpan: 0.88, radius: 126, thickness: 22 }),
    new CollectorArc({ id: 'l4-l-fe-a', centrifugeId: 1, ringId: 'l4-l-out', targetType: 'iron', localAngle: Math.PI * 0.5, arcSpan: 0.86, radius: 178, thickness: 24 }),
    new CollectorArc({ id: 'l4-l-fe-b', centrifugeId: 1, ringId: 'l4-l-out', targetType: 'iron', localAngle: Math.PI * 1.5, arcSpan: 0.86, radius: 178, thickness: 24 }),

    new CollectorArc({ id: 'l4-r-fe-a', centrifugeId: 2, ringId: 'l4-r-in', targetType: 'iron', localAngle: Math.PI * 0.25, arcSpan: 0.86, radius: 126, thickness: 22 }),
    new CollectorArc({ id: 'l4-r-fe-b', centrifugeId: 2, ringId: 'l4-r-in', targetType: 'iron', localAngle: Math.PI * 1.25, arcSpan: 0.86, radius: 126, thickness: 22 }),
    new CollectorArc({ id: 'l4-r-au-a', centrifugeId: 2, ringId: 'l4-r-out', targetType: 'gold', localAngle: Math.PI * 0.75, arcSpan: 0.86, radius: 178, thickness: 24 }),
    new CollectorArc({ id: 'l4-r-au-b', centrifugeId: 2, ringId: 'l4-r-out', targetType: 'gold', localAngle: Math.PI * 1.75, arcSpan: 0.86, radius: 178, thickness: 24 })
  ];

  const gears = [
    new Gear({
      id: 'l4-g-bridge',
      x: 560,
      y: 345,
      radius: 34,
      teeth: 14,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.35,
      transferRatio: -1.12,
      accentColor: '#4dff9e'
    }),
    new Gear({
      id: 'l4-g-idler',
      x: 642,
      y: 375,
      radius: 26,
      teeth: 10,
      driverCentrifugeId: 2,
      gearRatio: 1.5,
      accentColor: '#ffca3a'
    })
  ];

  const slags = [
    new SlagCrust({ id: 'l4-l-s1', centrifugeId: 1, ringId: 'l4-l-out', localAngle: 0, radius: 178, thickness: 20, arcSpan: 0.44 }),
    new SlagCrust({ id: 'l4-l-s2', centrifugeId: 1, ringId: 'l4-l-out', localAngle: Math.PI, radius: 178, thickness: 20, arcSpan: 0.44 }),
    new SlagCrust({ id: 'l4-l-orbit', centrifugeId: 1, ringId: null, localAngle: 0.6, radius: 152, thickness: 16, arcSpan: 0.38, angularSpeed: 0.7 }),

    new SlagCrust({ id: 'l4-r-s1', centrifugeId: 2, ringId: 'l4-r-out', localAngle: Math.PI * 0.25, radius: 178, thickness: 20, arcSpan: 0.44 }),
    new SlagCrust({ id: 'l4-r-s2', centrifugeId: 2, ringId: 'l4-r-out', localAngle: Math.PI * 1.25, radius: 178, thickness: 20, arcSpan: 0.44 }),
    new SlagCrust({ id: 'l4-r-orbit', centrifugeId: 2, ringId: null, localAngle: 2.3, radius: 152, thickness: 16, arcSpan: 0.4, angularSpeed: -0.78 })
  ];

  return {
    levelNumber: 4,
    name: 'COUNTER-TORQUE TWIN MILLS',
    subtitle: 'LEVEL 4 — COUNTER-TORQUE TWIN MILLS',
    timeLimit: 78,
    oreTypes: ['titanium', 'iron', 'gold'],
    targets: { titanium: 5, iron: 6, gold: 5 },
    spawnInterval: 1.6,
    maxInDrum: 3,
    centrifuges: [leftDrum, rightDrum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
