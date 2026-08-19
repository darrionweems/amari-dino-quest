import type { SaveData, SaveDataV1, GameState, PhaseId } from '../types.js';

const SAVE_KEY = 'amari-dino-quest-save';

// Map old ActId values to closest PhaseId
const V1_PHASE_MAP: Record<string, PhaseId> = {
  'hatchling-camp': 'hatchling-hatchery',
  'valley-expedition': 'bone-builder-basin',
  'jungle-ruins': 'swamp-of-digraphs',
  'volcano-ridge': 'volcano-of-long-vowels',
  'eclipse-nest': 'raptor-story-ridge',
};

function migrateV1(v1: SaveDataV1): SaveData {
  return {
    version: 2,
    fossilTokens: v1.fossilTokens,
    currentPhase: V1_PHASE_MAP[v1.currentAct] ?? 'hatchling-hatchery',
    currentMission: 1, // reset mission in new phase structure
    completedMissions: [], // phases are different; start fresh
    hatchedDinos: v1.hatchedDinos,
    glossaryWords: v1.glossaryWords,
    settings: v1.settings,
    skillProficiencies: {},
    placement: null,
  };
}

export function saveToDisk(state: GameState): void {
  try {
    const data: SaveData = {
      version: 2,
      fossilTokens: state.fossilTokens,
      currentPhase: state.currentPhase,
      currentMission: state.currentMission,
      completedMissions: [...state.completedMissions],
      hatchedDinos: state.hatchedDinos,
      glossaryWords: [...state.glossaryWords],
      settings: state.settings,
      skillProficiencies: state.skillProficiencies,
      placement: state.placement,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // localStorage unavailable
  }
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);

    // v2 format
    if (parsed.version === 2) return parsed as SaveData;

    // v1 format (no version field, has currentAct)
    if (parsed.currentAct) return migrateV1(parsed as SaveDataV1);

    return null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
