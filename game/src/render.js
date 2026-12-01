// Ember Harvest — everything drawn on the canvas: the night sky, the hills, the
// harvester, the falling things, the HUD (score top centre, lives top left, wave
// top right) and the title / wave-clear / game-over screens.
import { COLORS, GROUND_Y, PLAYER, VIEW_H, VIEW_W } from './config.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor() {
    this.stars = [];
    const s = 987654321;
    let a = s >>> 0;
    const next = () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: next() * VIEW_W,
        y: next() * 420,
        r: 0.6 + next() * 1.5,
        tw: next() * Math.PI * 2,
        sp: 0.4 + next() * 1.4,
      });
    }
  }

  drawBackground(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(0.55, COLORS.skyMid);
    g.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    for (const s of this.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#e8e4ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // The harvest moon, low on the left where it never covers the HUD.
    const mg = ctx.createRadialGradient(140, 150, 8, 140, 150, 64);
    mg.addColorStop(0, 'rgba(255, 240, 200, 0.9)');
    mg.addColorStop(0.35, 'rgba(255, 220, 160, 0.28)');
    mg.addColorStop(1, 'rgba(255, 220, 160, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(60, 70, 160, 160);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath();
    ctx.arc(140, 150, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(230, 200, 140, 0.55)';
    ctx.beginPath();
    ctx.arc(130, 142, 6, 0, Math.PI * 2);
    ctx.arc(150, 158, 4, 0, Math.PI * 2);
    ctx.fill();

    // Silhouetted hills.
    ctx.fillStyle = '#1c1233';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= VIEW_W; x += 24) {
      ctx.lineTo(x, 512 + Math.sin(x * 0.011 + 1.2) * 22 + Math.sin(x * 0.004) * 10);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241740';
    ctx.beginPath();
    ctx.moveTo(0, 556);
    for (let x = 0; x <= VIEW_W; x += 24) {
      ctx.lineTo(x, 552 + Math.sin(x * 0.008 + 4.0) * 14);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();

    // Ground with an ember glow.
    const gg = ctx.createLinearGradient(0, GROUND_Y - 26, 0, VIEW_H);
    gg.addColorStop(0, 'rgba(255, 154, 60, 0.20)');
    gg.addColorStop(0.25, COLORS.ground);
    gg.addColorStop(1, '#0d0618');
    ctx.fillStyle = gg;
    ctx.fillRect(0, GROUND_Y - 26, VIEW_W, VIEW_H - GROUND_Y + 26);
    ctx.fillStyle = 'rgba(255, 154, 60, 0.55)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 2);
  }

  drawPlayer(ctx, world) {
    const p = world.player;
    const blink = p.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
    ctx.save();
    ctx.translate(p.x, PLAYER.y);
    ctx.rotate(p.tilt);
    if (blink) ctx.globalAlpha = 0.35;
    // Glow under the harvester.
    const glow = ctx.createRadialGradient(0, 6, 4, 0, 6, 64);
    glow.addColorStop(0, 'rgba(255, 179, 71, 0.45)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-64, -58, 128, 128);
    // The catch basket: an open arc the embers fall into.
    ctx.strokeStyle = COLORS.playerTrim;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -14, 40, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    // Lantern body.
    ctx.fillStyle = COLORS.player;
    roundRect(ctx, -30, -22, 60, 30, 12);
    ctx.fill();
    ctx.fillStyle = COLORS.playerTrim;
    roundRect(ctx, -22, -16, 44, 12, 6);
    ctx.fill();
    // Eye + little legs.
    ctx.fillStyle = '#241708';
    ctx.beginPath();
    ctx.arc(-10, -10, 3.5, 0, Math.PI * 2);
    ctx.arc(10, -10, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.player;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(-22, 20);
    ctx.moveTo(18, 8);
    ctx.lineTo(22, 20);
    ctx.stroke();
    ctx.restore();
  }

  drawEntity(ctx, e, t) {
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.kind === 'ember') {
      const flick = 0.85 + 0.15 * Math.sin(t * 9 + e.sway * 3);
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 26 * flick);
      g.addColorStop(0, COLORS.emberCore);
      g.addColorStop(0.45, COLORS.ember);
      g.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.emberCore;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'meteor') {
      ctx.rotate(e.rot);
      const g = ctx.createRadialGradient(-3, -3, 2, 0, 0, e.r + 12);
      g.addColorStop(0, '#ff8a5c');
      g.addColorStop(0.5, COLORS.meteor);
      g.addColorStop(1, 'rgba(120, 10, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const rr = e.r * (0.8 + ((i * 37) % 10) / 38);
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.meteorCrack;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-e.r * 0.5, -e.r * 0.2);
      ctx.lineTo(0, e.r * 0.1);
      ctx.lineTo(e.r * 0.45, -e.r * 0.35);
      ctx.stroke();
    } else if (e.kind === 'heart') {
      const pulse = 1 + 0.12 * Math.sin(t * 6 + e.sway);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = COLORS.heart;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-14, -2, -11, -13, 0, -6);
      ctx.bezierCurveTo(11, -13, 14, -2, 0, 10);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(-4, -6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'nova') {
      ctx.rotate(t * 1.5);
      ctx.strokeStyle = COLORS.nova;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(0, -16);
        ctx.stroke();
      }
      ctx.fillStyle = '#eafcff';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawParticles(ctx, world) {
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawHeart(ctx, x, y, s, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = filled ? COLORS.heart : 'rgba(255,93,143,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-11, -1, -9, -10, 0, -4);
    ctx.bezierCurveTo(9, -10, 11, -1, 0, 8);
    ctx.fill();
    ctx.restore();
  }

  drawHud(ctx, world) {
    ctx.textBaseline = 'alphabetic';
    // Score, top centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 13px ${FONT}`;
    ctx.fillText('S C O R E', VIEW_W / 2, 26);
    ctx.fillStyle = COLORS.hud;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText(String(world.score), VIEW_W / 2, 60);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 12px ${FONT}`;
    ctx.fillText(`BEST ${Math.max(world.best, world.score)}`, VIEW_W / 2, 80);

    // Lives, top left corner.
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 13px ${FONT}`;
    ctx.fillText('LIVES', 24, 26);
    for (let i = 0; i < 4; i++) {
      this.drawHeart(ctx, 36 + i * 26, 46, 1, i < world.lives);
    }

    // Wave, top right corner.
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 13px ${FONT}`;
    ctx.fillText('WAVE', VIEW_W - 24, 26);
    ctx.fillStyle = COLORS.hud;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(String(world.wave), VIEW_W - 24, 58);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 12px ${FONT}`;
    ctx.fillText(`CAUGHT ${world.caughtThisWave}/${world.quota}`, VIEW_W - 24, 80);

    // Combo, floating over the harvester.
    if (world.combo >= 2) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd76a';
      ctx.font = `800 20px ${FONT}`;
      ctx.fillText(`COMBO x${world.combo}`, world.player.x, PLAYER.y - 52);
    }
  }

  drawTitle(ctx, world, best) {
    ctx.fillStyle = 'rgba(8, 8, 28, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.ember;
    ctx.font = `800 64px ${FONT}`;
    ctx.fillText('EMBER', VIEW_W / 2, 210);
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('HARVEST', VIEW_W / 2, 282);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 19px ${FONT}`;
    ctx.fillText('Catch the falling embers. Dodge the meteors.', VIEW_W / 2, 330);
    ctx.fillText('Chain catches to raise your combo — don\'t let an ember hit the ground.', VIEW_W / 2, 358);
    ctx.fillStyle = COLORS.hud;
    ctx.font = `700 17px ${FONT}`;
    ctx.fillText('MOUSE or ← → to steer  ·  P pause  ·  M mute', VIEW_W / 2, 412);
    const pulse = 0.65 + 0.35 * Math.sin(world.time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd76a';
    ctx.font = `800 24px ${FONT}`;
    ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW_W / 2, 470);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = COLORS.hudDim;
      ctx.font = `600 16px ${FONT}`;
      ctx.fillText(`BEST SCORE ${best}`, VIEW_W / 2, 510);
    }
  }

  drawWaveBanner(ctx, world) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8, 8, 28, 0.5)';
    ctx.fillRect(0, 250, VIEW_W, 110);
    ctx.fillStyle = '#ffd76a';
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText(`WAVE ${world.wave} CLEAR!`, VIEW_W / 2, 300);
    ctx.fillStyle = COLORS.hud;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText(`Bonus +${50 * world.wave}   ·   Wave ${world.wave + 1} incoming`, VIEW_W / 2, 338);
  }

  drawGameOver(ctx, world) {
    ctx.fillStyle = 'rgba(8, 8, 28, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6a5c';
    ctx.font = `800 58px ${FONT}`;
    ctx.fillText('GAME OVER', VIEW_W / 2, 220);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText('FINAL SCORE', VIEW_W / 2, 272);
    ctx.fillStyle = COLORS.hud;
    ctx.font = `800 56px ${FONT}`;
    ctx.fillText(String(world.score), VIEW_W / 2, 336);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText(`WAVE REACHED ${world.wave}   ·   BEST ${Math.max(world.best, world.score)}`, VIEW_W / 2, 380);
    const pulse = 0.65 + 0.35 * Math.sin(world.time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd76a';
    ctx.font = `800 22px ${FONT}`;
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', VIEW_W / 2, 448);
    ctx.globalAlpha = 1;
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(8, 8, 28, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hud;
    ctx.font = `800 44px ${FONT}`;
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText('Press P to resume', VIEW_W / 2, VIEW_H / 2 + 36);
  }

  draw(ctx, world, state, best) {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    if (world.shake > 0) {
      const m = world.shake * 22;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }
    this.drawBackground(ctx, world.time);
    if (state !== 'title') {
      for (const e of world.entities) this.drawEntity(ctx, e, world.time);
      this.drawParticles(ctx, world);
      this.drawPlayer(ctx, world);
      this.drawHud(ctx, world);
    }
    if (state === 'title') this.drawTitle(ctx, world, best);
    if (state === 'waveclear') this.drawWaveBanner(ctx, world);
    if (state === 'gameover') this.drawGameOver(ctx, world);
    if (state === 'paused') this.drawPaused(ctx);
    ctx.restore();
  }
}
