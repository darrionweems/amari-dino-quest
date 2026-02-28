import { LOGICAL_W, LOGICAL_H } from '../constants.js';

let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;

export function initCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  canvas = document.getElementById('game') as HTMLCanvasElement;
  ctx = canvas.getContext('2d', { alpha: true })!;
  resizeCanvas();
  return { canvas, ctx };
}

export function resizeCanvas(): void {
  const dpr = window.devicePixelRatio || 1;
  const r = canvas.getBoundingClientRect();
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  ctx.setTransform(canvas.width / LOGICAL_W, 0, 0, canvas.height / LOGICAL_H, 0, 0);
}

export function getCtx(): CanvasRenderingContext2D {
  return ctx;
}

export function getCanvas(): HTMLCanvasElement {
  return canvas;
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
