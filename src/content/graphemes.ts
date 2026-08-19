import type { WordPattern } from '../types.js';

// Priority-ordered grapheme→phoneme mappings (multi-char first, then single)
const GRAPHEME_MAP: [string, string][] = [
  // Vowel teams (check before single vowels)
  ['igh', 'ī'],
  ['eigh', 'ā'],
  ['ai', 'ā'], ['ay', 'ā'],
  ['ee', 'ē'], ['ea', 'ē'],
  ['oa', 'ō'], ['ow', 'ō'],
  ['oo', 'oo'],
  ['ou', 'ou'], ['ow_v', 'ou'], // ow as in cow — handled contextually
  ['oi', 'oi'], ['oy', 'oi'],
  // R-controlled vowels (check before single vowels)
  ['ar', 'ar'], ['or', 'or'],
  ['er', 'er'], ['ir', 'er'], ['ur', 'er'],
  // Digraphs
  ['sh', 'sh'], ['ch', 'ch'], ['th', 'th'], ['wh', 'wh'],
  ['ck', 'k'], ['ph', 'f'], ['ng', 'ng'], ['nk', 'nk'],
  // Single consonants
  ['b', 'b'], ['c', 'k'], ['d', 'd'], ['f', 'f'], ['g', 'g'],
  ['h', 'h'], ['j', 'j'], ['k', 'k'], ['l', 'l'], ['m', 'm'],
  ['n', 'n'], ['p', 'p'], ['qu', 'kw'], ['r', 'r'], ['s', 's'],
  ['t', 't'], ['v', 'v'], ['w', 'w'], ['x', 'ks'], ['y', 'y'], ['z', 'z'],
  // Single vowels (short by default — long handled by CVCe / vowel team context)
  ['a', 'a'], ['e', 'e'], ['i', 'i'], ['o', 'o'], ['u', 'u'],
];

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const VOWEL_PHONEMES = new Set([
  'a', 'e', 'i', 'o', 'u',
  'ā', 'ē', 'ī', 'ō', 'ū',
  'ar', 'or', 'er',
  'oo', 'ou', 'oi',
]);

// Detect CVCe pattern: consonant-vowel-consonant-silent_e
function isCVCe(word: string): boolean {
  if (word.length < 4) return false;
  if (word[word.length - 1] !== 'e') return false;
  const beforeE = word[word.length - 2];
  const vowelBefore = word[word.length - 3];
  return !VOWELS.has(beforeE) && VOWELS.has(vowelBefore);
}

// Long vowel sound mapping
const LONG_VOWEL: Record<string, string> = {
  a: 'ā', e: 'ē', i: 'ī', o: 'ō', u: 'ū',
};

/**
 * Parse a word into phoneme (grapheme unit) array.
 * Greedy left-to-right matching with CVCe awareness.
 */
export function wordToPhonemes(word: string): string[] {
  const w = word.toLowerCase();
  const silentE = isCVCe(w);
  const phonemes: string[] = [];
  let i = 0;
  const end = silentE ? w.length - 1 : w.length; // skip trailing silent-e

  while (i < end) {
    let matched = false;

    // Try r-controlled vowels before other multi-char matches
    if (i < end - 1 && VOWELS.has(w[i]) && w[i + 1] === 'r') {
      // Check it's truly r-controlled (not followed by another vowel)
      const nextAfterR = i + 2 < w.length ? w[i + 2] : '';
      if (!VOWELS.has(nextAfterR) || i + 2 >= end) {
        const rc = w[i] + 'r';
        const mapping = GRAPHEME_MAP.find(([g]) => g === rc);
        if (mapping) {
          phonemes.push(mapping[0]);
          i += 2;
          matched = true;
        }
      }
    }

    if (!matched) {
      // Try multi-char graphemes (longest first — up to 4 chars)
      for (let len = Math.min(4, end - i); len > 1; len--) {
        const chunk = w.slice(i, i + len);
        const mapping = GRAPHEME_MAP.find(([g]) => g === chunk);
        if (mapping) {
          phonemes.push(mapping[0]);
          i += len;
          matched = true;
          break;
        }
      }
    }

    if (!matched) {
      // Single char
      phonemes.push(w[i]);
      i += 1;
    }
  }

  // For CVCe: mark the vowel before the final consonant as long
  if (silentE && phonemes.length >= 2) {
    // Find the vowel phoneme (should be second-to-last or earlier)
    for (let j = phonemes.length - 2; j >= 0; j--) {
      if (VOWELS.has(phonemes[j]) && LONG_VOWEL[phonemes[j]]) {
        phonemes[j] = LONG_VOWEL[phonemes[j]];
        break;
      }
    }
  }

  return phonemes;
}

/** Map phonemes to TTS-friendly sound strings */
export function wordToSoundsAdvanced(word: string): string[] {
  const phonemes = wordToPhonemes(word);
  const SOUND_MAP: Record<string, string> = {
    // Digraphs
    sh: 'shh', ch: 'chh', th: 'thh', wh: 'whh', ck: 'ck', ng: 'ng', nk: 'nk',
    // Long vowels
    'ā': 'ay', 'ē': 'ee', 'ī': 'eye', 'ō': 'oh', 'ū': 'yoo',
    // R-controlled
    ar: 'ar', or: 'or', er: 'er', ir: 'er', ur: 'er',
    // Vowel teams
    ai: 'ay', ay: 'ay', ee: 'ee', ea: 'ee', oa: 'oh', ow: 'oh',
    oo: 'oo', ou: 'ow', oi: 'oy', oy: 'oy',
    // Short vowels
    a: 'aaa', e: 'eee', i: 'iii', o: 'ooo', u: 'uuu',
    // Consonants
    b: 'bbb', c: 'ccc', d: 'ddd', f: 'fff', g: 'ggg',
    h: 'hhh', j: 'jjj', k: 'kkk', l: 'lll', m: 'mmm',
    n: 'nnn', p: 'ppp', r: 'rrr', s: 'sss', t: 'ttt',
    v: 'vvv', w: 'www', x: 'ks', y: 'yyy', z: 'zzz',
  };
  return phonemes.map((p) => SOUND_MAP[p] ?? p);
}

/** Classify word into a phonetic pattern */
export function classifyPattern(word: string): WordPattern {
  const phonemes = wordToPhonemes(word);
  const syllables = countSyllables(word);

  if (syllables >= 2) return 'multi';
  if (isCVCe(word)) return 'cvce';

  // Check for vowel teams
  const w = word.toLowerCase();
  if (['ar', 'or', 'er', 'ir', 'ur'].some((pattern) => w.includes(pattern))) return 'r-controlled';
  if (['ou', 'oi', 'oy'].some((pattern) => w.includes(pattern))) return 'diphthong';
  const vowelTeams = ['ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'oo', 'ou', 'oi', 'oy'];
  if (vowelTeams.some((vt) => w.includes(vt))) return 'cvvc';

  // Classify by consonant/vowel structure of phonemes
  const cv = phonemes.map((p) => VOWEL_PHONEMES.has(p) ? 'V' : 'C').join('');
  if (cv === 'CVC') return 'cvc';
  if (cv === 'CCVC') return 'ccvc';
  if (cv === 'CVCC') return 'cvcc';
  if (cv === 'CCVCC') return 'ccvcc';
  return 'cvc'; // fallback
}

/** Compute onset (everything before first vowel) and rime (vowel + rest) */
export function computeOnsetRime(word: string, phonemes: string[]): { onset: string; rime: string } {
  const firstVowelIdx = phonemes.findIndex((p) => VOWEL_PHONEMES.has(p));
  if (firstVowelIdx <= 0) {
    return { onset: phonemes[0] ?? '', rime: word.slice(phonemes[0]?.length ?? 1) };
  }
  const onsetPhonemes = phonemes.slice(0, firstVowelIdx);
  const onset = onsetPhonemes.join('');
  const rime = word.toLowerCase().slice(onset.length);
  return { onset, rime };
}

/** Count syllables by counting vowel nuclei (vowel teams = 1) */
export function countSyllables(word: string): number {
  const w = word.toLowerCase();
  // Silent-e doesn't count as a syllable
  const effective = isCVCe(w) ? w.slice(0, -1) : w;

  // Remove vowel teams (count as one nucleus)
  let cleaned = effective;
  const teams = ['eigh', 'igh', 'ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'oo', 'ou', 'oi', 'oy'];
  for (const t of teams) {
    cleaned = cleaned.replace(new RegExp(t, 'g'), 'V'); // replace team with single vowel marker
  }

  // Count remaining vowel nuclei
  let count = 0;
  let prevVowel = false;
  for (const ch of cleaned) {
    const isV = VOWELS.has(ch) || ch === 'V';
    if (isV && !prevVowel) count++;
    prevVowel = isV;
  }

  return Math.max(1, count);
}

/** Check if a phoneme is a vowel sound */
export function isVowelPhoneme(phoneme: string): boolean {
  return VOWEL_PHONEMES.has(phoneme);
}
