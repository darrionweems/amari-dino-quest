import { LOGICAL_W, LOGICAL_H } from './constants.js';
import type { GameState, Rect } from './types.js';

export function pointerToLogical(
  e: PointerEvent | MouseEvent | Touch,
  canvas: HTMLCanvasElement,
): { x: number; y: number } {
  const r = canvas.getBoundingClientRect();
  const clientX = 'clientX' in e ? e.clientX : 0;
  const clientY = 'clientY' in e ? e.clientY : 0;
  const x = ((clientX - r.left) / r.width) * LOGICAL_W;
  const y = ((clientY - r.top) / r.height) * LOGICAL_H;
  return { x, y };
}

export function hitTest(x: number, y: number, rect: Rect | null): boolean {
  if (!rect) return false;
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function hitTestList(x: number, y: number, rects: Rect[]): number {
  for (let i = 0; i < rects.length; i++) {
    if (hitTest(x, y, rects[i])) return i;
  }
  return -1;
}

export function attachInputs(
  canvas: HTMLCanvasElement,
  state: GameState,
  onPointerDown: (x: number, y: number) => void,
  onResize: () => void,
): void {
  window.addEventListener('resize', onResize);
  document.addEventListener('fullscreenchange', onResize);

  canvas.addEventListener('pointermove', (e) => {
    const p = pointerToLogical(e, canvas);
    state.pointer.x = p.x;
    state.pointer.y = p.y;
  });

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture?.(e.pointerId);
    const p = pointerToLogical(e, canvas);
    state.pointer.down = true;
    onPointerDown(p.x, p.y);
  });

  window.addEventListener('pointerup', () => {
    state.pointer.down = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'f') {
      const el = document.documentElement;
      if (!document.fullscreenElement) {
        el.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      return;
    }

    if (e.target instanceof HTMLButtonElement) return;

    const activate = (rect: Rect | undefined | null) => {
      if (!rect) return;
      onPointerDown(rect.x + rect.w / 2, rect.y + rect.h / 2);
    };
    const move = (length: number, delta: number) => {
      if (length <= 0) return;
      state.selectedIndex = (state.selectedIndex + delta + length) % length;
    };

    if (e.key === 'Escape') {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else if (state.screen !== 'menu') {
        activate(state.ui.backButton);
      }
      return;
    }

    const isPrevious = e.code === 'ArrowLeft' || e.code === 'ArrowUp';
    const isNext = e.code === 'ArrowRight' || e.code === 'ArrowDown';
    const isActivate = e.code === 'Enter' || e.code === 'Space';

    if (state.screen === 'menu') {
      if (isPrevious) move(state.ui.menuButtons.length, -1);
      if (isNext) move(state.ui.menuButtons.length, 1);
      if (isActivate) activate(state.ui.menuButtons[state.selectedIndex]);
    } else if (state.screen === 'world-select') {
      if (isPrevious) move(state.ui.worldZones.length, -1);
      if (isNext) move(state.ui.worldZones.length, 1);
      if (isActivate) activate(state.ui.worldZones[state.selectedIndex]);
    } else if (state.screen === 'play' || state.screen === 'placement') {
      if (isPrevious) move(state.ui.optionRects.length, -1);
      if (isNext) move(state.ui.optionRects.length, 1);
      if (e.key.toLowerCase() === 'r' && state.screen === 'play') activate(state.ui.hearAgainRect);
      if (isActivate) {
        const option = state.ui.optionRects[state.selectedIndex];
        if (option) activate(option);
        else if (state.screen === 'play') onPointerDown(LOGICAL_W / 2, LOGICAL_H / 2);
      }
    } else if (state.screen === 'mission-complete' || state.screen === 'practice-break' || state.screen === 'collection') {
      if (isActivate) activate(state.ui.backButton);
    }

    if (isPrevious || isNext || isActivate) {
      e.preventDefault();
    }
  });
}
