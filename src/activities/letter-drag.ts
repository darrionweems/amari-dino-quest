import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { wordToPhonemes } from '../content/graphemes.js';

// Letter ordering activity — presented as 3-choice for now
// Child picks the correct spelling from scrambled options

export const letterDragHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    const word = item.word!;
    const opts = new Set<string>([word]);

    // Generate misspellings by swapping grapheme units (not single chars)
    const graphemes = item.phonemes ?? wordToPhonemes(word);
    while (opts.size < 3) {
      const scrambled = [...graphemes];
      const i = Math.floor(rand() * scrambled.length);
      const j = Math.floor(rand() * scrambled.length);
      if (i !== j) {
        [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
        const attempt = scrambled.join('');
        if (attempt !== word) opts.add(attempt);
      }
    }

    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`Spell the word ${item.word}`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.word;
  },

  getCorrectAnswer(item: Card): string {
    return item.word!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('Which spelling is correct?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    const emoji = item.emoji ?? '';
    ctx.fillText(emoji, x + 26, y + 105);

    ctx.font = font(600, 18);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Pick the right order of letters', x + 26, y + 128);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Show letters spaced out
    const spacing = Math.min(40, (w - 20) / option.length);
    const startX = x + w / 2 - ((option.length - 1) * spacing) / 2;

    ctx.font = font(900, 44);
    for (let i = 0; i < option.length; i++) {
      ctx.fillText(option[i], startX + i * spacing, y + h / 2);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
