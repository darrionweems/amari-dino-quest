// ── Canvas Dimensions ──
export const LOGICAL_W = 960;
export const LOGICAL_H = 540;

// ── Jurassic Color Palette ──
export const PALETTE = {
  sky: '#87CEEB',
  skyDark: '#4A7A8A',
  treeline: '#4A9B4A',
  ground: '#8B7355',
  groundDark: '#6B5340',
  lava: '#FF6B35',
  gold: '#FFD700',
  jungleDeep: '#2D5A1E',
  jungleBright: '#4CAF50',
  stone: '#A0937D',
  stoneLight: '#C4B9A8',
  text: '#3E2723',
  textLight: '#5D4037',
  correct: '#76FF03',
  wrong: '#FF5252',
  white: '#FFF8E1',
  panel: '#D7C9A8',
  panelDark: '#B8A88A',
} as const;

// ── Timing ──
export const FEEDBACK_DURATION = 0.9;
export const TRANSITION_DURATION = 0.3;
export const WARMUP_DURATION = 3.0;
export const EGG_HATCH_INTERVAL = 12; // fossil tokens between egg hatches

// ── Act Unlock Thresholds ──
export const ACT_UNLOCK_COSTS = [0, 15, 35, 60, 90] as const;

// ── Fonts ──
export const FONT = 'ui-rounded, system-ui, -apple-system, sans-serif';

export function font(weight: number, size: number): string {
  return `${weight} ${size}px ${FONT}`;
}
