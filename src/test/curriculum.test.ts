import { describe, expect, it } from 'vitest';
import '../activities/index.js';
import { getRegisteredActivityKinds } from '../activities/registry.js';
import { buildDeckForMission } from '../engine/deck.js';
import { getAllMissions, getMission } from '../engine/progression.js';
import { mulberry32 } from '../math.js';

describe('mission curriculum contracts', () => {
  it('builds exactly ten declared cards for every mission', () => {
    const registered = new Set(getRegisteredActivityKinds());
    for (const mission of getAllMissions()) {
      expect(mission.activityPlan.reduce((sum, item) => sum + item.count, 0), mission.name).toBe(10);
      for (const item of mission.activityPlan) expect(registered.has(item.kind), `${mission.name}: ${item.kind}`).toBe(true);

      const deck = buildDeckForMission(mission, mulberry32(mission.mission * 1009));
      expect(deck, mission.name).toHaveLength(10);
      expect(new Set(deck.map((card) => card.id)).size, mission.name).toBe(10);
    }
  });

  it('gives every mastery gate enough matching primary trials', () => {
    for (const mission of getAllMissions()) {
      for (const gate of mission.masteryGates) {
        const matchingPrimaryTrials = mission.activityPlan
          .filter((item) => item.role === 'primary' && item.skill === gate.skill)
          .reduce((sum, item) => sum + item.count, 0);
        expect(matchingPrimaryTrials, `${mission.name}: ${gate.skill}`).toBeGreaterThanOrEqual(gate.minTrials);
      }
    }
  });

  it('teaches letter sounds in First Sounds instead of falling back to sight words', () => {
    const mission = getMission('hatchling-hatchery', 1)!;
    const deck = buildDeckForMission(mission, mulberry32(7));
    expect(deck.filter((card) => card.kind === 'soundMatch')).toHaveLength(6);
    expect(deck.filter((card) => card.skill === 'letter-sound-correspondence')).toHaveLength(6);
    expect(deck.some((card) => card.kind === 'sightWord')).toBe(false);
  });

  it('never places a sight-word answer in its visible prompt', () => {
    const mission = getMission('volcano-of-long-vowels', 4)!;
    const sightCards = buildDeckForMission(mission, mulberry32(19)).filter((card) => card.kind === 'sightWord');
    expect(sightCards).toHaveLength(2);
    for (const card of sightCards) {
      expect(card.promptText.toLowerCase()).not.toContain(card.word!.toLowerCase());
      expect(card.promptText).toBe('Listen, then find the word');
    }
  });
});
