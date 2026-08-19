import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';

// Word sort — simplified as 3-choice: which category does the word belong to?

export const wordSortHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    if (item.categories && item.categories.length > 0) {
      return [...item.categories].sort(() => rand() - 0.5);
    }
    return [item.category!];
  },

  playPrompt(item: Card): void {
    safeSpeak(`Where does the word ${item.word} belong?`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.category;
  },

  getCorrectAnswer(item: Card): string {
    return item.category!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('Which group does this word belong to?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 52);
    ctx.fillText(item.word!, x + 26, y + 110);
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
