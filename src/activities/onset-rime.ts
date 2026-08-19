import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { getLettersBySet } from '../content/letters.js';
import { getWordsBySet } from '../content/words.js';

export const onsetRimeHandler: ActivityHandler = {
  makeOptions(item: Card, mission: MissionDef, rand: () => number): string[] {
    const correct = item.onset!;
    // Gather candidate onsets from both letterSet and other word onsets in the mission
    const letterOnsets = getLettersBySet(mission.letterSet).map((l) => l.letter);
    const wordOnsets = getWordsBySet(mission.wordSet).map((w) => w.onset);
    const allOnsets = [...new Set([...letterOnsets, ...wordOnsets])].filter((o) => o !== correct);
    const opts = new Set<string>([correct]);
    while (opts.size < Math.min(3, allOnsets.length + 1)) {
      const onset = allOnsets[Math.floor(rand() * allOnsets.length)];
      if (onset) opts.add(onset);
    }
    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`What goes before ${item.rime} to make ${item.word}?`);
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.onset;
  },

  getCorrectAnswer(item: Card): string {
    return item.onset!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText('Which letter completes the word?', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    ctx.fillText(`___  +  ${item.rime}  =  ?`, x + 26, y + 105);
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
