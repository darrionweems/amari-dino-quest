import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import type { EggState } from '../types.js';
import { getDino } from '../content/dinos.js';

export function drawEggHatching(
  ctx: CanvasRenderingContext2D,
  egg: EggState,
  t: number,
): void {
  ctx.save();

  // Dim overlay
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  const cx = LOGICAL_W / 2;
  const cy = LOGICAL_H / 2 - 20;

  if (egg.phase === 'wobble' || egg.phase === 'crack') {
    drawEgg(ctx, cx, cy, egg.phase, egg.timer);
  } else if (egg.phase === 'hatch' || egg.phase === 'reveal') {
    // Egg shell halves
    drawCrackedEgg(ctx, cx, cy, egg.timer);

    // Reveal baby dino
    if (egg.dinoId) {
      const dino = getDino(egg.dinoId);
      if (dino) {
        const revealAlpha = egg.phase === 'reveal' ? 1 : Math.min(egg.timer * 2, 1);
        ctx.globalAlpha = revealAlpha;

        // Draw a colored version of Rex as the baby dino
        drawBabyDino(ctx, cx, cy - 20, dino.bodyColor, dino.bellyColor, t);

        ctx.globalAlpha = 1;

        // Name + fact
        if (egg.phase === 'reveal') {
          ctx.fillStyle = PALETTE.gold;
          ctx.font = font(900, 28);
          ctx.textAlign = 'center';
          ctx.fillText(`${dino.name} the ${dino.species}!`, cx, cy + 80);

          ctx.fillStyle = PALETTE.white;
          ctx.font = font(600, 18);
          ctx.fillText(dino.fact, cx, cy + 110);

          ctx.fillStyle = 'rgba(255,248,225,0.6)';
          ctx.font = font(700, 16);
          ctx.fillText('Tap anywhere to continue', cx, cy + 145);
          ctx.textAlign = 'left';
        }
      }
    }
  }

  ctx.restore();
}

function drawEgg(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phase: string,
  timer: number,
): void {
  ctx.save();

  // Wobble
  const wobble = phase === 'wobble' ? Math.sin(timer * 8) * 5 : Math.sin(timer * 12) * 3;
  ctx.translate(cx, cy);
  ctx.rotate((wobble * Math.PI) / 180);

  // Egg shape
  ctx.fillStyle = '#F5E6C8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 55, 0, 0, Math.PI * 2);
  ctx.fill();

  // Spots
  ctx.fillStyle = '#E0D0B0';
  ctx.beginPath();
  ctx.ellipse(-12, -15, 8, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, 5, 6, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-5, 20, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crack lines (phase === 'crack')
  if (phase === 'crack') {
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -20);
    ctx.lineTo(0, -5);
    ctx.lineTo(8, 0);
    ctx.lineTo(3, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -15);
    ctx.lineTo(5, -3);
    ctx.lineTo(-3, 5);
    ctx.stroke();
  }

  // Golden glow
  const glowAlpha = 0.1 + Math.sin(timer * 4) * 0.05;
  ctx.strokeStyle = `rgba(255,215,0,${glowAlpha})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 59, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawCrackedEgg(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  _timer: number,
): void {
  ctx.save();

  // Left half
  ctx.fillStyle = '#F5E6C8';
  ctx.translate(cx, cy);
  ctx.save();
  ctx.translate(-30, 20);
  ctx.rotate(-0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 30, 0, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();
  ctx.restore();

  // Right half
  ctx.save();
  ctx.translate(30, 20);
  ctx.rotate(0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 30, 0, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawBabyDino(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bodyColor: string,
  bellyColor: string,
  t: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const bounce = Math.abs(Math.sin(t * 3)) * 5;
  ctx.translate(0, -bounce);

  // Body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 10, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly
  ctx.fillStyle = bellyColor;
  ctx.beginPath();
  ctx.ellipse(0, 14, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, -16, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-5, -18, 5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(5, -18, 5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1B1B1B';
  ctx.beginPath();
  ctx.arc(-5, -17, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5, -17, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -12, 5, 0.1, Math.PI - 0.1);
  ctx.stroke();

  ctx.restore();
}
