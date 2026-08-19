import { describe, expect, it } from 'vitest';
import { createInitialState } from '../state.js';
import {
  areMasteryGatesMet,
  getMissionMasteryProgress,
  getSkillAccuracy,
  recordTrial,
} from '../engine/mastery.js';
import { decideMissionOutcome } from '../engine/mission-outcome.js';

describe('mastery evidence', () => {
  it('uses the latest ten actual outcomes as its rolling window', () => {
    const state = createInitialState();
    const outcomes = [true, true, false, true, false, false, true, true, true, false, false, true];
    outcomes.forEach((correct) => recordTrial(state, 'cvc-blending', correct));

    const proficiency = state.skillProficiencies['cvc-blending']!;
    expect(proficiency.total).toBe(12);
    expect(proficiency.correct).toBe(7);
    expect(proficiency.recentOutcomes).toEqual(outcomes.slice(-10));
    expect(getSkillAccuracy(state, 'cvc-blending')).toBe(0.5);
  });

  it('requires each declared gate and ignores reward-token multipliers', () => {
    const state = createInitialState();
    state.sessionAttempts = 10;
    state.sessionTokens = 999;
    for (let i = 0; i < 5; i++) recordTrial(state, 'cvc-blending', i < 4);

    const gates = [{ skill: 'cvc-blending' as const, threshold: 0.8, minTrials: 5 }];
    expect(areMasteryGatesMet(state, gates)).toBe(true);
    const progressWithTokens = getMissionMasteryProgress(state, gates);
    state.sessionTokens = 0;
    expect(getMissionMasteryProgress(state, gates)).toBe(progressWithTokens);
  });
});

describe('mission outcome', () => {
  it('completes only after the base cycle and mastery pass', () => {
    expect(decideMissionOutcome({ attempts: 10, targetAttempts: 10, lastAnswerCorrect: true, masteryGatesMet: true })).toBe('mastered');
    expect(decideMissionOutcome({ attempts: 10, targetAttempts: 10, lastAnswerCorrect: true, masteryGatesMet: false })).toBe('continue');
  });

  it('returns a practice break at fifteen attempts without unlocking', () => {
    expect(decideMissionOutcome({ attempts: 15, targetAttempts: 10, lastAnswerCorrect: false, masteryGatesMet: false })).toBe('practice-break');
  });
});
