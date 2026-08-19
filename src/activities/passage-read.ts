import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef, WordRect } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { drawInteractiveText } from '../render/interactive-text.js';

// Shared word rects reference — set by play screen before rendering
let _wordRects: WordRect[] = [];
let _hoveredWord: string | null = null;
export function setPassageInteractiveState(wordRects: WordRect[], hoveredWord: string | null): void {
  _wordRects = wordRects;
  _hoveredWord = hoveredWord;
}

export const passageReadHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    if (item.categories && item.categories.length >= 3) {
      return [...item.categories].sort(() => rand() - 0.5);
    }
    return [item.answer!];
  },

  playPrompt(item: Card): void {
    if (item.question) {
      safeSpeak(item.question);
    }
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.answer;
  },

  getCorrectAnswer(item: Card): string {
    return item.answer!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number, w: number): void {
    const passage = item.sentence ?? '';
    const fontStr = font(700, 22);
    const ly = drawInteractiveText(ctx, passage, x + 20, y + 34, w - 40, fontStr, 30, _wordRects, _hoveredWord);

    // Draw question
    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(800, 22);
    ctx.fillText(item.question ?? '', x + 20, ly + 38);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(600, 14);

    // Word wrap within button
    const words = option.split(' ');
    let line = '';
    let ly = y + h / 2 - 8;
    for (const word of words) {
      const test = line + (line ? ' ' : '') + word;
      if (ctx.measureText(test).width > w - 16 && line) {
        ctx.fillText(line, x + w / 2, ly);
        ly += 18;
        line = word;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x + w / 2, ly);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
