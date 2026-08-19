Original prompt: Implement the Amari Reading Game Recovery and Stabilization plan.

## 2026-08-19

- Recovered the exact source behind the live Vercel game on `codex/amari-reading-recovery`.
- Verified the recovery build matches production SHA-256 `59567cbff55b804fc01d445021679b373914190c92e75fc9b8bd92f86b375290`.
- Recovery baseline committed as `ae5f1d4`.
- Added explicit ten-card activity plans for all 24 missions and wired every declared activity through the deck builder.
- Separated reward tokens from mastery, added a true ten-outcome rolling window, and added a fifteen-attempt practice break.
- Added ten-probe adaptive placement, adult hold-to-skip, starting-phase unlocks, and v1/v2-to-v3 save migration with legacy backup.
- Added synchronized semantic DOM controls, keyboard navigation, portrait/landscape layouts, display settings, reduced-motion handling, `render_game_to_text`, and deterministic time stepping.
- Added Vitest, Playwright, axe accessibility scanning, mobile screenshots, and GitHub Actions CI.
- Final local gate passed: typecheck, 13/13 unit tests, production build, and 9/9 Playwright checks across desktop, 375x812 portrait, and 812x375 landscape.
- Visually inspected placement, First Sounds, sight-word listen-only practice, mission completion, practice break, portrait, and landscape captures. Canvas, DOM controls, and text-render state remained synchronized.
- Published the five requested logical commits to `codex/amari-reading-recovery` and opened draft PR #1.
- GitHub Actions run 32279948693 passed for implementation commit `d708506`.
- Vercel preview deployment `dpl_8qWhj4yGT3eKLqjRAuC9qWq6YtrC` reached Ready without changing the production alias.
- Remaining release work: manual iPhone Safari and Android Chrome checks, review/merge approval, and explicit production approval. The current live deployment remains the rollback target.
