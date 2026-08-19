import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from '../render/canvas.js';
import { drawRex } from '../render/dino-guide.js';
import type { GameState, Rect } from '../types.js';

export function renderPracticeBreak(ctx: CanvasRenderingContext2D, state: GameState): Rect {
  ctx.save();

  const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  sky.addColorStop(0, '#87CEEB');
  sky.addColorStop(1, '#B7E4A8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  drawRex(ctx, LOGICAL_W / 2, 190, 'encouraging', state.rex.breathe, 0, 1.65);

  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = font(900, 38);
  ctx.fillText('Great Practice!', LOGICAL_W / 2, 305);

  ctx.font = font(700, 21);
  ctx.fillText('Your reading brain worked hard. Take a break, then try again!', LOGICAL_W / 2, 350);
  ctx.font = font(600, 18);
  ctx.fillText(`${state.sessionCorrect} of ${state.sessionAttempts} activities correct`, LOGICAL_W / 2, 387);
  ctx.fillText(`You still earned ${state.sessionTokens} fossil tokens.`, LOGICAL_W / 2, 417);

  const btnW = 240;
  const btnH = 54;
  const btnX = LOGICAL_W / 2 - btnW / 2;
  const btnY = 456;
  ctx.fillStyle = PALETTE.gold;
  drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = font(800, 21);
  ctx.fillText('Back to Dino Map', LOGICAL_W / 2, btnY + 34);

  ctx.restore();
  return { x: btnX, y: btnY, w: btnW, h: btnH };
}
