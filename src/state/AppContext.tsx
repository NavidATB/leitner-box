import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type {
  ActionResult,
  AnswerResult,
  AppData,
  Deck,
  Flashcard,
  SessionAnswer,
  SessionMode,
  Settings,
  StartSessionResult,
  StudySession,
} from '../types';
import { buildClozeQuestion, parseCloze } from '../lib/cloze';
import { nowIso } from '../lib/date';
import { createId } from '../lib/id';
import { parseImport, serializeExport } from '../lib/json';
import { computeNextReviewAt, isDue, nextBox } from '../lib/leitner';
import { emptyData, loadData, saveData } from '../lib/storage';

interface AppContextValue {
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

const AppContext = createContext<AppContextValue | null>(null);

function hasDuplicateName(decks: Deck[], name: string, exceptId?: string): boolean {
  const normalized = name.trim().toLowerCase();
  return decks.some(
    (deck) => deck.id !== exceptId && deck.name.trim().toLowerCase() === normalized,
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData());
  const [redoStack, setRedoStack] = useState<SessionAnswer[]>([]);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const createDeck = useCallback(
    (name: string): ActionResult => {
      const trimmed = name.trim();
      if (!trimmed) return { ok: false, error: 'نام مجموعه نمی‌تواند خالی باشد.' };
      if (hasDuplicateName(data.decks, trimmed)) {
        return { ok: false, error: 'مجموعه‌ای با این نام از قبل وجود دارد.' };
      }
      const deck: Deck = { id: createId(), name: trimmed, createdAt: nowIso() };
      setData((prev) => ({ ...prev, decks: [...prev.decks, deck] }));
      return { ok: true };
    },
    [data.decks],
  );

  const renameDeck = useCallback(
    (id: string, name: string): ActionResult => {
      const trimmed = name.trim();
      if (!trimmed) return { ok: false, error: 'نام مجموعه نمی‌تواند خالی باشد.' };
      if (hasDuplicateName(data.decks, trimmed, id)) {
        return { ok: false, error: 'مجموعه‌ای با این نام از قبل وجود دارد.' };
      }
      setData((prev) => ({
        ...prev,
        decks: prev.decks.map((deck) => (deck.id === id ? { ...deck, name: trimmed } : deck)),
      }));
      return { ok: true };
    },
    [data.decks],
  );

  const deleteDeck = useCallback((id: string) => {
    setData((prev) => {
      const session =
        prev.session && prev.session.deckId === id ? null : prev.session;
      return {
        ...prev,
        decks: prev.decks.filter((deck) => deck.id !== id),
        cards: prev.cards.filter((card) => card.deckId !== id),
        session,
      };
    });
  }, []);

  const createCard = useCallback(
    (deckId: string, question: string, answer: string): ActionResult => {
      const q = question.trim();
      const a = answer.trim();
      if (!q) return { ok: false, error: 'متن سؤال نمی‌تواند خالی باشد.' };
      if (!a) return { ok: false, error: 'متن پاسخ نمی‌تواند خالی باشد.' };
      if (!data.decks.some((deck) => deck.id === deckId)) {
        return { ok: false, error: 'مجموعه یافت نشد.' };
      }
      const createdAt = nowIso();
      const card: Flashcard = {
        id: createId(),
        deckId,
        question: q,
        answer: a,
        box: 1,
        nextReviewAt: createdAt,
        createdAt,
      };
      setData((prev) => ({ ...prev, cards: [...prev.cards, card] }));
      return { ok: true };
    },
    [data.decks],
  );

  const updateCard = useCallback(
    (id: string, question: string, answer: string): ActionResult => {
      const q = question.trim();
      const a = answer.trim();
      if (!q) return { ok: false, error: 'متن سؤال نمی‌تواند خالی باشد.' };
      if (!a) return { ok: false, error: 'متن پاسخ نمی‌تواند خالی باشد.' };
      setData((prev) => ({
        ...prev,
        cards: prev.cards.map((card) =>
          card.id === id ? { ...card, question: q, answer: a } : card,
        ),
      }));
      return { ok: true };
    },
    [],
  );

  const deleteCard = useCallback((id: string) => {
    setData((prev) => {
      const cards = prev.cards.filter((card) => card.id !== id);
      let session = prev.session;
      if (session && session.cardIds.includes(id)) {
        const removedIndex = session.cardIds.indexOf(id);
        const cardIds = session.cardIds.filter((cardId) => cardId !== id);
        let currentIndex = session.currentIndex;
        if (removedIndex < currentIndex) currentIndex -= 1;
        const finishedAt =
          currentIndex >= cardIds.length ? session.finishedAt ?? nowIso() : session.finishedAt;
        session = { ...session, cardIds, currentIndex, finishedAt };
      }
      return { ...prev, cards, session };
    });
  }, []);

  const createCloze = useCallback(
    (deckId: string, text: string): ActionResult => {
      if (!data.decks.some((deck) => deck.id === deckId)) {
        return { ok: false, error: 'مجموعه یافت نشد.' };
      }
      const parsed = parseCloze(text);
      if (!parsed.ok) return { ok: false, error: parsed.error };

      const groupId = createId();
      const createdAt = nowIso();
      const newCards: Flashcard[] = parsed.blanks.map((blank, index) => ({
        id: createId(),
        deckId,
        question: buildClozeQuestion(text, index),
        answer: blank,
        box: 1,
        nextReviewAt: createdAt,
        createdAt,
        clozeGroupId: groupId,
        clozeBlank: blank,
        clozeTemplate: text,
      }));
      setData((prev) => ({ ...prev, cards: [...prev.cards, ...newCards] }));
      return { ok: true };
    },
    [data.decks],
  );

  const updateCloze = useCallback(
    (groupId: string, text: string): ActionResult => {
      const existing = data.cards.filter((card) => card.clozeGroupId === groupId);
      if (existing.length === 0) return { ok: false, error: 'کارت جای خالی یافت نشد.' };
      const parsed = parseCloze(text);
      if (!parsed.ok) return { ok: false, error: parsed.error };

      const deckId = existing[0].deckId;
      const buckets = new Map<string, Flashcard[]>();
      for (const card of existing) {
        const key = card.clozeBlank ?? '';
        const list = buckets.get(key) ?? [];
        list.push(card);
        buckets.set(key, list);
      }

      const createdAt = nowIso();
      const nextCards: Flashcard[] = parsed.blanks.map((blank, index) => {
        const bucket = buckets.get(blank);
        const reused = bucket && bucket.length > 0 ? bucket.shift() : undefined;
        const question = buildClozeQuestion(text, index);
        if (reused) {
          // Preserve box and nextReviewAt for cards that still exist.
          return { ...reused, question, answer: blank, clozeBlank: blank, clozeTemplate: text };
        }
        return {
          id: createId(),
          deckId,
          question,
          answer: blank,
          box: 1,
          nextReviewAt: createdAt,
          createdAt,
          clozeGroupId: groupId,
          clozeBlank: blank,
          clozeTemplate: text,
        };
      });

      const existingIds = new Set(existing.map((card) => card.id));
      setData((prev) => ({
        ...prev,
        cards: [...prev.cards.filter((card) => !existingIds.has(card.id)), ...nextCards],
      }));
      return { ok: true };
    },
    [data.cards],
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const startSession = useCallback(
    (deckId: string, mode: SessionMode): StartSessionResult => {
      const deckCards = data.cards.filter((card) => card.deckId === deckId);
      if (deckCards.length === 0) {
        return { ok: false, error: 'این مجموعه هیچ کارتی ندارد.' };
      }
      const due = deckCards
        .filter((card) => isDue(card))
        .sort((a, b) => Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt));
      if (due.length === 0) {
        const nearest = deckCards.reduce((min, card) =>
          Date.parse(card.nextReviewAt) < Date.parse(min.nextReviewAt) ? card : min,
        );
        return {
          ok: false,
          error: 'هیچ کارت سررسیدشده‌ای برای مرور وجود ندارد.',
          nextReviewAt: nearest.nextReviewAt,
        };
      }
      const session: StudySession = {
        id: createId(),
        deckId,
        mode,
        cardIds: due.map((card) => card.id),
        currentIndex: 0,
        answers: [],
        startedAt: nowIso(),
        finishedAt: null,
      };
      setData((prev) => ({ ...prev, session }));
      setRedoStack([]);
      return { ok: true };
    },
    [data.cards],
  );

  const answerCurrent = useCallback((result: AnswerResult, timedOut = false) => {
    setData((prev) => {
      const session = prev.session;
      if (!session || session.finishedAt) return prev;
      const cardId = session.cardIds[session.currentIndex];
      if (!cardId) return prev;
      const card = prev.cards.find((item) => item.id === cardId);
      if (!card) return prev;

      const toBox = nextBox(card.box, result);
      const nextReviewAt = computeNextReviewAt(toBox, prev.settings.useMinutesForTesting);
      const answer: SessionAnswer = {
        cardId,
        result,
        answeredAt: nowIso(),
        fromBox: card.box,
        toBox,
        prevNextReviewAt: card.nextReviewAt,
        nextReviewAt,
        timedOut,
      };
      const cards = prev.cards.map((item) =>
        item.id === cardId ? { ...item, box: toBox, nextReviewAt } : item,
      );
      const currentIndex = session.currentIndex + 1;
      const finishedAt = currentIndex >= session.cardIds.length ? nowIso() : null;
      return {
        ...prev,
        cards,
        session: {
          ...session,
          answers: [...session.answers, answer],
          currentIndex,
          finishedAt,
        },
      };
    });
    setRedoStack([]);
  }, []);

  const undoAnswer = useCallback(() => {
    const session = data.session;
    if (!session || session.finishedAt || session.mode !== 'normal') return;
    if (session.answers.length === 0) return;
    const last = session.answers[session.answers.length - 1];
    setRedoStack((stack) => [...stack, last]);
    setData((prev) => {
      const current = prev.session;
      if (!current) return prev;
      const cards = prev.cards.map((item) =>
        item.id === last.cardId
          ? { ...item, box: last.fromBox, nextReviewAt: last.prevNextReviewAt }
          : item,
      );
      return {
        ...prev,
        cards,
        session: {
          ...current,
          answers: current.answers.slice(0, -1),
          currentIndex: Math.max(0, current.currentIndex - 1),
        },
      };
    });
  }, [data.session]);

  const redoAnswer = useCallback(() => {
    const session = data.session;
    if (!session || session.finishedAt || session.mode !== 'normal') return;
    if (redoStack.length === 0) return;
    const answer = redoStack[redoStack.length - 1];
    setRedoStack((stack) => stack.slice(0, -1));
    setData((prev) => {
      const current = prev.session;
      if (!current) return prev;
      const cards = prev.cards.map((item) =>
        item.id === answer.cardId
          ? { ...item, box: answer.toBox, nextReviewAt: answer.nextReviewAt }
          : item,
      );
      const currentIndex = current.currentIndex + 1;
      const finishedAt =
        currentIndex >= current.cardIds.length ? nowIso() : current.finishedAt;
      return {
        ...prev,
        cards,
        session: {
          ...current,
          answers: [...current.answers, answer],
          currentIndex,
          finishedAt,
        },
      };
    });
  }, [data.session, redoStack]);

  const finishSession = useCallback(() => {
    setData((prev) => {
      const session = prev.session;
      if (!session || session.finishedAt) return prev;
      return { ...prev, session: { ...session, finishedAt: nowIso() } };
    });
    setRedoStack([]);
  }, []);

  const clearSession = useCallback(() => {
    setData((prev) => ({ ...prev, session: null }));
    setRedoStack([]);
  }, []);

  const exportJson = useCallback(() => serializeExport(data.decks, data.cards), [data.decks, data.cards]);

  const importJson = useCallback((raw: string): ActionResult => {
    const result = parseImport(raw);
    if (!result.ok) return result;
    setData((prev) => ({
      ...prev,
      decks: result.decks,
      cards: result.cards,
      session: null,
    }));
    setRedoStack([]);
    return { ok: true };
  }, []);

  const resetAll = useCallback(() => {
    setData(emptyData());
    setRedoStack([]);
  }, []);

  const canUndo =
    !!data.session &&
    !data.session.finishedAt &&
    data.session.mode === 'normal' &&
    data.session.answers.length > 0;
  const canRedo =
    !!data.session && !data.session.finishedAt && data.session.mode === 'normal' && redoStack.length > 0;

  const value = useMemo<AppContextValue>(
    () => ({
      decks: data.decks,
      cards: data.cards,
      settings: data.settings,
      session: data.session,
      canUndo,
      canRedo,
      createDeck,
      renameDeck,
      deleteDeck,
      createCard,
      updateCard,
      deleteCard,
      createCloze,
      updateCloze,
      updateSettings,
      startSession,
      answerCurrent,
      undoAnswer,
      redoAnswer,
      finishSession,
      clearSession,
      exportJson,
      importJson,
      resetAll,
    }),
    [
      data.decks,
      data.cards,
      data.settings,
      data.session,
      canUndo,
      canRedo,
      createDeck,
      renameDeck,
      deleteDeck,
      createCard,
      updateCard,
      deleteCard,
      createCloze,
      updateCloze,
      updateSettings,
      startSession,
      answerCurrent,
      undoAnswer,
      redoAnswer,
      finishSession,
      clearSession,
      exportJson,
      importJson,
      resetAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}