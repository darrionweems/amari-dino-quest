import type { Card, GameState, SkillId, SkillProficiency } from '../types.js';

const ROLLING_WINDOW = 10;

export function recordTrial(state: GameState, skill: SkillId, correct: boolean): void {
  const existing: SkillProficiency = state.skillProficiencies[skill] ?? {
    correct: 0,
    total: 0,
    recentCorrect: 0,
    recentTotal: 0,
  };

  existing.total += 1;
  existing.recentTotal = Math.min(existing.recentTotal + 1, ROLLING_WINDOW);

  if (correct) {
    existing.correct += 1;
    existing.recentCorrect = Math.min(existing.recentCorrect + 1, ROLLING_WINDOW);
  } else {
    // On wrong, decay recent correct proportionally within window
    if (existing.recentTotal >= ROLLING_WINDOW) {
      existing.recentCorrect = Math.max(0, existing.recentCorrect - 1);
    }
  }

  state.skillProficiencies[skill] = existing;
}

export function getSkillAccuracy(state: GameState, skill: SkillId): number {
  const p = state.skillProficiencies[skill];
  if (!p || p.recentTotal === 0) return 0;
  return p.recentCorrect / p.recentTotal;
}

export function isSkillMastered(
  state: GameState,
  skill: SkillId,
  threshold: number,
  minTrials: number,
): boolean {
  const p = state.skillProficiencies[skill];
  if (!p) return false;
  if (p.recentTotal < minTrials) return false;
  return (p.recentCorrect / p.recentTotal) >= threshold;
}

// Get mastery progress for the current mission (0-1)
export function getMissionMasteryProgress(state: GameState): number {
  // Use session accuracy as mastery proxy
  const total = state.sessionTokens + state.mistakes;
  if (total === 0) return 0;
  const accuracy = state.sessionTokens / Math.max(total, 1);
  const progressByCount = Math.min(state.sessionTokens / state.missionTarget, 1);
  // Weight: 70% count progress, 30% accuracy bonus
  return Math.min(progressByCount * 0.7 + accuracy * 0.3, 1);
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
