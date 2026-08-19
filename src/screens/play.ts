import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import type { GameState } from '../types.js';
import { clamp } from '../math.js';
import { drawBackground, drawAmbient } from '../render/background.js';
import { drawRoundedRect } from '../render/canvas.js';
import { drawHUD, drawHearAgainButton } from '../render/hud.js';
import { drawRex, drawSpeechBubble } from '../render/dino-guide.js';
import { drawQuestionPanel } from '../render/question-panel.js';
import { drawOptionButtons } from '../render/option-buttons.js';
import { drawParticles } from '../render/particles.js';
import { getPhase } from '../content/worlds.js';
import { getActivityHandler } from '../activities/registry.js';
import { setPassageInteractiveState } from '../activities/passage-read.js';
import { setComprehensionInteractiveState } from '../activities/comprehension-q.js';
import { setSentenceInteractiveState } from '../activities/sentence-read.js';

// Smooth Rex position (lerps toward actual progress)
let displayProgress = 0;

export function renderPlay(ctx: CanvasRenderingContext2D, state: GameState): void {
  const phase = getPhase(state.currentPhase);
  const palette = phase.palette;
  const tSec = state.t / 1000;

  // ── Background ──
  drawBackground(ctx, palette, tSec);
  drawAmbient(ctx, tSec);

  // ── Warm-up text ──
  if (state.warmUp && state.warmUpTimer > 0) {
    drawWarmUp(ctx, state.warmUp, state.warmUpTimer);
    return;
  }

  // ── Progress path ──
  drawProgressPath(ctx, state);

  // ── Rex on progress path (smooth interpolation) ──
  const pathX0 = 120;
  const pathW = 720;
  const targetProgress = clamp(state.sessionAttempts / state.missionTarget, 0, 1);
  // Lerp display progress toward target for smooth walking animation
  displayProgress += (targetProgress - displayProgress) * 0.08;
  if (Math.abs(displayProgress - targetProgress) < 0.001) displayProgress = targetProgress;
  const rexPathX = pathX0 + pathW * displayProgress;
  const rexPathY = 462;

  drawRex(ctx, rexPathX, rexPathY - 45, state.rex.expression, state.rex.breathe, state.rex.bounceY, 0.7);

  // ── HUD ──
  drawHUD(ctx, state);

  // ── Hear Again button ──
  state.ui.hearAgainRect = drawHearAgainButton(ctx, state);

  // ── Question panel + options ──
  const item = state.deck.find((d) => d.id === state.currentId);
  if (!item) return;

  const handler = getActivityHandler(item.kind);
  const panelX = 100;
  const panelY = 55;
  const panelW = 760;

  // Adaptive layout: taller panel for reading activities, options below panel
  const isReading = item.kind === 'passageRead' || item.kind === 'comprehensionQ' || item.kind === 'sentenceRead';
  const panelH = isReading ? 340 : 300;
  const optY = isReading ? panelY + panelH + 20 : undefined;

  // Set up interactive word tracking for reading activities
  state.ui.wordRects = [];
  if (isReading) {
    if (item.kind === 'passageRead') setPassageInteractiveState(state.ui.wordRects, state.ui.hoveredWord);
    else if (item.kind === 'comprehensionQ') setComprehensionInteractiveState(state.ui.wordRects, state.ui.hoveredWord);
    else if (item.kind === 'sentenceRead') setSentenceInteractiveState(state.ui.wordRects, state.ui.hoveredWord);
  }

  drawQuestionPanel(ctx, panelX, panelY, panelW, panelH, (ctx, x, y, w, h) => {
    handler.renderPanel(ctx, item, x, y, w, h);
  });

  state.ui.optionRects = drawOptionButtons(
    ctx,
    state.options,
    state.selectedIndex,
    panelX,
    panelY,
    panelW,
    (ctx, option, x, y, w, h) => {
      handler.renderOption(ctx, option, x, y, w, h);
    },
    isReading ? { optY, compact: true } : undefined,
  );

  // ── Feedback: Rex speech bubble ──
  if (state.feedback) {
    drawSpeechBubble(ctx, rexPathX, rexPathY - 90, state.feedback.text, state.feedback.ok);
  }

  // ── Particles ──
  drawParticles(ctx, state.particles);
}

function drawProgressPath(ctx: CanvasRenderingContext2D, state: GameState): void {
  const pathX0 = 120;
  const pathY = 468;
  const pathW = 720;
  const pathH = 12;

  ctx.save();

  // Path background (dirt)
  ctx.fillStyle = 'rgba(139,115,85,0.5)';
  drawRoundedRect(ctx, pathX0, pathY, pathW, pathH, 6);
  ctx.fill();

  // Progress fill
  const p = clamp(state.sessionAttempts / state.missionTarget, 0, 1);
  if (p > 0) {
    ctx.fillStyle = PALETTE.gold;
    drawRoundedRect(ctx, pathX0, pathY, pathW * p, pathH, 6);
    ctx.fill();
  }

  // Footprint markers
  ctx.fillStyle = 'rgba(62,39,35,0.2)';
  for (let i = 0; i <= state.missionTarget; i++) {
    const fx = pathX0 + (pathW * i) / state.missionTarget;
    ctx.beginPath();
    ctx.arc(fx, pathY + pathH / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dino footprint trail (behind Rex's current position)
  ctx.font = '10px serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(62,39,35,0.15)';
  const rexP = clamp(state.sessionAttempts / state.missionTarget, 0, 1);
  for (let i = 1; i <= state.sessionAttempts && i <= state.missionTarget; i++) {
    const fp = i / state.missionTarget;
    if (fp <= rexP) {
      const fpx = pathX0 + pathW * fp;
      ctx.fillText('🐾', fpx, pathY + pathH / 2 + 4);
    }
  }

  // Goal flag
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '16px serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u2b50', pathX0 + pathW, pathY - 6);
  ctx.textAlign = 'left';

  ctx.restore();
}

function drawWarmUp(
  ctx: CanvasRenderingContext2D,
  text: string,
  _timer: number,
): void {
  ctx.save();

  // Dim overlay
  ctx.fillStyle = 'rgba(45,59,30,0.5)';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Text panel
  const pw = 600;
  const ph = 120;
  const px = (LOGICAL_W - pw) / 2;
  const py = (LOGICAL_H - ph) / 2;

  ctx.fillStyle = PALETTE.panel;
  drawRoundedRect(ctx, px, py, pw, ph, 18);
  ctx.fill();

  ctx.fillStyle = PALETTE.text;
  ctx.font = font(700, 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word wrap
  const words = text.split(' ');
  let line = '';
  let y = py + ph / 2 - 10;
  for (const w of words) {
    const test = line + (line ? ' ' : '') + w;
    if (ctx.measureText(test).width > pw - 40 && line) {
      ctx.fillText(line, px + pw / 2, y);
      y += 28;
      line = w;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, px + pw / 2, y);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}
