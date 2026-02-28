import { font, PALETTE } from '../constants.js';
import { drawRoundedRect } from './canvas.js';
import type { Card, Rect } from '../types.js';
import { ALL_WORDS } from '../content/words.js';

// Stone tablet answer buttons
export function drawOptionButtons(
  ctx: CanvasRenderingContext2D,
  item: Card,
  options: string[],
  selectedIndex: number,
  panelX: number,
  panelY: number,
  panelW: number,
): Rect[] {
  const optY = panelY + 150;
  const optW = 190;
  const optH = 120;
  const gap = 24;
  const startX = panelX + (panelW - (optW * 3 + gap * 2)) / 2;
  const rects: Rect[] = [];

  ctx.save();

  for (let i = 0; i < options.length; i++) {
    const x = startX + i * (optW + gap);
    const y = optY;
    const isSelected = i === selectedIndex;
    rects.push({ x, y, w: optW, h: optH });

    // ── Stone tablet ──
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    drawRoundedRect(ctx, x + 3, y + 4, optW, optH, 14);
    ctx.fill();

    // Tablet base
    ctx.fillStyle = isSelected ? PALETTE.stoneLight : PALETTE.stone;
    drawRoundedRect(ctx, x, y, optW, optH, 14);
    ctx.fill();

    // Inner bevel
    ctx.fillStyle = isSelected ? '#D4C8A8' : PALETTE.panel;
    drawRoundedRect(ctx, x + 4, y + 4, optW - 8, optH - 10, 10);
    ctx.fill();

    // Golden glow border when selected
    if (isSelected) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, x, y, optW, optH, 14);
      ctx.stroke();
    }

    // ── Text content ──
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (item.kind === 'soundMatch') {
      // Large single letter
      ctx.font = font(900, 64);
      ctx.fillText(options[i], x + optW / 2, y + optH / 2);
    } else {
      // Word with emoji
      const w = options[i];
      const wordDef = ALL_WORDS.find((dw) => dw.word === w);
      const emoji = wordDef?.emoji ?? '⭐';

      ctx.font = '32px serif';
      ctx.fillText(emoji, x + optW / 2, y + 40);
      ctx.font = font(900, 40);
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(w, x + optW / 2, y + 84);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  ctx.restore();
  return rects;
}
