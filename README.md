# Amari's Dino Quest

An adaptive, dinosaur-themed reading game for a first- or second-grade learner. The game begins with a short reading check, then places the learner into a systematic sequence of phonemic awareness, phonics, word analysis, fluency, vocabulary, and comprehension practice.

Production: <https://amari-dino-quest.vercel.app>

## Learning sequence

The existing phase IDs remain stable for saved-game compatibility, while the curriculum follows this sequence:

1. **Hatchling Hatchery** — phonemic awareness and letter–sound review.
2. **Bone Builder Basin** — short vowels, CVC/CCVC/CVCC decoding, and encoding.
3. **Swamp of Digraphs** — digraphs and consonant blends.
4. **Volcano of Long Vowels** — silent-e, vowel teams, and irregular high-frequency words.
5. **Raptor Story Ridge** — r-controlled vowels, diphthongs, inflectional endings, multisyllable words, and fluency.
6. **Dino Discovery Lab** — multisyllable decoding, vocabulary, comprehension, and connected text.

Each mission declares an explicit ten-card `activityPlan`: six primary-skill trials, two review trials, and two connected-text/context trials. Connected-text missions use four reading, four comprehension, and two word/vocabulary trials. Every mastery gate must be represented by enough primary trials to satisfy its minimum evidence requirement.

The sequence follows the systematic phonics, word-analysis, and connected-text practices described by the [IES/WWC foundational reading guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/21/Published) and [National Reading Panel findings](https://www.nichd.nih.gov/publications/pubs/nrp/Pages/findings.aspx).

## Progress and mastery

- New and reassessed learners receive up to ten adaptive probes across five instructional bands. Two consecutive misses end the check early.
- A grown-up can hold the skip control for 1.5 seconds to start at foundational review. Skipping creates no mastery evidence.
- Fossil tokens and streak multipliers are rewards only. They cannot complete a mission.
- A mission completes after its ten-card base cycle and all declared mastery gates pass.
- At fifteen attempts without mastery, the game saves the evidence and gives a supportive practice break without unlocking the mission.
- Proficiency uses the latest ten actual outcomes per skill plus lifetime correct/total counts.

## Saved games

Save data remains local to the browser. Version 3 adds explicit placement results and true rolling outcome history.

- v1 and v2 migrations preserve fossil tokens, dinosaurs, glossary words, and settings.
- Instructional mastery, mission completion, and placement are reset so the corrected curriculum can reassess the learner.
- The original pre-v3 JSON is copied to `amari-dino-quest-save-pre-v3-backup` before migration and is never deleted by a migration failure.
- Choosing **New Game** is an explicit full reset and removes both the active save and backup.

No account, backend, analytics, telemetry, or personal data is used.

## Accessibility and mobile behavior

The canvas remains the visual game surface. A synchronized DOM layer provides the real headings, instructions, status messages, buttons, keyboard focus, replay controls, and settings.

- Enter or Space activates the selected control; arrow keys navigate; Escape returns; `F` toggles fullscreen.
- Touch controls are at least 48 CSS pixels.
- Portrait phones place a readable control panel below the canvas; landscape and desktop controls align with the visual canvas.
- Narration, large-text, high-contrast, and reduced-motion preferences are respected.
- `window.render_game_to_text()` exposes the current visible/interactive state, and `window.advanceTime(ms)` provides deterministic test stepping.

## Development and verification

```bash
npm install
npm run dev
npm run check
npm run test:e2e
```

Useful individual commands:

```bash
npm run typecheck
npm run test
npm run build
npx playwright test --project=desktop-chromium
```

Pull requests run typecheck, 13 unit/curriculum tests, a production build, and Playwright checks for desktop Chromium, 375×812 portrait, and 812×375 landscape. Browser coverage includes placement, adult skip, mastery completion, practice break, v2 migration, semantic accessibility, touch sizing, screenshots, and console errors.

## Release procedure

1. Merge only after CI and the Vercel preview pass.
2. Manually check iPhone Safari and Android Chrome in portrait and landscape, including phoneme replay.
3. Confirm the Vercel deployment is tied to the merged commit and reports a clean Git source (`gitDirty: 0`).
4. Promote the canonical alias only with explicit production approval.
5. Keep the prior canonical deployment available as the rollback target until the production smoke test passes.

The recovered live-source baseline is commit `ae5f1d4`; its generated JavaScript matched the previous production bundle at SHA-256 `59567cbff55b804fc01d445021679b373914190c92e75fc9b8bd92f86b375290` before stabilization work began.
