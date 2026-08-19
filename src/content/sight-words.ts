export interface SightWordDef {
  word: string;
  level: number; // 1=easiest, 3=hardest
}

export const SIGHT_WORDS: SightWordDef[] = [
  // Level 1: Most common
  { word: 'the', level: 1 },
  { word: 'a', level: 1 },
  { word: 'is', level: 1 },
  { word: 'it', level: 1 },
  { word: 'in', level: 1 },
  { word: 'I', level: 1 },
  { word: 'to', level: 1 },
  { word: 'and', level: 1 },
  { word: 'he', level: 1 },
  { word: 'she', level: 1 },
  { word: 'we', level: 1 },
  { word: 'my', level: 1 },
  // Level 2: Common irregulars
  { word: 'was', level: 2 },
  { word: 'said', level: 2 },
  { word: 'have', level: 2 },
  { word: 'are', level: 2 },
  { word: 'you', level: 2 },
  { word: 'they', level: 2 },
  { word: 'of', level: 2 },
  { word: 'one', level: 2 },
  { word: 'his', level: 2 },
  { word: 'her', level: 2 },
  { word: 'can', level: 2 },
  { word: 'has', level: 2 },
  // Level 3: Trickier
  { word: 'come', level: 3 },
  { word: 'some', level: 3 },
  { word: 'were', level: 3 },
  { word: 'there', level: 3 },
  { word: 'what', level: 3 },
  { word: 'does', level: 3 },
  { word: 'who', level: 3 },
  { word: 'could', level: 3 },
  { word: 'would', level: 3 },
  { word: 'only', level: 3 },
  { word: 'into', level: 3 },
  { word: 'from', level: 3 },
  { word: 'been', level: 3 },
  { word: 'then', level: 3 },
  { word: 'them', level: 3 },
  // Level 4: First-grade sight words
  { word: 'because', level: 4 },
  { word: 'friend', level: 4 },
  { word: 'before', level: 4 },
  { word: 'again', level: 4 },
  { word: 'many', level: 4 },
  { word: 'know', level: 4 },
  { word: 'very', level: 4 },
  { word: 'after', level: 4 },
  { word: 'other', level: 4 },
  { word: 'little', level: 4 },
  { word: 'people', level: 4 },
  { word: 'through', level: 4 },
  { word: 'every', level: 4 },
  { word: 'always', level: 4 },
  { word: 'around', level: 4 },
  { word: 'should', level: 4 },
  { word: 'something', level: 4 },
  { word: 'everything', level: 4 },
  { word: 'different', level: 4 },
  { word: 'another', level: 4 },
  { word: 'between', level: 4 },
];

export function getSightWordsByLevel(maxLevel: number): SightWordDef[] {
  return SIGHT_WORDS.filter((w) => w.level <= maxLevel);
}
