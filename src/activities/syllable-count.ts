import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';

export const syllableCountHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    const correct = String(item.syllables!);
    const opts = new Set<string>([correct]);
    // Dynamic range: always include correct +/- 1, min 1 max 4
    const syl = item.syllables!;
    const choices = [
      ...new Set([
        String(Math.max(1, syl - 1)),
        String(syl),
        String(Math.min(4, syl + 1)),
      ]),
    ];
    while (opts.size < 3) {
      const c = choices[Math.floor(rand() * choices.length)];
      opts.add(c);
    }
    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`How many parts in the word ${item.word}?`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === String(item.syllables);
  },

  getCorrectAnswer(item: Card): string {
    return String(item.syllables!);
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('How many parts does this word have?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    const emoji = item.emoji ?? '';
    ctx.fillText(`${emoji}  ${item.word}`, x + 26, y + 105);

    ctx.font = font(600, 16);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Clap for each part!', x + 26, y + 128);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, _h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Show egg icons for count
    const count = parseInt(option);
    ctx.font = '32px serif';
    ctx.fillText('\ud83e\udd5a'.repeat(count), x + w / 2, y + 40);

    ctx.font = font(900, 36);
    ctx.fillText(option, x + w / 2, y + 84);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
