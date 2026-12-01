// Ember Harvest — deterministic screenshot states. ?shot=start shows the title,
// ?shot=play a mid-game frame (score 1250, wave 3, 2 lives, combo x4, embers and
// meteors in the air), ?shot=end the game-over screen (final score 4860, wave 5).
// Every placement comes from the seeded RNG, so the same seed renders the same
// frame on any machine. These are real states of the game's own code, not mocks.
import { PLAYER, VIEW_W } from './config.js';
import { makeRng } from './random.js';

function placeFalls(world, rng, embers, meteors) {
  const kinds = [];
  for (let i = 0; i < embers; i++) kinds.push('ember');
  for (let i = 0; i < meteors; i++) kinds.push('meteor');
  kinds.push('heart');
  for (const kind of kinds) {
    world.entities.push({
      kind,
      x: rng.range(70, VIEW_W - 70),
      y: rng.range(60, 470),
      vy: 150 + rng.range(0, 60),
      sway: rng.range(0, Math.PI * 2),
      swaySpeed: rng.range(0.6, 1.6),
      swayAmp: rng.range(4, 16),
      r: kind === 'meteor' ? 15 : kind === 'ember' ? 11 : 13,
      rot: rng.range(0, Math.PI * 2),
      vr: rng.range(-1.6, 1.6),
    });
  }
}

export function buildShot(world, shot, seed) {
  const rng = makeRng(seed);
  world.reset();
  world.time = 12.4; // a settled clock: stars twinkle, the moon glows
  if (shot === 'start') {
    world.best = 4860;
    return 'title';
  }
  if (shot === 'play') {
    world.score = 1250;
    world.best = 4860;
    world.wave = 3;
    world.lives = 2;
    world.streak = 13; // combo x4: 1 + floor(13/4)
    world.caughtThisWave = 7;
    world.quota = 14;
    world.player.x = VIEW_W / 2 - 60;
    world.player.vx = 120;
    world.player.tilt = 0.06;
    placeFalls(world, rng, 6, 3);
    return 'playing';
  }
  if (shot === 'end') {
    world.score = 4860;
    world.best = 4860;
    world.wave = 5;
    world.lives = 0;
    world.streak = 0;
    world.caughtThisWave = 3;
    world.quota = 18;
    world.player.x = VIEW_W / 2 + 40;
    world.player.invuln = 0;
    return 'gameover';
  }
  return 'title';
}

export { PLAYER };
