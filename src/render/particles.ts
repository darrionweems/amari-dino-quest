import { clamp } from '../math.js';
import { PALETTE } from '../constants.js';
import type { Particle } from '../types.js';

export function spawnParticles(
  particles: Particle[],
  x: number,
  y: number,
  ok: boolean,
  rand: () => number,
): void {
  const n = ok ? 16 : 10;
  for (let i = 0; i < n; i++) {
    const angle = rand() * Math.PI * 2;
    const speed = (ok ? 180 : 120) * (0.4 + rand() * 0.6);
    const kind = ok ? (rand() > 0.5 ? 'leaf' : 'sparkle') : 'dust';
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (ok ? 40 : 0),
      life: 0.8 + rand() * 0.5,
      maxLife: 0.8 + rand() * 0.5,
      kind: kind as Particle['kind'],
      ok,
    });
  }
}

export function updateParticles(particles: Particle[], dt: number): Particle[] {
  for (const p of particles) {
    p.life -= dt;
    p.vy += 350 * dt; // gravity
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  return particles.filter((p) => p.life > 0);
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  ctx.save();

  for (const p of particles) {
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.globalAlpha = alpha;

    if (p.kind === 'leaf') {
      // Green leaf shape
      ctx.fillStyle = p.ok ? PALETTE.jungleBright : PALETTE.wrong;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 5, 3, p.life * 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      // Golden sparkle
      ctx.fillStyle = PALETTE.gold;
      const size = 3 * alpha;
      ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      // Cross sparkle
      ctx.fillRect(p.x - 1, p.y - size, 2, size * 2);
      ctx.fillRect(p.x - size, p.y - 1, size * 2, 2);
    } else {
      // Dust puff
      ctx.fillStyle = p.ok ? 'rgba(118,255,3,0.6)' : 'rgba(255,82,82,0.5)';
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}
