import type { GameState } from './types.js';
import { mulberry32 } from './math.js';
import { loadSave } from './engine/save.js';

export function createInitialState(): GameState {
  const save = loadSave();

  return {
    screen: 'menu',
    t: 0,
    currentAct: save?.currentAct ?? 'hatchling-camp',
    currentMission: save?.currentMission ?? 1,
    deck: [],
    currentId: null,
    options: [],
    selectedIndex: 0,
    fossilTokens: save?.fossilTokens ?? 0,
    sessionTokens: 0,
    streak: 0,
    mistakes: 0,
    missionTarget: 10,
    feedback: null,
    particles: [],
    rex: { expression: 'neutral', timer: 0, breathe: 0, bounceY: 0 },
    egg: { active: false, phase: 'wobble', timer: 0, dinoId: null },
    completedMissions: new Set(save?.completedMissions ?? []),
    hatchedDinos: save?.hatchedDinos ?? [],
    glossaryWords: new Set(save?.glossaryWords ?? []),
    nextEggAt: (save?.fossilTokens ?? 0) + 12 - ((save?.fossilTokens ?? 0) % 12 || 12),
    settings: save?.settings ?? { largeText: false, narration: true, highContrast: false },
    transition: null,
    warmUp: null,
    warmUpTimer: 0,
    ui: {
      optionRects: [],
      hearAgainRect: null,
      menuButtons: [],
      worldZones: [],
      backButton: null,
    },
    pointer: { x: 0, y: 0, down: false },
    rand: mulberry32(0x0badf00d),
    testMode: false,
  };
}
