import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

interface GameTextState {
  mode: string;
  score: number;
  sessionAttempts: number;
  sessionCorrect: number;
  missionOutcome: string;
  current: null | {
    kind: string;
    promptText: string;
    answer?: string;
    word?: string;
    category?: string;
    options: string[];
  };
  completedMissions: string[];
  hatchedDinos: string[];
  glossaryWords: string[];
  placement: null | {
    status: string;
    startingPhase: string;
    skillScores: Record<string, number>;
  };
}

const browserErrors = new WeakMap<Page, string[]>();

async function gameState(page: Page): Promise<GameTextState> {
  return page.evaluate(() => JSON.parse(window.render_game_to_text()) as GameTextState);
}

async function advance(page: Page, ms: number): Promise<void> {
  await page.evaluate((duration) => window.advanceTime(duration), ms);
}

async function gotoFreshGame(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

async function installSaveBeforeLoad(page: Page, save: unknown): Promise<void> {
  await page.addInitScript((value) => {
    localStorage.setItem('amari-dino-quest-save', JSON.stringify(value));
  }, save);
}

function correctAnswer(state: GameTextState): string {
  if (!state.current) throw new Error('No current reading activity');
  return state.current.answer ?? state.current.word ?? state.current.category ?? '';
}

async function answerCurrent(page: Page, correct: boolean): Promise<void> {
  const state = await gameState(page);
  if (!state.current) throw new Error('No current activity to answer');
  const answer = correctAnswer(state);
  const choice = correct ? answer : state.current.options.find((option) => option !== answer);
  if (!choice) throw new Error(`No ${correct ? 'correct' : 'incorrect'} choice for ${answer}`);
  await page.getByRole('button', { name: choice, exact: true }).click();
  await advance(page, 1300);
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.addInitScript(() => {
    window.__vt_pending = new Set();
  });
});

test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page) ?? []).toEqual([]);
});

test('fresh learners enter placement with keyboard and semantic controls', async ({ page }, testInfo) => {
  await gotoFreshGame(page);
  await expect(page.getByRole('heading', { name: "Amari's Dino Quest" })).toBeAttached();

  await page.keyboard.press('Enter');
  await advance(page, 50);
  await expect.poll(async () => (await gameState(page)).mode).toBe('placement');
  await expect(page.getByRole('heading', { name: 'Reading Check' })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Hear again' })).toBeAttached();
  await expect(page.getByRole('button', { name: /Grown-up: hold to skip/ })).toBeAttached();

  const accessibility = await new AxeBuilder({ page }).analyze();
  const serious = accessibility.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''));
  expect(serious).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('desktop-placement.png'), fullPage: true });
});

test('placement records skill scores and unlocks the recommended starting phase', async ({ page }) => {
  await gotoFreshGame(page);
  await page.keyboard.press('Enter');
  await advance(page, 50);

  for (let probe = 0; probe < 10; probe++) await answerCurrent(page, true);
  await advance(page, 500);

  const state = await gameState(page);
  expect(state.mode).toBe('world-select');
  expect(state.placement?.status).toBe('completed');
  expect(state.placement?.startingPhase).toBe('dino-discovery-lab');
  expect(Object.keys(state.placement?.skillScores ?? {})).toHaveLength(10);
  await expect(page.getByRole('button', { name: /Dino Discovery Lab/ })).toBeEnabled();
});

test('grown-up skip requires a hold and creates no mastery evidence', async ({ page }) => {
  await gotoFreshGame(page);
  await page.keyboard.press('Enter');
  await advance(page, 50);
  const skip = page.getByRole('button', { name: /Grown-up: hold to skip/ });
  await skip.dispatchEvent('pointerdown');
  await page.waitForTimeout(1600);
  await skip.dispatchEvent('pointerup');
  await advance(page, 500);

  const state = await gameState(page);
  expect(state.mode).toBe('world-select');
  expect(state.placement).toMatchObject({
    status: 'adult-skipped',
    startingPhase: 'hatchling-hatchery',
    skillScores: {},
  });
});

test('First Sounds completes through curriculum mastery rather than reward totals', async ({ page }, testInfo) => {
  await installSaveBeforeLoad(page, {
    version: 3,
    fossilTokens: 0,
    currentPhase: 'hatchling-hatchery',
    currentMission: 1,
    completedMissions: [],
    hatchedDinos: [],
    glossaryWords: [],
    settings: { largeText: false, narration: false, highContrast: false },
    skillProficiencies: {},
    placement: { status: 'adult-skipped', startingPhase: 'hatchling-hatchery', skillScores: {}, completedAt: 1 },
  });
  await page.goto('/');
  await page.keyboard.press('Enter');
  await advance(page, 500);
  await page.getByRole('button', { name: /Hatchling Hatchery/ }).click();
  await advance(page, 50);
  await page.getByRole('button', { name: 'Start reading activities' }).click();
  await advance(page, 50);
  await page.screenshot({ path: testInfo.outputPath('first-sounds-activity.png'), fullPage: true });

  for (let attempt = 0; attempt < 10; attempt++) await answerCurrent(page, true);
  const state = await gameState(page);
  expect(state.mode).toBe('mission-complete');
  expect(state.missionOutcome).toBe('mastered');
  expect(state.sessionAttempts).toBe(10);
  expect(state.completedMissions).toContain('hatchling-hatchery:1');
  await page.screenshot({ path: testInfo.outputPath('mission-complete.png'), fullPage: true });
});

test('fifteen unsuccessful trials end in a supportive practice break without an unlock', async ({ page }, testInfo) => {
  await installSaveBeforeLoad(page, {
    version: 3,
    fossilTokens: 0,
    currentPhase: 'hatchling-hatchery',
    currentMission: 1,
    completedMissions: [],
    hatchedDinos: [],
    glossaryWords: [],
    settings: { largeText: false, narration: false, highContrast: false },
    skillProficiencies: {},
    placement: { status: 'adult-skipped', startingPhase: 'hatchling-hatchery', skillScores: {}, completedAt: 1 },
  });
  await page.goto('/');
  await page.keyboard.press('Enter');
  await advance(page, 500);
  await page.getByRole('button', { name: /Hatchling Hatchery/ }).click();
  await advance(page, 50);
  await page.getByRole('button', { name: 'Start reading activities' }).click();
  await advance(page, 50);

  for (let attempt = 0; attempt < 15; attempt++) await answerCurrent(page, false);
  const state = await gameState(page);
  expect(state.mode).toBe('practice-break');
  expect(state.missionOutcome).toBe('practice-break');
  expect(state.completedMissions).not.toContain('hatchling-hatchery:1');
  await expect(page.getByRole('heading', { name: 'Great Practice' })).toBeAttached();
  await page.screenshot({ path: testInfo.outputPath('practice-break.png'), fullPage: true });
});

test('sight-word practice asks the learner to listen without displaying the target', async ({ page }, testInfo) => {
  await installSaveBeforeLoad(page, {
    version: 3,
    fossilTokens: 0,
    currentPhase: 'volcano-of-long-vowels',
    currentMission: 4,
    completedMissions: [
      'volcano-of-long-vowels:1',
      'volcano-of-long-vowels:2',
      'volcano-of-long-vowels:3',
    ],
    hatchedDinos: [],
    glossaryWords: [],
    settings: { largeText: false, narration: false, highContrast: false },
    skillProficiencies: {},
    placement: { status: 'completed', startingPhase: 'volcano-of-long-vowels', skillScores: {}, completedAt: 1 },
  });
  await page.goto('/');
  await page.keyboard.press('Enter');
  await advance(page, 500);
  await page.getByRole('button', { name: /Volcano of Long Vowels/ }).click();
  await advance(page, 50);
  await page.getByRole('button', { name: 'Start reading activities' }).click();
  await advance(page, 50);

  let state = await gameState(page);
  for (let attempt = 0; attempt < 10 && state.current?.kind !== 'sightWord'; attempt++) {
    await answerCurrent(page, true);
    state = await gameState(page);
  }

  expect(state.current?.kind).toBe('sightWord');
  const target = state.current!.word!;
  expect(state.current!.promptText.toLowerCase()).not.toContain(target.toLowerCase());
  await expect(page.locator('#game-instructions')).not.toContainText(target, { ignoreCase: true });
  await page.screenshot({ path: testInfo.outputPath('sight-word-listen-only.png'), fullPage: true });
});

test('v2 browser saves preserve rewards and require reassessment', async ({ page }) => {
  await installSaveBeforeLoad(page, {
    version: 2,
    fossilTokens: 77,
    currentPhase: 'raptor-story-ridge',
    currentMission: 4,
    completedMissions: ['raptor-story-ridge:1'],
    hatchedDinos: ['rexy'],
    glossaryWords: ['star'],
    settings: { largeText: false, narration: false, highContrast: false },
    skillProficiencies: { 'passage-fluency': { correct: 9, total: 10, recentCorrect: 9, recentTotal: 10 } },
    placement: null,
  });
  await page.goto('/');
  const state = await gameState(page);
  expect(state.score).toBe(77);
  expect(state.hatchedDinos).toEqual(['rexy']);
  expect(state.glossaryWords).toEqual(['star']);
  expect(state.completedMissions).toEqual([]);
  expect(state.placement).toBeNull();
  expect(await page.evaluate(() => Boolean(localStorage.getItem('amari-dino-quest-save-pre-v3-backup')))).toBe(true);
  await page.keyboard.press('Enter');
  expect((await gameState(page)).mode).toBe('placement');
});

test('@mobile responsive controls fill the phone and remain touch-sized', async ({ page }, testInfo) => {
  await gotoFreshGame(page);
  await page.keyboard.press('Enter');
  await advance(page, 50);
  expect((await gameState(page)).mode).toBe('placement');
  const viewport = page.viewportSize()!;
  const canvasBox = await page.locator('canvas').boundingBox();
  const panelBox = await page.locator('#game-controls').boundingBox();
  expect(canvasBox).not.toBeNull();
  expect(panelBox).not.toBeNull();

  const optionButtons = page.locator('.game-control').filter({ hasNotText: 'Grown-up' });
  for (let index = 0; index < await optionButtons.count(); index++) {
    const box = await optionButtons.nth(index).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
  }

  if (viewport.height > viewport.width) {
    expect(panelBox!.y).toBeGreaterThanOrEqual(canvasBox!.y + canvasBox!.height - 1);
    expect(panelBox!.height).toBeGreaterThan(viewport.height * 0.45);
  } else {
    expect(canvasBox!.x).toBeGreaterThanOrEqual(0);
    expect(canvasBox!.x + canvasBox!.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(canvasBox!.y).toBeGreaterThanOrEqual(0);
    expect(canvasBox!.y + canvasBox!.height).toBeLessThanOrEqual(viewport.height + 1);
    expect(canvasBox!.width).toBeGreaterThan(viewport.width * 0.75);
    expect(canvasBox!.height).toBeGreaterThan(viewport.height * 0.9);
  }

  await page.screenshot({ path: testInfo.outputPath(`${testInfo.project.name}-placement.png`), fullPage: true });
});
