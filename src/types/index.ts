export type Box = 1 | 2 | 3 | 4 | 5;

export interface Deck {
  id: string;
  name: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  box: Box;
  /** ISO timestamp of the next scheduled review. */
  nextReviewAt: string;
  createdAt: string;
  /** Set only on cards generated from a cloze text. */
  clozeGroupId?: string;
  /** The blank content this cloze card hides (used when re-parsing edits). */
  clozeBlank?: string;
  /** The original cloze template (with all [[...]] blanks) for editing. */
  clozeTemplate?: string;
}

export type SessionMode = 'normal' | 'timed';
export type AnswerResult = 'correct' | 'wrong';

export interface SessionAnswer {
  cardId: string;
  result: AnswerResult;
  answeredAt: string;
  fromBox: Box;
  toBox: Box;
  prevNextReviewAt: string;
  nextReviewAt: string;
  timedOut: boolean;
}

export interface StudySession {
  id: string;
  deckId: string;
  mode: SessionMode;
  cardIds: string[];
  currentIndex: number;
  answers: SessionAnswer[];
  startedAt: string;
  finishedAt: string | null;
}

export interface Settings {
  /** When true, review intervals are computed in minutes instead of days (for testing). */
  useMinutesForTesting: boolean;
}

export interface AppData {
  decks: Deck[];
  cards: Flashcard[];
  settings: Settings;
  /** The active or most recently finished study session. */
  session: StudySession | null;
}

export type ActionResult = { ok: true } | { ok: false; error: string };

export type StartSessionResult =
  | { ok: true }
  | { ok: false; error: string; nextReviewAt?: string };