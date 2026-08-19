export type MissionDecision = 'continue' | 'mastered' | 'practice-break';

export interface MissionDecisionInput {
  attempts: number;
  targetAttempts: number;
  lastAnswerCorrect: boolean;
  masteryGatesMet: boolean;
  maxAttempts?: number;
}

export function decideMissionOutcome(input: MissionDecisionInput): MissionDecision {
  const maxAttempts = input.maxAttempts ?? 15;
  if (
    input.lastAnswerCorrect &&
    input.attempts >= input.targetAttempts &&
    input.masteryGatesMet
  ) {
    return 'mastered';
  }
  if (input.attempts >= maxAttempts) return 'practice-break';
  return 'continue';
}
