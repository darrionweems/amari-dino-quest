// ── Core Content Types ──

export type WordPattern = 'cvc' | 'ccvc' | 'cvcc' | 'ccvcc' | 'cvce' | 'cvvc' | 'multi';

export interface LetterDef {
  letter: string;
  sound: string;
  phoneme: string;
}

export interface WordDef {
  word: string;
  emoji: string;
  sounds: string[];
  syllables: number;
  phonemeCount: number;
  phonemes: string[];
  onset: string;
  rime: string;
  pattern: WordPattern;
}

// ── Phase System (replaces Act system) ──

export type PhaseId =
  | 'placement-cave'
  | 'hatchling-hatchery'
  | 'bone-builder-basin'
  | 'swamp-of-digraphs'
  | 'volcano-of-long-vowels'
  | 'raptor-story-ridge'
  | 'dino-discovery-lab';

export interface PhasePalette {
  sky1: string;
  sky2: string;
  ground: string;
  accent: string;
  foliage: string;
}

export interface PhaseDef {
  id: PhaseId;
  num: number;
  name: string;
  subtitle: string;
  unlockCost: number;
  missionCount: number;
  palette: PhasePalette;
}

export interface MissionDef {
  phase: PhaseId;
  mission: number;
  name: string;
  warmUp: string;
  letterSet: string[];
  wordSet: string[];
  starsToComplete: number;
  masteryGate?: MasteryGate;
}

// ── Skill System ──

export type SkillId =
  // Phase 1: Phonological awareness
  | 'rhyme-recognition'
  | 'initial-sound-isolation'
  | 'syllable-counting'
  | 'onset-rime-blending'
  | 'phoneme-matching'
  // Phase 2: CVC decoding + encoding
  | 'letter-sound-correspondence'
  | 'cvc-blending'
  | 'cvc-encoding'
  | 'simple-sentence-reading'
  // Phase 3: Digraphs + blends
  | 'digraph-decoding'
  | 'blend-decoding'
  | 'digraph-encoding'
  | 'digraph-sentence-reading'
  // Phase 4: Long vowels + irregulars
  | 'silent-e-decoding'
  | 'vowel-team-decoding'
  | 'sight-word-recognition'
  | 'long-vowel-sentence-reading'
  // Phase 5: Connected-text fluency
  | 'passage-fluency'
  | 'story-comprehension'
  // Phase 6: Advanced text + vocabulary
  | 'advanced-passage-reading'
  | 'vocabulary-in-context'
  // Cross-phase
  | 'sentence-completion';

export interface MasteryGate {
  skill: SkillId;
  threshold: number;
  minTrials: number;
}

export interface SkillProficiency {
  correct: number;
  total: number;
  recentCorrect: number;
  recentTotal: number;
}

// ── Placement ──

export interface PlacementResult {
  startingPhase: PhaseId;
  skillScores: Partial<Record<SkillId, number>>;
  takenAt: number;
}

// ── Dinos ──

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

export type CardKind =
  | 'soundMatch'
  | 'blendWord'
  | 'rhymeMatch'
  | 'initialSound'
  | 'syllableCount'
  | 'onsetRime'
  | 'phonemeSegment'
  | 'letterDrag'
  | 'sentenceRead'
  | 'sentenceComplete'
  | 'passageRead'
  | 'wordSort'
  | 'vocabularyTap'
  | 'sightWord'
  | 'comprehensionQ';

export interface Card {
  id: string;
  kind: CardKind;
  promptText: string;
  // soundMatch fields
  promptSound?: string;
  answer?: string;
  // blendWord / letterDrag / sightWord / syllableCount / onsetRime / phonemeSegment
  word?: string;
  emoji?: string;
  // rhymeMatch fields
  targetWord?: string;
  rhymeFamily?: string;
  // initialSound fields
  targetSound?: string;
  // syllableCount fields
  syllables?: number;
  // onsetRime fields
  onset?: string;
  rime?: string;
  // phonemeSegment fields
  phonemeCount?: number;
  // letterDrag fields
  letters?: string[];
  // phoneme-aware fields
  phonemes?: string[];
  skill?: SkillId;
  // sentenceRead fields
  sentence?: string;
  // passageRead / comprehensionQ / vocabularyTap fields
  passageId?: string;
  question?: string;
  // comprehensionQ fields
  questionType?: 'literal' | 'inferential';
  // wordSort fields
  category?: string;
  categories?: string[];
  // vocabularyTap fields
  definition?: string;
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
  | 'egg-hatch'
  | 'placement';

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

export interface SaveDataV1 {
  fossilTokens: number;
  currentAct: string;
  currentMission: number;
  completedMissions: string[];
  hatchedDinos: string[];
  glossaryWords: string[];
  settings: GameSettings;
}

export interface SaveData {
  version: 2;
  fossilTokens: number;
  currentPhase: PhaseId;
  currentMission: number;
  completedMissions: string[];
  hatchedDinos: string[];
  glossaryWords: string[];
  settings: GameSettings;
  skillProficiencies: Partial<Record<SkillId, SkillProficiency>>;
  placement: PlacementResult | null;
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

// ── Interactive word tracking ──

export interface WordRect {
  word: string;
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
  currentPhase: PhaseId;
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
  // screen shake effect
  screenShake: { amplitude: number; ttl: number };
  // ui rects for hit testing
  ui: {
    optionRects: Rect[];
    hearAgainRect: Rect | null;
    menuButtons: Rect[];
    worldZones: Rect[];
    backButton: Rect | null;
    wordRects: WordRect[];
    hoveredWord: string | null;
    hoverCooldownMs: number;
  };
  // pointer
  pointer: { x: number; y: number; down: boolean };
  // seeded RNG
  rand: () => number;
  // test mode
  testMode: boolean;
  // v2 additions
  skillProficiencies: Partial<Record<SkillId, SkillProficiency>>;
  placement: PlacementResult | null;
}

// ── Window extensions for test harness ──

declare global {
  interface Window {
    advanceTime: (ms: number) => Promise<void>;
    render_game_to_text: () => string;
    __vt_pending?: unknown;
  }
}
