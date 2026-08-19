import type { MissionDef, PhaseId, PlacementResult } from '../types.js';
import { PHASES, getPhaseIndex, isPhaseUnlocked } from '../content/worlds.js';

import hatchlingHatchery from '../content/missions/hatchling-hatchery.json';
import boneBuilderBasin from '../content/missions/bone-builder-basin.json';
import swampOfDigraphs from '../content/missions/swamp-of-digraphs.json';
import volcanoOfLongVowels from '../content/missions/volcano-of-long-vowels.json';
import raptorStoryRidge from '../content/missions/raptor-story-ridge.json';
import dinoDiscoveryLab from '../content/missions/dino-discovery-lab.json';

const ALL_MISSIONS: Partial<Record<PhaseId, MissionDef[]>> = {
  'hatchling-hatchery': hatchlingHatchery as MissionDef[],
  'bone-builder-basin': boneBuilderBasin as MissionDef[],
  'swamp-of-digraphs': swampOfDigraphs as MissionDef[],
  'volcano-of-long-vowels': volcanoOfLongVowels as MissionDef[],
  'raptor-story-ridge': raptorStoryRidge as MissionDef[],
  'dino-discovery-lab': dinoDiscoveryLab as MissionDef[],
};

export function getMission(phase: PhaseId, mission: number): MissionDef | undefined {
  return ALL_MISSIONS[phase]?.find((m) => m.mission === mission);
}

export function getMissionsForPhase(phase: PhaseId): MissionDef[] {
  return ALL_MISSIONS[phase] ?? [];
}

export function getAllMissions(): MissionDef[] {
  return Object.values(ALL_MISSIONS).flatMap((missions) => missions ?? []);
}

export function missionKey(phase: PhaseId, mission: number): string {
  return `${phase}:${mission}`;
}

export function isMissionUnlocked(
  phase: PhaseId,
  mission: number,
  completedMissions: Set<string>,
  fossilTokens: number,
  placement: PlacementResult | null = null,
): boolean {
  if (!isPhaseUnlocked(phase, fossilTokens, placement)) return false;
  if (mission === 1) return true;
  return completedMissions.has(missionKey(phase, mission - 1));
}

export function getNextMission(
  completedMissions: Set<string>,
  fossilTokens: number,
  placement: PlacementResult | null = null,
): { phase: PhaseId; mission: number } | null {
  for (const phase of PHASES) {
    if (phase.missionCount === 0) continue; // skip placement cave
    if (!isPhaseUnlocked(phase.id, fossilTokens, placement)) continue;
    for (let m = 1; m <= phase.missionCount; m++) {
      if (!completedMissions.has(missionKey(phase.id, m))) {
        return { phase: phase.id, mission: m };
      }
    }
  }
  return null; // all complete
}

export function getPhaseCompletionCount(phase: PhaseId, completedMissions: Set<string>): number {
  const phaseDef = PHASES[getPhaseIndex(phase)];
  if (!phaseDef) return 0;
  let count = 0;
  for (let m = 1; m <= phaseDef.missionCount; m++) {
    if (completedMissions.has(missionKey(phase, m))) count++;
  }
  return count;
}
