import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';

// Vocabulary tap — child picks the correct definition for a word

export const vocabularyTapHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    if (item.categories && item.categories.length >= 3) {
      return [...item.categories].sort(() => rand() - 0.5);
    }
    return [item.definition!];
  },

  playPrompt(item: Card): void {
    safeSpeak(`What does the word ${item.word} mean?`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.definition;
  },

  getCorrectAnswer(item: Card): string {
    return item.definition!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('What does this word mean?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 52);
    ctx.fillText(item.word!, x + 26, y + 110);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(600, 13);

    // Word wrap
    const words = option.split(' ');
    let line = '';
    let ly = y + h / 2 - 8;
    for (const word of words) {
      const test = line + (line ? ' ' : '') + word;
      if (ctx.measureText(test).width > w - 14 && line) {
        ctx.fillText(line, x + w / 2, ly);
        ly += 17;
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
