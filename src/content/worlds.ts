import type { PhaseDef, PhaseId, PlacementResult } from '../types.js';

export const PHASES: PhaseDef[] = [
  {
    id: 'placement-cave',
    num: 0,
    name: 'Placement Cave',
    subtitle: 'Find your starting point',
    unlockCost: 0,
    missionCount: 0, // handled by placement system
    palette: {
      sky1: '#6B7B6B',
      sky2: '#4A5A4A',
      ground: '#5A5A5A',
      accent: '#8B8B6B',
      foliage: '#3A4A3A',
    },
  },
  {
    id: 'hatchling-hatchery',
    num: 1,
    name: 'Hatchling Hatchery',
    subtitle: 'Phonemic awareness & letter sounds',
    unlockCost: 0,
    missionCount: 4,
    palette: {
      sky1: '#87CEEB',
      sky2: '#6BAF6B',
      ground: '#8B7355',
      accent: '#4CAF50',
      foliage: '#2D5A1E',
    },
  },
  {
    id: 'bone-builder-basin',
    num: 2,
    name: 'Bone Builder Basin',
    subtitle: 'Short vowels, CVC words & spelling',
    unlockCost: 15,
    missionCount: 4,
    palette: {
      sky1: '#74B9D8',
      sky2: '#5A8AA0',
      ground: '#7A6B55',
      accent: '#4A90B8',
      foliage: '#3A6B2E',
    },
  },
  {
    id: 'swamp-of-digraphs',
    num: 3,
    name: 'Swamp of Digraphs',
    subtitle: 'Digraphs & consonant blends',
    unlockCost: 35,
    missionCount: 4,
    palette: {
      sky1: '#6B9B6B',
      sky2: '#4A7A4A',
      ground: '#6B5B45',
      accent: '#8B8B6B',
      foliage: '#1E4A1E',
    },
  },
  {
    id: 'volcano-of-long-vowels',
    num: 4,
    name: 'Volcano of Long Vowels',
    subtitle: 'Silent-e, vowel teams & heart words',
    unlockCost: 60,
    missionCount: 4,
    palette: {
      sky1: '#D4856B',
      sky2: '#B86B4A',
      ground: '#8B6B45',
      accent: '#FF6B35',
      foliage: '#5A4A1E',
    },
  },
  {
    id: 'raptor-story-ridge',
    num: 5,
    name: 'Raptor Story Ridge',
    subtitle: 'Complex vowels, word parts & fluency',
    unlockCost: 90,
    missionCount: 4,
    palette: {
      sky1: '#8B6B5A',
      sky2: '#6B4A3A',
      ground: '#7A5A3A',
      accent: '#D4A574',
      foliage: '#4A3A1E',
    },
  },
  {
    id: 'dino-discovery-lab',
    num: 6,
    name: 'Dino Discovery Lab',
    subtitle: 'Multisyllable words, meaning & stories',
    unlockCost: 120,
    missionCount: 4,
    palette: {
      sky1: '#2A1A4A',
      sky2: '#1A0A3A',
      ground: '#3A2A4A',
      accent: '#9B6BFF',
      foliage: '#2A3A5A',
    },
  },
];

export function getPhase(id: PhaseId): PhaseDef {
  return PHASES.find((p) => p.id === id)!;
}

export function getPhaseIndex(id: PhaseId): number {
  return PHASES.findIndex((p) => p.id === id);
}

export function isPhaseUnlocked(
  id: PhaseId,
  fossilTokens: number,
  placement: PlacementResult | null = null,
): boolean {
  const phase = getPhase(id);
  if (fossilTokens >= phase.unlockCost) return true;
  if (!placement) return false;
  return phase.num <= getPhase(placement.startingPhase).num;
}
