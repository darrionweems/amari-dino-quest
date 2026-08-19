import { PALETTE } from '../constants.js';
import { drawRoundedRect } from './canvas.js';

// Cave wall panel — draws the stone background, then delegates content rendering
export function drawQuestionPanel(
  ctx: CanvasRenderingContext2D,
  panelX: number,
  panelY: number,
  panelW: number,
  panelH: number,
  renderContent: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void,
): void {
  ctx.save();

  // ── Cave wall background ──
  // Outer stone
  ctx.fillStyle = PALETTE.panelDark;
  drawRoundedRect(ctx, panelX - 2, panelY - 2, panelW + 4, panelH + 4, 20);
  ctx.fill();

  // Inner surface
  ctx.fillStyle = PALETTE.panel;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 18);
  ctx.fill();

  // Stone texture lines
  ctx.strokeStyle = 'rgba(0,0,0,0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const ly = panelY + 20 + i * 18;
    ctx.beginPath();
    ctx.moveTo(panelX + 10, ly);
    ctx.lineTo(panelX + panelW - 10, ly + Math.sin(i * 2) * 2);
    ctx.stroke();
  }

  // ── Kind-specific content ──
  renderContent(ctx, panelX, panelY, panelW, panelH);

  ctx.restore();
}
