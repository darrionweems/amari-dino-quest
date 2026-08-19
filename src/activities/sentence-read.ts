import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef, WordRect } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { drawInteractiveText } from '../render/interactive-text.js';

let _wordRects: WordRect[] = [];
let _hoveredWord: string | null = null;
export function setSentenceInteractiveState(wordRects: WordRect[], hoveredWord: string | null): void {
  _wordRects = wordRects;
  _hoveredWord = hoveredWord;
}

export const sentenceReadHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    // Options come pre-built on the card (answer + distractors stored at deck build time)
    // For safety, return at least the correct answer
    if (item.categories && item.categories.length >= 3) {
      return [...item.categories].sort(() => rand() - 0.5);
    }
    return [item.answer!];
  },

  playPrompt(item: Card): void {
    if (item.sentence) {
      safeSpeak(item.sentence);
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
    ctx.fillText('Read the sentence:', x + 26, y + 36);

    // Draw sentence with interactive text (large, readable)
    const fontStr = font(800, 30);
    const ly = drawInteractiveText(ctx, item.sentence ?? '', x + 26, y + 80, w - 52, fontStr, 38, _wordRects, _hoveredWord);

    ctx.font = font(600, 18);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('What does it mean?', x + 26, ly + 34);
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
