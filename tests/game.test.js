import test from 'node:test';
import assert from 'node:assert/strict';

import { GAME_META, ORE_TYPES } from '../src/config.js';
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
import { LEVEL_METADATA, createLevel } from '../src/levels/index.js';

test('GameStateManager supports all 10 levels and pause/resume toggles', () => {
  assert.equal(GAME_META.totalLevels, 10);
  const gsm = new GameStateManager();
  assert.equal(gsm.current, GAME_STATES.MAIN_MENU);

  for (let lvl = 1; lvl <= 10; lvl++) {
    gsm.setState(gsm.getPlayingStateForLevel(lvl));
    assert.equal(gsm.activeLevel, lvl);
    assert.equal(gsm.isPlaying(), true);
    assert.equal(gsm.togglePause(), true);
    assert.equal(gsm.current, gsm.getPausedStateForLevel(lvl));
    assert.equal(gsm.isPaused(), true);
    assert.equal(gsm.togglePause(), true);
    assert.equal(gsm.current, gsm.getPlayingStateForLevel(lvl));
    gsm.setState(gsm.getCompletedStateForLevel(lvl));
    assert.equal(gsm.current, `LEVEL_${lvl}_COMPLETED`);
  }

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

  const goldPassThrough = new Ore({ type: 'gold', centrifugeId: 1 });
  goldPassThrough.state = 'ejecting';
  goldPassThrough.radialRadius = 160;
  goldPassThrough.worldAngle = Math.PI * 0.5;
  assert.equal(detectOreCollectorCollision(goldPassThrough, drum, level1.collectors), null);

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
  ore.worldAngle = 0;

  const slagHit = detectOreSlagCollision(ore, drum, level1.slags);
  assert.equal(slagHit?.kind, 'slag');

  const resolved = resolveOreCollisions(ore, drum, level1.collectors, level1.slags);
  assert.equal(resolved?.kind, 'slag');
});

test('Level 2 and Level 10 coupled gear networks transfer momentum across drums', () => {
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

  // Verify 3-centrifuge triangular triad coupling in Level 10
  const level10 = createLevel(10);
  const [apex1, apex2, apex3] = level10.centrifuges;
  apex1.angularVelocity = 6.0;
  for (let i = 0; i < 40; i++) {
    updateGearNetwork(level10.gears, level10.centrifuges, apex1.id, 0.05);
  }
  assert.ok(apex2.angularVelocity < -2.0, 'Apex 2 must spin opposite Apex 1');
  assert.ok(apex3.angularVelocity > 1.0, 'Apex 3 must receive cascaded torque through triad loop');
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

test('SaveSystem persists sequential unlocking across all 10 levels', () => {
  const memoryStore = new Map();
  const mockStorage = {
    getItem: (k) => (memoryStore.has(k) ? memoryStore.get(k) : null),
    setItem: (k, v) => memoryStore.set(k, String(v))
  };

  const saver = new SaveSystem(mockStorage);
  assert.equal(saver.data.unlockedLevel, 1);
  assert.equal(saver.isLevelUnlocked(1), true);
  assert.equal(saver.isLevelUnlocked(2), false);

  for (let lvl = 1; lvl <= 10; lvl++) {
    saver.recordLevelCompletion(lvl, 1000 + lvl * 100, 20);
    const expectedUnlock = Math.min(10, lvl + 1);
    assert.equal(saver.data.unlockedLevel, expectedUnlock);
  }

  saver.setMuted(true);
  const reloaded = new SaveSystem(mockStorage);
  assert.equal(reloaded.data.unlockedLevel, 10);
  assert.equal(reloaded.data.levels[10].completed, true);
  assert.equal(reloaded.data.levels[10].bestScore, 2000);
  assert.equal(reloaded.getTotalBestScore(), 15500);
  assert.equal(reloaded.data.muted, true);
});

test('All 10 levels satisfy structural, collector, slag, and metadata requirements', () => {
  assert.equal(LEVEL_METADATA.length, 10);

  for (let lvl = 1; lvl <= 10; lvl++) {
    const cfg = createLevel(lvl);
    const meta = LEVEL_METADATA[lvl - 1];
    assert.equal(cfg.levelNumber, lvl);
    assert.equal(meta.levelNumber, lvl);
    assert.ok(cfg.centrifuges.length >= 1 && cfg.centrifuges.length <= 3);
    assert.ok(cfg.collectors.length >= 4);
    assert.ok(cfg.gears.length >= 1);
    assert.ok(cfg.slags.length >= 2);
    assert.ok(cfg.timeLimit > 0);

    // Verify every target ore type has at least one matching collector arc and valid ORE_TYPES entry
    const totalQuota = Object.entries(cfg.targets).reduce((sum, [oreType, count]) => {
      assert.ok(ORE_TYPES[oreType], `Unknown ore type ${oreType} in level ${lvl}`);
      assert.ok(count > 0);
      const hasCollector = cfg.collectors.some((c) => c.targetType === oreType);
      assert.equal(hasCollector, true, `Level ${lvl} missing collector for ${oreType}`);
      return sum + count;
    }, 0);
    assert.equal(totalQuota, meta.quotaTotal, `Quota mismatch on level ${lvl}`);
  }

  // Preserved Level 1 & 2 checks
  const l1 = createLevel1();
  assert.equal(l1.centrifuges.length, 1);
  assert.deepEqual(l1.oreTypes, ['iron', 'gold']);
  assert.ok(l1.guidedHints.length > 0);

  const l2 = createLevel2();
  assert.equal(l2.centrifuges.length, 2);
  assert.deepEqual(l2.oreTypes, ['iron', 'gold', 'cobalt']);

  const spawner = new OreSpawner({ oreTypes: l2.oreTypes, targets: l2.targets });
  assert.equal(normalizeAngle(-Math.PI), Math.PI);
  assert.ok(spawner.pickNextOreType(['iron', 'gold', 'cobalt']));
});
