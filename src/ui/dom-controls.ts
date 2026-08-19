import { LOGICAL_H, LOGICAL_W } from '../constants.js';
import type { Rect, Screen } from '../types.js';

export interface DomControl {
  id: string;
  label: string;
  rect?: Rect;
  disabled?: boolean;
  current?: boolean;
  utility?: boolean;
  holdMs?: number;
  onActivate: () => void;
}

export interface DomControlView {
  screen: Screen;
  heading: string;
  instructions: string;
  status: string;
  liveMessage: string;
  controls: DomControl[];
  largeText: boolean;
  highContrast: boolean;
}

const heading = document.getElementById('game-heading') as HTMLHeadingElement;
const instructions = document.getElementById('game-instructions') as HTMLParagraphElement;
const status = document.getElementById('game-status') as HTMLParagraphElement;
const actions = document.getElementById('game-actions') as HTMLDivElement;
const utilities = document.getElementById('game-utilities') as HTMLDivElement;

let latestControls = new Map<string, DomControl>();
let lastSignature = '';
let lastScreen: Screen | null = null;

function rectStyles(button: HTMLButtonElement, rect: Rect | undefined): void {
  if (!rect) return;
  button.style.setProperty('--x', String((rect.x / LOGICAL_W) * 100));
  button.style.setProperty('--y', String((rect.y / LOGICAL_H) * 100));
  button.style.setProperty('--w', String((rect.w / LOGICAL_W) * 100));
  button.style.setProperty('--h', String((rect.h / LOGICAL_H) * 100));
}

function wireHold(button: HTMLButtonElement, control: DomControl): void {
  let timer: number | null = null;
  let fired = false;
  const start = () => {
    if (control.disabled || timer !== null) return;
    fired = false;
    timer = window.setTimeout(() => {
      fired = true;
      latestControls.get(control.id)?.onActivate();
      timer = null;
    }, control.holdMs);
  };
  const stop = () => {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  };

  button.addEventListener('pointerdown', start);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      start();
    }
  });
  button.addEventListener('keyup', (event) => {
    if (event.key === 'Enter' || event.key === ' ') stop();
  });
  button.addEventListener('click', (event) => {
    event.preventDefault();
    if (!fired) status.textContent = `Keep holding ${control.label.toLowerCase()}.`;
  });
}

function createButton(control: DomControl): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `game-control${control.utility ? ' game-control--utility' : ''}`;
  button.dataset.controlId = control.id;
  button.textContent = control.label;
  button.setAttribute('aria-label', control.label);
  button.setAttribute('aria-describedby', 'game-instructions');
  if (control.disabled) {
    button.disabled = true;
    button.setAttribute('aria-disabled', 'true');
  }
  if (control.current) button.setAttribute('aria-current', 'true');
  rectStyles(button, control.rect);

  if (control.holdMs) {
    wireHold(button, control);
  } else {
    button.addEventListener('click', () => {
      const latest = latestControls.get(control.id);
      if (!latest?.disabled) latest?.onActivate();
    });
  }
  return button;
}

export function updateDomControls(view: DomControlView): void {
  document.body.classList.toggle('large-text', view.largeText);
  document.body.classList.toggle('high-contrast', view.highContrast);
  heading.textContent = view.heading;
  instructions.textContent = view.instructions;
  status.textContent = view.liveMessage || view.status;

  latestControls = new Map(view.controls.map((control) => [control.id, control]));
  const signature = JSON.stringify(view.controls.map((control) => ({
    id: control.id,
    label: control.label,
    rect: control.rect,
    disabled: control.disabled,
    current: control.current,
    utility: control.utility,
    holdMs: control.holdMs,
  })));

  if (signature !== lastSignature) {
    const actionButtons = view.controls.filter((control) => !control.utility).map(createButton);
    const utilityButtons = view.controls.filter((control) => control.utility).map(createButton);
    actions.replaceChildren(...actionButtons);
    utilities.replaceChildren(...utilityButtons);
    lastSignature = signature;

    if (lastScreen !== null && lastScreen !== view.screen) {
      window.setTimeout(() => actionButtons.find((button) => !button.disabled)?.focus(), 0);
    }
  }
  lastScreen = view.screen;
}
