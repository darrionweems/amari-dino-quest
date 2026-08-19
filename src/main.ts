import { LOGICAL_W, LOGICAL_H, FEEDBACK_DURATION, WARMUP_DURATION, EGG_HATCH_INTERVAL, TRANSITION_DURATION } from './constants.js';
import { clamp, nowMs } from './math.js';
import { safeSpeak, safeSpeakWord, cancelPendingSpeech, playCorrectSfx, playWrongSfx, playLevelCompleteSfx, playHatchSfx, playButtonSfx, playHoverSfx, playStreakSfx, playComboSfx } from './audio.js';
import { createInitialState } from './state.js';
import { initCanvas, resizeCanvas } from './render/canvas.js';
import { attachInputs, hitTest, hitTestList } from './input.js';
import { buildDeckForMission, pickNextItem } from './engine/deck.js';
import { scheduleNextDue } from './engine/spaced-repetition.js';
import { getMission, missionKey } from './engine/progression.js';
import { saveToDisk, clearSave } from './engine/save.js';
import { addWordToGlossary } from './engine/glossary.js';
import { getNextUnhatchedDino } from './content/dinos.js';
import { PHASES, isPhaseUnlocked } from './content/worlds.js';
import { spawnParticles, updateParticles } from './render/particles.js';
import { drawTransition } from './render/transitions.js';
import { drawEggHatching } from './render/rewards.js';
import { renderMenu } from './screens/menu.js';
import { renderPlay } from './screens/play.js';
import { renderWorldSelect } from './screens/world-select.js';
import { renderCollection } from './screens/collection.js';
import { renderMissionComplete } from './screens/mission-complete.js';
import { renderPracticeBreak } from './screens/practice-break.js';
import { renderPlacement } from './screens/placement.js';
import { getActivityHandler } from './activities/registry.js';
import { updateDomControls } from './ui/dom-controls.js';
import type { DomControl } from './ui/dom-controls.js';
import { areMasteryGatesMet, recordTrial, skillForCard } from './engine/mastery.js';
import { decideMissionOutcome } from './engine/mission-outcome.js';
import {
  createAdultSkipPlacement,
  evaluatePlacement,
  getPlacementProbes,
  getProbeCount,
  shouldStopPlacement,
} from './engine/placement.js';
import './activities/index.js'; // register all activity handlers
import type { Screen, MissionDef, PhaseId, Card } from './types.js';

// ── Initialize ──
const { canvas, ctx } = initCanvas();
const state = createInitialState();
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

// ── Mission context ──
let currentMissionDef: MissionDef | null = null;

// ── Placement test state ──
let placementProbeIndex = 0;
let placementAnswers: boolean[] = [];
let placementCard: Card | null = null;
let placementOptions: string[] = [];
let placementSkipBtn: { x: number; y: number; w: number; h: number } | null = null;
let placementSkipHoldMs = 0;

// ── Placement test helpers ──
function startPlacement(): void {
  placementProbeIndex = 0;
  placementAnswers = [];
  placementSkipHoldMs = 0;
  loadPlacementProbe();
  state.screen = 'placement';
}

function loadPlacementProbe(): void {
  const probes = getPlacementProbes();
  if (placementProbeIndex >= probes.length) {
    finishPlacement();
    return;
  }
  const probe = probes[placementProbeIndex];
  placementCard = probe.card;
  placementOptions = probe.options;
  state.selectedIndex = 0;
  state.feedback = null;

  if (state.settings.narration) {
    const handler = getActivityHandler(probe.card.kind);
    handler.playPrompt(probe.card);
  }

  // Auto-select in test mode
  if (state.testMode) {
    const handler = getActivityHandler(probe.card.kind);
    state.selectedIndex = Math.max(0, placementOptions.indexOf(handler.getCorrectAnswer(probe.card)));
  }
}

function answerPlacement(index: number): void {
  if (!placementCard || state.feedback) return;
  const handler = getActivityHandler(placementCard.kind);
  const choice = placementOptions[index];
  const ok = handler.checkAnswer(placementCard, choice);

  placementAnswers.push(ok);
  state.feedback = {
    ok,
    text: ok ? 'Great!' : "Let's try the next one!",
    ttl: 0.6,
  };
  state.rex.expression = ok ? 'happy' : 'encouraging';
  state.rex.bounceY = ok ? -10 : 0;

  if (ok) playCorrectSfx();
  else playWrongSfx();
}

function finishPlacement(): void {
  const result = evaluatePlacement(placementAnswers);
  state.placement = result;
  state.currentPhase = result.startingPhase;
  state.currentMission = 1;
  saveToDisk(state);
  transitionTo('world-select');
}

function finishAdultSkip(): void {
  const result = createAdultSkipPlacement();
  state.placement = result;
  state.currentPhase = result.startingPhase;
  state.currentMission = 1;
  placementSkipHoldMs = 0;
  saveToDisk(state);
  transitionTo('world-select');
}

// ── Screen transition helper ──
function transitionTo(screen: Screen): void {
  state.transition = {
    from: state.screen,
    to: screen,
    progress: 0,
    duration: reducedMotionQuery.matches ? 0.01 : TRANSITION_DURATION,
  };
}

// ── Start a mission ──
function startMission(phase: PhaseId, mission: number): void {
  const def = getMission(phase, mission);
  if (!def) return;

  currentMissionDef = def;
  state.currentPhase = phase;
  state.currentMission = mission;
  state.deck = buildDeckForMission(def, state.rand);
  state.sessionTokens = 0;
  state.sessionAttempts = 0;
  state.sessionCorrect = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.missionTarget = state.deck.length;
  state.missionOutcome = 'in-progress';
  state.missionMasteryGates = def.masteryGates;
  state.feedback = null;
  state.warmUp = def.warmUp;
  state.warmUpTimer = WARMUP_DURATION;
  state.screen = 'play';

  safeSpeak(def.warmUp);
  saveToDisk(state);
}

// ── Load next question ──
function loadNextQuestion(): void {
  if (!currentMissionDef) return;
  cancelPendingSpeech(); // cancel stale speech from previous question
  const item = pickNextItem(state.deck, state.t, state.rand);
  const handler = getActivityHandler(item.kind);

  state.currentId = item.id;
  state.options = handler.makeOptions(item, currentMissionDef, state.rand);
  state.selectedIndex = 0;
  state.ui.optionRects = [];

  if (state.settings.narration) handler.playPrompt(item);

  // Auto-select correct answer in test mode
  if (state.testMode) {
    state.selectedIndex = Math.max(0, state.options.indexOf(handler.getCorrectAnswer(item)));
  }
}

// ── Feedback phrase pools ──
const CORRECT_PHRASES = [
  'ROAR! Great job!', 'Dino-mite!', 'You rock!', 'Amazing!',
  'Super reader!', 'Way to go!', 'Fossil found!', 'Keep stomping!',
];
const WRONG_PHRASES = [
  'Almost! Try again!', 'So close!', "Let's try once more!",
  "You've got this!", 'Think again!',
];
const STREAK_PHRASES = [
  "You're on fire!", 'Unstoppable!', 'Legendary Rex!', 'MEGA ROAR!',
];

function pickRandom<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

// ── Answer a question ──
function answerQuestion(index: number): void {
  const item = state.deck.find((d) => d.id === state.currentId);
  if (!item || state.feedback) return;

  const handler = getActivityHandler(item.kind);
  const choice = state.options[index];
  const tNow = state.t;
  item.seen += 1;

  const ok = handler.checkAnswer(item, choice);

  // Record mastery trial
  const skill = skillForCard(item);
  recordTrial(state, skill, ok);
  state.sessionAttempts += 1;

  if (ok) {
    state.sessionCorrect += 1;
    state.streak += 1;
    item.correct += 1;
    item.box = clamp(item.box + 1, 0, 5);
    item.nextDueMs = scheduleNextDue(item.box, true, tNow);

    // Streak multiplier: 3+ = 2x, 5+ = 3x, 8+ = 4x
    const multiplier = state.streak >= 8 ? 4 : state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 1;
    state.fossilTokens += multiplier;
    state.sessionTokens += multiplier;

    // Varied feedback text
    const isStreakMilestone = state.streak === 3 || state.streak === 5 || state.streak === 8;
    let feedbackText: string;
    if (isStreakMilestone) {
      feedbackText = pickRandom(STREAK_PHRASES, state.rand);
    } else if (multiplier > 1) {
      feedbackText = `${multiplier}x! ${pickRandom(CORRECT_PHRASES, state.rand)}`;
    } else {
      feedbackText = pickRandom(CORRECT_PHRASES, state.rand);
    }

    state.feedback = { ok: true, text: feedbackText, ttl: FEEDBACK_DURATION };
    state.rex.expression = 'happy';
    state.rex.bounceY = -15;

    if (state.settings.narration) safeSpeak('Nice!');
    if (item.kind === 'blendWord' && item.word) {
      addWordToGlossary(state, item.word);
      if (state.settings.narration) safeSpeak(item.word);
    }

    // SFX: streak milestones get special sounds
    if (isStreakMilestone) {
      playStreakSfx();
    } else if (multiplier > 1) {
      playComboSfx();
    } else {
      playCorrectSfx();
    }

    // Check egg hatch
    if (!state.testMode && state.fossilTokens >= state.nextEggAt) {
      state.nextEggAt = state.fossilTokens + EGG_HATCH_INTERVAL;
      const nextDino = getNextUnhatchedDino(state.hatchedDinos);
      if (nextDino) {
        state.egg = { active: true, phase: 'wobble', timer: 0, dinoId: nextDino.id };
      }
    }
  } else {
    state.streak = 0;
    state.mistakes += 1;
    item.box = 0;
    item.nextDueMs = scheduleNextDue(item.box, false, tNow);
    state.feedback = { ok: false, text: pickRandom(WRONG_PHRASES, state.rand), ttl: FEEDBACK_DURATION + 0.2 };
    state.rex.expression = 'encouraging';
    if (state.settings.narration) safeSpeak('Try again');
    playWrongSfx();

    // Screen shake on wrong answer
    if (!reducedMotionQuery.matches) state.screenShake = { amplitude: 3, ttl: 0.15 };
  }

  // Spawn particles at button location
  const rect = state.ui.optionRects[index];
  const fx = rect ? rect.x + rect.w / 2 : LOGICAL_W / 2;
  const fy = rect ? rect.y + rect.h / 2 : LOGICAL_H / 2;
  // Enhanced particles: more for streaks
  const isStreakMilestone = ok && (state.streak === 3 || state.streak === 5 || state.streak === 8);
  if (!reducedMotionQuery.matches) {
    spawnParticles(state.particles, fx, fy, ok, state.rand);
    if (ok) {
      // Extra burst for correct answers
      spawnParticles(state.particles, fx, fy - 20, true, state.rand);
    }
    if (isStreakMilestone) {
      // Extra large burst for streak milestones
      spawnParticles(state.particles, fx - 40, fy, true, state.rand);
      spawnParticles(state.particles, fx + 40, fy, true, state.rand);
      playLevelCompleteSfx();
    }
  }

  saveToDisk(state);
}

// ── Replay current sound ──
function replaySound(): void {
  const item = state.deck.find((d) => d.id === state.currentId);
  if (!item) return;
  const handler = getActivityHandler(item.kind);
  handler.playPrompt(item);
}

function replayPlacementSound(): void {
  if (!placementCard) return;
  getActivityHandler(placementCard.kind).playPrompt(placementCard);
}

function activateRect(rect: { x: number; y: number; w: number; h: number } | null): void {
  if (!rect) return;
  handlePointerDown(rect.x + rect.w / 2, rect.y + rect.h / 2);
}

function toggleSetting(key: 'largeText' | 'narration' | 'highContrast'): void {
  state.settings[key] = !state.settings[key];
  if (key === 'narration' && !state.settings.narration) cancelPendingSpeech();
  saveToDisk(state);
}

function instructionsForCard(item: Card | null): string {
  if (!item) return 'Choose an activity to continue.';
  if (item.kind === 'sightWord') return 'Listen to the word, then choose it below. Use Hear again whenever you need it.';
  if (item.kind === 'passageRead' || item.kind === 'comprehensionQ') {
    return `${item.sentence ?? ''} ${item.question ?? item.promptText}`.trim();
  }
  if (item.kind === 'sentenceRead' || item.kind === 'sentenceComplete') {
    return `${item.promptText}. ${item.sentence ?? ''}`.trim();
  }
  if (item.word && item.kind !== 'blendWord') return `${item.promptText}. Word: ${item.word}.`;
  return item.promptText;
}

function buildDomControls(activeScreen: Screen): void {
  const item = state.deck.find((card) => card.id === state.currentId) ?? null;
  const controls: DomControl[] = [];
  let heading = "Amari's Dino Quest";
  let instructions = 'Choose an action.';
  let status = `${state.fossilTokens} fossil tokens`;

  if (activeScreen === 'menu') {
    const hasProgress = Boolean(state.placement || state.fossilTokens > 0 || state.hatchedDinos.length > 0);
    instructions = state.placement
      ? 'Continue your reading expedition or start a new game.'
      : 'Start with a short reading check so the game can choose the right place for you.';
    state.ui.menuButtons.forEach((rect, index) => {
      const label = index === 0 ? (hasProgress ? 'Continue Adventure' : 'Start Adventure') : 'New Game';
      controls.push({ id: `menu-${index}`, label, rect, current: state.selectedIndex === index, onActivate: () => activateRect(rect) });
    });
    controls.push(
      {
        id: 'setting-narration',
        label: `Narration ${state.settings.narration ? 'on' : 'off'}`,
        utility: true,
        onActivate: () => toggleSetting('narration'),
      },
      {
        id: 'setting-text',
        label: `Large text ${state.settings.largeText ? 'on' : 'off'}`,
        utility: true,
        onActivate: () => toggleSetting('largeText'),
      },
      {
        id: 'setting-contrast',
        label: `High contrast ${state.settings.highContrast ? 'on' : 'off'}`,
        utility: true,
        onActivate: () => toggleSetting('highContrast'),
      },
    );
  } else if (activeScreen === 'world-select') {
    heading = "Amari's Expedition Map";
    instructions = 'Choose the next reading world. Locked worlds need more fossil tokens.';
    PHASES.forEach((phase, index) => {
      const rect = state.ui.worldZones[index];
      const unlocked = isPhaseUnlocked(phase.id, state.fossilTokens, state.placement);
      controls.push({
        id: `phase-${phase.id}`,
        label: `${phase.name}: ${phase.subtitle}${unlocked ? '' : `, locked until ${phase.unlockCost} tokens`}`,
        rect,
        disabled: !unlocked,
        onActivate: () => activateRect(rect),
      });
    });
    controls.push({ id: 'map-back', label: 'Back to menu', rect: state.ui.backButton ?? undefined, onActivate: () => activateRect(state.ui.backButton) });
  } else if (activeScreen === 'placement') {
    heading = 'Reading Check';
    instructions = instructionsForCard(placementCard);
    status = `Question ${Math.min(placementProbeIndex + 1, getProbeCount())} of ${getProbeCount()}`;
    placementOptions.forEach((option, index) => {
      const rect = state.ui.optionRects[index];
      controls.push({
        id: `placement-option-${index}`,
        label: option,
        rect,
        current: state.selectedIndex === index,
        onActivate: () => answerPlacement(index),
      });
    });
    controls.push({ id: 'placement-replay', label: 'Hear again', utility: true, onActivate: replayPlacementSound });
    controls.push({
      id: 'placement-adult-skip',
      label: 'Grown-up: hold to skip the reading check',
      rect: placementSkipBtn ?? undefined,
      holdMs: 1500,
      onActivate: finishAdultSkip,
    });
  } else if (activeScreen === 'play') {
    heading = currentMissionDef?.name ?? 'Reading Mission';
    instructions = state.warmUp && state.warmUpTimer > 0 ? state.warmUp : instructionsForCard(item);
    status = `${state.sessionAttempts} of ${state.missionTarget} activities; ${state.sessionCorrect} correct; ${state.sessionTokens} tokens earned`;
    if (state.warmUp && state.warmUpTimer > 0) {
      controls.push({
        id: 'warmup-continue',
        label: 'Start reading activities',
        rect: { x: 330, y: 300, w: 300, h: 70 },
        onActivate: () => handlePointerDown(480, 335),
      });
    } else {
      state.options.forEach((option, index) => {
        const rect = state.ui.optionRects[index];
        controls.push({
          id: `play-option-${index}`,
          label: option,
          rect,
          current: state.selectedIndex === index,
          onActivate: () => answerQuestion(index),
        });
      });
      controls.push({ id: 'play-replay', label: 'Hear again', rect: state.ui.hearAgainRect ?? undefined, onActivate: replaySound });
    }
  } else if (activeScreen === 'mission-complete') {
    heading = 'Mission Complete';
    instructions = `You mastered this mission with ${state.sessionCorrect} correct activities and earned ${state.sessionTokens} fossil tokens.`;
    controls.push({ id: 'complete-continue', label: 'Continue to the dino map', rect: state.ui.backButton ?? undefined, onActivate: () => activateRect(state.ui.backButton) });
  } else if (activeScreen === 'practice-break') {
    heading = 'Great Practice';
    instructions = `You got ${state.sessionCorrect} of ${state.sessionAttempts} activities correct. Take a break and try this mission again later.`;
    controls.push({ id: 'practice-back', label: 'Back to the dino map', rect: state.ui.backButton ?? undefined, onActivate: () => activateRect(state.ui.backButton) });
  } else if (activeScreen === 'collection') {
    heading = 'Dinosaur Collection';
    instructions = 'Explore the dinosaurs you have hatched.';
    controls.push({ id: 'collection-back', label: 'Back to the dino map', rect: state.ui.backButton ?? undefined, onActivate: () => activateRect(state.ui.backButton) });
  }

  updateDomControls({
    screen: activeScreen,
    heading,
    instructions,
    status,
    liveMessage: state.feedback?.text ?? '',
    controls,
    largeText: state.settings.largeText,
    highContrast: state.settings.highContrast,
  });
}

// ── Complete mission ──
function completeMission(): void {
  state.missionOutcome = 'mastered';
  state.completedMissions.add(missionKey(state.currentPhase, state.currentMission));
  state.screen = 'mission-complete';
  playLevelCompleteSfx();

  // Confetti burst
  if (!reducedMotionQuery.matches) {
    for (let i = 0; i < 3; i++) {
      spawnParticles(
        state.particles,
        200 + i * 280,
        300,
        true,
        state.rand,
      );
    }
  }

  saveToDisk(state);
}

function takePracticeBreak(): void {
  state.missionOutcome = 'practice-break';
  state.screen = 'practice-break';
  state.rex.expression = 'encouraging';
  saveToDisk(state);
}

// ── Pointer handler ──
function handlePointerDown(x: number, y: number): void {
  // Handle egg hatching overlay
  if (state.egg.active) {
    if (state.egg.phase === 'reveal') {
      // Add dino to collection
      if (state.egg.dinoId) {
        state.hatchedDinos.push(state.egg.dinoId);
      }
      state.egg.active = false;
      saveToDisk(state);
    }
    return;
  }

  playButtonSfx();

  switch (state.screen) {
    case 'menu': {
      const btnIdx = hitTestList(x, y, state.ui.menuButtons);
      if (btnIdx === 0) {
        // Continue or Start
        if (!state.placement) {
          startPlacement();
        } else if (state.fossilTokens > 0) {
          transitionTo('world-select');
        } else {
          transitionTo('world-select');
        }
      } else if (btnIdx === 1) {
        // New Game
        clearSave();
        const fresh = createInitialState();
        Object.assign(state, fresh);
        state.rand = fresh.rand;
        startPlacement();
      }
      break;
    }

    case 'world-select': {
      // Back button
      if (hitTest(x, y, state.ui.backButton)) {
        transitionTo('menu');
        return;
      }
      // Zone selection
      const zoneIdx = hitTestList(x, y, state.ui.worldZones);
      if (zoneIdx >= 0 && zoneIdx < PHASES.length) {
        const phase = PHASES[zoneIdx];
        if (phase.missionCount === 0) {
          // Placement Cave — start placement test
          startPlacement();
          return;
        }
        if (isPhaseUnlocked(phase.id, state.fossilTokens, state.placement)) {
          // Find next uncompleted mission in this phase
          let mNum = 1;
          for (let m = 1; m <= phase.missionCount; m++) {
            if (!state.completedMissions.has(missionKey(phase.id, m))) {
              mNum = m;
              break;
            }
            mNum = m; // all completed, replay last
          }
          startMission(phase.id, mNum);
        }
      }
      break;
    }

    case 'play': {
      if (state.warmUp && state.warmUpTimer > 0) {
        state.warmUpTimer = 0;
        state.warmUp = null;
        loadNextQuestion();
        return;
      }
      // Hear again button
      if (hitTest(x, y, state.ui.hearAgainRect)) {
        replaySound();
        return;
      }
      // Option buttons
      const optIdx = hitTestList(x, y, state.ui.optionRects);
      if (optIdx !== -1) {
        state.selectedIndex = optIdx;
        answerQuestion(optIdx);
      }
      break;
    }

    case 'mission-complete': {
      if (hitTest(x, y, state.ui.backButton)) {
        transitionTo('world-select');
      }
      break;
    }

    case 'practice-break': {
      if (hitTest(x, y, state.ui.backButton)) {
        transitionTo('world-select');
      }
      break;
    }

    case 'collection': {
      if (hitTest(x, y, state.ui.backButton)) {
        transitionTo('world-select');
      }
      break;
    }

    case 'placement': {
      // Skip button
      if (placementSkipBtn && hitTest(x, y, placementSkipBtn)) {
        // Adult skip requires a continuous hold; update() completes the action.
        return;
      }
      // Option buttons
      const pIdx = hitTestList(x, y, state.ui.optionRects);
      if (pIdx !== -1) {
        state.selectedIndex = pIdx;
        answerPlacement(pIdx);
      }
      break;
    }
  }
}

// ── Reshuffle options for retry (wrong answer) ──
function reshuffleForRetry(): void {
  cancelPendingSpeech();
  if (!currentMissionDef) {
    loadNextQuestion();
    return;
  }
  const item = state.deck.find((d) => d.id === state.currentId);
  if (!item) {
    loadNextQuestion();
    return;
  }

  const handler = getActivityHandler(item.kind);
  state.options = handler.makeOptions(item, currentMissionDef, state.rand);
  state.selectedIndex = 0;
  state.ui.optionRects = [];

  if (state.settings.narration) handler.playPrompt(item);

  // Auto-select correct in test mode
  if (state.testMode) {
    state.selectedIndex = Math.max(0, state.options.indexOf(handler.getCorrectAnswer(item)));
  }
}

// ── Update loop ──
function update(dt: number): void {
  state.t += dt * 1000;

  // Screen shake decay
  if (state.screenShake.ttl > 0) {
    state.screenShake.ttl -= dt;
    if (state.screenShake.ttl <= 0) {
      state.screenShake.amplitude = 0;
      state.screenShake.ttl = 0;
    }
  }

  // Rex breathing
  state.rex.breathe += dt;

  // Rex bounce recovery
  if (state.rex.bounceY < 0) {
    state.rex.bounceY = Math.min(0, state.rex.bounceY + 60 * dt);
  }

  // Rex expression timer — reset to neutral after feedback
  if (state.rex.expression !== 'neutral' && !state.feedback && !state.egg.active) {
    state.rex.timer += dt;
    if (state.rex.timer > 0.5) {
      state.rex.expression = 'neutral';
      state.rex.timer = 0;
    }
  }

  // Particles
  state.particles = updateParticles(state.particles, dt);

  // Hover cooldown
  if (state.ui.hoverCooldownMs > 0) {
    state.ui.hoverCooldownMs -= dt * 1000;
  }

  // Word hover detection (reading activities)
  if (state.screen === 'play' && state.ui.wordRects.length > 0) {
    const px = state.pointer.x;
    const py = state.pointer.y;
    let foundWord: string | null = null;

    for (const wr of state.ui.wordRects) {
      if (px >= wr.x && px <= wr.x + wr.w && py >= wr.y && py <= wr.y + wr.h) {
        foundWord = wr.word;
        break;
      }
    }

    if (foundWord && foundWord !== state.ui.hoveredWord && state.ui.hoverCooldownMs <= 0) {
      state.ui.hoveredWord = foundWord;
      state.ui.hoverCooldownMs = 800; // prevent rapid re-triggering
      playHoverSfx();
      safeSpeakWord(foundWord);
    } else if (!foundWord) {
      state.ui.hoveredWord = null;
    }

    // Update cursor style
    canvas.style.cursor = foundWord ? 'pointer' : 'default';
  } else if (state.screen === 'play') {
    if (state.ui.hoveredWord) state.ui.hoveredWord = null;
    canvas.style.cursor = 'default';
  }

  // Warm-up countdown
  if (state.warmUp && state.warmUpTimer > 0) {
    state.warmUpTimer -= dt;
    if (state.warmUpTimer <= 0) {
      state.warmUp = null;
      loadNextQuestion();
    }
    return;
  }

  // Transition
  if (state.transition) {
    state.transition.progress += dt;
    if (state.transition.progress >= state.transition.duration) {
      state.screen = state.transition.to;
      state.transition = null;
    }
    return;
  }

  // Egg hatching animation
  if (state.egg.active) {
    state.egg.timer += dt;
    const eggSpeed = reducedMotionQuery.matches ? 0.05 : 1;
    if (state.egg.phase === 'wobble' && state.egg.timer > 1.5 * eggSpeed) {
      state.egg.phase = 'crack';
      state.egg.timer = 0;
    } else if (state.egg.phase === 'crack' && state.egg.timer > 1.0 * eggSpeed) {
      state.egg.phase = 'hatch';
      state.egg.timer = 0;
      playHatchSfx();
    } else if (state.egg.phase === 'hatch' && state.egg.timer > 0.8 * eggSpeed) {
      state.egg.phase = 'reveal';
      state.egg.timer = 0;
    }
    return;
  }

  // Placement feedback timer
  if (state.screen === 'placement' && !state.feedback) {
    if (state.pointer.down && placementSkipBtn && hitTest(state.pointer.x, state.pointer.y, placementSkipBtn)) {
      placementSkipHoldMs += dt * 1000;
      if (placementSkipHoldMs >= 1500) {
        finishAdultSkip();
        return;
      }
    } else {
      placementSkipHoldMs = 0;
    }
  }

  if (state.screen === 'placement' && state.feedback) {
    state.feedback.ttl -= dt;
    if (state.feedback.ttl <= 0) {
      state.feedback = null;
      placementProbeIndex++;
      // Early exit: two consecutive failures
      if (shouldStopPlacement(placementAnswers)) {
        finishPlacement();
      } else {
        loadPlacementProbe();
      }
    }
    return;
  }

  // Feedback timer (play mode)
  if (state.screen === 'play' && state.feedback) {
    state.feedback.ttl -= dt;
    if (state.feedback.ttl <= 0) {
      const wasOk = state.feedback.ok;
      state.feedback = null;

      const gates = currentMissionDef?.masteryGates ?? [];
      const masteryMet = areMasteryGatesMet(state, gates);
      const decision = decideMissionOutcome({
        attempts: state.sessionAttempts,
        targetAttempts: state.missionTarget,
        lastAnswerCorrect: wasOk,
        masteryGatesMet: masteryMet,
      });
      if (decision === 'mastered') {
        completeMission();
      } else if (decision === 'practice-break') {
        takePracticeBreak();
      } else if (wasOk) {
        loadNextQuestion();
      } else {
        // Wrong answer — re-shuffle options for same card
        reshuffleForRetry();
      }
    }
  }
}

// ── Render ──
function render(): void {
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Screen shake offset
  const shaking = state.screenShake.ttl > 0;
  if (shaking) {
    const freq = 30; // oscillation frequency
    const t = state.t / 1000;
    const shakeX = Math.sin(t * freq * Math.PI * 2) * state.screenShake.amplitude;
    const shakeY = Math.cos(t * freq * Math.PI * 2 * 0.7) * state.screenShake.amplitude * 0.6;
    ctx.save();
    ctx.translate(shakeX, shakeY);
  }

  // Determine what screen to render (handle transition midpoint)
  const activeScreen = state.transition
    ? (state.transition.progress < state.transition.duration / 2
      ? state.transition.from
      : state.transition.to)
    : state.screen;

  switch (activeScreen) {
    case 'menu': {
      state.ui.menuButtons = renderMenu(ctx, state);
      break;
    }
    case 'world-select': {
      const result = renderWorldSelect(ctx, state);
      state.ui.worldZones = result.zones;
      state.ui.backButton = result.backBtn;
      break;
    }
    case 'play': {
      renderPlay(ctx, state);
      break;
    }
    case 'mission-complete': {
      state.ui.backButton = renderMissionComplete(ctx, state);
      break;
    }
    case 'practice-break': {
      state.ui.backButton = renderPracticeBreak(ctx, state);
      break;
    }
    case 'collection': {
      state.ui.backButton = renderCollection(ctx, state);
      break;
    }
    case 'placement': {
      const pUI = renderPlacement(ctx, state, placementCard, placementOptions, placementProbeIndex, getProbeCount());
      state.ui.optionRects = pUI.optionRects;
      placementSkipBtn = pUI.skipBtn;
      break;
    }
  }

  if (shaking) {
    ctx.restore();
  }

  // Egg hatching overlay
  if (state.egg.active) {
    drawEggHatching(ctx, state.egg, state.t / 1000);
  }

  // Screen transition overlay
  if (state.transition) {
    drawTransition(ctx, state.transition);
  }

  buildDomControls(activeScreen);
}

// ── Step function (for test harness + game loop) ──
function stepFixed(ms: number): void {
  const steps = Math.max(1, Math.round(ms / (1000 / 60)));
  for (let i = 0; i < steps; i++) update(1 / 60);
  render();
}

// ── Input setup ──
attachInputs(canvas, state, handlePointerDown, () => {
  resizeCanvas();
  render();
});

// ── Test mode detection ──
state.testMode = typeof window.__vt_pending !== 'undefined';

// ── Test harness hooks ──
window.advanceTime = (ms: number) => {
  stepFixed(ms);
  return Promise.resolve();
};

window.render_game_to_text = () => {
  const item = state.screen === 'placement'
    ? placementCard
    : state.deck.find((d) => d.id === state.currentId);
  const visibleOptions = state.screen === 'placement' ? placementOptions : state.options;
  const domControls = [...document.querySelectorAll<HTMLButtonElement>('.game-control')].map((button) => ({
    id: button.dataset.controlId,
    label: button.getAttribute('aria-label') ?? button.textContent,
    disabled: button.disabled,
    current: button.getAttribute('aria-current') === 'true',
  }));
  const payload = {
    coordSystem: 'logical 960x540; origin top-left; +x right; +y down',
    mode: state.screen,
    score: state.fossilTokens,
    sessionScore: state.sessionTokens,
    sessionAttempts: state.sessionAttempts,
    sessionCorrect: state.sessionCorrect,
    missionOutcome: state.missionOutcome,
    missionMasteryGates: state.missionMasteryGates,
    streak: state.streak,
    mistakes: state.mistakes,
    currentPhase: state.currentPhase,
    currentMission: state.currentMission,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      orientation: window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait',
    },
    current: !item
      ? null
      : {
          kind: item.kind,
          skill: item.skill,
          promptText: item.promptText,
          word: item.word,
          promptSound: item.promptSound,
          answer: item.answer,
          sentence: item.sentence,
          question: item.question,
          definition: item.definition,
          category: item.category,
          targetWord: item.targetWord,
          syllables: item.syllables,
          phonemeCount: item.phonemeCount,
          options: visibleOptions,
          selectedIndex: state.selectedIndex,
        },
    feedback: state.feedback,
    egg: state.egg.active ? state.egg : null,
    hatchedDinos: state.hatchedDinos,
    glossaryWords: [...state.glossaryWords],
    completedMissions: [...state.completedMissions],
    skillProficiencies: state.skillProficiencies,
    placement: state.placement,
    domControls,
  };
  return JSON.stringify(payload);
};

// ── Initial render ──
render();

// ── Game loop (interactive mode) ──
if (!state.testMode) {
  let last = nowMs();
  const loop = () => {
    try {
      const t = nowMs();
      const dt = clamp((t - last) / 1000, 0, 1 / 20);
      last = t;
      update(dt);
      render();
    } catch (err) {
      console.error('Game loop error:', err);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
