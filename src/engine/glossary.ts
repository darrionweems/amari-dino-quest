import type { GameState } from '../types.js';
import { ALL_WORDS } from '../content/words.js';

export function addWordToGlossary(state: GameState, word: string): void {
  state.glossaryWords.add(word);
}

export function getGlossaryEntries(state: GameState): { word: string; emoji: string }[] {
  return [...state.glossaryWords]
    .map((w) => {
      const def = ALL_WORDS.find((d) => d.word === w);
      return def ? { word: def.word, emoji: def.emoji } : { word: w, emoji: '📖' };
    })
    .sort((a, b) => a.word.localeCompare(b.word));
}
