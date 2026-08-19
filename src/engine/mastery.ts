import type { Card, GameState, MasteryGate, SkillId, SkillProficiency } from '../types.js';

const ROLLING_WINDOW = 10;

export function recordTrial(state: GameState, skill: SkillId, correct: boolean): void {
  const existing: SkillProficiency = state.skillProficiencies[skill] ?? {
    correct: 0,
    total: 0,
    recentOutcomes: [],
  };

  existing.total += 1;
  if (correct) {
    existing.correct += 1;
  }
  existing.recentOutcomes = [...existing.recentOutcomes, correct].slice(-ROLLING_WINDOW);

  state.skillProficiencies[skill] = existing;
}

export function getSkillAccuracy(state: GameState, skill: SkillId): number {
  const p = state.skillProficiencies[skill];
  if (!p || p.recentOutcomes.length === 0) return 0;
  const recentCorrect = p.recentOutcomes.filter(Boolean).length;
  return recentCorrect / p.recentOutcomes.length;
}

export function isSkillMastered(
  state: GameState,
  skill: SkillId,
  threshold: number,
  minTrials: number,
): boolean {
  const p = state.skillProficiencies[skill];
  if (!p) return false;
  if (p.recentOutcomes.length < minTrials) return false;
  return getSkillAccuracy(state, skill) >= threshold;
}

export function areMasteryGatesMet(state: GameState, gates: MasteryGate[]): boolean {
  return gates.every((gate) => isSkillMastered(state, gate.skill, gate.threshold, gate.minTrials));
}

// Get mastery progress for the current mission (0-1), independent from reward tokens.
export function getMissionMasteryProgress(state: GameState, gates: MasteryGate[] = []): number {
  const trialProgress = Math.min(state.sessionAttempts / Math.max(state.missionTarget, 1), 1);
  if (gates.length === 0) return trialProgress;

  const gateProgress = gates.reduce((sum, gate) => {
    const p = state.skillProficiencies[gate.skill];
    const recentCount = p?.recentOutcomes.length ?? 0;
    const countProgress = Math.min(recentCount / gate.minTrials, 1);
    const accuracyProgress = Math.min(getSkillAccuracy(state, gate.skill) / gate.threshold, 1);
    return sum + Math.min(countProgress, accuracyProgress);
  }, 0) / gates.length;

  return Math.min(trialProgress * 0.4 + gateProgress * 0.6, 1);
}

// Determine the skill being practiced for the current card
// Prefers card.skill if set (phase-specific), falls back to generic mapping
export function skillForCard(card: Card): SkillId {
  if (card.skill) return card.skill;
  return skillForCardKind(card.kind);
}

// Generic fallback mapping from card kind to skill
export function skillForCardKind(kind: string): SkillId {
  switch (kind) {
    case 'soundMatch': return 'letter-sound-correspondence';
    case 'blendWord': return 'cvc-blending';
    case 'rhymeMatch': return 'rhyme-recognition';
    case 'initialSound': return 'initial-sound-isolation';
    case 'syllableCount': return 'syllable-counting';
    case 'onsetRime': return 'onset-rime-blending';
    case 'phonemeSegment': return 'phoneme-matching';
    case 'letterDrag': return 'cvc-encoding';
    case 'sentenceRead': return 'simple-sentence-reading';
    case 'passageRead': return 'passage-fluency';
    case 'wordSort': return 'vowel-team-decoding';
    case 'vocabularyTap': return 'vocabulary-in-context';
    case 'sightWord': return 'sight-word-recognition';
    case 'comprehensionQ': return 'story-comprehension';
    case 'sentenceComplete': return 'sentence-completion';
    default: return 'letter-sound-correspondence';
  }
}
