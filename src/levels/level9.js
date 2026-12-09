import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 9: Overload Reactor
 * Ultra-high-speed twin centrifuges refining all five molten ore types across
 * narrow precision pockets and rapid counter-orbiting slag rings.
 */
export function createLevel9() {
  const leftDrum = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: 325,
    y: 365,
    drumRadius: 72,
    outerRadius: 218,
    maxVelocity: 8.6,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.32,
    isActiveControl: true,
    rings: [
      { id: 'l9-l-in', radius: 134, thickness: 22, gearRatio: -0.78 },
      { id: 'l9-l-out', radius: 196, thickness: 24, gearRatio: 0.62 }
    ]
  });
  leftDrum.allowedOreTypes = ['iron', 'titanium', 'gold'];

  const rightDrum = new Centrifuge({
    id: 2,
    label: 'DRUM 2',
    x: 875,
    y: 365,
    drumRadius: 72,
    outerRadius: 218,
    maxVelocity: 8.8,
    chuteAngles: [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5],
    chuteWidth: 0.3,
    isActiveControl: false,
    rings: [
      { id: 'l9-r-in', radius: 134, thickness: 22, gearRatio: 0.8 },
      { id: 'l9-r-out', radius: 196, thickness: 24, gearRatio: -0.65 }
    ]
  });
  rightDrum.allowedOreTypes = ['cobalt', 'mithril'];

  const collectors = [
    new CollectorArc({ id: 'l9-l-fe', centrifugeId: 1, ringId: 'l9-l-in', targetType: 'iron', localAngle: 0, arcSpan: 0.72, radius: 134, thickness: 22 }),
    new CollectorArc({ id: 'l9-l-ti', centrifugeId: 1, ringId: 'l9-l-in', targetType: 'titanium', localAngle: Math.PI, arcSpan: 0.72, radius: 134, thickness: 22 }),
    new CollectorArc({ id: 'l9-l-au-a', centrifugeId: 1, ringId: 'l9-l-out', targetType: 'gold', localAngle: Math.PI * 0.5, arcSpan: 0.72, radius: 196, thickness: 24 }),
    new CollectorArc({ id: 'l9-l-au-b', centrifugeId: 1, ringId: 'l9-l-out', targetType: 'gold', localAngle: Math.PI * 1.5, arcSpan: 0.72, radius: 196, thickness: 24 }),

    new CollectorArc({ id: 'l9-r-co-a', centrifugeId: 2, ringId: 'l9-r-in', targetType: 'cobalt', localAngle: Math.PI * 0.25, arcSpan: 0.7, radius: 134, thickness: 22 }),
    new CollectorArc({ id: 'l9-r-co-b', centrifugeId: 2, ringId: 'l9-r-in', targetType: 'cobalt', localAngle: Math.PI * 1.25, arcSpan: 0.7, radius: 134, thickness: 22 }),
    new CollectorArc({ id: 'l9-r-mi-a', centrifugeId: 2, ringId: 'l9-r-out', targetType: 'mithril', localAngle: Math.PI * 0.75, arcSpan: 0.7, radius: 196, thickness: 24 }),
    new CollectorArc({ id: 'l9-r-mi-b', centrifugeId: 2, ringId: 'l9-r-out', targetType: 'mithril', localAngle: Math.PI * 1.75, arcSpan: 0.7, radius: 196, thickness: 24 })
  ];

  const gears = [
    new Gear({
      id: 'l9-g-center',
      x: 600,
      y: 365,
      radius: 36,
      teeth: 14,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.5,
      transferRatio: -1.05,
      accentColor: '#ff5238'
    }),
    new Gear({
      id: 'l9-g-top',
      x: 600,
      y: 280,
      radius: 26,
      teeth: 10,
      driverCentrifugeId: 2,
      gearRatio: 1.8,
      accentColor: '#d966ff'
    }),
    new Gear({
      id: 'l9-g-bot',
      x: 600,
      y: 450,
      radius: 26,
      teeth: 10,
      driverCentrifugeId: 1,
      gearRatio: 1.8,
      accentColor: '#4dff9e'
    })
  ];

  const slags = [
    new SlagCrust({ id: 'l9-l-s1', centrifugeId: 1, ringId: 'l9-l-out', localAngle: 0, radius: 196, thickness: 22, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l9-l-s2', centrifugeId: 1, ringId: 'l9-l-out', localAngle: Math.PI, radius: 196, thickness: 22, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l9-l-orb', centrifugeId: 1, ringId: null, localAngle: 0.9, radius: 165, thickness: 16, arcSpan: 0.45, angularSpeed: 0.95 }),

    new SlagCrust({ id: 'l9-r-s1', centrifugeId: 2, ringId: 'l9-r-out', localAngle: Math.PI * 0.25, radius: 196, thickness: 22, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l9-r-s2', centrifugeId: 2, ringId: 'l9-r-out', localAngle: Math.PI * 1.25, radius: 196, thickness: 22, arcSpan: 0.52 }),
    new SlagCrust({ id: 'l9-r-orb1', centrifugeId: 2, ringId: null, localAngle: 2.2, radius: 165, thickness: 16, arcSpan: 0.45, angularSpeed: -1.0 }),
    new SlagCrust({ id: 'l9-r-orb2', centrifugeId: 2, ringId: null, localAngle: 5.3, radius: 165, thickness: 16, arcSpan: 0.42, angularSpeed: 0.72 })
  ];

  return {
    levelNumber: 9,
    name: 'OVERLOAD REACTOR',
    subtitle: 'LEVEL 9 — OVERLOAD REACTOR',
    timeLimit: 75,
    oreTypes: ['iron', 'titanium', 'gold', 'cobalt', 'mithril'],
    targets: { iron: 4, titanium: 4, gold: 4, cobalt: 5, mithril: 5 },
    spawnInterval: 1.45,
    maxInDrum: 4,
    centrifuges: [leftDrum, rightDrum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
