import type { Card, MissionDef } from '../types.js';

export interface ActivityHandler {
  /** Generate distractor options for this card */
  makeOptions(item: Card, mission: MissionDef, rand: () => number): string[];

  /** Speak the card's audio prompt via TTS */
  playPrompt(item: Card): void;

  /** Check if the chosen option is the correct answer */
  checkAnswer(item: Card, choice: string): boolean;

  /** Return the correct answer string (for test mode auto-selection) */
  getCorrectAnswer(item: Card): string;

  /** Render kind-specific content inside the question panel */
  renderPanel(
    ctx: CanvasRenderingContext2D,
    item: Card,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void;

  /** Render kind-specific content on a single option button */
  renderOption(
    ctx: CanvasRenderingContext2D,
    option: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void;
}
