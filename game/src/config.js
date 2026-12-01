// Ember Harvest — tuning constants. One place for every number that shapes play:
// the field, the harvester, the falling things, the waves and the scoring.
export const VIEW_W = 960;
export const VIEW_H = 640;
export const GROUND_Y = 596;

export const PLAYER = {
  y: 548,
  halfW: 46,
  halfH: 26,
  accel: 3400,
  maxSpeed: 560,
  friction: 6.5,
  minX: 52,
  maxX: VIEW_W - 52,
};

export const WAVES = {
  quotaBase: 10, // embers to catch to clear wave 1
  quotaPerWave: 2, // +2 embers per wave after the first
  fallBase: 132, // px/s at wave 1
  fallPerWave: 20,
  spawnBase: 0.95, // seconds between spawns at wave 1
  spawnMin: 0.34,
  spawnPerWave: 0.055,
  meteorBase: 0.16, // share of spawns that are meteors at wave 1
  meteorPerWave: 0.03,
  meteorCap: 0.46,
  heartChance: 0.03, // a heart (extra life) on any spawn roll
  novaChance: 0.02, // a nova orb (bonus + meteor clear) on any spawn roll
};

export const SCORING = {
  ember: 10, // points per ember, times the combo multiplier
  comboStep: 4, // one multiplier step per 4-catch streak
  comboCap: 8,
  waveBonusPerWave: 50, // wave-clear bonus = 50 x wave
  heartAsPoints: 250, // when already at max lives
  nova: 100,
};

export const RULES = {
  startLives: 3,
  maxLives: 4,
  invulnSeconds: 1.5, // brief shield after a meteor hit
  waveClearSeconds: 2.4, // banner time between waves
  shakeSeconds: 0.35,
};

export const COLORS = {
  skyTop: '#0b1030',
  skyMid: '#1b1040',
  skyLow: '#3a1530',
  ground: '#160a24',
  groundGlow: '#ff9a3c',
  ember: '#ffc23c',
  emberCore: '#fff3c4',
  meteor: '#c22e2e',
  meteorCrack: '#ff7a3c',
  heart: '#ff5d8f',
  nova: '#7fe7ff',
  player: '#ffb347',
  playerTrim: '#fff3c4',
  hud: '#fff3c4',
  hudDim: '#b9a8e8',
};
