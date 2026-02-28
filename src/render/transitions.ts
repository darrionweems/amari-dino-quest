import { LOGICAL_W, LOGICAL_H } from '../constants.js';
import type { Transition } from '../types.js';
import { easeOutCubic } from '../math.js';

export function drawTransition(
  ctx: CanvasRenderingContext2D,
  transition: Transition,
): void {
  const progress = easeOutCubic(transition.progress / transition.duration);

  // Horizontal slide — old screen slides out left, new slides in from right
  // We just draw a fade overlay for simplicity in v1
  ctx.save();
  const alpha = 1 - Math.abs(progress * 2 - 1); // peaks at 0.5
  ctx.fillStyle = `rgba(45,59,30,${alpha * 0.8})`;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  ctx.restore();
}
