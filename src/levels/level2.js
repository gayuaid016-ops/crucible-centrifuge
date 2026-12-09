import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 2: Dual-Target Foundry
 * Two coupled centrifuge systems connected via a central gear train with split lanes,
 * three ore types (Fe, Au, Co), opposite-direction momentum transfer, and dense slag hazards.
 */
export function createLevel2() {
  const leftX = 325;
  const rightX = 875;
  const cy = 365;

  const leftDrum = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: leftX,
    y: cy,
    drumRadius: 76,
    outerRadius: 215,
    maxVelocity: 7.4,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.38,
    isActiveControl: true,
    rings: [
      { id: 'l2-left-inner', radius: 136, thickness: 24, gearRatio: -0.55 },
      { id: 'l2-left-outer', radius: 194, thickness: 26, gearRatio: 0.42 }
    ]
  });
  leftDrum.allowedOreTypes = ['iron', 'gold'];

  const rightDrum = new Centrifuge({
    id: 2,
    label: 'DRUM 2',
    x: rightX,
    y: cy,
    drumRadius: 76,
    outerRadius: 215,
    maxVelocity: 7.4,
    chuteAngles: [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3],
    chuteWidth: 0.36,
    isActiveControl: false,
    rings: [
      { id: 'l2-right-inner', radius: 136, thickness: 24, gearRatio: 0.55 },
      { id: 'l2-right-outer', radius: 194, thickness: 26, gearRatio: -0.45 }
    ]
  });
  rightDrum.allowedOreTypes = ['gold', 'cobalt'];

  const collectors = [
    // Left centrifuge: Iron inner, Gold outer
    new CollectorArc({
      id: 'l2-l-iron-a',
      centrifugeId: 1,
      ringId: 'l2-left-inner',
      targetType: 'iron',
      localAngle: 0,
      arcSpan: 0.92,
      radius: 136,
      thickness: 24
    }),
    new CollectorArc({
      id: 'l2-l-iron-b',
      centrifugeId: 1,
      ringId: 'l2-left-inner',
      targetType: 'iron',
      localAngle: Math.PI,
      arcSpan: 0.92,
      radius: 136,
      thickness: 24
    }),
    new CollectorArc({
      id: 'l2-l-gold-a',
      centrifugeId: 1,
      ringId: 'l2-left-outer',
      targetType: 'gold',
      localAngle: Math.PI * 0.5,
      arcSpan: 0.88,
      radius: 194,
      thickness: 26
    }),
    new CollectorArc({
      id: 'l2-l-gold-b',
      centrifugeId: 1,
      ringId: 'l2-left-outer',
      targetType: 'gold',
      localAngle: Math.PI * 1.5,
      arcSpan: 0.88,
      radius: 194,
      thickness: 26
    }),

    // Right centrifuge: Gold inner, Cobalt outer
    new CollectorArc({
      id: 'l2-r-gold-a',
      centrifugeId: 2,
      ringId: 'l2-right-inner',
      targetType: 'gold',
      localAngle: Math.PI * 0.25,
      arcSpan: 0.86,
      radius: 136,
      thickness: 24
    }),
    new CollectorArc({
      id: 'l2-r-gold-b',
      centrifugeId: 2,
      ringId: 'l2-right-inner',
      targetType: 'gold',
      localAngle: Math.PI * 1.25,
      arcSpan: 0.86,
      radius: 136,
      thickness: 24
    }),
    new CollectorArc({
      id: 'l2-r-cobalt-a',
      centrifugeId: 2,
      ringId: 'l2-right-outer',
      targetType: 'cobalt',
      localAngle: Math.PI * 0.75,
      arcSpan: 0.88,
      radius: 194,
      thickness: 26
    }),
    new CollectorArc({
      id: 'l2-r-cobalt-b',
      centrifugeId: 2,
      ringId: 'l2-right-outer',
      targetType: 'cobalt',
      localAngle: Math.PI * 1.75,
      arcSpan: 0.88,
      radius: 194,
      thickness: 26
    })
  ];

  const gears = [
    // Primary central coupling gear transferring opposite momentum between Drum 1 and Drum 2
    new Gear({
      id: 'l2-bridge-center',
      x: 600,
      y: cy,
      radius: 36,
      teeth: 14,
      driverCentrifugeId: 1,
      targetCentrifugeId: 2,
      gearRatio: -1.2,
      transferRatio: -0.78,
      accentColor: '#38d9ff'
    }),
    new Gear({
      id: 'l2-bridge-top',
      x: 600,
      y: cy - 82,
      radius: 26,
      teeth: 10,
      driverCentrifugeId: 2,
      gearRatio: 1.5,
      accentColor: '#ff9d2e'
    }),
    new Gear({
      id: 'l2-bridge-bottom',
      x: 600,
      y: cy + 82,
      radius: 26,
      teeth: 10,
      driverCentrifugeId: 1,
      gearRatio: 1.5,
      accentColor: '#ffca3a'
    })
  ];

  const slags = [
    // Left centrifuge slag crusts
    new SlagCrust({
      id: 'l2-l-slag-1',
      centrifugeId: 1,
      ringId: 'l2-left-outer',
      localAngle: 0,
      radius: 194,
      thickness: 22,
      arcSpan: 0.48
    }),
    new SlagCrust({
      id: 'l2-l-slag-2',
      centrifugeId: 1,
      ringId: 'l2-left-outer',
      localAngle: Math.PI,
      radius: 194,
      thickness: 22,
      arcSpan: 0.48
    }),
    new SlagCrust({
      id: 'l2-l-slag-orbit',
      centrifugeId: 1,
      ringId: null,
      localAngle: 0.8,
      radius: 165,
      thickness: 18,
      arcSpan: 0.42,
      angularSpeed: 0.65
    }),

    // Right centrifuge slag crusts
    new SlagCrust({
      id: 'l2-r-slag-1',
      centrifugeId: 2,
      ringId: 'l2-right-outer',
      localAngle: Math.PI * 0.25,
      radius: 194,
      thickness: 22,
      arcSpan: 0.48
    }),
    new SlagCrust({
      id: 'l2-r-slag-2',
      centrifugeId: 2,
      ringId: 'l2-right-outer',
      localAngle: Math.PI * 1.25,
      radius: 194,
      thickness: 22,
      arcSpan: 0.48
    }),
    new SlagCrust({
      id: 'l2-r-slag-orbit',
      centrifugeId: 2,
      ringId: null,
      localAngle: 2.2,
      radius: 165,
      thickness: 18,
      arcSpan: 0.44,
      angularSpeed: -0.72
    })
  ];

  return {
    levelNumber: 2,
    name: 'DUAL-TARGET FOUNDRY',
    subtitle: 'LEVEL 2 — DUAL-TARGET FOUNDRY',
    timeLimit: 80,
    oreTypes: ['iron', 'gold', 'cobalt'],
    targets: { iron: 5, gold: 6, cobalt: 5 },
    spawnInterval: 1.65,
    maxInDrum: 3,
    centrifuges: [leftDrum, rightDrum],
    collectors,
    gears,
    slags,
    guidedHints: []
  };
}
