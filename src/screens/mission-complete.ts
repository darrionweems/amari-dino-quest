import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from '../render/canvas.js';
import { drawRex } from '../render/dino-guide.js';
import { drawParticles } from '../render/particles.js';
import type { GameState, Rect } from '../types.js';

export function renderMissionComplete(
  ctx: CanvasRenderingContext2D,
  state: GameState,
): Rect {
  ctx.save();

  // Background
  const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  sky.addColorStop(0, '#FFD700');
  sky.addColorStop(1, '#4CAF50');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // ── Rex jumping excitedly ──
  const bounce = Math.abs(Math.sin(state.t / 200)) * 20;
  drawRex(ctx, LOGICAL_W / 2, 200, 'happy', state.rex.breathe, -bounce, 1.8);

  // ── Mission Complete text ──
  ctx.fillStyle = PALETTE.text;
  ctx.font = font(900, 40);
  ctx.textAlign = 'center';

  // Bounce-in animation
  ctx.fillText('Mission Complete!', LOGICAL_W / 2, 320);

  // ── Stats ──
  ctx.font = font(700, 20);
  ctx.fillStyle = 'rgba(62,39,35,0.8)';
  ctx.fillText(`Reading Activities: ${state.sessionCorrect} / ${state.sessionAttempts}`, LOGICAL_W / 2, 365);
  ctx.fillText(`Fossil Tokens Earned: ${state.sessionTokens}`, LOGICAL_W / 2, 395);
  if (state.mistakes > 0) {
    ctx.fillText(`Mistakes: ${state.mistakes}`, LOGICAL_W / 2, 425);
  }

  // ── Continue button ──
  const btnW = 200;
  const btnH = 50;
  const btnX = LOGICAL_W / 2 - btnW / 2;
  const btnY = 455;

  ctx.fillStyle = PALETTE.gold;
  drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 16);
  ctx.fill();
  ctx.fillStyle = '#FFE44D';
  drawRoundedRect(ctx, btnX + 3, btnY + 3, btnW - 6, btnH - 8, 13);
  ctx.fill();

  ctx.fillStyle = PALETTE.text;
  ctx.font = font(800, 22);
  ctx.fillText('Continue', LOGICAL_W / 2, btnY + btnH / 2 + 2);
  ctx.textAlign = 'left';

  // ── Particles ──
  drawParticles(ctx, state.particles);

  ctx.restore();

  return { x: btnX, y: btnY, w: btnW, h: btnH };
}
