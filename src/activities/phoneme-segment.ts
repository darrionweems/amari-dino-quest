import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';

export const phonemeSegmentHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    const correct = String(item.phonemeCount!);
    const opts = new Set<string>([correct]);
    // Dynamic range based on actual phoneme count
    const pc = item.phonemeCount!;
    const choices = [
      ...new Set([
        String(Math.max(2, pc - 1)),
        String(pc),
        String(Math.min(6, pc + 1)),
      ]),
    ];
    while (opts.size < 3) {
      const c = choices[Math.floor(rand() * choices.length)];
      opts.add(c);
    }
    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`How many sounds in the word ${item.word}?`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === String(item.phonemeCount);
  },

  getCorrectAnswer(item: Card): string {
    return String(item.phonemeCount!);
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('How many sounds in this word?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    const emoji = item.emoji ?? '';
    ctx.fillText(`${emoji}  ${item.word}`, x + 26, y + 105);

    ctx.font = font(600, 16);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Listen: stretch out each sound!', x + 26, y + 128);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, _h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Show sound dots
    const count = parseInt(option);
    ctx.font = font(700, 20);
    ctx.fillText('\u25cf '.repeat(count).trim(), x + w / 2, y + 38);

    ctx.font = font(900, 40);
    ctx.fillText(option, x + w / 2, y + 82);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
