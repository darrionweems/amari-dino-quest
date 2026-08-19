import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { SIGHT_WORDS } from '../content/sight-words.js';

export const sightWordHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    const correct = item.word!;
    const opts = new Set<string>([correct]);
    // Pick distractors from other sight words
    const others = SIGHT_WORDS.filter((w) => w.word !== correct);
    while (opts.size < Math.min(3, others.length + 1)) {
      const pick = others[Math.floor(rand() * others.length)];
      opts.add(pick.word);
    }
    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`Find the word: ${item.word}`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.word;
  },

  getCorrectAnswer(item: Card): string {
    return item.word!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, _item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('Listen, then find the word:', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    ctx.fillText('🔊  Hear it again any time', x + 26, y + 110);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(900, 44);
    ctx.fillText(option, x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
