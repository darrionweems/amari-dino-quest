import type { ActId, MissionDef } from '../types.js';
import { ACTS, getActIndex, isActUnlocked } from '../content/worlds.js';

import hatchlingCamp from '../content/missions/hatchling-camp.json';
import valleyExpedition from '../content/missions/valley-expedition.json';
import jungleRuins from '../content/missions/jungle-ruins.json';
import volcanoRidge from '../content/missions/volcano-ridge.json';
import eclipseNest from '../content/missions/eclipse-nest.json';

const ALL_MISSIONS: Record<ActId, MissionDef[]> = {
  'hatchling-camp': hatchlingCamp as MissionDef[],
  'valley-expedition': valleyExpedition as MissionDef[],
  'jungle-ruins': jungleRuins as MissionDef[],
  'volcano-ridge': volcanoRidge as MissionDef[],
  'eclipse-nest': eclipseNest as MissionDef[],
};

export function getMission(act: ActId, mission: number): MissionDef | undefined {
  return ALL_MISSIONS[act]?.find((m) => m.mission === mission);
}

export function getMissionsForAct(act: ActId): MissionDef[] {
  return ALL_MISSIONS[act] ?? [];
}

export function missionKey(act: ActId, mission: number): string {
  return `${act}:${mission}`;
}

export function isMissionUnlocked(
  act: ActId,
  mission: number,
  completedMissions: Set<string>,
  fossilTokens: number,
): boolean {
  if (!isActUnlocked(act, fossilTokens)) return false;
  if (mission === 1) return true;
  return completedMissions.has(missionKey(act, mission - 1));
}

export function getNextMission(
  completedMissions: Set<string>,
  fossilTokens: number,
): { act: ActId; mission: number } | null {
  for (const act of ACTS) {
    if (!isActUnlocked(act.id, fossilTokens)) continue;
    for (let m = 1; m <= act.missionCount; m++) {
      if (!completedMissions.has(missionKey(act.id, m))) {
        return { act: act.id, mission: m };
      }
    }
  }
  return null; // all complete
}

export function getActCompletionCount(act: ActId, completedMissions: Set<string>): number {
  const actDef = ACTS[getActIndex(act)];
  let count = 0;
  for (let m = 1; m <= actDef.missionCount; m++) {
    if (completedMissions.has(missionKey(act, m))) count++;
  }
  return count;
}
