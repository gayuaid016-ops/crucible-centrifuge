import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 7: Slag Gauntlet
 * Narrow extraction chutes and multi-layered counter-orbiting slag shields
 * patrolling between high-RPM coupled centrifuges.
 */
export function createLevel7() {
  const leftDrum = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: 325,
    y: 365,
    drumRadius: 74,
    outerRadius: 215,
    maxVelocity: 8.0,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.3,
    isActiveControl: true,
    rings: [
      { id: 'l7-l-in', radius: 136, thickness: 22, gearRatio: -0.68 },
      { id: 'l7-l-out', radius: 194, thickness: 24, gearRatio: 0.52 }
    ]
  });
  leftDrum.allowedOreTypes = ['titanium', 'cobalt'];

  const rightDrum = new Centrifuge({
    id: 2,
    label: 'DRUM 2',
    x: 875,
    y: 365,
    drumRadius: 74,
    outerRadius: 215,
    maxVelocity: 8.2,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.3,
    isActiveControl: false,
    rings: [
      { id: 'l7-r-in', radius: 136, thickness: 22, gearRatio: 0.68 },
      { id: 'l7-r-out', radius: 194, thickness: 24, gearRatio: -0.55 }
    ]
  });
  rightDrum.allowedOreTypes = ['cobalt', 'mithril'];

  const collectors = [
    new CollectorArc({ id: 'l7-l-ti-a', centrifugeId: 1, ringId: 'l7-l-in', targetType: 'titanium', localAngle: 0, arcSpan: 0.78, radius: 136, thickness: 22 }),
    new CollectorArc({ id: 'l7-l-ti-b', centrifugeId: 1, ringId: 'l7-l-in', targetType: 'titanium', localAngle: Math.PI, arcSpan: 0.78, radius: 136, thickness: 22 }),
    new CollectorArc({ id: 'l7-l-co-a', centrifugeId: 1, ringId: 'l7-l-out', targetType: 'cobalt', localAngle: Math.PI * 0.5, arcSpan: 0.78, radius: 194, thickness: 24 }),
    new CollectorArc({ id: 'l7-l-co-b', centrifugeId: 1, ringId: 'l7-l-out', targetType: 'cobalt', localAngle: Math.PI * 1.5, arcSpan: 0.78, radius: 194, thickness: 24 }),

    new CollectorArc({ id: 'l7-r-co-a', centrifugeId: 2, ringId: 'l7-r-in', targetType: 'cobalt', localAngle: Math.PI * 0.25, arcSpan: 0.76, radius: 136, thickness: 22 }),
    new CollectorArc({ id: 'l7-r-co-b', centrifugeId: 2, ringId: 'l7-r-in', targetType: 'cobalt', localAngle: Math.PI * 1.25, arcSpan: 0.76, radius: 136, thickness: 22 }),
    new CollectorArc({ id: 'l7-r-mi-a', centrifugeId: 2, ringId: 'l7-r-out', targetType: 'mithril', localAngle: Math.PI * 0.75, arcSpan: 0.76, radius: 194, thickness: 24 }),
    new CollectorArc({ id: 'l7-r-mi-b', centrifugeId: 2, ringId: 'l7-r-out', targetType: 'mithril', localAngle: Math.PI * 1.75, arcSpan: 0.76, radius: 194, thickness: 24 })
  ];

  const gears = [
    new Gear({
      id: 'l7-bridge',
      x: 600,
      y: 365,
      radius: 36,
      teeth: 14,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.45,
      transferRatio: -0.95,
      accentColor: '#d966ff'
    })
  ];

  const slags = [
    new SlagCrust({ id: 'l7-l-s1', centrifugeId: 1, ringId: 'l7-l-out', localAngle: 0, radius: 194, thickness: 22, arcSpan: 0.5 }),
    new SlagCrust({ id: 'l7-l-s2', centrifugeId: 1, ringId: 'l7-l-out', localAngle: Math.PI, radius: 194, thickness: 22, arcSpan: 0.5 }),
    new SlagCrust({ id: 'l7-l-o1', centrifugeId: 1, ringId: null, localAngle: 0.5, radius: 165, thickness: 16, arcSpan: 0.42, angularSpeed: 0.85 }),
    new SlagCrust({ id: 'l7-l-o2', centrifugeId: 1, ringId: null, localAngle: 3.6, radius: 165, thickness: 16, arcSpan: 0.42, angularSpeed: -0.62 }),

    new SlagCrust({ id: 'l7-r-s1', centrifugeId: 2, ringId: 'l7-r-out', localAngle: Math.PI * 0.25, radius: 194, thickness: 22, arcSpan: 0.5 }),
    new SlagCrust({ id: 'l7-r-s2', centrifugeId: 2, ringId: 'l7-r-out', localAngle: Math.PI * 1.25, radius: 194, thickness: 22, arcSpan: 0.5 }),
    new SlagCrust({ id: 'l7-r-o1', centrifugeId: 2, ringId: null, localAngle: 1.2, radius: 165, thickness: 16, arcSpan: 0.44, angularSpeed: -0.9 }),
    new SlagCrust({ id: 'l7-r-o2', centrifugeId: 2, ringId: null, localAngle: 4.3, radius: 165, thickness: 16, arcSpan: 0.44, angularSpeed: 0.65 })
  ];

  return {
    levelNumber: 7,
    name: 'SLAG GAUNTLET',
    subtitle: 'LEVEL 7 — SLAG GAUNTLET',
    timeLimit: 72,
    oreTypes: ['titanium', 'cobalt', 'mithril'],
    targets: { titanium: 5, cobalt: 6, mithril: 6 },
    spawnInterval: 1.5,
    maxInDrum: 3,
    centrifuges: [leftDrum, rightDrum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
