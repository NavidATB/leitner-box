import type { AnswerResult, Box, Flashcard } from '../types';
import { isPast } from './date';

/** Review interval (in days) for each Leitner box. */
export const BOX_INTERVALS_DAYS: Record<Box, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 8,
  5: 16,
};

/** The box a card moves to for a correct answer. Box 5 stays at 5. */
const NEXT_BOX_ON_CORRECT: Record<Box, Box> = {
  1: 2,
  2: 3,
  3: 4,
  4: 5,
  5: 5,
};

/**
 * Leitner transition rule, independent from any UI:
 * - correct answer -> next box (box 5 stays 5)
 * - wrong answer   -> box 1
 */
export function nextBox(current: Box, result: AnswerResult): Box {
  if (result === 'wrong') return 1;
  return NEXT_BOX_ON_CORRECT[current];
}

/** Interval length in milliseconds for a box. */
export function intervalMs(box: Box, useMinutes: boolean): number {
  const days = BOX_INTERVALS_DAYS[box];
  const msPerDay = 24 * 60 * 60 * 1000;
  return useMinutes ? days * 60 * 1000 : days * msPerDay;
}

/** Next review timestamp (ISO) computed from the NEW box. */
export function computeNextReviewAt(
  box: Box,
  useMinutes: boolean,
  from: number = Date.now(),
): string {
  return new Date(from + intervalMs(box, useMinutes)).toISOString();
}

export function isDue(card: Flashcard, now: number = Date.now()): boolean {
  return isPast(card.nextReviewAt, now);
}