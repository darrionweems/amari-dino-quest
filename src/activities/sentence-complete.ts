import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';

export const sentenceCompleteHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    if (item.categories && item.categories.length >= 3) {
      return [...item.categories].sort(() => rand() - 0.5);
    }
    return [item.answer!];
  },

  playPrompt(item: Card): void {
    if (item.sentence) {
      // Speak the sentence with "blank" replacing the ___
      const spoken = item.sentence.replace('___', 'blank');
      safeSpeak(spoken);
    }
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.answer;
  },

  getCorrectAnswer(item: Card): string {
    return item.answer!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number, w: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 22);
    ctx.fillText('Fill in the blank:', x + 26, y + 36);

    // Draw sentence with ___ highlighted
    const sentence = item.sentence ?? '';
    const parts = sentence.split('___');
    const sentFont = font(800, 28);
    ctx.font = sentFont;

    const startX = x + 26;
    const maxW = w - 52;
    let cx = startX;
    let cy = y + 80;
    const lineH = 36;

    for (let i = 0; i < parts.length; i++) {
      // Draw text part
      const words = parts[i].split(' ').filter(Boolean);
      for (const word of words) {
        const ww = ctx.measureText(word + ' ').width;
        if (cx + ww > startX + maxW && cx > startX) {
          cx = startX;
          cy += lineH;
        }
        ctx.fillStyle = PALETTE.text;
        ctx.fillText(word + ' ', cx, cy);
        cx += ww;
      }

      // Draw blank placeholder (except after last part)
      if (i < parts.length - 1) {
        const blankW = 80;
        if (cx + blankW > startX + maxW && cx > startX) {
          cx = startX;
          cy += lineH;
        }
        // Draw underline box
        ctx.fillStyle = PALETTE.gold;
        ctx.fillRect(cx, cy + 4, blankW, 4);
        ctx.fillStyle = PALETTE.text;
        ctx.font = font(800, 28);
        ctx.fillText('?', cx + blankW / 2 - 6, cy);
        cx += blankW + 8;
      }
    }

    ctx.font = font(600, 18);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Pick the missing word:', x + 26, cy + 46);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(700, 18);
    ctx.fillText(option, x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
