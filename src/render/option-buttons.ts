import { PALETTE } from '../constants.js';
import { drawRoundedRect } from './canvas.js';
import type { Rect } from '../types.js';

export interface OptionButtonOpts {
  /** Override Y position for option buttons (default: panelY + 150) */
  optY?: number;
  /** Use compact layout for reading activities: wider, shorter buttons */
  compact?: boolean;
}

// Stone tablet answer buttons — generic shell, delegates content rendering
export function drawOptionButtons(
  ctx: CanvasRenderingContext2D,
  options: string[],
  selectedIndex: number,
  panelX: number,
  panelY: number,
  panelW: number,
  renderContent: (ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number) => void,
  opts?: OptionButtonOpts,
): Rect[] {
  const compact = opts?.compact ?? false;
  const optY = opts?.optY ?? panelY + 150;
  const optW = compact ? 220 : 190;
  const optH = compact ? 90 : 120;
  const gap = compact ? 16 : 24;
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

    // ── Kind-specific content ──
    renderContent(ctx, options[i], x, y, optW, optH);
  }

  ctx.restore();
  return rects;
}
