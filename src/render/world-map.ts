import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from './canvas.js';
import { ACTS, isActUnlocked } from '../content/worlds.js';
import type { GameState, Rect } from '../types.js';
import { getActCompletionCount } from '../engine/progression.js';

interface ZoneLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  label: string;
}

const ZONE_LAYOUTS: ZoneLayout[] = [
  { x: 60, y: 160, w: 160, h: 140, color: '#4CAF50', label: '' },
  { x: 250, y: 120, w: 160, h: 140, color: '#4A90B8', label: '' },
  { x: 440, y: 160, w: 160, h: 140, color: '#6B8B4A', label: '' },
  { x: 630, y: 120, w: 160, h: 140, color: '#FF6B35', label: '' },
  { x: 760, y: 200, w: 160, h: 140, color: '#9B6BFF', label: '' },
];

export function drawWorldMap(
  ctx: CanvasRenderingContext2D,
  state: GameState,
): Rect[] {
  const zones: Rect[] = [];

  // ── Background ──
  const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
  sky.addColorStop(0, '#87CEEB');
  sky.addColorStop(1, '#4A9B4A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Ocean
  ctx.fillStyle = 'rgba(65,105,225,0.3)';
  ctx.fillRect(0, 380, LOGICAL_W, 160);

  // ── Title ──
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(900, 32);
  ctx.textAlign = 'center';
  ctx.fillText("Amari's Expedition Map", LOGICAL_W / 2, 50);
  ctx.font = font(600, 16);
  ctx.fillStyle = 'rgba(255,248,225,0.7)';
  ctx.fillText('Choose your next adventure!', LOGICAL_W / 2, 75);
  ctx.textAlign = 'left';

  // ── Footprint path connecting zones ──
  ctx.save();
  ctx.strokeStyle = 'rgba(139,115,85,0.4)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  for (let i = 0; i < ACTS.length; i++) {
    const z = ZONE_LAYOUTS[i];
    const cx = z.x + z.w / 2;
    const cy = z.y + z.h / 2;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ── Act Zones ──
  for (let i = 0; i < ACTS.length; i++) {
    const act = ACTS[i];
    const layout = ZONE_LAYOUTS[i];
    const unlocked = isActUnlocked(act.id, state.fossilTokens);
    const completed = getActCompletionCount(act.id, state.completedMissions);

    const zx = layout.x;
    const zy = layout.y;
    const zw = layout.w;
    const zh = layout.h;
    zones.push({ x: zx, y: zy, w: zw, h: zh });

    ctx.save();

    if (!unlocked) {
      ctx.globalAlpha = 0.4;
    }

    // Island shape
    ctx.fillStyle = layout.color;
    drawRoundedRect(ctx, zx, zy, zw, zh, 20);
    ctx.fill();

    // Inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    drawRoundedRect(ctx, zx + 4, zy + 4, zw - 8, zh - 12, 16);
    ctx.fill();

    // Act name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = font(800, 16);
    ctx.textAlign = 'center';
    ctx.fillText(act.name, zx + zw / 2, zy + 30);

    // Progress dots
    const dotY = zy + 55;
    const dotGap = 20;
    const dotsStartX = zx + zw / 2 - ((act.missionCount - 1) * dotGap) / 2;
    for (let m = 0; m < act.missionCount; m++) {
      const dx = dotsStartX + m * dotGap;
      const isComplete = completed > m;
      ctx.fillStyle = isComplete ? PALETTE.gold : 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.arc(dx, dotY, 6, 0, Math.PI * 2);
      ctx.fill();
      if (isComplete) {
        ctx.fillStyle = '#3E2723';
        ctx.font = font(900, 10);
        ctx.fillText('✓', dx, dotY + 3);
      }
    }

    // Lock icon if locked
    if (!unlocked) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.font = '32px serif';
      ctx.fillText('🔒', zx + zw / 2, zy + zh - 25);
      ctx.font = font(600, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(`${act.unlockCost} 🦴`, zx + zw / 2, zy + zh - 8);
    }

    ctx.textAlign = 'left';
    ctx.restore();
  }

  return zones;
}
