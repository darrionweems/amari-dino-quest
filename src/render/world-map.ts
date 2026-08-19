import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from './canvas.js';
import { PHASES, isPhaseUnlocked } from '../content/worlds.js';
import type { GameState, Rect } from '../types.js';
import { getPhaseCompletionCount } from '../engine/progression.js';

interface ZoneLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

const ZONE_LAYOUTS: ZoneLayout[] = [
  { x: 22, y: 180, w: 118, h: 110, color: '#6B8B6B' },   // 0: Placement Cave
  { x: 152, y: 135, w: 118, h: 110, color: '#4CAF50' },   // 1: Hatchling Hatchery
  { x: 282, y: 175, w: 118, h: 110, color: '#4A90B8' },   // 2: Bone Builder Basin
  { x: 412, y: 135, w: 118, h: 110, color: '#6B8B4A' },   // 3: Swamp of Digraphs
  { x: 542, y: 175, w: 118, h: 110, color: '#FF6B35' },   // 4: Volcano of Long Vowels
  { x: 672, y: 135, w: 118, h: 110, color: '#8B6B4A' },   // 5: Raptor Story Ridge
  { x: 802, y: 175, w: 118, h: 110, color: '#9B6BFF' },   // 6: Dino Discovery Lab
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
  ctx.font = font(900, 30);
  ctx.textAlign = 'center';
  ctx.fillText("Amari's Expedition Map", LOGICAL_W / 2, 45);
  ctx.font = font(600, 14);
  ctx.fillStyle = 'rgba(255,248,225,0.7)';
  ctx.fillText('Choose your next adventure!', LOGICAL_W / 2, 68);
  ctx.textAlign = 'left';

  // ── Footprint path connecting zones ──
  ctx.save();
  ctx.strokeStyle = 'rgba(139,115,85,0.4)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  for (let i = 0; i < PHASES.length; i++) {
    const z = ZONE_LAYOUTS[i];
    const cx = z.x + z.w / 2;
    const cy = z.y + z.h / 2;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ── Phase Zones ──
  for (let i = 0; i < PHASES.length; i++) {
    const phase = PHASES[i];
    const layout = ZONE_LAYOUTS[i];
    const unlocked = isPhaseUnlocked(phase.id, state.fossilTokens, state.placement);
    const completed = getPhaseCompletionCount(phase.id, state.completedMissions);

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
    drawRoundedRect(ctx, zx, zy, zw, zh, 18);
    ctx.fill();

    // Inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    drawRoundedRect(ctx, zx + 3, zy + 3, zw - 6, zh - 10, 14);
    ctx.fill();

    // Phase name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = font(800, 13);
    ctx.textAlign = 'center';
    ctx.fillText(phase.name, zx + zw / 2, zy + 24);

    // Phase 0 special: compass icon instead of progress dots
    if (phase.missionCount === 0) {
      ctx.font = '28px serif';
      ctx.fillText('\ud83e\udded', zx + zw / 2, zy + 60);
      ctx.font = font(500, 11);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText('Placement', zx + zw / 2, zy + 85);
    } else {
      // Progress dots
      const dotY = zy + 50;
      const dotGap = 18;
      const dotsStartX = zx + zw / 2 - ((phase.missionCount - 1) * dotGap) / 2;
      for (let m = 0; m < phase.missionCount; m++) {
        const dx = dotsStartX + m * dotGap;
        const isComplete = completed > m;
        ctx.fillStyle = isComplete ? PALETTE.gold : 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(dx, dotY, 5, 0, Math.PI * 2);
        ctx.fill();
        if (isComplete) {
          ctx.fillStyle = '#3E2723';
          ctx.font = font(900, 9);
          ctx.fillText('\u2713', dx, dotY + 3);
        }
      }
    }

    // Lock icon if locked
    if (!unlocked) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.font = '26px serif';
      ctx.fillText('\ud83d\udd12', zx + zw / 2, zy + zh - 22);
      ctx.font = font(600, 11);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(`${phase.unlockCost} \ud83e\uddb4`, zx + zw / 2, zy + zh - 6);
    }

    ctx.textAlign = 'left';
    ctx.restore();
  }

  return zones;
}
