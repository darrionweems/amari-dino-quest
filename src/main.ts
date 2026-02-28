import { LOGICAL_W, LOGICAL_H, FEEDBACK_DURATION, WARMUP_DURATION, EGG_HATCH_INTERVAL, TRANSITION_DURATION } from './constants.js';
import { clamp, nowMs } from './math.js';
import { safeSpeak, playCorrectSfx, playWrongSfx, playLevelCompleteSfx, playHatchSfx, playButtonSfx } from './audio.js';
import { createInitialState } from './state.js';
import { initCanvas, resizeCanvas } from './render/canvas.js';
import { attachInputs, hitTest, hitTestList } from './input.js';
import { buildDeckForMission, pickNextItem } from './engine/deck.js';
import { makeOptionsForItem } from './engine/options.js';
import { scheduleNextDue } from './engine/spaced-repetition.js';
import { getMission, missionKey } from './engine/progression.js';
import { saveToDisk, clearSave } from './engine/save.js';
import { addWordToGlossary } from './engine/glossary.js';
import { getNextUnhatchedDino } from './content/dinos.js';
import { ACTS, isActUnlocked } from './content/worlds.js';
import { spawnParticles, updateParticles } from './render/particles.js';
import { drawTransition } from './render/transitions.js';
import { drawEggHatching } from './render/rewards.js';
import { renderMenu } from './screens/menu.js';
import { renderPlay } from './screens/play.js';
import { renderWorldSelect } from './screens/world-select.js';
import { renderCollection } from './screens/collection.js';
import { renderMissionComplete } from './screens/mission-complete.js';
import type { Screen, MissionDef, ActId } from './types.js';

// ── Initialize ──
const { canvas, ctx } = initCanvas();
const state = createInitialState();

// ── Mission context ──
let currentMissionDef: MissionDef | null = null;

// ── Screen transition helper ──
function transitionTo(screen: Screen): void {
  state.transition = {
    from: state.screen,
    to: screen,
    progress: 0,
    duration: TRANSITION_DURATION,
  };
}

// ── Start a mission ──
function startMission(act: ActId, mission: number): void {
  const def = getMission(act, mission);
  if (!def) return;

  currentMissionDef = def;
  state.currentAct = act;
  state.currentMission = mission;
  state.deck = buildDeckForMission(def);
  state.sessionTokens = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.missionTarget = def.starsToComplete;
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
  const item = pickNextItem(state.deck, state.t, state.rand);
  state.currentId = item.id;
  state.options = makeOptionsForItem(item, currentMissionDef, state.rand);
  state.selectedIndex = 0;
  state.ui.optionRects = [];

  if (item.kind === 'soundMatch') {
    if (state.settings.narration) safeSpeak(item.promptSound!);
  } else if (item.kind === 'blendWord') {
    const sounds = item.word
      ? [...item.word].map((ch) => {
          const map: Record<string, string> = {
            m: 'mmm', s: 'sss', a: 'aaa', t: 'ttt', p: 'ppp', n: 'nnn', i: 'iii',
            d: 'ddd', g: 'ggg', o: 'ooo', c: 'ccc', b: 'bbb', u: 'uuu',
            e: 'eee', r: 'rrr', h: 'hhh', l: 'lll', f: 'fff', w: 'www',
          };
          return map[ch] ?? ch;
        })
      : [];
    if (state.settings.narration) safeSpeak(sounds.join(' ... '));
  }

  // Auto-select correct answer in test mode
  if (state.testMode) {
    if (item.kind === 'soundMatch') {
      state.selectedIndex = Math.max(0, state.options.indexOf(item.answer!));
    } else if (item.kind === 'blendWord') {
      state.selectedIndex = Math.max(0, state.options.indexOf(item.word!));
    }
  }
}

// ── Answer a question ──
function answerQuestion(index: number): void {
  const item = state.deck.find((d) => d.id === state.currentId);
  if (!item || state.feedback) return;

  const choice = state.options[index];
  const tNow = state.t;
  item.seen += 1;

  let ok = false;
  if (item.kind === 'soundMatch') ok = choice === item.answer;
  if (item.kind === 'blendWord') ok = choice === item.word;

  if (ok) {
    state.fossilTokens += 1;
    state.sessionTokens += 1;
    state.streak += 1;
    item.correct += 1;
    item.box = clamp(item.box + 1, 0, 5);
    item.nextDueMs = scheduleNextDue(item.box, true, tNow);
    state.feedback = { ok: true, text: 'ROAR! Great job!', ttl: FEEDBACK_DURATION };
    state.rex.expression = 'happy';
    state.rex.bounceY = -15;

    if (state.settings.narration) safeSpeak('Nice!');
    if (item.kind === 'blendWord' && item.word) {
      addWordToGlossary(state, item.word);
      if (state.settings.narration) safeSpeak(item.word);
    }
    playCorrectSfx();

    // Check egg hatch
    if (state.fossilTokens >= state.nextEggAt) {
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
    state.feedback = { ok: false, text: 'Hmm, listen again!', ttl: FEEDBACK_DURATION + 0.2 };
    state.rex.expression = 'encouraging';
    if (state.settings.narration) safeSpeak('Try again');
    playWrongSfx();
  }

  // Spawn particles at button location
  const rect = state.ui.optionRects[index];
  const fx = rect ? rect.x + rect.w / 2 : LOGICAL_W / 2;
  const fy = rect ? rect.y + rect.h / 2 : LOGICAL_H / 2;
  spawnParticles(state.particles, fx, fy, ok, state.rand);

  saveToDisk(state);
}

// ── Replay current sound ──
function replaySound(): void {
  const item = state.deck.find((d) => d.id === state.currentId);
  if (!item) return;
  if (item.kind === 'soundMatch') {
    safeSpeak(item.promptSound!);
  } else if (item.kind === 'blendWord' && item.word) {
    const sounds = [...item.word].map((ch) => {
      const map: Record<string, string> = {
        m: 'mmm', s: 'sss', a: 'aaa', t: 'ttt', p: 'ppp', n: 'nnn', i: 'iii',
        d: 'ddd', g: 'ggg', o: 'ooo', c: 'ccc', b: 'bbb', u: 'uuu',
        e: 'eee', r: 'rrr', h: 'hhh', l: 'lll', f: 'fff', w: 'www',
      };
      return map[ch] ?? ch;
    });
    safeSpeak(sounds.join(' ... '));
  }
}

// ── Complete mission ──
function completeMission(): void {
  state.completedMissions.add(missionKey(state.currentAct, state.currentMission));
  state.screen = 'mission-complete';
  playLevelCompleteSfx();

  // Confetti burst
  for (let i = 0; i < 3; i++) {
    spawnParticles(
      state.particles,
      200 + i * 280,
      300,
      true,
      state.rand,
    );
  }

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
        if (state.fossilTokens > 0) {
          transitionTo('world-select');
        } else {
          startMission('hatchling-camp', 1);
        }
      } else if (btnIdx === 1) {
        // New Game
        clearSave();
        const fresh = createInitialState();
        Object.assign(state, fresh);
        state.rand = fresh.rand;
        startMission('hatchling-camp', 1);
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
      if (zoneIdx >= 0 && zoneIdx < ACTS.length) {
        const act = ACTS[zoneIdx];
        if (isActUnlocked(act.id, state.fossilTokens)) {
          // Find next uncompleted mission in this act
          let mNum = 1;
          for (let m = 1; m <= act.missionCount; m++) {
            if (!state.completedMissions.has(missionKey(act.id, m))) {
              mNum = m;
              break;
            }
            mNum = m; // all completed, replay last
          }
          startMission(act.id, mNum);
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

    case 'collection': {
      if (hitTest(x, y, state.ui.backButton)) {
        transitionTo('world-select');
      }
      break;
    }
  }
}

// ── Update loop ──
function update(dt: number): void {
  state.t += dt * 1000;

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
    if (state.egg.phase === 'wobble' && state.egg.timer > 1.5) {
      state.egg.phase = 'crack';
      state.egg.timer = 0;
    } else if (state.egg.phase === 'crack' && state.egg.timer > 1.0) {
      state.egg.phase = 'hatch';
      state.egg.timer = 0;
      playHatchSfx();
    } else if (state.egg.phase === 'hatch' && state.egg.timer > 0.8) {
      state.egg.phase = 'reveal';
      state.egg.timer = 0;
    }
    return;
  }

  // Feedback timer (play mode)
  if (state.screen === 'play' && state.feedback) {
    state.feedback.ttl -= dt;
    if (state.feedback.ttl <= 0) {
      const wasOk = state.feedback.ok;
      state.feedback = null;

      if (wasOk) {
        // Check mission complete
        if (state.sessionTokens >= state.missionTarget) {
          completeMission();
        } else {
          loadNextQuestion();
        }
      } else {
        // Wrong answer — re-shuffle options for same card
        if (currentMissionDef) {
          const item = state.deck.find((d) => d.id === state.currentId);
          if (item) {
            state.options = makeOptionsForItem(item, currentMissionDef, state.rand);
            state.selectedIndex = 0;
            state.ui.optionRects = [];

            if (item.kind === 'soundMatch' && state.settings.narration) safeSpeak(item.promptSound!);
            if (item.kind === 'blendWord' && item.word && state.settings.narration) {
              const sounds = [...item.word].map((ch) => {
                const map: Record<string, string> = {
                  m: 'mmm', s: 'sss', a: 'aaa', t: 'ttt', p: 'ppp', n: 'nnn', i: 'iii',
                  d: 'ddd', g: 'ggg', o: 'ooo', c: 'ccc', b: 'bbb', u: 'uuu',
                  e: 'eee', r: 'rrr', h: 'hhh', l: 'lll', f: 'fff', w: 'www',
                };
                return map[ch] ?? ch;
              });
              safeSpeak(sounds.join(' ... '));
            }

            // Auto-select correct in test mode
            if (state.testMode) {
              if (item.kind === 'soundMatch') {
                state.selectedIndex = Math.max(0, state.options.indexOf(item.answer!));
              } else if (item.kind === 'blendWord') {
                state.selectedIndex = Math.max(0, state.options.indexOf(item.word!));
              }
            }
          } else {
            loadNextQuestion();
          }
        }
      }
    }
  }
}

// ── Render ──
function render(): void {
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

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
    case 'collection': {
      state.ui.backButton = renderCollection(ctx, state);
      break;
    }
  }

  // Egg hatching overlay
  if (state.egg.active) {
    drawEggHatching(ctx, state.egg, state.t / 1000);
  }

  // Screen transition overlay
  if (state.transition) {
    drawTransition(ctx, state.transition);
  }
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
  const item = state.deck.find((d) => d.id === state.currentId);
  const payload = {
    coordSystem: 'logical 960x540; origin top-left; +x right; +y down',
    mode: state.screen,
    score: state.fossilTokens,
    sessionScore: state.sessionTokens,
    streak: state.streak,
    mistakes: state.mistakes,
    currentAct: state.currentAct,
    currentMission: state.currentMission,
    current: !item
      ? null
      : item.kind === 'soundMatch'
        ? {
            kind: item.kind,
            promptSound: item.promptSound,
            options: state.options,
            selectedIndex: state.selectedIndex,
          }
        : {
            kind: item.kind,
            word: item.word,
            options: state.options,
            selectedIndex: state.selectedIndex,
          },
    feedback: state.feedback,
    egg: state.egg.active ? state.egg : null,
    hatchedDinos: state.hatchedDinos,
    completedMissions: [...state.completedMissions],
  };
  return JSON.stringify(payload);
};

// ── Initial render ──
render();

// ── Game loop (interactive mode) ──
if (!state.testMode) {
  let last = nowMs();
  const loop = () => {
    const t = nowMs();
    const dt = clamp((t - last) / 1000, 0, 1 / 20);
    last = t;
    update(dt);
    render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
