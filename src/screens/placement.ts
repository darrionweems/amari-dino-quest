import { LOGICAL_W, LOGICAL_H, font, PALETTE } from '../constants.js';
import { drawRoundedRect } from '../render/canvas.js';
import { drawBackground, drawAmbient } from '../render/background.js';
import { drawRex, drawSpeechBubble } from '../render/dino-guide.js';
import { drawQuestionPanel } from '../render/question-panel.js';
import { drawOptionButtons } from '../render/option-buttons.js';
import { getPhase } from '../content/worlds.js';
import { getActivityHandler } from '../activities/registry.js';
import type { GameState, Card, Rect } from '../types.js';

interface PlacementUI {
  optionRects: Rect[];
  skipBtn: Rect;
}

export function renderPlacement(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  probeCard: Card | null,
  probeOptions: string[],
  probeIndex: number,
  probeTotal: number,
): PlacementUI {
  const palette = getPhase('placement-cave').palette;
  const tSec = state.t / 1000;

  drawBackground(ctx, palette, tSec);
  drawAmbient(ctx, tSec);

  // Title
  ctx.save();
  ctx.fillStyle = PALETTE.white;
  ctx.font = font(900, 28);
  ctx.textAlign = 'center';
  ctx.fillText('Placement Cave', LOGICAL_W / 2, 35);
  ctx.font = font(600, 14);
  ctx.fillStyle = 'rgba(255,248,225,0.7)';
  ctx.fillText(`Question ${probeIndex + 1} of ${probeTotal}`, LOGICAL_W / 2, 55);
  ctx.textAlign = 'left';
  ctx.restore();

  // Progress bar
  const barX = 200;
  const barY = 66;
  const barW = 560;
  const barH = 8;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  drawRoundedRect(ctx, barX, barY, barW, barH, 4);
  ctx.fill();
  const progress = probeTotal > 0 ? (probeIndex / probeTotal) : 0;
  if (progress > 0) {
    ctx.fillStyle = PALETTE.gold;
    drawRoundedRect(ctx, barX, barY, barW * progress, barH, 4);
    ctx.fill();
  }

  // Rex
  drawRex(ctx, 120, 420, state.rex.expression, state.rex.breathe, state.rex.bounceY, 0.8);

  if (state.feedback) {
    const bubbleText = state.feedback.ok ? 'Great!' : 'Let\'s try the next one!';
    drawSpeechBubble(ctx, 120, 370, bubbleText, state.feedback.ok);
  }

  let optionRects: Rect[] = [];

  if (probeCard) {
    const handler = getActivityHandler(probeCard.kind);
    const panelX = 160;
    const panelY = 85;
    const panelW = 680;
    const panelH = 280;

    drawQuestionPanel(ctx, panelX, panelY, panelW, panelH, (ctx, x, y, w, h) => {
      handler.renderPanel(ctx, probeCard, x, y, w, h);
    });

    optionRects = drawOptionButtons(
      ctx,
      probeOptions,
      state.selectedIndex,
      panelX,
      panelY,
      panelW,
      (ctx, option, x, y, w, h) => {
        handler.renderOption(ctx, option, x, y, w, h);
      },
    );
  }

  // Skip button
  const skipW = 220;
  const skipH = 48;
  const skipX = LOGICAL_W - skipW - 20;
  const skipY = LOGICAL_H - skipH - 14;
  ctx.fillStyle = PALETTE.stone;
  drawRoundedRect(ctx, skipX, skipY, skipW, skipH, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = font(700, 14);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Grown-up: hold to skip', skipX + skipW / 2, skipY + skipH / 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  return {
    optionRects,
    skipBtn: { x: skipX, y: skipY, w: skipW, h: skipH },
  };
}
