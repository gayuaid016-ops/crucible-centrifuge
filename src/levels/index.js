import { createLevel1 } from './level1.js';
import { createLevel2 } from './level2.js';
import { createLevel3 } from './level3.js';
import { createLevel4 } from './level4.js';
import { createLevel5 } from './level5.js';
import { createLevel6 } from './level6.js';
import { createLevel7 } from './level7.js';
import { createLevel8 } from './level8.js';
import { createLevel9 } from './level9.js';
import { createLevel10 } from './level10.js';

export const LEVEL_FACTORIES = Object.freeze({
  1: createLevel1,
  2: createLevel2,
  3: createLevel3,
  4: createLevel4,
  5: createLevel5,
  6: createLevel6,
  7: createLevel7,
  8: createLevel8,
  9: createLevel9,
  10: createLevel10
});

export const LEVEL_METADATA = Object.freeze([
  {
    levelNumber: 1,
    name: 'GUIDED FOUNDRY',
    difficulty: 'GUIDED',
    difficultyClass: 'diff-guided',
    description: 'Single primary drum with dual concentric collector rings. Learn centrifugal ejection, gear coupling, and slag evasion.',
    oresSummary: 'Fe, Au',
    timeLimit: 90,
    quotaTotal: 10
  },
  {
    levelNumber: 2,
    name: 'DUAL-TARGET FOUNDRY',
    difficulty: 'STANDARD',
    difficultyClass: 'diff-standard',
    description: 'Two coupled centrifuge drums linked by a central gear train with opposing momentum transfer and orbiting slag.',
    oresSummary: 'Fe, Au, Co',
    timeLimit: 80,
    quotaTotal: 16
  },
  {
    levelNumber: 3,
    name: 'TRIPLE-RING CORE',
    difficulty: 'MODERATE',
    difficultyClass: 'diff-moderate',
    description: 'Mega-centrifuge with three concentric counter-rotating collector rings, 3 radial chutes, and planetary gears.',
    oresSummary: 'Fe, Au, Co',
    timeLimit: 82,
    quotaTotal: 14
  },
  {
    levelNumber: 4,
    name: 'COUNTER-TORQUE TWIN MILLS',
    difficulty: 'MODERATE',
    difficultyClass: 'diff-moderate',
    description: 'Diagonal twin mills linked by an overdrive gear bridge (-1.12x), introducing lightweight Void Titanium (Ti).',
    oresSummary: 'Ti, Fe, Au',
    timeLimit: 78,
    quotaTotal: 16
  },
  {
    levelNumber: 5,
    name: 'MITHRIL CRUCIBLE',
    difficulty: 'CHALLENGING',
    difficultyClass: 'diff-challenging',
    description: 'High-speed 4-chute precision drum with three narrow rings, counter-orbiting slag shields, and dense Aether Mithril.',
    oresSummary: 'Ti, Au, Mi',
    timeLimit: 75,
    quotaTotal: 16
  },
  {
    levelNumber: 6,
    name: 'TANDEM GEAR TRAIN',
    difficulty: 'CHALLENGING',
    difficultyClass: 'diff-challenging',
    description: 'Three horizontal coupled drums linked in series across the smelting line with bidirectional momentum chains.',
    oresSummary: 'Fe, Ti, Au, Co',
    timeLimit: 80,
    quotaTotal: 18
  },
  {
    levelNumber: 7,
    name: 'SLAG GAUNTLET',
    difficulty: 'HARD',
    difficultyClass: 'diff-hard',
    description: 'Narrow extraction nozzles flanked by dual counter-orbiting slag hazards patrolling high-RPM collector tracks.',
    oresSummary: 'Ti, Co, Mi',
    timeLimit: 72,
    quotaTotal: 17
  },
  {
    levelNumber: 8,
    name: 'FOUNDRY TRIAD',
    difficulty: 'HARD',
    difficultyClass: 'diff-hard',
    description: 'Closed triangular 3-centrifuge gear loop propagating rotational torque across four alloy targets.',
    oresSummary: 'Fe, Au, Co, Mi',
    timeLimit: 78,
    quotaTotal: 20
  },
  {
    levelNumber: 9,
    name: 'OVERLOAD REACTOR',
    difficulty: 'EXPERT',
    difficultyClass: 'diff-expert',
    description: 'Ultra-high-RPM twin reactor refining all five molten ore types through tight pockets and aggressive slag rings.',
    oresSummary: 'Fe, Ti, Au, Co, Mi',
    timeLimit: 75,
    quotaTotal: 22
  },
  {
    levelNumber: 10,
    name: 'CRUCIBLE APEX',
    difficulty: 'MASTER',
    difficultyClass: 'diff-master',
    description: 'Grand finale triple-centrifuge reactor combining all five alloys, full triad coupling, and extreme slag hazards.',
    oresSummary: 'Fe, Ti, Au, Co, Mi',
    timeLimit: 80,
    quotaTotal: 25
  }
]);

export function createLevel(levelNum = 1) {
  const n = Math.max(1, Math.min(10, Math.floor(Number(levelNum) || 1)));
  return LEVEL_FACTORIES[n]();
}
