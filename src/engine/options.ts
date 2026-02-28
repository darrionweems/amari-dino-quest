import type { Card, MissionDef } from '../types.js';
import { getLettersBySet } from '../content/letters.js';
import { getWordsBySet } from '../content/words.js';

export function makeOptionsForItem(
  item: Card,
  mission: MissionDef,
  rand: () => number,
): string[] {
  if (item.kind === 'soundMatch') {
    const letters = getLettersBySet(mission.letterSet).map((l) => l.letter);
    const opts = new Set<string>([item.answer!]);
    while (opts.size < Math.min(3, letters.length)) {
      opts.add(letters[Math.floor(rand() * letters.length)]);
    }
    return [...opts].sort(() => rand() - 0.5);
  }

  if (item.kind === 'blendWord') {
    const words = getWordsBySet(mission.wordSet).map((w) => w.word);
    const opts = new Set<string>([item.word!]);
    while (opts.size < Math.min(3, words.length)) {
      opts.add(words[Math.floor(rand() * words.length)]);
    }
    return [...opts].sort(() => rand() - 0.5);
  }

  return [];
}
