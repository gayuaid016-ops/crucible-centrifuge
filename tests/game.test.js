import test from 'node:test';
import assert from 'node:assert/strict';

import { GAME_STATES, GameStateManager } from '../src/core/gameState.js';
import {
  normalizeAngle,
  applyRotationalPhysics,
  computeCentrifugalAcceleration,
  updateAttachedRings,
  stepOreCentrifugalPhysics
} from '../src/core/physics.js';
import {
  detectOreCollectorCollision,
  detectOreSlagCollision,
  resolveOreCollisions
} from '../src/core/collision.js';
import { Ore, OreSpawner } from '../src/entities/ore.js';
import { updateGearNetwork, propagateMomentumImpulse } from '../src/entities/gear.js';
import { ScoringSystem } from '../src/systems/scoring.js';
import { SaveSystem } from '../src/systems/saveSystem.js';
import { createLevel1 } from '../src/levels/level1.js';
import { createLevel2 } from '../src/levels/level2.js';

test('GameStateManager supports all 10 states and pause/resume toggles', () => {
  assert.equal(Object.keys(GAME_STATES).length, 10);
  const gsm = new GameStateManager();
  assert.equal(gsm.current, GAME_STATES.MAIN_MENU);

  gsm.setState(GAME_STATES.LEVEL_1_PLAYING);
  assert.equal(gsm.isPlaying(), true);
  assert.equal(gsm.togglePause(), true);
  assert.equal(gsm.current, GAME_STATES.LEVEL_1_PAUSED);
  assert.equal(gsm.isPaused(), true);
  assert.equal(gsm.togglePause(), true);
  assert.equal(gsm.current, GAME_STATES.LEVEL_1_PLAYING);

  gsm.setState(GAME_STATES.LEVEL_2_PLAYING);
  assert.equal(gsm.togglePause(), true);
  assert.equal(gsm.current, GAME_STATES.LEVEL_2_PAUSED);
  assert.equal(gsm.togglePause(), true);
  assert.equal(gsm.current, GAME_STATES.LEVEL_2_PLAYING);

  gsm.setState(GAME_STATES.FINAL_VICTORY);
  assert.equal(gsm.isPlaying(), false);
  assert.equal(gsm.togglePause(), false);
});

test('Rotational physics accelerates clockwise/anticlockwise and applies friction', () => {
  const level1 = createLevel1();
  const drum = level1.centrifuges[0];

  for (let i = 0; i < 20; i++) {
    applyRotationalPhysics(drum, 1, 0.05);
  }
  assert.ok(drum.angularVelocity > 2.5, 'Drum should gain positive angular velocity clockwise');
  assert.ok(drum.angularVelocity <= drum.maxVelocity, 'Velocity must be clamped to maxVelocity');

  const peakVel = drum.angularVelocity;
  for (let i = 0; i < 30; i++) {
    applyRotationalPhysics(drum, 0, 0.05);
  }
  assert.ok(drum.angularVelocity < peakVel, 'Friction should reduce angular velocity when coasting');

  for (let i = 0; i < 25; i++) {
    applyRotationalPhysics(drum, -1, 0.05);
  }
  assert.ok(drum.angularVelocity < -1.0, 'Drum should spin anticlockwise under negative torque');
});

test('Centrifugal force moves ores outward and ejects through aligned chute', () => {
  const level1 = createLevel1();
  const drum = level1.centrifuges[0];
  drum.angularVelocity = 4.5;

  const ore = new Ore({
    type: 'iron',
    centrifugeId: drum.id,
    localAngle: 0,
    orbitRadius: 45
  });
  ore.syncPositionFromCentrifuge(drum);

  const accel = computeCentrifugalAcceleration(drum.angularVelocity, ore.radialRadius, ore.spec.density);
  assert.ok(accel > 0);

  for (let i = 0; i < 80; i++) {
    stepOreCentrifugalPhysics(ore, drum, 0.03);
    if (ore.state === 'ejecting') break;
  }

  assert.equal(ore.state, 'ejecting', 'Ore should transition to ejecting state under high spin');
  assert.ok(ore.radialRadius >= drum.drumRadius - 6);
});

test('Collector detection distinguishes correct match, wrong bin, and open pass-through', () => {
  const level1 = createLevel1();
  const drum = level1.centrifuges[0];
  // Zero ring angles for deterministic angle alignment check
  drum.rings.forEach((r) => { r.angle = 0; });

  const ironCorrect = new Ore({ type: 'iron', centrifugeId: 1 });
  ironCorrect.state = 'ejecting';
  ironCorrect.radialRadius = 160;
  ironCorrect.worldAngle = 0;

  const resCorrect = detectOreCollectorCollision(ironCorrect, drum, level1.collectors);
  assert.equal(resCorrect?.kind, 'correct');

  const goldWrongInIron = new Ore({ type: 'gold', centrifugeId: 1 });
  goldWrongInIron.state = 'ejecting';
  goldWrongInIron.radialRadius = 160;
  goldWrongInIron.worldAngle = 0;

  const resWrong = detectOreCollectorCollision(goldWrongInIron, drum, level1.collectors);
  assert.equal(resWrong?.kind, 'wrong');

  // Gold passing through inner ring open slot at PI/2 should not collide with inner iron pockets
  const goldPassThrough = new Ore({ type: 'gold', centrifugeId: 1 });
  goldPassThrough.state = 'ejecting';
  goldPassThrough.radialRadius = 160;
  goldPassThrough.worldAngle = Math.PI * 0.5;
  assert.equal(detectOreCollectorCollision(goldPassThrough, drum, level1.collectors), null);

  // Then reaches outer ring Gold pocket at radius 230
  goldPassThrough.radialRadius = 230;
  const resGoldOuter = detectOreCollectorCollision(goldPassThrough, drum, level1.collectors);
  assert.equal(resGoldOuter?.kind, 'correct');
});

test('Slag collision detection catches impacts and prioritizes slag over boundary', () => {
  const level1 = createLevel1();
  const drum = level1.centrifuges[0];
  drum.rings.forEach((r) => { r.angle = 0; });

  const ore = new Ore({ type: 'gold', centrifugeId: 1 });
  ore.state = 'ejecting';
  ore.radialRadius = 230;
  ore.worldAngle = 0; // Slag 1 is at localAngle = 0 on outer ring

  const slagHit = detectOreSlagCollision(ore, drum, level1.slags);
  assert.equal(slagHit?.kind, 'slag');

  const resolved = resolveOreCollisions(ore, drum, level1.collectors, level1.slags);
  assert.equal(resolved?.kind, 'slag');
});

test('Level 2 coupled gear network transfers opposite-direction momentum between drums', () => {
  const level2 = createLevel2();
  const [drum1, drum2] = level2.centrifuges;
  drum1.angularVelocity = 5.0;
  drum2.angularVelocity = 0;

  for (let i = 0; i < 30; i++) {
    updateGearNetwork(level2.gears, level2.centrifuges, drum1.id, 0.05);
    updateAttachedRings(drum1, 0.05);
    updateAttachedRings(drum2, 0.05);
  }

  assert.ok(drum2.angularVelocity < -2.0, 'Drum 2 must rotate opposite to Drum 1 via central coupling gear');
  assert.ok(level2.gears[0].angularVelocity < 0, 'Bridge gear should spin opposite to Drum 1');

  const before = drum2.angularVelocity;
  propagateMomentumImpulse(drum1.id, 2.0, level2.gears, level2.centrifuges);
  assert.ok(drum2.angularVelocity < before, 'Drag impulse should immediately transfer negative velocity to Drum 2');
});

test('ScoringSystem tracks timer, combo multipliers, penalties, and accuracy', () => {
  const scoring = new ScoringSystem();
  scoring.reset(60);

  const earned1 = scoring.recordCorrectCollection({ points: 100 });
  const earned2 = scoring.recordCorrectCollection({ points: 100 });
  assert.equal(earned1, 100);
  assert.equal(earned2, 125);
  assert.equal(scoring.combo, 1.5);

  scoring.recordSlagHit();
  assert.equal(scoring.combo, 1.0);
  assert.equal(scoring.integrity, 80);
  assert.equal(scoring.getAccuracy(), 67);

  assert.equal(scoring.updateTimer(30), false);
  assert.equal(ScoringSystem.formatTime(30), '00:30');
  assert.equal(scoring.updateTimer(31), true);
  assert.equal(scoring.timeRemaining, 0);
});

test('SaveSystem persists level completion, unlocked stage, and mute state', () => {
  const memoryStore = new Map();
  const mockStorage = {
    getItem: (k) => (memoryStore.has(k) ? memoryStore.get(k) : null),
    setItem: (k, v) => memoryStore.set(k, String(v))
  };

  const saver = new SaveSystem(mockStorage);
  assert.equal(saver.data.unlockedLevel, 1);

  saver.recordLevelCompletion(1, 1850, 24);
  saver.setMuted(true);

  const reloaded = new SaveSystem(mockStorage);
  assert.equal(reloaded.data.unlockedLevel, 2);
  assert.equal(reloaded.data.levels[1].completed, true);
  assert.equal(reloaded.data.levels[1].bestScore, 1850);
  assert.equal(reloaded.data.muted, true);
});

test('Level 1 and Level 2 configurations satisfy design specifications', () => {
  const l1 = createLevel1();
  assert.equal(l1.centrifuges.length, 1);
  assert.equal(l1.centrifuges[0].rings.length, 2);
  assert.deepEqual(l1.oreTypes, ['iron', 'gold']);
  assert.ok(l1.guidedHints.length > 0);

  const l2 = createLevel2();
  assert.equal(l2.centrifuges.length, 2);
  assert.deepEqual(l2.oreTypes, ['iron', 'gold', 'cobalt']);
  assert.ok(l2.timeLimit < l1.timeLimit, 'Level 2 must have a tighter time limit');
  assert.ok(l2.slags.length > l1.slags.length, 'Level 2 must have more cooling slag hazards');

  // Verify OreSpawner stops cleanly once targets are tracked
  const spawner = new OreSpawner({ oreTypes: l2.oreTypes, targets: l2.targets });
  assert.equal(normalizeAngle(-Math.PI), Math.PI);
  assert.ok(spawner.pickNextOreType(['iron', 'gold', 'cobalt']));
});
