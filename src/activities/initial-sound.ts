import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { getLettersBySet } from '../content/letters.js';

export const initialSoundHandler: ActivityHandler = {
  makeOptions(item: Card, mission: MissionDef, rand: () => number): string[] {
    // Gather onsets from letterSet + other words in the mission for diverse distractors
    const letters = getLettersBySet(mission.letterSet).map((l) => l.letter);
    const allOnsets = [...new Set(letters)].filter((l) => l !== item.answer);
    const opts = new Set<string>([item.answer!]);
    while (opts.size < Math.min(3, allOnsets.length + 1)) {
      const onset = allOnsets[Math.floor(rand() * allOnsets.length)];
      if (onset) opts.add(onset);
    }
    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`What sound does ${item.word} start with?`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.answer;
  },

  getCorrectAnswer(item: Card): string {
    return item.answer!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('What sound does this word start with?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    const emoji = item.emoji ?? '';
    ctx.fillText(`${emoji}  ${item.word}`, x + 26, y + 105);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(900, 64);
    ctx.fillText(option, x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
