import type { StudySession } from '../types';

export interface SessionStats {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  successRate: number;
  durationMs: number;
  boxChanged: number;
  timedOut: number;
}

/** Derive all result-page metrics from a session (pure, UI-independent). */
export function computeSessionStats(session: StudySession, now: number = Date.now()): SessionStats {
  const answered = session.answers.length;
  const correct = session.answers.filter((answer) => answer.result === 'correct').length;
  const wrong = answered - correct;
  const successRate = answered === 0 ? 0 : Math.round((correct / answered) * 100);
  const end = session.finishedAt ? Date.parse(session.finishedAt) : now;
  const durationMs = Math.max(0, end - Date.parse(session.startedAt));
  const boxChanged = session.answers.filter((answer) => answer.fromBox !== answer.toBox).length;
  const timedOut = session.answers.filter((answer) => answer.timedOut).length;

  return {
    total: session.cardIds.length,
    answered,
    correct,
    wrong,
    successRate,
    durationMs,
    boxChanged,
    timedOut,
  };
}