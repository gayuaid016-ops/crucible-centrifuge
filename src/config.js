/**
 * Global configuration and constants for G1531: Crucible Centrifuge.
 */

export const GAME_META = Object.freeze({
  id: 'G1531',
  title: 'Crucible Centrifuge',
  subtitle: 'Molten-Slag Separation Foundry',
  version: '2.0.0',
  totalLevels: 10,
  storageKey: 'g1531_crucible_centrifuge_save_v1'
});

export const CANVAS_CONFIG = Object.freeze({
  logicalWidth: 1200,
  logicalHeight: 720,
  maxDeltaSeconds: 0.05
});

export const COLORS = Object.freeze({
  bgDeep: '#0d0908',
  bgSteel: '#1a1412',
  lavaCore: '#ff5a1f',
  lavaGlow: '#ff9d2e',
  lavaBright: '#ffe169',
  metalDark: '#262120',
  metalMid: '#483f3c',
  metalLight: '#7b6f6a',
  iron: '#ff5238',
  gold: '#ffca3a',
  cobalt: '#38d9ff',
  titanium: '#4dff9e',
  mithril: '#d966ff',
  slagCrust: '#2f292c',
  slagFissure: '#ff4800'
});

export const ORE_TYPES = Object.freeze({
  iron: {
    id: 'iron',
    name: 'Ignis Iron',
    shortLabel: 'Fe',
    color: '#ff5238',
    glowColor: '#ff9066',
    coreColor: '#ffd4b8',
    density: 1.0,
    points: 100
  },
  titanium: {
    id: 'titanium',
    name: 'Void Titanium',
    shortLabel: 'Ti',
    color: '#4dff9e',
    glowColor: '#98ffca',
    coreColor: '#e4fff0',
    density: 0.85,
    points: 130
  },
  gold: {
    id: 'gold',
    name: 'Aurum Gold',
    shortLabel: 'Au',
    color: '#ffca3a',
    glowColor: '#ffe77a',
    coreColor: '#fff7cc',
    density: 1.25,
    points: 150
  },
  cobalt: {
    id: 'cobalt',
    name: 'Arcane Cobalt',
    shortLabel: 'Co',
    color: '#38d9ff',
    glowColor: '#8ae8ff',
    coreColor: '#e0faff',
    density: 1.45,
    points: 200
  },
  mithril: {
    id: 'mithril',
    name: 'Aether Mithril',
    shortLabel: 'Mi',
    color: '#d966ff',
    glowColor: '#ebadff',
    coreColor: '#fae8ff',
    density: 1.65,
    points: 250
  }
});

export const PHYSICS_CONFIG = Object.freeze({
  maxAngularVelocity: 7.5,
  angularAcceleration: 11.5,
  angularFriction: 2.35,
  centrifugalThreshold: 1.25,
  centrifugalScale: 135,
  radialDrag: 0.92,
  maxRadialSpeed: 290,
  integrityMax: 100,
  slagIntegrityPenalty: 20,
  wrongCollectorIntegrityPenalty: 10,
  slagScorePenalty: 50,
  wrongCollectorScorePenalty: 30
});
