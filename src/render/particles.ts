import { clamp } from '../math.js';
import { PALETTE } from '../constants.js';
import type { Particle } from '../types.js';

// Golden ring effects
interface GoldenRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

const goldenRings: GoldenRing[] = [];

export function spawnGoldenRing(x: number, y: number): void {
  goldenRings.push({ x, y, radius: 5, maxRadius: 60, life: 0.4, maxLife: 0.4 });
}

export function spawnParticles(
  particles: Particle[],
  x: number,
  y: number,
  ok: boolean,
  rand: () => number,
): void {
  const n = ok ? 24 : 10;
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
  // Golden ring on correct
  if (ok) spawnGoldenRing(x, y);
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

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[], dt = 1 / 60): void {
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

  // Golden rings
  for (let i = goldenRings.length - 1; i >= 0; i--) {
    const ring = goldenRings[i];
    ring.life -= dt;
    const progress = 1 - ring.life / ring.maxLife;
    ring.radius = 5 + (ring.maxRadius - 5) * progress;
    const alpha = clamp(ring.life / ring.maxLife, 0, 1);

    ctx.globalAlpha = alpha * 0.6;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3 * alpha;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (ring.life <= 0) goldenRings.splice(i, 1);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}
