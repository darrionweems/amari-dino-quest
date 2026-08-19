import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from '../render/canvas.js';
import { drawBackground, drawAmbient } from '../render/background.js';
import { drawRex } from '../render/dino-guide.js';
import { getPhase } from '../content/worlds.js';
import type { GameState, Rect } from '../types.js';

export function renderMenu(ctx: CanvasRenderingContext2D, state: GameState): Rect[] {
  const palette = getPhase('hatchling-hatchery').palette;
  drawBackground(ctx, palette, state.t / 1000);
  drawAmbient(ctx, state.t / 1000);

  const buttons: Rect[] = [];

  // ── Title ──
  ctx.save();
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(900, 42);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Title shadow
  ctx.fillStyle = 'rgba(62,39,35,0.3)';
  ctx.fillText("Amari's Dino Quest", LOGICAL_W / 2 + 2, 108);

  ctx.fillStyle = PALETTE.white;
  ctx.fillText("Amari's Dino Quest", LOGICAL_W / 2, 106);

  ctx.font = font(600, 18);
  ctx.fillStyle = 'rgba(255,248,225,0.7)';
  ctx.fillText('A Jurassic Reading Adventure', LOGICAL_W / 2, 145);

  // ── Rex standing in center ──
  drawRex(ctx, LOGICAL_W / 2, 260, state.rex.expression, state.rex.breathe, 0, 1.5);

  // ── Buttons ──
  const btnW = 200;
  const btnH = 56;
  const btnGap = 20;
  const hasProgress = Boolean(state.placement || state.fossilTokens > 0 || state.hatchedDinos.length > 0);

  if (hasProgress) {
    // Continue button
    const contY = 370;
    const contX = LOGICAL_W / 2 - btnW / 2;
    drawStoneButton(ctx, contX, contY, btnW, btnH, 'Continue', true);
    buttons.push({ x: contX, y: contY, w: btnW, h: btnH });

    // New Game button
    const newY = contY + btnH + btnGap;
    const newX = LOGICAL_W / 2 - btnW / 2;
    drawStoneButton(ctx, newX, newY, btnW, btnH, 'New Game', false);
    buttons.push({ x: newX, y: newY, w: btnW, h: btnH });
  } else {
    // Start button only
    const startY = 370;
    const startX = LOGICAL_W / 2 - btnW / 2;
    drawStoneButton(ctx, startX, startY, btnW, btnH, 'Start Adventure', true);
    buttons.push({ x: startX, y: startY, w: btnW, h: btnH });
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // ── Footer ──
  ctx.fillStyle = 'rgba(255,248,225,0.4)';
  ctx.font = font(500, 12);
  ctx.textAlign = 'center';
  ctx.fillText('Press F for fullscreen', LOGICAL_W / 2, LOGICAL_H - 15);
  ctx.textAlign = 'left';

  ctx.restore();
  return buttons;
}

function drawStoneButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  primary: boolean,
): void {
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  drawRoundedRect(ctx, x + 3, y + 4, w, h, 16);
  ctx.fill();

  // Button base
  ctx.fillStyle = primary ? PALETTE.gold : PALETTE.stone;
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fill();

  // Highlight
  ctx.fillStyle = primary ? '#FFE44D' : PALETTE.stoneLight;
  drawRoundedRect(ctx, x + 3, y + 3, w - 6, h - 8, 13);
  ctx.fill();

  // Text
  ctx.fillStyle = PALETTE.text;
  ctx.font = font(800, 22);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2);
}
