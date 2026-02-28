import { font, PALETTE } from '../constants.js';
import { drawRoundedRect } from './canvas.js';
import type { Card } from '../types.js';

// Cave wall panel for the question area
export function drawQuestionPanel(
  ctx: CanvasRenderingContext2D,
  item: Card,
  panelX: number,
  panelY: number,
  panelW: number,
  panelH: number,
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

  // ── Prompt text ──
  ctx.fillStyle = PALETTE.text;
  ctx.font = font(800, 24);
  ctx.fillText(item.promptText, panelX + 26, panelY + 44);

  // ── Sound/word display ──
  ctx.fillStyle = PALETTE.textLight;
  if (item.kind === 'soundMatch') {
    ctx.font = font(900, 40);
    ctx.fillText(`Sound: "${item.promptSound}"`, panelX + 26, panelY + 100);
  } else if (item.kind === 'blendWord') {
    const sounds = item.word
      ? [...item.word].map((ch) => {
          // Map to phonetic sound
          const map: Record<string, string> = {
            m: 'mmm', s: 'sss', a: 'aaa', t: 'ttt', p: 'ppp', n: 'nnn', i: 'iii',
            d: 'ddd', g: 'ggg', o: 'ooo', c: 'ccc', b: 'bbb', u: 'uuu',
            e: 'eee', r: 'rrr', h: 'hhh', l: 'lll', f: 'fff', w: 'www',
          };
          return map[ch] ?? ch;
        })
      : [];
    ctx.font = font(900, 36);
    ctx.fillText(sounds.join('  ·  '), panelX + 26, panelY + 95);
    ctx.font = font(700, 20);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Pick the word:', panelX + 26, panelY + 128);
  }

  ctx.restore();
}
