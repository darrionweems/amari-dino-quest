import { clamp } from '../math.js';

// Short, kindergarten-friendly "spaced" schedule in seconds.
// Correct answers space out quickly; mistakes come back soon.
const CORRECT_SCHEDULE_SEC = [0, 6, 18, 45, 120, 240];
const WRONG_SCHEDULE_SEC = [2, 4, 6];

export function scheduleNextDue(box: number, correct: boolean, tNow: number): number {
  const sec = correct
    ? CORRECT_SCHEDULE_SEC[clamp(box, 0, CORRECT_SCHEDULE_SEC.length - 1)]
    : WRONG_SCHEDULE_SEC[clamp(box, 0, WRONG_SCHEDULE_SEC.length - 1)];
  return tNow + sec * 1000;
}
