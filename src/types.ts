// ── Core Types ──

export interface LetterDef {
  letter: string;
  sound: string;
  phoneme: string;
}

export interface WordDef {
  word: string;
  emoji: string;
  sounds: string[];
}

export type ActId =
  | 'hatchling-camp'
  | 'valley-expedition'
  | 'jungle-ruins'
  | 'volcano-ridge'
  | 'eclipse-nest';

export interface ActDef {
  id: ActId;
  name: string;
  subtitle: string;
  unlockCost: number;
  missionCount: number;
  palette: ActPalette;
}

export interface ActPalette {
  sky1: string;
  sky2: string;
  ground: string;
  accent: string;
  foliage: string;
}

export interface MissionDef {
  act: ActId;
  mission: number;
  name: string;
  warmUp: string;
  letterSet: string[];
  wordSet: string[];
  starsToComplete: number;
}

export interface DinoDef {
  id: string;
  name: string;
  species: string;
  fact: string;
  bodyColor: string;
  bellyColor: string;
  accentColor: string;
}

// ── Card / Deck ──

export type CardKind = 'soundMatch' | 'blendWord';

export interface Card {
  id: string;
  kind: CardKind;
  promptText: string;
  // soundMatch fields
  promptSound?: string;
  answer?: string;
  // blendWord fields
  word?: string;
  emoji?: string;
  // spaced repetition
  box: number;
  nextDueMs: number;
  seen: number;
  correct: number;
}

// ── Game Screens ──

export type Screen =
  | 'menu'
  | 'world-select'
  | 'play'
  | 'mission-complete'
  | 'collection'
  | 'egg-hatch';

// ── Particles ──

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'leaf' | 'sparkle' | 'dust';
  ok: boolean;
}

// ── Egg Hatching ──

export interface EggState {
  active: boolean;
  phase: 'wobble' | 'crack' | 'hatch' | 'reveal';
  timer: number;
  dinoId: string | null;
}

// ── Feedback ──

export interface Feedback {
  ok: boolean;
  text: string;
  ttl: number;
}

// ── Rex Expressions ──

export type RexExpression = 'neutral' | 'happy' | 'encouraging';

// ── Save Data ──

export interface SaveData {
  fossilTokens: number;
  currentAct: ActId;
  currentMission: number;
  completedMissions: string[]; // "act:mission" keys
  hatchedDinos: string[];
  glossaryWords: string[];
  settings: GameSettings;
}

export interface GameSettings {
  largeText: boolean;
  narration: boolean;
  highContrast: boolean;
}

// ── Rect for hit testing ──

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ── Transition ──

export interface Transition {
  from: Screen;
  to: Screen;
  progress: number;
  duration: number;
}

// ── Full Game State ──

export interface GameState {
  screen: Screen;
  t: number;
  // current mission context
  currentAct: ActId;
  currentMission: number;
  // deck / question
  deck: Card[];
  currentId: string | null;
  options: string[];
  selectedIndex: number;
  // scoring
  fossilTokens: number;
  sessionTokens: number;
  streak: number;
  mistakes: number;
  missionTarget: number;
  // feedback + effects
  feedback: Feedback | null;
  particles: Particle[];
  rex: { expression: RexExpression; timer: number; breathe: number; bounceY: number };
  // egg
  egg: EggState;
  // progression
  completedMissions: Set<string>;
  hatchedDinos: string[];
  glossaryWords: Set<string>;
  nextEggAt: number;
  // settings
  settings: GameSettings;
  // transition
  transition: Transition | null;
  // warm-up display
  warmUp: string | null;
  warmUpTimer: number;
  // ui rects for hit testing
  ui: {
    optionRects: Rect[];
    hearAgainRect: Rect | null;
    menuButtons: Rect[];
    worldZones: Rect[];
    backButton: Rect | null;
  };
  // pointer
  pointer: { x: number; y: number; down: boolean };
  // seeded RNG
  rand: () => number;
  // test mode
  testMode: boolean;
}

// ── Window extensions for test harness ──

declare global {
  interface Window {
    advanceTime: (ms: number) => Promise<void>;
    render_game_to_text: () => string;
    __vt_pending?: unknown;
  }
}
