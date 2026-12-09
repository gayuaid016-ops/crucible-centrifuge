/**
 * Manages sparks, fire embers, smoke puffs, and slag fracture debris particles.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles = [];
  }

  emitBurst(x, y, color = '#ff9d2e', count = 16, minSpeed = 55, maxSpeed = 190) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2.2 + Math.random() * 2.8,
        color,
        life: 0.38 + Math.random() * 0.32,
        maxLife: 0.7,
        drag: 0.92,
        kind: 'spark'
      });
    }
  }

  emitSlagExplosion(x, y) {
    this.emitBurst(x, y, '#ff5238', 14, 70, 210);
    this.emitBurst(x, y, '#3f3438', 10, 45, 140);
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 35,
        vy: -25 - Math.random() * 35,
        radius: 7 + Math.random() * 8,
        color: 'rgba(110, 95, 92, 0.55)',
        life: 0.65 + Math.random() * 0.3,
        maxLife: 0.95,
        drag: 0.96,
        kind: 'smoke'
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      const damping = Math.pow(p.drag, dt * 60);
      p.vx *= damping;
      p.vy *= damping;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'smoke') {
        p.radius += dt * 12;
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
