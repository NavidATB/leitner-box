import type {
  Box,
  Deck,
  Flashcard,
  SessionAnswer,
  Settings,
  StudySession,
} from '../types';

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function isBox(value: unknown): value is Box {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function isDeck(value: unknown): value is Deck {
  if (!isObject(value)) return false;
  return isNonEmptyString(value.id) && isNonEmptyString(value.name) && isIsoDate(value.createdAt);
}

export function isFlashcard(value: unknown): value is Flashcard {
  if (!isObject(value)) return false;
  const validCore =
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.deckId) &&
    isNonEmptyString(value.question) &&
    isNonEmptyString(value.answer) &&
    isBox(value.box) &&
    isIsoDate(value.nextReviewAt) &&
    isIsoDate(value.createdAt);
  if (!validCore) return false;
  if (value.clozeGroupId !== undefined && !isNonEmptyString(value.clozeGroupId)) return false;
  if (value.clozeBlank !== undefined && typeof value.clozeBlank !== 'string') return false;
  if (value.clozeTemplate !== undefined && typeof value.clozeTemplate !== 'string') return false;
  return true;
}

export function isSettings(value: unknown): value is Settings {
  if (!isObject(value)) return false;
  return typeof value.useMinutesForTesting === 'boolean';
}

export function isSessionAnswer(value: unknown): value is SessionAnswer {
  if (!isObject(value)) return false;
  return (
    isNonEmptyString(value.cardId) &&
    (value.result === 'correct' || value.result === 'wrong') &&
    isIsoDate(value.answeredAt) &&
    isBox(value.fromBox) &&
    isBox(value.toBox) &&
    isIsoDate(value.prevNextReviewAt) &&
    isIsoDate(value.nextReviewAt) &&
    typeof value.timedOut === 'boolean'
  );
}

export function isStudySession(value: unknown): value is StudySession {
  if (!isObject(value)) return false;
  const validCore =
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.deckId) &&
    (value.mode === 'normal' || value.mode === 'timed') &&
    Array.isArray(value.cardIds) &&
    value.cardIds.every((id) => typeof id === 'string') &&
    typeof value.currentIndex === 'number' &&
    value.currentIndex >= 0 &&
    Array.isArray(value.answers) &&
    value.answers.every(isSessionAnswer) &&
    isIsoDate(value.startedAt);
  if (!validCore) return false;
  if (value.finishedAt !== null && !isIsoDate(value.finishedAt)) return false;
  return true;
}