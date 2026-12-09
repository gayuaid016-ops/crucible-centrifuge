import { COLORS } from '../config.js';

/**
 * Renders the industrial fantasy foundry background: steel floor plates,
 * glowing molten lava channels beneath grates, rivets, and drifting embers.
 */
export class FoundryRenderer {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.embers = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 197) % width),
      y: ((i * 113) % height),
      radius: 1.2 + (i % 3) * 0.85,
      speedY: 16 + (i % 5) * 8,
      driftPhase: i * 0.7,
      alpha: 0.25 + (i % 4) * 0.14
    }));
  }

  update(dt) {
    for (const ember of this.embers) {
      ember.y -= ember.speedY * dt;
      ember.x += Math.sin(ember.y * 0.02 + ember.driftPhase) * 14 * dt;
      if (ember.y < -10) {
        ember.y = this.height + 10;
      }
      if (ember.x < 0) ember.x += this.width;
      if (ember.x > this.width) ember.x -= this.width;
    }
  }

  render(ctx, time, levelNum = 1) {
    const w = this.width;
    const h = this.height;

    // Deep industrial base gradient themed by foundry tier
    const tierColors = [
      '#25140e', '#2b130d', '#28170e', '#2c1412',
      '#1e1526', '#161b26', '#2b1218', '#221226',
      '#30100a', '#381208'
    ];
    const centerTint = tierColors[Math.max(0, Math.min(tierColors.length - 1, levelNum - 1))];
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 60, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, centerTint);
    bg.addColorStop(0.58, '#140e0d');
    bg.addColorStop(1, COLORS.bgDeep);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Molten lava trenches along top and bottom channels
    const pulse = 0.78 + Math.sin(time * 2.4) * 0.22;
    this.drawLavaChannel(ctx, 0, 18, w, 24, pulse, time);
    this.drawLavaChannel(ctx, 0, h - 42, w, 24, pulse, time + 1.5);

    // Steel floor plate grid & rivets
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 92, 84, 0.16)';
    ctx.lineWidth = 1.2;
    const tile = 120;
    for (let x = 0; x <= w; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 44);
      ctx.lineTo(x, h - 44);
      ctx.stroke();
    }
    for (let y = 60; y <= h - 60; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Industrial corner braces
    this.drawCornerBrace(ctx, 18, 52, 1, 1);
    this.drawCornerBrace(ctx, w - 18, 52, -1, 1);
    this.drawCornerBrace(ctx, 18, h - 52, 1, -1);
    this.drawCornerBrace(ctx, w - 18, h - 52, -1, -1);

    // Subtle floor grates revealing under-floor molten glow
    const gratePositions = levelNum === 2
      ? [w * 0.5]
      : [w * 0.18, w * 0.82];
    for (const gx of gratePositions) {
      this.drawFloorGrate(ctx, gx - 56, h * 0.5 - 70, 112, 140, pulse);
    }

    // Ambient floating furnace embers
    for (const ember of this.embers) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 165, 64, ${ember.alpha})`;
      ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawLavaChannel(ctx, x, y, w, h, pulse, time) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#3a1106');
    grad.addColorStop(0.5, `rgba(255, 102, 24, ${0.85 * pulse})`);
    grad.addColorStop(1, '#3a1106');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Molten wave highlights
    ctx.fillStyle = `rgba(255, 220, 105, ${0.42 * pulse})`;
    for (let i = 0; i < 14; i++) {
      const wx = ((i * 95 + time * 26) % (w + 80)) - 40;
      ctx.beginPath();
      ctx.ellipse(wx, y + h * 0.5, 28, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iron safety grating bars over the lava trench
    ctx.fillStyle = '#1b1615';
    for (let bx = 0; bx < w; bx += 36) {
      ctx.fillRect(bx, y, 10, h);
    }
    ctx.strokeStyle = '#4e3f39';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }

  drawFloorGrate(ctx, x, y, w, h, pulse) {
    ctx.save();
    const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.8);
    glow.addColorStop(0, `rgba(255, 95, 22, ${0.32 * pulse})`);
    glow.addColorStop(1, 'rgba(30, 14, 10, 0.85)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#332925';
    ctx.lineWidth = 3;
    for (let bar = y + 14; bar < y + h; bar += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 4, bar);
      ctx.lineTo(x + w - 4, bar);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5c4a42';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  drawCornerBrace(ctx, x, y, dirX, dirY) {
    ctx.save();
    ctx.strokeStyle = '#5c4b44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + dirY * 28);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dirX * 28, y);
    ctx.stroke();

    ctx.fillStyle = '#8b776d';
    ctx.beginPath();
    ctx.arc(x + dirX * 8, y + dirY * 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
