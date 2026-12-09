import { Centrifuge } from '../entities/centrifuge.js';
import { CollectorArc } from '../entities/collector.js';
import { Gear } from '../entities/gear.js';
import { SlagCrust } from '../entities/slag.js';

/**
 * Level 1: Guided Foundry
 * Teaches centrifugal ore separation, dual collector rings, opposite gear rotation, and slag avoidance.
 */
export function createLevel1() {
  const cx = 600;
  const cy = 365;

  const centrifuge = new Centrifuge({
    id: 1,
    label: 'DRUM 1',
    x: cx,
    y: cy,
    drumRadius: 88,
    outerRadius: 262,
    maxVelocity: 5.6,
    chuteAngles: [0, Math.PI],
    chuteWidth: 0.42,
    isActiveControl: true,
    rings: [
      { id: 'ring-inner', radius: 160, thickness: 28, gearRatio: -0.45 },
      { id: 'ring-outer', radius: 230, thickness: 30, gearRatio: 0.3 }
    ]
  });
  centrifuge.allowedOreTypes = ['iron', 'gold'];

  const collectors = [
    new CollectorArc({
      id: 'l1-iron-a',
      centrifugeId: 1,
      ringId: 'ring-inner',
      targetType: 'iron',
      localAngle: 0,
      arcSpan: 1.02,
      radius: 160,
      thickness: 28
    }),
    new CollectorArc({
      id: 'l1-iron-b',
      centrifugeId: 1,
      ringId: 'ring-inner',
      targetType: 'iron',
      localAngle: Math.PI,
      arcSpan: 1.02,
      radius: 160,
      thickness: 28
    }),
    new CollectorArc({
      id: 'l1-gold-a',
      centrifugeId: 1,
      ringId: 'ring-outer',
      targetType: 'gold',
      localAngle: Math.PI * 0.5,
      arcSpan: 1.04,
      radius: 230,
      thickness: 30
    }),
    new CollectorArc({
      id: 'l1-gold-b',
      centrifugeId: 1,
      ringId: 'ring-outer',
      targetType: 'gold',
      localAngle: Math.PI * 1.5,
      arcSpan: 1.04,
      radius: 230,
      thickness: 30
    })
  ];

  const gears = [
    new Gear({
      id: 'l1-gear-left',
      x: cx - 298,
      y: cy,
      radius: 32,
      teeth: 12,
      driverCentrifugeId: 1,
      gearRatio: -1.35,
      accentColor: '#ff9d2e'
    }),
    new Gear({
      id: 'l1-gear-right',
      x: cx + 298,
      y: cy,
      radius: 32,
      teeth: 12,
      driverCentrifugeId: 1,
      gearRatio: -1.35,
      accentColor: '#ffca3a'
    })
  ];

  const slags = [
    new SlagCrust({
      id: 'l1-slag-1',
      centrifugeId: 1,
      ringId: 'ring-outer',
      localAngle: 0,
      radius: 230,
      thickness: 24,
      arcSpan: 0.44
    }),
    new SlagCrust({
      id: 'l1-slag-2',
      centrifugeId: 1,
      ringId: 'ring-outer',
      localAngle: Math.PI,
      radius: 230,
      thickness: 24,
      arcSpan: 0.44
    })
  ];

  return {
    levelNumber: 1,
    name: 'GUIDED FOUNDRY',
    subtitle: 'LEVEL 1 — GUIDED FOUNDRY',
    timeLimit: 90,
    oreTypes: ['iron', 'gold'],
    targets: { iron: 5, gold: 5 },
    spawnInterval: 1.85,
    maxInDrum: 3,
    centrifuges: [centrifuge],
    collectors,
    gears,
    slags,
    guidedHints: [
      'SPIN: Hold [A]/[D] or [←]/[→] or Click & Drag Drum',
      'SEPARATE: Spin fast to fling ores out the orange chutes',
      'TARGET: Match Fe (Red) Inner Ring & Au (Gold) Outer Ring',
      'HAZARD: Avoid dark obsidian Cooling Slag crusts!'
    ]
  };
}
