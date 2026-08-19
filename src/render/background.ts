import { LOGICAL_W, LOGICAL_H } from '../constants.js';
import type { PhasePalette } from '../types.js';

// Draw 3-layer parallax jungle background
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  palette: PhasePalette,
  t: number,
): void {
  // ── Sky gradient ──
  const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  sky.addColorStop(0, palette.sky1);
  sky.addColorStop(0.7, palette.sky2);
  sky.addColorStop(1, palette.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // ── Layer 1: Distant mountains/volcanoes ──
  drawDistantLayer(ctx, palette, t);

  // ── Layer 2: Mid-ground trees/palms ──
  drawMidLayer(ctx, palette, t);

  // ── Ground ──
  ctx.fillStyle = palette.ground;
  ctx.fillRect(0, 440, LOGICAL_W, 100);

  // Dirt texture lines
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const y = 450 + i * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_W, y + Math.sin(i * 1.3) * 3);
    ctx.stroke();
  }

  // ── Layer 3: Foreground ferns ──
  drawForegroundFerns(ctx, palette, t);
}

function drawDistantLayer(
  ctx: CanvasRenderingContext2D,
  palette: PhasePalette,
  t: number,
): void {
  ctx.save();
  ctx.globalAlpha = 0.4;

  // Mountains
  ctx.fillStyle = palette.foliage;
  ctx.beginPath();
  ctx.moveTo(0, 380);
  ctx.lineTo(80, 280);
  ctx.lineTo(160, 340);
  ctx.lineTo(250, 260);
  ctx.lineTo(340, 320);
  ctx.lineTo(450, 240);
  ctx.lineTo(560, 300);
  ctx.lineTo(650, 250);
  ctx.lineTo(750, 310);
  ctx.lineTo(850, 270);
  ctx.lineTo(960, 350);
  ctx.lineTo(960, 440);
  ctx.lineTo(0, 440);
  ctx.closePath();
  ctx.fill();

  // Volcano smoke (subtle animation)
  const smokeY = 240 + Math.sin(t * 0.5) * 5;
  ctx.fillStyle = 'rgba(200,200,200,0.15)';
  ctx.beginPath();
  ctx.ellipse(450, smokeY - 20, 30, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(445, smokeY - 45, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMidLayer(
  ctx: CanvasRenderingContext2D,
  palette: PhasePalette,
  _t: number,
): void {
  ctx.save();
  ctx.globalAlpha = 0.6;

  // Palm trees silhouettes
  const treePositions = [60, 200, 380, 550, 720, 880];
  for (const tx of treePositions) {
    drawPalmTree(ctx, tx, 420, palette.foliage, 0.5 + (tx % 3) * 0.15);
  }

  ctx.restore();
}

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  color: string,
  scale: number,
): void {
  const h = 80 * scale;

  // Trunk
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + 5 * scale, groundY - h * 0.6, x + 3 * scale, groundY - h);
  ctx.stroke();

  // Fronds
  ctx.fillStyle = color;
  const topX = x + 3 * scale;
  const topY = groundY - h;
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.5;
    const len = 30 * scale;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * len * 0.6,
      topY + Math.sin(angle) * len * 0.3,
      topX + Math.cos(angle) * len,
      topY + Math.sin(angle) * len,
    );
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * len * 0.4,
      topY + Math.sin(angle) * len * 0.6,
      topX,
      topY,
    );
    ctx.fill();
  }
}

function drawForegroundFerns(
  ctx: CanvasRenderingContext2D,
  _palette: PhasePalette,
  t: number,
): void {
  ctx.save();
  ctx.globalAlpha = 0.5;

  // Fern fronds at bottom edges
  const fernColor = '#1E5A1E';
  ctx.fillStyle = fernColor;

  // Left ferns
  for (let i = 0; i < 4; i++) {
    const fx = -10 + i * 25;
    const fy = 540;
    const sway = Math.sin(t * 0.8 + i * 0.7) * 3;
    drawFern(ctx, fx + sway, fy, 0.6 + i * 0.1);
  }

  // Right ferns
  for (let i = 0; i < 4; i++) {
    const fx = 870 + i * 25;
    const fy = 540;
    const sway = Math.sin(t * 0.8 + i * 0.7 + 2) * 3;
    drawFern(ctx, fx + sway, fy, 0.6 + i * 0.1);
  }

  ctx.restore();
}

function drawFern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 15 * scale, y - 60 * scale, x + 5 * scale, y - 80 * scale);
  ctx.quadraticCurveTo(x + 20 * scale, y - 50 * scale, x + 10 * scale, y);
  ctx.fill();
}

// Floating pterodactyl silhouettes
export function drawAmbient(
  ctx: CanvasRenderingContext2D,
  t: number,
): void {
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#3E2723';

  // Two pterodactyls drifting
  for (let i = 0; i < 2; i++) {
    const px = ((t * 20 + i * 500) % 1100) - 70;
    const py = 80 + i * 40 + Math.sin(t * 1.5 + i * 2) * 10;
    drawPterodactyl(ctx, px, py, 0.5);
  }

  ctx.restore();
}

function drawPterodactyl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
): void {
  ctx.beginPath();
  // Body
  ctx.ellipse(x, y, 8 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Left wing
  ctx.beginPath();
  ctx.moveTo(x - 5 * scale, y);
  ctx.quadraticCurveTo(x - 25 * scale, y - 15 * scale, x - 30 * scale, y - 5 * scale);
  ctx.lineTo(x - 5 * scale, y + 2 * scale);
  ctx.fill();
  // Right wing
  ctx.beginPath();
  ctx.moveTo(x + 5 * scale, y);
  ctx.quadraticCurveTo(x + 25 * scale, y - 15 * scale, x + 30 * scale, y - 5 * scale);
  ctx.lineTo(x + 5 * scale, y + 2 * scale);
  ctx.fill();
}
