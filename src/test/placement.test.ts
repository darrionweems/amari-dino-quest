import { describe, expect, it } from 'vitest';
import {
  createAdultSkipPlacement,
  evaluatePlacement,
  getProbeCount,
  shouldStopPlacement,
} from '../engine/placement.js';

describe('adaptive placement', () => {
  it('uses ten probes and records a score for every answered skill', () => {
    expect(getProbeCount()).toBe(10);
    const result = evaluatePlacement(Array(10).fill(true), 1234);
    expect(result.status).toBe('completed');
    expect(result.startingPhase).toBe('dino-discovery-lab');
    expect(Object.keys(result.skillScores)).toHaveLength(10);
    expect(result.completedAt).toBe(1234);
  });

  it('stops after two consecutive misses and starts at the first unmet band', () => {
    expect(shouldStopPlacement([true, false])).toBe(false);
    expect(shouldStopPlacement([true, false, false])).toBe(true);
    expect(evaluatePlacement([false, false]).startingPhase).toBe('hatchling-hatchery');
    expect(evaluatePlacement([true, true, false, false]).startingPhase).toBe('bone-builder-basin');
  });

  it('does not manufacture skill evidence when a grown-up skips', () => {
    const result = createAdultSkipPlacement(4321);
    expect(result.status).toBe('adult-skipped');
    expect(result.startingPhase).toBe('hatchling-hatchery');
    expect(result.skillScores).toEqual({});
  });
});
