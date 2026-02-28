import type { SaveData, GameState } from '../types.js';

const SAVE_KEY = 'amari-dino-quest-save';

export function saveToDisk(state: GameState): void {
  try {
    const data: SaveData = {
      fossilTokens: state.fossilTokens,
      currentAct: state.currentAct,
      currentMission: state.currentMission,
      completedMissions: [...state.completedMissions],
      hatchedDinos: state.hatchedDinos,
      glossaryWords: [...state.glossaryWords],
      settings: state.settings,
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
    return JSON.parse(raw) as SaveData;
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
