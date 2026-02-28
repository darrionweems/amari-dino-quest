import type { LetterDef } from '../types.js';

export const ALL_LETTERS: LetterDef[] = [
  // Act 1: Hatchling Camp
  { letter: 'm', sound: 'mmm', phoneme: '/m/' },
  { letter: 's', sound: 'sss', phoneme: '/s/' },
  { letter: 'a', sound: 'aaa', phoneme: '/æ/' },
  { letter: 't', sound: 'ttt', phoneme: '/t/' },
  { letter: 'p', sound: 'ppp', phoneme: '/p/' },
  { letter: 'n', sound: 'nnn', phoneme: '/n/' },
  { letter: 'i', sound: 'iii', phoneme: '/ɪ/' },
  // Act 2: Valley Expedition
  { letter: 'd', sound: 'ddd', phoneme: '/d/' },
  { letter: 'g', sound: 'ggg', phoneme: '/ɡ/' },
  { letter: 'o', sound: 'ooo', phoneme: '/ɒ/' },
  // Act 3: Jungle Ruins
  { letter: 'c', sound: 'ccc', phoneme: '/k/' },
  { letter: 'b', sound: 'bbb', phoneme: '/b/' },
  { letter: 'u', sound: 'uuu', phoneme: '/ʌ/' },
  // Act 4: Volcano Ridge
  { letter: 'e', sound: 'eee', phoneme: '/ɛ/' },
  { letter: 'r', sound: 'rrr', phoneme: '/r/' },
  { letter: 'h', sound: 'hhh', phoneme: '/h/' },
  // Act 5: Eclipse Nest
  { letter: 'l', sound: 'lll', phoneme: '/l/' },
  { letter: 'f', sound: 'fff', phoneme: '/f/' },
  { letter: 'w', sound: 'www', phoneme: '/w/' },
];

export function getLetterDef(letter: string): LetterDef | undefined {
  return ALL_LETTERS.find((l) => l.letter === letter);
}

export function getLettersBySet(letters: string[]): LetterDef[] {
  return letters.map((l) => getLetterDef(l)).filter((d): d is LetterDef => d !== undefined);
}
