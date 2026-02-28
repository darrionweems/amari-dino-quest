import { LOGICAL_H, font, PALETTE } from '../constants.js';
import type { GameState, Rect } from '../types.js';
import { drawWorldMap } from '../render/world-map.js';
import { drawRoundedRect } from '../render/canvas.js';
import { drawHUD } from '../render/hud.js';

export function renderWorldSelect(ctx: CanvasRenderingContext2D, state: GameState): { zones: Rect[]; backBtn: Rect } {
  const zones = drawWorldMap(ctx, state);
  drawHUD(ctx, state);

  // Back button
  const bx = 20;
  const by = LOGICAL_H - 50;
  const bw = 100;
  const bh = 36;

  ctx.fillStyle = PALETTE.stone;
  drawRoundedRect(ctx, bx, by, bw, bh, 12);
  ctx.fill();

  ctx.fillStyle = PALETTE.text;
  ctx.font = font(700, 16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('← Menu', bx + bw / 2, by + bh / 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  return { zones, backBtn: { x: bx, y: by, w: bw, h: bh } };
}
