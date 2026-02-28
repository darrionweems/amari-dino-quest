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
    }

    if (state.screen !== 'play') return;

    if (e.code === 'ArrowLeft') state.selectedIndex = (state.selectedIndex + 2) % 3;
    if (e.code === 'ArrowRight') state.selectedIndex = (state.selectedIndex + 1) % 3;
    if (e.code === 'Enter' || e.code === 'Space') {
      onPointerDown(
        state.ui.optionRects[state.selectedIndex]?.x ?? 0,
        state.ui.optionRects[state.selectedIndex]?.y ?? 0,
      );
    }
  });
}
