import type { Card, PhaseId, PlacementResult, SkillId } from '../types.js';

export interface PlacementProbe {
  level: number;
  band: 'foundations' | 'cvc' | 'digraphs' | 'long-vowels' | 'complex-text';
  skill: SkillId;
  card: Card;
  options: string[];
  targetPhase: PhaseId;
}

function probeCard(
  id: string,
  kind: Card['kind'],
  skill: SkillId,
  fields: Partial<Card>,
): Card {
  return {
    id,
    kind,
    skill,
    promptText: fields.promptText ?? 'Show what you know',
    box: 0,
    nextDueMs: 0,
    seen: 0,
    correct: 0,
    ...fields,
  };
}

const PROBES: PlacementProbe[] = [
  {
    level: 1,
    band: 'foundations',
    skill: 'letter-sound-correspondence',
    card: probeCard('probe_1', 'soundMatch', 'letter-sound-correspondence', {
      promptText: 'Listen, then find the letter', promptSound: 'mmm', answer: 'm',
    }),
    options: ['m', 's', 'p'],
    targetPhase: 'hatchling-hatchery',
  },
  {
    level: 2,
    band: 'foundations',
    skill: 'initial-sound-isolation',
    card: probeCard('probe_2', 'initialSound', 'initial-sound-isolation', {
      promptText: 'Find the first sound', word: 'sun', emoji: '☀️', answer: 's', targetSound: 's',
    }),
    options: ['s', 'm', 't'],
    targetPhase: 'hatchling-hatchery',
  },
  {
    level: 3,
    band: 'cvc',
    skill: 'cvc-blending',
    card: probeCard('probe_3', 'blendWord', 'cvc-blending', {
      promptText: 'Blend the sounds, then read the word', word: 'sat', emoji: '🪑', phonemes: ['s', 'a', 't'],
    }),
    options: ['sat', 'mat', 'tap'],
    targetPhase: 'bone-builder-basin',
  },
  {
    level: 4,
    band: 'cvc',
    skill: 'cvc-encoding',
    card: probeCard('probe_4', 'letterDrag', 'cvc-encoding', {
      promptText: 'Choose the correct spelling', word: 'dog', emoji: '🐕', phonemes: ['d', 'o', 'g'],
    }),
    options: ['dog', 'dgo', 'odg'],
    targetPhase: 'bone-builder-basin',
  },
  {
    level: 5,
    band: 'digraphs',
    skill: 'digraph-decoding',
    card: probeCard('probe_5', 'blendWord', 'digraph-decoding', {
      promptText: 'Blend the sounds, then read the word', word: 'ship', emoji: '🚢', phonemes: ['sh', 'i', 'p'],
    }),
    options: ['ship', 'shop', 'chip'],
    targetPhase: 'swamp-of-digraphs',
  },
  {
    level: 6,
    band: 'digraphs',
    skill: 'blend-decoding',
    card: probeCard('probe_6', 'blendWord', 'blend-decoding', {
      promptText: 'Blend the sounds, then read the word', word: 'flag', emoji: '🚩', phonemes: ['f', 'l', 'a', 'g'],
    }),
    options: ['flag', 'flat', 'frog'],
    targetPhase: 'swamp-of-digraphs',
  },
  {
    level: 7,
    band: 'long-vowels',
    skill: 'silent-e-decoding',
    card: probeCard('probe_7', 'blendWord', 'silent-e-decoding', {
      promptText: 'Read the silent-e word', word: 'cake', emoji: '🎂', phonemes: ['c', 'ā', 'k'],
    }),
    options: ['cake', 'like', 'make'],
    targetPhase: 'volcano-of-long-vowels',
  },
  {
    level: 8,
    band: 'long-vowels',
    skill: 'vowel-team-decoding',
    card: probeCard('probe_8', 'blendWord', 'vowel-team-decoding', {
      promptText: 'Read the vowel-team word', word: 'rain', emoji: '🌧️', phonemes: ['r', 'ai', 'n'],
    }),
    options: ['rain', 'train', 'road'],
    targetPhase: 'volcano-of-long-vowels',
  },
  {
    level: 9,
    band: 'complex-text',
    skill: 'diphthong-decoding',
    card: probeCard('probe_9', 'blendWord', 'diphthong-decoding', {
      promptText: 'Read the sliding-vowel word', word: 'coin', emoji: '🪙', phonemes: ['c', 'oi', 'n'],
    }),
    options: ['coin', 'corn', 'coat'],
    targetPhase: 'raptor-story-ridge',
  },
  {
    level: 10,
    band: 'complex-text',
    skill: 'story-comprehension',
    card: probeCard('probe_10', 'comprehensionQ', 'story-comprehension', {
      promptText: 'Read and answer',
      sentence: 'A paleontologist brushed sand from a fossil. She worked slowly so the fossil would not break.',
      question: 'Why did she work slowly?',
      answer: 'To keep the fossil safe',
      categories: ['To keep the fossil safe', 'To hide the fossil', 'To finish before lunch'],
      questionType: 'inferential',
    }),
    options: ['To keep the fossil safe', 'To hide the fossil', 'To finish before lunch'],
    targetPhase: 'dino-discovery-lab',
  },
];

export function getPlacementProbes(): PlacementProbe[] {
  return PROBES;
}

export function shouldStopPlacement(answers: boolean[]): boolean {
  return answers.length >= 2 && !answers[answers.length - 1] && !answers[answers.length - 2];
}

export function evaluatePlacement(answers: boolean[], completedAt = Date.now()): PlacementResult {
  const skillScores: Partial<Record<SkillId, number>> = {};
  answers.forEach((correct, index) => {
    const probe = PROBES[index];
    if (probe) skillScores[probe.skill] = correct ? 1 : 0;
  });

  const bandScores = (start: number, end: number): number | null => {
    const answered = answers.slice(start, Math.min(end, answers.length));
    if (answered.length === 0) return null;
    return answered.filter(Boolean).length / answered.length;
  };

  const foundations = bandScores(0, 2);
  const cvc = bandScores(2, 4);
  const digraphs = bandScores(4, 6);
  const longVowels = bandScores(6, 8);
  const complexText = bandScores(8, 10);

  let startingPhase: PhaseId = 'hatchling-hatchery';
  if (foundations !== null && foundations >= 0.5) startingPhase = 'bone-builder-basin';
  if (cvc !== null && cvc >= 0.5) startingPhase = 'swamp-of-digraphs';
  if (digraphs !== null && digraphs >= 0.5) startingPhase = 'volcano-of-long-vowels';
  if (longVowels !== null && longVowels >= 0.5) startingPhase = 'raptor-story-ridge';
  if (complexText !== null && complexText >= 0.5) startingPhase = 'dino-discovery-lab';

  return { status: 'completed', startingPhase, skillScores, completedAt };
}

export function createAdultSkipPlacement(completedAt = Date.now()): PlacementResult {
  return {
    status: 'adult-skipped',
    startingPhase: 'hatchling-hatchery',
    skillScores: {},
    completedAt,
  };
}

export function getProbeCount(): number {
  return PROBES.length;
}
