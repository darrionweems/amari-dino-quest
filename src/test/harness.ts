// Test harness utilities
// The advanceTime and render_game_to_text functions are attached to window in main.ts
// This file is kept for future test utilities

export function getTestState(): string {
  return window.render_game_to_text();
}

export function advance(ms: number): Promise<void> {
  return window.advanceTime(ms);
}
