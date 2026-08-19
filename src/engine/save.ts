import type { GameState, PhaseId, SaveData, SaveDataV1, SaveDataV2 } from '../types.js';

export const SAVE_KEY = 'amari-dino-quest-save';
export const PRE_V3_BACKUP_KEY = 'amari-dino-quest-save-pre-v3-backup';

const V1_PHASE_MAP: Record<string, PhaseId> = {
  'hatchling-camp': 'hatchling-hatchery',
  'valley-expedition': 'bone-builder-basin',
  'jungle-ruins': 'swamp-of-digraphs',
  'volcano-ridge': 'volcano-of-long-vowels',
  'eclipse-nest': 'raptor-story-ridge',
};

function settingsOrDefault(settings: SaveDataV1['settings'] | undefined): SaveData['settings'] {
  return settings ?? { largeText: false, narration: true, highContrast: false };
}

export function migrateV1(v1: SaveDataV1): SaveData {
  return {
    version: 3,
    fossilTokens: v1.fossilTokens ?? 0,
    currentPhase: V1_PHASE_MAP[v1.currentAct] ?? 'hatchling-hatchery',
    currentMission: 1,
    completedMissions: [],
    hatchedDinos: v1.hatchedDinos ?? [],
    glossaryWords: v1.glossaryWords ?? [],
    settings: settingsOrDefault(v1.settings),
    skillProficiencies: {},
    placement: null,
  };
}

export function migrateV2(v2: SaveDataV2): SaveData {
  return {
    version: 3,
    fossilTokens: v2.fossilTokens ?? 0,
    currentPhase: 'hatchling-hatchery',
    currentMission: 1,
    completedMissions: [],
    hatchedDinos: v2.hatchedDinos ?? [],
    glossaryWords: v2.glossaryWords ?? [],
    settings: settingsOrDefault(v2.settings),
    skillProficiencies: {},
    placement: null,
  };
}

function preserveLegacyBackup(raw: string): void {
  try {
    if (!localStorage.getItem(PRE_V3_BACKUP_KEY)) {
      localStorage.setItem(PRE_V3_BACKUP_KEY, raw);
    }
  } catch {
    // Backup storage is best-effort; the original key is never deleted here.
  }
}

export function saveToDisk(state: GameState): void {
  try {
    const data: SaveData = {
      version: 3,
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
    // localStorage unavailable; keep the in-memory game usable.
  }
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version?: number; currentAct?: string };

    if (parsed.version === 3) return parsed as SaveData;
    if (parsed.version === 2) {
      preserveLegacyBackup(raw);
      return migrateV2(parsed as SaveDataV2);
    }
    if (parsed.currentAct) {
      preserveLegacyBackup(raw);
      return migrateV1(parsed as SaveDataV1);
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(PRE_V3_BACKUP_KEY);
  } catch {
    // ignore explicit-reset failures
  }
}
