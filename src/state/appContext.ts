import { createContext, useContext } from 'react';
import type {
  ActionResult,
  AnswerResult,
  Deck,
  Flashcard,
  SessionMode,
  Settings,
  StartSessionResult,
  StudySession,
} from '../types';

export interface AppContextValue {
  decks: Deck[];
  cards: Flashcard[];
  settings: Settings;
  session: StudySession | null;
  canUndo: boolean;
  canRedo: boolean;

  createDeck: (name: string) => ActionResult;
  renameDeck: (id: string, name: string) => ActionResult;
  deleteDeck: (id: string) => void;

  createCard: (deckId: string, question: string, answer: string) => ActionResult;
  updateCard: (id: string, question: string, answer: string) => ActionResult;
  deleteCard: (id: string) => void;

  createCloze: (deckId: string, text: string) => ActionResult;
  updateCloze: (groupId: string, text: string) => ActionResult;

  updateSettings: (patch: Partial<Settings>) => void;

  startSession: (deckId: string, mode: SessionMode) => StartSessionResult;
  answerCurrent: (result: AnswerResult, timedOut?: boolean) => void;
  undoAnswer: () => void;
  redoAnswer: () => void;
  finishSession: () => void;
  clearSession: () => void;

  exportJson: () => string;
  importJson: (raw: string) => ActionResult;
  resetAll: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}