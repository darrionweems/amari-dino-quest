import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { safeSpeak } from '../audio.js';
import { RHYME_FAMILIES, findRhymeFamilyForWord } from '../content/rhymes.js';

export const rhymeMatchHandler: ActivityHandler = {
  makeOptions(item: Card, _mission: MissionDef, rand: () => number): string[] {
    const family = findRhymeFamilyForWord(item.targetWord!);
    if (!family) return [item.answer!];

    // One correct rhyming word + two non-rhyming words
    const correct = item.answer!;
    const opts = new Set<string>([correct]);

    // Get non-rhyming distractors from other families
    const otherFamilies = RHYME_FAMILIES.filter((f) => f.rime !== family.rime);
    while (opts.size < 3 && otherFamilies.length > 0) {
      const fam = otherFamilies[Math.floor(rand() * otherFamilies.length)];
      const word = fam.words[Math.floor(rand() * fam.words.length)];
      if (word !== correct) opts.add(word);
    }

    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    safeSpeak(`Which word rhymes with ${item.targetWord}?`);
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
    ctx.fillText('Which word rhymes with...', x + 26, y + 44);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = font(900, 48);
    ctx.fillText(item.targetWord!, x + 26, y + 105);
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(900, 40);
    ctx.fillText(option, x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
