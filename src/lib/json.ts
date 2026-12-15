import type { Deck, Flashcard } from '../types';
import { nowIso } from './date';
import { isDeck, isFlashcard, isObject } from './validate';

export interface ExportBundle {
  version: 1;
  exportedAt: string;
  decks: Deck[];
  cards: Flashcard[];
}

export type ImportResult =
  | { ok: true; decks: Deck[]; cards: Flashcard[] }
  | { ok: false; error: string };

export function serializeExport(decks: Deck[], cards: Flashcard[]): string {
  const bundle: ExportBundle = {
    version: 1,
    exportedAt: nowIso(),
    decks,
    cards,
  };
  return JSON.stringify(bundle, null, 2);
}

/**
 * Validate an imported JSON string. Rejects malformed files and cards whose
 * deck is missing, without touching current data.
 */
export function parseImport(raw: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'فایل JSON معتبر نیست (خطای تجزیه).' };
  }

  if (!isObject(parsed)) {
    return { ok: false, error: 'ساختار فایل باید یک شیء JSON باشد.' };
  }
  if (!Array.isArray(parsed.decks) || !Array.isArray(parsed.cards)) {
    return { ok: false, error: 'فایل باید آرایهٔ decks و cards داشته باشد.' };
  }
  if (!parsed.decks.every(isDeck)) {
    return { ok: false, error: 'حداقل یک مجموعه در فایل نامعتبر است.' };
  }
  if (!parsed.cards.every(isFlashcard)) {
    return { ok: false, error: 'حداقل یک فلش‌کارت در فایل نامعتبر است.' };
  }

  const decks = parsed.decks;
  const deckIds = new Set(decks.map((deck) => deck.id));
  const orphan = parsed.cards.find((card) => !deckIds.has(card.deckId));
  if (orphan) {
    return { ok: false, error: 'کارتی وجود دارد که مجموعهٔ آن در فایل نیست.' };
  }

  return { ok: true, decks, cards: parsed.cards };
}