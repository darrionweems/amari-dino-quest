import type { LetterDef } from '../types.js';

export const ALL_LETTERS: LetterDef[] = [
  // Digraphs (checked before single letters)
  { letter: 'sh', sound: 'shh', phoneme: '/ʃ/' },
  { letter: 'ch', sound: 'chh', phoneme: '/tʃ/' },
  { letter: 'th', sound: 'thh', phoneme: '/θ/' },
  { letter: 'wh', sound: 'whh', phoneme: '/w/' },
  { letter: 'ck', sound: 'ck', phoneme: '/k/' },
  // Single consonants
  { letter: 'm', sound: 'mmm', phoneme: '/m/' },
  { letter: 's', sound: 'sss', phoneme: '/s/' },
  { letter: 'a', sound: 'aaa', phoneme: '/æ/' },
  { letter: 't', sound: 'ttt', phoneme: '/t/' },
  { letter: 'p', sound: 'ppp', phoneme: '/p/' },
  { letter: 'n', sound: 'nnn', phoneme: '/n/' },
  { letter: 'i', sound: 'iii', phoneme: '/ɪ/' },
  { letter: 'd', sound: 'ddd', phoneme: '/d/' },
  { letter: 'g', sound: 'ggg', phoneme: '/ɡ/' },
  { letter: 'o', sound: 'ooo', phoneme: '/ɒ/' },
  { letter: 'c', sound: 'ccc', phoneme: '/k/' },
  { letter: 'b', sound: 'bbb', phoneme: '/b/' },
  { letter: 'u', sound: 'uuu', phoneme: '/ʌ/' },
  { letter: 'e', sound: 'eee', phoneme: '/ɛ/' },
  { letter: 'r', sound: 'rrr', phoneme: '/r/' },
  { letter: 'h', sound: 'hhh', phoneme: '/h/' },
  { letter: 'l', sound: 'lll', phoneme: '/l/' },
  { letter: 'f', sound: 'fff', phoneme: '/f/' },
  { letter: 'w', sound: 'www', phoneme: '/w/' },
  { letter: 'k', sound: 'kkk', phoneme: '/k/' },
  { letter: 'j', sound: 'jjj', phoneme: '/dʒ/' },
  { letter: 'v', sound: 'vvv', phoneme: '/v/' },
  { letter: 'y', sound: 'yyy', phoneme: '/j/' },
  { letter: 'z', sound: 'zzz', phoneme: '/z/' },
];

export function getLetterDef(letter: string): LetterDef | undefined {
  // Check multi-char entries first (digraphs), then single
  if (letter.length > 1) {
    return ALL_LETTERS.find((l) => l.letter === letter);
  }
  return ALL_LETTERS.find((l) => l.letter === letter);
}

export function getLettersBySet(letters: string[]): LetterDef[] {
  return letters.map((l) => getLetterDef(l)).filter((d): d is LetterDef => d !== undefined);
}
