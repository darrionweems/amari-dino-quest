import { LOGICAL_W, font, PALETTE } from '../constants.js';
import type { GameState, Rect } from '../types.js';
import { drawRoundedRect } from './canvas.js';
import { getMissionMasteryProgress } from '../engine/mastery.js';

export function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();

  // ── Fossil Token Counter ──
  const tokenX = 20;
  const tokenY = 16;

  // Stone coin icon
  ctx.fillStyle = PALETTE.stone;
  ctx.beginPath();
  ctx.arc(tokenX + 14, tokenY + 14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneLight;
  ctx.beginPath();
  ctx.arc(tokenX + 14, tokenY + 13, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = font(900, 14);
  ctx.textAlign = 'center';
  ctx.fillText('🦴', tokenX + 14, tokenY + 18);
  ctx.textAlign = 'left';

  // Token count
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(800, 20);
  ctx.fillText(`${state.fossilTokens}`, tokenX + 34, tokenY + 22);

  // ── Stomp Streak + Multiplier ──
  if (state.screen === 'play' && state.streak > 0) {
    const streakX = 120;
    ctx.fillStyle = PALETTE.gold;
    ctx.font = font(800, 18);
    const footprints = '🦶'.repeat(Math.min(state.streak, 5));
    ctx.fillText(footprints, streakX, tokenY + 22);
    if (state.streak > 5) {
      ctx.fillStyle = PALETTE.white;
      ctx.font = font(700, 14);
      ctx.fillText(`x${state.streak}`, streakX + 5 * 20 + 4, tokenY + 22);
    }

    // Multiplier badge
    const mult = state.streak >= 8 ? 4 : state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 0;
    if (mult > 0) {
      const mx = streakX + Math.min(state.streak, 5) * 20 + (state.streak > 5 ? 50 : 8);
      const label = mult >= 4 ? 'MEGA 4x!' : `${mult}x!`;
      ctx.font = font(900, mult >= 4 ? 20 : 16);
      ctx.fillStyle = mult >= 4 ? PALETTE.lava : mult >= 3 ? PALETTE.correct : PALETTE.gold;
      ctx.fillText(label, mx, tokenY + 22);
    }
  }

  // ── Session score + mastery bar (during play) ──
  if (state.screen === 'play') {
    ctx.fillStyle = PALETTE.white;
    ctx.font = font(700, 16);
    ctx.textAlign = 'right';
    ctx.fillText(`${state.sessionAttempts} / ${state.missionTarget} activities`, LOGICAL_W - 20, tokenY + 22);
    ctx.textAlign = 'left';

    // Mastery progress bar
    const barX = LOGICAL_W - 180;
    const barY = tokenY + 30;
    const barW = 160;
    const barH = 6;
    const mastery = getMissionMasteryProgress(state, state.missionMasteryGates);

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    drawRoundedRect(ctx, barX, barY, barW, barH, 3);
    ctx.fill();

    if (mastery > 0) {
      ctx.fillStyle = mastery >= 0.85 ? PALETTE.correct : PALETTE.gold;
      drawRoundedRect(ctx, barX, barY, barW * mastery, barH, 3);
      ctx.fill();
    }
  }

  ctx.restore();
}

// Hear Again button
export function drawHearAgainButton(
  ctx: CanvasRenderingContext2D,
  _state: GameState,
): Rect {
  const bx = LOGICAL_W - 70;
  const by = 55;
  const bw = 50;
  const bh = 40;

  ctx.save();

  // Stone button
  ctx.fillStyle = PALETTE.stone;
  drawRoundedRect(ctx, bx, by, bw, bh, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneLight;
  drawRoundedRect(ctx, bx + 2, by + 2, bw - 4, bh - 6, 8);
  ctx.fill();

  // Ear icon
  ctx.fillStyle = PALETTE.text;
  ctx.font = font(900, 22);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('👂', bx + bw / 2, by + bh / 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.restore();

  return { x: bx, y: by, w: bw, h: bh };
}
