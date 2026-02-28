import type { WordDef } from '../types.js';
import { getLetterDef } from './letters.js';

export const ALL_WORDS: WordDef[] = [
  // Act 1: Hatchling Camp
  { word: 'mat', emoji: '🧺', sounds: [] },
  { word: 'sat', emoji: '🪑', sounds: [] },
  { word: 'tap', emoji: '🚰', sounds: [] },
  { word: 'map', emoji: '🗺️', sounds: [] },
  { word: 'pan', emoji: '🍳', sounds: [] },
  { word: 'pin', emoji: '📌', sounds: [] },
  { word: 'nap', emoji: '😴', sounds: [] },
  { word: 'sit', emoji: '🪑', sounds: [] },
  { word: 'tin', emoji: '🥫', sounds: [] },
  { word: 'tip', emoji: '👆', sounds: [] },
  { word: 'sip', emoji: '🥤', sounds: [] },
  { word: 'pit', emoji: '🕳️', sounds: [] },
  // Act 2: Valley Expedition
  { word: 'dog', emoji: '🐕', sounds: [] },
  { word: 'got', emoji: '🎁', sounds: [] },
  { word: 'god', emoji: '✨', sounds: [] },
  { word: 'dot', emoji: '⚫', sounds: [] },
  { word: 'dig', emoji: '⛏️', sounds: [] },
  { word: 'pod', emoji: '🫛', sounds: [] },
  { word: 'nod', emoji: '😊', sounds: [] },
  { word: 'gap', emoji: '🪨', sounds: [] },
  // Act 3: Jungle Ruins
  { word: 'cod', emoji: '🐟', sounds: [] },
  { word: 'cot', emoji: '🛏️', sounds: [] },
  { word: 'cob', emoji: '🌽', sounds: [] },
  { word: 'cub', emoji: '🐻', sounds: [] },
  { word: 'cup', emoji: '☕', sounds: [] },
  { word: 'bug', emoji: '🐛', sounds: [] },
  { word: 'bus', emoji: '🚌', sounds: [] },
  { word: 'but', emoji: '👉', sounds: [] },
  { word: 'bud', emoji: '🌱', sounds: [] },
  { word: 'cut', emoji: '✂️', sounds: [] },
  { word: 'gut', emoji: '💪', sounds: [] },
  // Act 4: Volcano Ridge
  { word: 'red', emoji: '🔴', sounds: [] },
  { word: 'bed', emoji: '🛏️', sounds: [] },
  { word: 'hen', emoji: '🐔', sounds: [] },
  { word: 'bet', emoji: '🎲', sounds: [] },
  { word: 'her', emoji: '👩', sounds: [] },
  { word: 'rib', emoji: '🍖', sounds: [] },
  { word: 'rob', emoji: '🦹', sounds: [] },
  { word: 'hug', emoji: '🤗', sounds: [] },
  { word: 'rug', emoji: '🟫', sounds: [] },
  { word: 'beg', emoji: '🙏', sounds: [] },
  { word: 'peg', emoji: '📍', sounds: [] },
  // Act 5: Eclipse Nest
  { word: 'leg', emoji: '🦵', sounds: [] },
  { word: 'let', emoji: '✅', sounds: [] },
  { word: 'fed', emoji: '🍽️', sounds: [] },
  { word: 'fig', emoji: '🫒', sounds: [] },
  { word: 'fit', emoji: '💪', sounds: [] },
  { word: 'fan', emoji: '🌀', sounds: [] },
  { word: 'fin', emoji: '🦈', sounds: [] },
  { word: 'fun', emoji: '🎉', sounds: [] },
  { word: 'wet', emoji: '💧', sounds: [] },
  { word: 'win', emoji: '🏆', sounds: [] },
  { word: 'wig', emoji: '💇', sounds: [] },
  { word: 'web', emoji: '🕸️', sounds: [] },
];

// Fill in sounds from letter definitions
for (const w of ALL_WORDS) {
  w.sounds = [...w.word].map((ch) => getLetterDef(ch)?.sound ?? ch);
}

export function getWordDef(word: string): WordDef | undefined {
  return ALL_WORDS.find((w) => w.word === word);
}

export function getWordsBySet(words: string[]): WordDef[] {
  return words.map((w) => getWordDef(w)).filter((d): d is WordDef => d !== undefined);
}
