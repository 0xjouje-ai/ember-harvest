// Ember Harvest — the world: the harvester, the falling embers and meteors, the
// waves, the combo and the score. Pure state and rules; drawing lives in render.js
// and the state machine (title / playing / wave-clear / game over) in main.js.
import { GROUND_Y, PLAYER, RULES, SCORING, VIEW_W, WAVES } from './config.js';

export class World {
  constructor(rng) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.score = 0;
    this.best = 0;
    this.lives = RULES.startLives;
    this.wave = 1;
    this.streak = 0; // consecutive embers caught without a miss or a hit
    this.caughtThisWave = 0;
    this.quota = WAVES.quotaBase;
    this.entities = []; // falling things
    this.particles = []; // catch bursts, ground puffs, hit shards
    this.spawnTimer = 0.6;
    this.player = { x: VIEW_W / 2, vx: 0, invuln: 0, tilt: 0 };
    this.shake = 0;
    this.time = 0;
    this.events = []; // drained by main.js each frame: catch, miss, hit, ...
    this.waveClearAt = -1; // time the current wave was cleared, or -1
  }

  get combo() {
    return Math.min(SCORING.comboCap, 1 + Math.floor(this.streak / SCORING.comboStep));
  }

  get quotaForWave() {
    return WAVES.quotaBase + (this.wave - 1) * WAVES.quotaPerWave;
  }

  startWave(n) {
    this.wave = n;
    this.caughtThisWave = 0;
    this.quota = this.quotaForWave;
    this.spawnTimer = 0.7;
    this.entities.length = 0;
  }

  fallSpeed() {
    return WAVES.fallBase + (this.wave - 1) * WAVES.fallPerWave;
  }

  spawnInterval() {
    return Math.max(WAVES.spawnMin, WAVES.spawnBase - (this.wave - 1) * WAVES.spawnPerWave);
  }

  meteorShare() {
    return Math.min(WAVES.meteorCap, WAVES.meteorBase + (this.wave - 1) * WAVES.meteorPerWave);
  }

  pickKind() {
    const r = this.rng;
    if (r.chance(WAVES.heartChance)) return 'heart';
    if (r.chance(WAVES.novaChance)) return 'nova';
    if (r.chance(this.meteorShare())) return 'meteor';
    return 'ember';
  }

  spawnOne() {
    const kind = this.pickKind();
    const speed = this.fallSpeed() * this.rng.range(0.85, 1.25);
    const e = {
      kind,
      x: this.rng.range(36, VIEW_W - 36),
      y: -24,
      vy: speed,
      sway: this.rng.range(0, Math.PI * 2),
      swaySpeed: this.rng.range(0.6, 1.6),
      swayAmp: kind === 'meteor' ? this.rng.range(6, 18) : this.rng.range(4, 14),
      r: kind === 'meteor' ? this.rng.int(13, 18) : kind === 'ember' ? 11 : 13,
      rot: this.rng.range(0, Math.PI * 2),
      vr: this.rng.range(-1.6, 1.6),
    };
    this.entities.push(e);
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = this.rng.range(0, Math.PI * 2);
      const v = this.rng.range(speed * 0.3, speed);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 40,
        life: this.rng.range(0.35, 0.7),
        maxLife: 0.7,
        r: this.rng.range(2, 4.5),
        color,
      });
    }
  }

  update(dt, input) {
    this.time += dt;
    const p = this.player;
    if (p.invuln > 0) p.invuln -= dt;
    if (this.shake > 0) this.shake -= dt;

    // Steer: mouse position wins when the mouse has moved, keys nudge from there.
    let targetVx = 0;
    if (input.mouseActive && input.mouseX !== null) {
      const dx = input.mouseX - p.x;
      targetVx = Math.max(-PLAYER.maxSpeed, Math.min(PLAYER.maxSpeed, dx * 9));
    }
    if (input.left) targetVx -= PLAYER.maxSpeed;
    if (input.right) targetVx += PLAYER.maxSpeed;
    p.vx += (targetVx - p.vx) * Math.min(1, PLAYER.friction * dt);
    p.x += p.vx * dt;
    if (p.x < PLAYER.minX) { p.x = PLAYER.minX; p.vx = 0; }
    if (p.x > PLAYER.maxX) { p.x = PLAYER.maxX; p.vx = 0; }
    p.tilt = Math.max(-0.28, Math.min(0.28, p.vx / PLAYER.maxSpeed * 0.28));

    // Spawn the next fall.
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnOne();
      this.spawnTimer = this.spawnInterval() * this.rng.range(0.75, 1.25);
    }

    // Fall, sway, spin; catch or ground out.
    const catchY = PLAYER.y - 6;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      e.y += e.vy * dt;
      e.sway += e.swaySpeed * dt;
      e.x += Math.sin(e.sway) * e.swayAmp * dt;
      e.rot += e.vr * dt;
      const dx = (e.x - p.x) / PLAYER.halfW;
      const dy = (e.y - catchY) / PLAYER.halfH;
      if (dx * dx + dy * dy <= 1) {
        this.entities.splice(i, 1);
        this.onCatch(e);
        continue;
      }
      if (e.y - e.r > GROUND_Y) {
        this.entities.splice(i, 1);
        if (e.kind === 'ember') {
          this.streak = 0;
          this.burst(e.x, GROUND_Y, '#8a6a3c', 6, 60);
          this.events.push('miss');
        }
      }
    }

    // Particles fade.
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
    }
  }

  onCatch(e) {
    const p = this.player;
    if (e.kind === 'ember') {
      this.streak += 1;
      const gained = SCORING.ember * this.combo;
      this.score += gained;
      this.caughtThisWave += 1;
      this.burst(e.x, e.y, '#ffc23c', 10, 170);
      this.events.push('catch');
      if (this.caughtThisWave >= this.quota) this.clearWave();
    } else if (e.kind === 'meteor') {
      if (p.invuln > 0) return; // shielded: the rock passes through
      this.lives -= 1;
      this.streak = 0;
      p.invuln = RULES.invulnSeconds;
      this.shake = RULES.shakeSeconds;
      this.burst(e.x, e.y, '#ff5d3c', 16, 260);
      this.events.push('hit');
      if (this.lives <= 0) this.events.push('gameover');
    } else if (e.kind === 'heart') {
      if (this.lives < RULES.maxLives) {
        this.lives += 1;
      } else {
        this.score += SCORING.heartAsPoints;
      }
      this.burst(e.x, e.y, '#ff5d8f', 12, 180);
      this.events.push('heart');
    } else if (e.kind === 'nova') {
      this.score += SCORING.nova;
      let cleared = 0;
      for (let i = this.entities.length - 1; i >= 0; i--) {
        if (this.entities[i].kind === 'meteor') {
          this.burst(this.entities[i].x, this.entities[i].y, '#7fe7ff', 8, 200);
          this.entities.splice(i, 1);
          cleared += 1;
        }
      }
      this.burst(e.x, e.y, '#7fe7ff', 14, 220);
      this.events.push(cleared > 0 ? 'nova' : 'catch');
    }
  }

  clearWave() {
    const bonus = SCORING.waveBonusPerWave * this.wave;
    this.score += bonus;
    this.waveClearAt = this.time;
    this.events.push('waveclear');
  }

  drainEvents() {
    const out = this.events;
    this.events = [];
    return out;
  }
}
