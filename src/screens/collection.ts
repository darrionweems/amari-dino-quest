import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from '../render/canvas.js';
import type { GameState, Rect } from '../types.js';
import { DINO_SPECIES } from '../content/dinos.js';
import { getGlossaryEntries } from '../engine/glossary.js';

export function renderCollection(
  ctx: CanvasRenderingContext2D,
  state: GameState,
): Rect {
  ctx.save();

  // Background
  const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  sky.addColorStop(0, '#2D5A1E');
  sky.addColorStop(1, '#1A3A0E');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // ── Title ──
  ctx.fillStyle = PALETTE.gold;
  ctx.font = font(900, 30);
  ctx.textAlign = 'center';
  ctx.fillText('Expedition Log', LOGICAL_W / 2, 40);
  ctx.textAlign = 'left';

  // ── Dino Collection ──
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(800, 20);
  ctx.fillText('Dino Collection', 40, 80);

  const gridX = 40;
  const gridY = 95;
  const cellW = 105;
  const cellH = 90;
  const cols = 4;

  for (let i = 0; i < DINO_SPECIES.length; i++) {
    const dino = DINO_SPECIES[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = gridX + col * (cellW + 10);
    const cy = gridY + row * (cellH + 10);
    const hatched = state.hatchedDinos.includes(dino.id);

    // Card
    ctx.fillStyle = hatched ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)';
    drawRoundedRect(ctx, cx, cy, cellW, cellH, 12);
    ctx.fill();

    if (hatched) {
      // Dino color circle
      ctx.fillStyle = dino.bodyColor;
      ctx.beginPath();
      ctx.arc(cx + cellW / 2, cy + 35, 20, 0, Math.PI * 2);
      ctx.fill();

      // Name
      ctx.fillStyle = PALETTE.white;
      ctx.font = font(700, 14);
      ctx.textAlign = 'center';
      ctx.fillText(dino.name, cx + cellW / 2, cy + 75);
    } else {
      // Mystery egg
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.font = '28px serif';
      ctx.textAlign = 'center';
      ctx.fillText('🥚', cx + cellW / 2, cy + 42);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = font(600, 12);
      ctx.fillText('???', cx + cellW / 2, cy + 75);
    }
    ctx.textAlign = 'left';
  }

  // ── Dino Glossary ──
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(800, 20);
  ctx.fillText('Dino Glossary', 500, 80);

  const entries = getGlossaryEntries(state);
  const glossX = 500;
  let glossY = 100;
  const maxVisible = 16;

  if (entries.length === 0) {
    ctx.fillStyle = 'rgba(255,248,225,0.4)';
    ctx.font = font(500, 14);
    ctx.fillText('No words discovered yet!', glossX, glossY + 15);
  } else {
    for (let i = 0; i < Math.min(entries.length, maxVisible); i++) {
      const entry = entries[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ex = glossX + col * 210;
      const ey = glossY + row * 28;

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      drawRoundedRect(ctx, ex, ey, 200, 24, 6);
      ctx.fill();

      ctx.fillStyle = PALETTE.white;
      ctx.font = font(600, 14);
      ctx.fillText(`${entry.emoji} ${entry.word}`, ex + 8, ey + 17);
    }
  }

  // ── Back button ──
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
  ctx.fillText('← Back', bx + bw / 2, by + bh / 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.restore();

  return { x: bx, y: by, w: bw, h: bh };
}
