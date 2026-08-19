import { PALETTE } from '../constants.js';
import type { WordRect } from '../types.js';

/**
 * Draws word-wrapped text with per-word hit rects for hover interaction.
 * Returns the final Y position for layout chaining.
 */
export function drawInteractiveText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontStr: string,
  lineHeight: number,
  wordRects: WordRect[],
  hoveredWord?: string | null,
): number {
  ctx.save();
  ctx.font = fontStr;
  ctx.textBaseline = 'alphabetic';

  const words = text.split(' ');
  let lineX = x;
  let lineY = y;
  const spaceW = ctx.measureText(' ').width;

  for (const word of words) {
    const metrics = ctx.measureText(word);
    const wordW = metrics.width;

    // Wrap to next line if needed
    if (lineX + wordW > x + maxWidth && lineX > x) {
      lineX = x;
      lineY += lineHeight;
    }

    const isHovered = hoveredWord != null && cleanWord(word) === cleanWord(hoveredWord);

    if (isHovered) {
      // Highlight: gold underline + bold styling
      ctx.save();
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(lineX, lineY + 3, wordW, 3);

      // Draw with slightly bolder appearance
      ctx.fillStyle = PALETTE.textLight;
      ctx.shadowColor = 'rgba(255, 215, 0, 0.4)';
      ctx.shadowBlur = 6;
      ctx.fillText(word, lineX, lineY);
      ctx.restore();
      // Restore the original font after the save/restore
      ctx.font = fontStr;
    } else {
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(word, lineX, lineY);
    }

    // Track word rect for hit detection (bbox based on font metrics)
    wordRects.push({
      word: cleanWord(word),
      x: lineX,
      y: lineY - lineHeight + 4,
      w: wordW,
      h: lineHeight + 4,
    });

    lineX += wordW + spaceW;
  }

  ctx.restore();
  return lineY;
}

/** Strip punctuation for matching */
function cleanWord(w: string): string {
  return w.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
}
