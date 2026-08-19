import { describe, expect, it } from 'vitest';
import { migrateV1, migrateV2 } from '../engine/save.js';
import type { SaveDataV1, SaveDataV2 } from '../types.js';

const settings = { largeText: true, narration: false, highContrast: true };

describe('v3 save migration', () => {
  it('preserves v2 rewards and preferences while requiring reassessment', () => {
    const v2: SaveDataV2 = {
      version: 2,
      fossilTokens: 77,
      currentPhase: 'raptor-story-ridge',
      currentMission: 4,
      completedMissions: ['raptor-story-ridge:1'],
      hatchedDinos: ['rexy'],
      glossaryWords: ['star'],
      settings,
      skillProficiencies: {
        'passage-fluency': { correct: 9, total: 10, recentCorrect: 9, recentTotal: 10 },
      },
      placement: null,
    };

    expect(migrateV2(v2)).toEqual({
      version: 3,
      fossilTokens: 77,
      currentPhase: 'hatchling-hatchery',
      currentMission: 1,
      completedMissions: [],
      hatchedDinos: ['rexy'],
      glossaryWords: ['star'],
      settings,
      skillProficiencies: {},
      placement: null,
    });
  });

  it('preserves v1 collectibles while resetting instructional state', () => {
    const v1: SaveDataV1 = {
      fossilTokens: 24,
      currentAct: 'jungle-ruins',
      currentMission: 3,
      completedMissions: ['old:1'],
      hatchedDinos: ['rexy', 'trixie'],
      glossaryWords: ['ship'],
      settings,
    };
    const migrated = migrateV1(v1);
    expect(migrated.version).toBe(3);
    expect(migrated.fossilTokens).toBe(24);
    expect(migrated.hatchedDinos).toEqual(['rexy', 'trixie']);
    expect(migrated.completedMissions).toEqual([]);
    expect(migrated.placement).toBeNull();
  });
});
