import type { CardKind } from '../types.js';
import type { ActivityHandler } from './activity.js';

const handlers = new Map<CardKind, ActivityHandler>();

export function registerActivity(kind: CardKind, handler: ActivityHandler): void {
  handlers.set(kind, handler);
}

export function getActivityHandler(kind: CardKind): ActivityHandler {
  const h = handlers.get(kind);
  if (!h) throw new Error(`No activity handler registered for kind: ${kind}`);
  return h;
}

export function getRegisteredActivityKinds(): CardKind[] {
  return [...handlers.keys()];
}
