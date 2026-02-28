import type { ActDef, ActId } from '../types.js';

export const ACTS: ActDef[] = [
  {
    id: 'hatchling-camp',
    name: 'Hatchling Camp',
    subtitle: 'Lush green starter jungle',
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
    id: 'valley-expedition',
    name: 'Valley Expedition',
    subtitle: 'River canyon & waterfalls',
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
    id: 'jungle-ruins',
    name: 'Jungle Ruins',
    subtitle: 'Ancient overgrown temples',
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
    id: 'volcano-ridge',
    name: 'Volcano Ridge',
    subtitle: 'Smoking mountain peaks',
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
    id: 'eclipse-nest',
    name: 'Eclipse Nest',
    subtitle: 'Glowing crystals at night',
    unlockCost: 90,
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

export function getAct(id: ActId): ActDef {
  return ACTS.find((a) => a.id === id)!;
}

export function getActIndex(id: ActId): number {
  return ACTS.findIndex((a) => a.id === id);
}

export function isActUnlocked(id: ActId, fossilTokens: number): boolean {
  const act = getAct(id);
  return fossilTokens >= act.unlockCost;
}
