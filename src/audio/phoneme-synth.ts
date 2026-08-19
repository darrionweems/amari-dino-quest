// ── Phoneme TTS Respelling ──
// Maps phoneme sound strings to TTS-friendly pronunciations.
// Replaces oscillator synth — browsers speak these respellings naturally.

// TODO: TTS phoneme diction still needs tuning on these sounds:
// - 'ooo' / 'o' → 'aw' can sound too rounded on some voices (try 'ah' or 'ŏ')
// - 'thh' → 'thhh' doesn't distinguish voiced (this) vs unvoiced (thin)
// - 'rrr' → 'rrr' is too drawn out on some engines (try 'ruh' or 'er')
// - 'lll' → 'lll' can sound like a hum; consider 'luh'
// - 'ng' → 'nng' sometimes sounds like 'n' + 'g' instead of velar nasal
// - 'whh' → 'whhh' is indistinguishable from 'www'/'wuh' on many TTS engines
// - Stops (bbb, ddd, ggg, ppp, ttt, kkk) add schwa 'uh' — acceptable but not ideal

import { safeSpeak } from '../audio.js';

// Map every sound string (from graphemes.ts SOUND_MAP + letters.ts LetterDef.sound)
// to a TTS-friendly respelling that browsers pronounce correctly
const TTS_RESPELLING: Record<string, string> = {
  // Short vowels
  aaa: 'ah',    eee: 'eh',    iii: 'ih',    ooo: 'aw',    uuu: 'uh',
  a: 'ah',      e: 'eh',      i: 'ih',      o: 'aw',      u: 'uh',

  // Long vowels / diphthongs
  ay: 'ayy',    ee: 'eee',    eye: 'eye',   oh: 'ohh',    yoo: 'you',

  // R-controlled
  ar: 'are',    or: 'ore',    er: 'err',

  // Vowel teams
  oo: 'ooh',    ow: 'ow',     oy: 'oy',

  // Nasals
  mmm: 'mmmm',  nnn: 'nnnn',  ng: 'nng',

  // Fricatives
  sss: 'ssss',   zzz: 'zzzz',   fff: 'ffff',   vvv: 'vvvv',
  shh: 'shhhh',  thh: 'thhh',   hhh: 'hhhh',   whh: 'whhh',

  // Stops
  bbb: 'buh',   ddd: 'duh',   ggg: 'guh',
  ppp: 'puh',   ttt: 'tuh',   kkk: 'kuh',   ccc: 'kuh',

  // Liquids & glides
  lll: 'lll',    rrr: 'rrr',    www: 'wuh',    yyy: 'yuh',

  // Affricates
  chh: 'chuh',   jjj: 'juh',

  // Combos
  ck: 'kuh',     nk: 'nk',     ks: 'ks',
};

export function playPhonemeSound(phoneme: string): void {
  const key = phoneme.toLowerCase().trim();
  const respelling = TTS_RESPELLING[key] ?? key;
  safeSpeak(respelling, 0.7, 1.05);
}
