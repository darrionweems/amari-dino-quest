import type { Card, MissionDef } from '../types.js';
import { getLettersBySet } from '../content/letters.js';
import { getWordsBySet } from '../content/words.js';

export function buildDeckForMission(mission: MissionDef): Card[] {
  const deck: Card[] = [];
  const letters = getLettersBySet(mission.letterSet);
  const words = getWordsBySet(mission.wordSet);

  for (const { letter, sound } of letters) {
    deck.push({
      id: `sound_${letter}`,
      kind: 'soundMatch',
      promptText: 'Find the letter for the sound',
      promptSound: sound,
      answer: letter,
      box: 0,
      nextDueMs: 0,
      seen: 0,
      correct: 0,
    });
  }

  for (const w of words) {
    deck.push({
      id: `word_${w.word}`,
      kind: 'blendWord',
      promptText: 'Blend the sounds, then read the word',
      word: w.word,
      emoji: w.emoji,
      box: 0,
      nextDueMs: 0,
      seen: 0,
      correct: 0,
    });
  }

  return deck;
}

export function pickNextItem(deck: Card[], tNow: number, rand: () => number): Card {
  const due = deck.filter((d) => d.nextDueMs <= tNow);
  const pool = due.length
    ? due
    : [...deck].sort((a, b) => a.nextDueMs - b.nextDueMs).slice(0, 5);
  pool.sort((a, b) => a.box - b.box || a.nextDueMs - b.nextDueMs);
  const top = pool.slice(0, 3);
  return top[Math.floor(rand() * top.length)];
}
