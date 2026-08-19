import type { PhaseId, PlacementResult, Card } from '../types.js';

// Placement test probes — each tests a different skill level
// Administered adaptively: stop early if child fails lower levels

interface PlacementProbe {
  level: number;
  kind: 'soundMatch' | 'blendWord';
  card: Card;
  options: string[];
  targetPhase: PhaseId; // phase this probe gates for
}

const PROBES: PlacementProbe[] = [
  // Level 1: Basic letter-sound (Phase 1)
  {
    level: 1,
    kind: 'soundMatch',
    card: {
      id: 'probe_1', kind: 'soundMatch', promptText: 'Find the letter for the sound',
      promptSound: 'mmm', answer: 'm', box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['m', 's', 'p'],
    targetPhase: 'hatchling-hatchery',
  },
  // Level 2: More letter-sounds (Phase 1)
  {
    level: 2,
    kind: 'soundMatch',
    card: {
      id: 'probe_2', kind: 'soundMatch', promptText: 'Find the letter for the sound',
      promptSound: 'ttt', answer: 't', box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['t', 'n', 'a'],
    targetPhase: 'hatchling-hatchery',
  },
  // Level 3: CVC blending (Phase 2)
  {
    level: 3,
    kind: 'blendWord',
    card: {
      id: 'probe_3', kind: 'blendWord', promptText: 'Blend the sounds, then read the word',
      word: 'sat', emoji: '\ud83e\ude91', phonemes: ['s', 'a', 't'],
      box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['sat', 'mat', 'tap'],
    targetPhase: 'bone-builder-basin',
  },
  // Level 4: CVC with more letters (Phase 2)
  {
    level: 4,
    kind: 'blendWord',
    card: {
      id: 'probe_4', kind: 'blendWord', promptText: 'Blend the sounds, then read the word',
      word: 'dog', emoji: '\ud83d\udc15', phonemes: ['d', 'o', 'g'],
      box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['dog', 'dig', 'dot'],
    targetPhase: 'bone-builder-basin',
  },
  // Level 5: Digraph word (Phase 3)
  {
    level: 5,
    kind: 'blendWord',
    card: {
      id: 'probe_5', kind: 'blendWord', promptText: 'Blend the sounds, then read the word',
      word: 'ship', emoji: '\ud83d\udea2', phonemes: ['sh', 'i', 'p'],
      box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['ship', 'shop', 'chip'],
    targetPhase: 'swamp-of-digraphs',
  },
  // Level 6: CVCe word (Phase 4)
  {
    level: 6,
    kind: 'blendWord',
    card: {
      id: 'probe_6', kind: 'blendWord', promptText: 'Blend the sounds, then read the word',
      word: 'cake', emoji: '\ud83c\udf82', phonemes: ['c', '\u0101', 'k'],
      box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['cake', 'like', 'make'],
    targetPhase: 'volcano-of-long-vowels',
  },
  // Level 7: R-controlled word (Phase 5)
  {
    level: 7,
    kind: 'blendWord',
    card: {
      id: 'probe_7', kind: 'blendWord', promptText: 'Blend the sounds, then read the word',
      word: 'star', emoji: '\u2b50', phonemes: ['s', 't', 'ar'],
      box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['star', 'car', 'farm'],
    targetPhase: 'raptor-story-ridge',
  },
  // Level 8: Multi-syllable word (Phase 6)
  {
    level: 8,
    kind: 'blendWord',
    card: {
      id: 'probe_8', kind: 'blendWord', promptText: 'Blend the sounds, then read the word',
      word: 'kitten', emoji: '\ud83d\udc31', phonemes: ['k', 'i', 't', 't', 'e', 'n'],
      box: 0, nextDueMs: 0, seen: 0, correct: 0,
    },
    options: ['kitten', 'mitten', 'basket'],
    targetPhase: 'dino-discovery-lab',
  },
];

export function getPlacementProbes(): PlacementProbe[] {
  return PROBES;
}

export function evaluatePlacement(answers: boolean[]): PlacementResult {
  // Find highest consecutive correct — that determines starting phase
  let highestPassed = 0;
  for (let i = 0; i < answers.length; i++) {
    if (answers[i]) {
      highestPassed = i + 1;
    } else {
      // Early exit on two consecutive failures
      if (i > 0 && !answers[i - 1]) break;
    }
  }

  // Map level to phase
  let startingPhase: PhaseId;
  if (highestPassed >= 8) startingPhase = 'dino-discovery-lab';
  else if (highestPassed >= 7) startingPhase = 'raptor-story-ridge';
  else if (highestPassed >= 6) startingPhase = 'volcano-of-long-vowels';
  else if (highestPassed >= 5) startingPhase = 'swamp-of-digraphs';
  else if (highestPassed >= 3) startingPhase = 'bone-builder-basin';
  else startingPhase = 'hatchling-hatchery';

  return {
    startingPhase,
    skillScores: {},
    takenAt: Date.now(),
  };
}

export function getProbeCount(): number {
  return PROBES.length;
}
