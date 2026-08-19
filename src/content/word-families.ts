export interface WordFamily {
  rime: string;
  onsets: string[];
}

export const WORD_FAMILIES: WordFamily[] = [
  // CVC families (Phases 1-2)
  { rime: 'at', onsets: ['m', 's', 'b', 'c', 'h', 'p', 'r', 'f', 'ch', 'fl'] },
  { rime: 'an', onsets: ['p', 'm', 'c', 'f', 'r', 't', 'v', 'b', 'th'] },
  { rime: 'ap', onsets: ['t', 'm', 'n', 'c', 'g', 'l', 'r', 's', 'sn', 'cl', 'tr'] },
  { rime: 'in', onsets: ['p', 't', 'f', 'w', 'b', 'd', 's', 'th', 'sh', 'ch', 'sp', 'gr'] },
  { rime: 'it', onsets: ['s', 'p', 'f', 'b', 'h', 'k', 'l', 'w'] },
  { rime: 'ip', onsets: ['s', 't', 'd', 'h', 'l', 'r', 'z', 'sh', 'ch', 'wh', 'sk', 'sl', 'tr', 'dr', 'cl', 'fl'] },
  { rime: 'ig', onsets: ['d', 'f', 'b', 'p', 'w', 'j', 'r'] },
  { rime: 'og', onsets: ['d', 'f', 'h', 'l', 'j', 'b', 'fr'] },
  { rime: 'ot', onsets: ['d', 'g', 'h', 'l', 'n', 'p', 'c', 'sp'] },
  { rime: 'op', onsets: ['m', 'h', 'p', 't', 'c', 'sh', 'ch', 'st', 'dr', 'cr'] },
  { rime: 'ug', onsets: ['b', 'h', 'r', 'm', 'd', 'j', 't', 'sl'] },
  { rime: 'ut', onsets: ['c', 'g', 'b', 'h', 'n', 'r', 'sh'] },
  { rime: 'ub', onsets: ['c', 'h', 'p', 'r', 's', 't', 'cl'] },
  { rime: 'ed', onsets: ['b', 'r', 'f', 'l', 'w', 'sh', 'sl'] },
  { rime: 'en', onsets: ['h', 'm', 'p', 't', 'd', 'th', 'wh'] },
  { rime: 'eg', onsets: ['b', 'p', 'l'] },
  // Digraph/blend families (Phase 3)
  { rime: 'ish', onsets: ['f', 'd', 'w'] },
  { rime: 'ush', onsets: ['r', 'b', 'p'] },
  { rime: 'ath', onsets: ['b', 'p', 'm'] },
  { rime: 'uck', onsets: ['d', 'l', 'tr', 'st'] },
  { rime: 'ock', onsets: ['r', 's', 'l', 'cl', 'bl'] },
  { rime: 'ick', onsets: ['k', 'p', 's', 'th', 'st', 'tr'] },
  { rime: 'ack', onsets: ['b', 'p', 'bl', 'cr', 'sn', 'tr'] },
  { rime: 'est', onsets: ['b', 'n', 'r', 't', 'w', 'ch'] },
  { rime: 'ump', onsets: ['j', 'b', 'd', 'p'] },
  { rime: 'amp', onsets: ['l', 'c', 'd', 'st', 'cl'] },
  // CVCe families (Phase 4)
  { rime: 'ake', onsets: ['c', 'm', 'l', 'b', 't', 'sh'] },
  { rime: 'ame', onsets: ['n', 'c', 'g', 's', 'fl'] },
  { rime: 'ine', onsets: ['l', 'm', 'f', 'n', 'p', 'sh'] },
  { rime: 'ide', onsets: ['r', 'h', 's', 'w', 'sl'] },
  { rime: 'ope', onsets: ['h', 'r'] },
  { rime: 'one', onsets: ['b', 'c', 'st', 'ph'] },
  { rime: 'ose', onsets: ['n', 'r', 'cl', 'th'] },
];

export function getWordFamily(rime: string): WordFamily | undefined {
  return WORD_FAMILIES.find((f) => f.rime === rime);
}
