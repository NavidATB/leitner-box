import type { AppData, Deck, Flashcard, Settings, StudySession } from '../types';
import { isDeck, isFlashcard, isObject, isSettings, isStudySession } from './validate';

const STORAGE_KEY = 'leitner-box:v1';

export const DEFAULT_SETTINGS: Settings = {
  useMinutesForTesting: false,
};

export function emptyData(): AppData {
  return {
    decks: [],
    cards: [],
    settings: { ...DEFAULT_SETTINGS },
    session: null,
  };
}

/**
 * Normalize arbitrary parsed data into a safe AppData.
 * Invalid decks/cards are dropped; cards whose deck is missing are dropped too.
 */
export function normalizeData(parsed: unknown): AppData {
  if (!isObject(parsed)) return emptyData();

  const decks: Deck[] = Array.isArray(parsed.decks) ? parsed.decks.filter(isDeck) : [];
  const deckIds = new Set(decks.map((deck) => deck.id));
  const cards: Flashcard[] = Array.isArray(parsed.cards)
    ? parsed.cards.filter(isFlashcard).filter((card) => deckIds.has(card.deckId))
    : [];

  const settings: Settings = isSettings(parsed.settings)
    ? { useMinutesForTesting: parsed.settings.useMinutesForTesting }
    : { ...DEFAULT_SETTINGS };

  let session: StudySession | null = null;
  if (isStudySession(parsed.session) && deckIds.has(parsed.session.deckId)) {
    session = parsed.session;
  }

  return { decks, cards, settings, session };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed: unknown = JSON.parse(raw);
    return normalizeData(parsed);
  } catch {
    // Corrupt JSON or unavailable storage: fall back to empty data without crashing.
    return emptyData();
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota / privacy-mode errors; the app keeps working in memory.
  }
}