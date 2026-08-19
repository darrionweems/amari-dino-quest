import type { RexExpression } from '../types.js';

// Draw Rex the baby T-Rex using canvas primitives
export function drawRex(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expression: RexExpression,
  breathe: number,
  bounceY: number,
  scale = 1.0,
): void {
  ctx.save();
  ctx.translate(x, y + bounceY);
  ctx.scale(scale, scale);

  const breatheScale = 1 + Math.sin(breathe * 2.5) * 0.02;
  ctx.scale(breatheScale, breatheScale);

  // ── Shadow ──
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.beginPath();
  ctx.ellipse(0, 40, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Body ──
  ctx.fillStyle = '#4CAF50';
  ctx.beginPath();
  ctx.ellipse(0, 10, 22, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Belly ──
  ctx.fillStyle = '#A5D6A7';
  ctx.beginPath();
  ctx.ellipse(0, 16, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Tail ──
  ctx.fillStyle = '#4CAF50';
  ctx.beginPath();
  ctx.moveTo(-18, 20);
  ctx.quadraticCurveTo(-38, 10, -42, -5);
  ctx.quadraticCurveTo(-36, 5, -18, 26);
  ctx.fill();

  // ── Legs ──
  ctx.fillStyle = '#388E3C';
  // Left leg
  ctx.beginPath();
  ctx.ellipse(-10, 34, 6, 8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Right leg
  ctx.beginPath();
  ctx.ellipse(10, 34, 6, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // ── Feet ──
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath();
  ctx.ellipse(-12, 40, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(12, 40, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Arms (tiny!) ──
  ctx.fillStyle = '#4CAF50';
  ctx.beginPath();
  ctx.ellipse(-16, 4, 5, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(16, 4, 5, 3, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // ── Head ──
  ctx.fillStyle = '#4CAF50';
  ctx.beginPath();
  ctx.ellipse(0, -22, 18, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Snout ──
  ctx.fillStyle = '#66BB6A';
  ctx.beginPath();
  ctx.ellipse(14, -18, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Nostrils ──
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath();
  ctx.arc(20, -20, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, -16, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // ── Eyes ──
  drawRexEyes(ctx, expression);

  // ── Mouth ──
  drawRexMouth(ctx, expression);

  // ── Spikes on head ──
  ctx.fillStyle = '#2E7D32';
  const spikes = [[-8, -36], [-2, -38], [4, -37]];
  for (const [sx, sy] of spikes) {
    ctx.beginPath();
    ctx.moveTo(sx - 3, sy + 6);
    ctx.lineTo(sx, sy);
    ctx.lineTo(sx + 3, sy + 6);
    ctx.fill();
  }

  ctx.restore();
}

function drawRexEyes(
  ctx: CanvasRenderingContext2D,
  expression: RexExpression,
): void {
  // Eye whites
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-6, -26, 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, -26, 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pupils
  ctx.fillStyle = '#1B5E20';
  if (expression === 'encouraging') {
    // Winking - left eye closed
    ctx.beginPath();
    ctx.moveTo(-10, -26);
    ctx.lineTo(-2, -26);
    ctx.stroke();
    // Right eye open
    ctx.beginPath();
    ctx.arc(8, -26, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-6, -25, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, -25, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eye shine
  ctx.fillStyle = '#FFFFFF';
  if (expression !== 'encouraging') {
    ctx.beginPath();
    ctx.arc(-4, -27, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10, -27, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRexMouth(
  ctx: CanvasRenderingContext2D,
  expression: RexExpression,
): void {
  if (expression === 'happy') {
    // Big open smile
    ctx.fillStyle = '#C62828';
    ctx.beginPath();
    ctx.arc(14, -14, 7, 0, Math.PI);
    ctx.fill();
    // Teeth
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(9, -14, 3, 3);
    ctx.fillRect(14, -14, 3, 3);
    ctx.fillRect(19, -14, 3, 3);
  } else {
    // Closed smile
    ctx.strokeStyle = '#2E7D32';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(14, -16, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
}

// Rex's speech bubble — supports longer text
export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  ok: boolean,
): void {
  ctx.save();

  const maxWidth = 280;
  ctx.font = '700 16px ui-rounded, system-ui, sans-serif';
  const measured = ctx.measureText(text);
  const textW = Math.min(measured.width, maxWidth);
  const padX = 16;
  const bubbleW = textW + padX * 2;
  const bubbleH = 36;
  const bubbleX = x - bubbleW / 2;
  const bubbleY = y - bubbleH;

  // Bubble
  ctx.fillStyle = ok ? 'rgba(118,255,3,0.9)' : 'rgba(255,193,7,0.9)';
  ctx.beginPath();
  ctx.moveTo(bubbleX + 10, bubbleY);
  ctx.arcTo(bubbleX + bubbleW, bubbleY, bubbleX + bubbleW, bubbleY + bubbleH, 10);
  ctx.arcTo(bubbleX + bubbleW, bubbleY + bubbleH, bubbleX, bubbleY + bubbleH, 10);
  // Tail
  ctx.lineTo(bubbleX + bubbleW * 0.4, bubbleY + bubbleH);
  ctx.lineTo(bubbleX + bubbleW * 0.35, bubbleY + bubbleH + 10);
  ctx.lineTo(bubbleX + bubbleW * 0.25, bubbleY + bubbleH);
  ctx.arcTo(bubbleX, bubbleY + bubbleH, bubbleX, bubbleY, 10);
  ctx.arcTo(bubbleX, bubbleY, bubbleX + bubbleW, bubbleY, 10);
  ctx.closePath();
  ctx.fill();

  // Text
  ctx.fillStyle = '#3E2723';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bubbleX + bubbleW / 2, bubbleY + bubbleH / 2, maxWidth);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.restore();
}
