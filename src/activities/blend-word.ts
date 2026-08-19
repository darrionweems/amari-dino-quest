import type { ActivityHandler } from './activity.js';
import type { Card, MissionDef } from '../types.js';
import { font, PALETTE } from '../constants.js';
import { getWordsBySet, ALL_WORDS } from '../content/words.js';
import { wordToSoundsAdvanced } from '../content/graphemes.js';
import { cancelPendingSpeech, safeSpeakDelayed, scheduleAudioTimer } from '../audio.js';
import { playPhonemeSound } from '../audio/phoneme-synth.js';

export const blendWordHandler: ActivityHandler = {
  makeOptions(item: Card, mission: MissionDef, rand: () => number): string[] {
    const words = getWordsBySet(mission.wordSet).map((w) => w.word);
    const opts = new Set<string>([item.word!]);
    while (opts.size < Math.min(3, words.length)) {
      opts.add(words[Math.floor(rand() * words.length)]);
    }
    return [...opts].sort(() => rand() - 0.5);
  },

  playPrompt(item: Card): void {
    if (item.word) {
      // Cancel any pending speech from previous question
      cancelPendingSpeech();
      const sounds = wordToSoundsAdvanced(item.word);
      // Play each phoneme with synthesized sound, then speak the full word
      sounds.forEach((s, i) => {
        scheduleAudioTimer(() => playPhonemeSound(s), i * 600);
      });
      safeSpeakDelayed(item.word!, sounds.length * 600 + 400);
    }
  },

  checkAnswer(item: Card, choice: string): boolean {
    return choice === item.word;
  },

  getCorrectAnswer(item: Card): string {
    return item.word!;
  },

  renderPanel(ctx: CanvasRenderingContext2D, item: Card, x: number, y: number): void {
    ctx.fillStyle = PALETTE.text;
    ctx.font = font(800, 24);
    ctx.fillText(item.promptText, x + 26, y + 44);

    if (item.word) {
      const sounds = wordToSoundsAdvanced(item.word);
      ctx.fillStyle = PALETTE.textLight;
      ctx.font = font(900, 36);
      ctx.fillText(sounds.join('  \u00b7  '), x + 26, y + 95);
      ctx.font = font(700, 20);
      ctx.fillStyle = PALETTE.text;
      ctx.fillText('Pick the word:', x + 26, y + 128);
    }
  },

  renderOption(ctx: CanvasRenderingContext2D, option: string, x: number, y: number, w: number, _h: number): void {
    const wordDef = ALL_WORDS.find((dw) => dw.word === option);
    const emoji = wordDef?.emoji ?? '\u2b50';

    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '32px serif';
    ctx.fillText(emoji, x + w / 2, y + 40);

    ctx.font = font(900, 40);
    ctx.fillText(option, x + w / 2, y + 84);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  },
};
