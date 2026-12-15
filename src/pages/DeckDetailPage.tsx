import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CardForm } from '../components/CardForm';
import { ClozeForm } from '../components/ClozeForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { reconstructClozeText } from '../lib/cloze';
import { formatDateTime } from '../lib/date';
import { isDue } from '../lib/leitner';
import { useApp } from '../state/AppContext';
import type { Flashcard, SessionMode } from '../types';

export function DeckDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const {
    decks,
    cards,
    session,
    createCard,
    updateCard,
    deleteCard,
    createCloze,
    updateCloze,
    startSession,
  } = useApp();

  const deck = decks.find((item) => item.id === id);
  const deckCards = useMemo(() => cards.filter((card) => card.deckId === id), [cards, id]);
  const dueCount = deckCards.filter((card) => isDue(card)).length;

  const clozeGroups = useMemo(() => {
    const map = new Map<string, Flashcard[]>();
    for (const card of deckCards) {
      if (!card.clozeGroupId) continue;
      const list = map.get(card.clozeGroupId) ?? [];
      list.push(card);
      map.set(card.clozeGroupId, list);
    }
    return map;
  }, [deckCards]);

  const [showCreateCard, setShowCreateCard] = useState(false);
  const [showCreateCloze, setShowCreateCloze] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingClozeGroup, setEditingClozeGroup] = useState<string | null>(null);
  const [pendingDeleteCardId, setPendingDeleteCardId] = useState<string | null>(null);
  const [confirmStart, setConfirmStart] = useState<SessionMode | null>(null);
  const [notice, setNotice] = useState('');

  if (!deck) {
    return (
      <div className="page">
        <EmptyState
          icon="🚫"
          title="مجموعه پیدا نشد"
          description="ممکن است حذف شده باشد."
          action={
            <Link to="/" className="btn btn--primary">
              بازگشت به مجموعه‌ها
            </Link>
          }
        />
      </div>
    );
  }

  const activeSession = session && !session.finishedAt ? session : null;

  const doStart = (mode: SessionMode) => {
    const result = startSession(id, mode);
    if (!result.ok) {
      setNotice(
        result.nextReviewAt
          ? `${result.error} نزدیک‌ترین مرور بعدی: ${formatDateTime(result.nextReviewAt)}`
          : result.error,
      );
      return;
    }
    setNotice('');
    navigate('/study');
  };

  const handleStart = (mode: SessionMode) => {
    if (activeSession) {
      setConfirmStart(mode);
      return;
    }
    doStart(mode);
  };

  const editingClozeCards = editingClozeGroup ? clozeGroups.get(editingClozeGroup) ?? [] : [];

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <Link to="/" className="back-link">
            ← مجموعه‌ها
          </Link>
          <h1 className="page__title">{deck.name}</h1>
          <div className="deck-card__stats">
            <span className="badge">{deckCards.length} کارت</span>
            <span className={`badge ${dueCount > 0 ? 'badge--due' : 'badge--muted'}`}>
              {dueCount} آمادهٔ مرور
            </span>
          </div>
        </div>
        <div className="page__actions">
          {activeSession && activeSession.deckId === id && (
            <Link to="/study" className="btn btn--primary">
              ادامهٔ جلسه
            </Link>
          )}
          <button type="button" className="btn btn--primary" onClick={() => handleStart('normal')}>
            شروع مطالعه
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => handleStart('timed')}>
            مطالعهٔ زمان‌دار
          </button>
          <Link to={`/decks/${id}/test`} className="btn btn--ghost">
            آزمون نوشتاری
          </Link>
        </div>
      </div>

      {notice && <p className="notice notice--warning">{notice}</p>}

      <div className="toolbar">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            setShowCreateCard((value) => !value);
            setShowCreateCloze(false);
          }}
        >
          + فلش‌کارت
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            setShowCreateCloze((value) => !value);
            setShowCreateCard(false);
          }}
        >
          + کارت جای خالی
        </button>
      </div>

      {showCreateCard && (
        <section className="panel">
          <h2 className="panel__title">فلش‌کارت جدید</h2>
          <CardForm
            submitLabel="افزودن کارت"
            onSubmit={(question, answer) => createCard(id, question, answer)}
            onSuccess={() => setShowCreateCard(false)}
            onCancel={() => setShowCreateCard(false)}
          />
        </section>
      )}

      {showCreateCloze && (
        <section className="panel">
          <h2 className="panel__title">کارت جای خالی جدید</h2>
          <ClozeForm
            submitLabel="ساخت کارت‌ها"
            onSubmit={(text) => createCloze(id, text)}
            onSuccess={() => setShowCreateCloze(false)}
            onCancel={() => setShowCreateCloze(false)}
          />
        </section>
      )}

      {editingClozeGroup && editingClozeCards.length > 0 && (
        <section className="panel">
          <h2 className="panel__title">ویرایش متن جای خالی</h2>
          <p className="form__hint">
            جای خالی‌های باقی‌مانده جعبه و زمان مرور خود را حفظ می‌کنند.
          </p>
          <ClozeForm
            initialText={reconstructClozeText(editingClozeCards)}
            submitLabel="ذخیرهٔ تغییرات"
            onSubmit={(text) => updateCloze(editingClozeGroup, text)}
            onSuccess={() => setEditingClozeGroup(null)}
            onCancel={() => setEditingClozeGroup(null)}
          />
        </section>
      )}

      {deckCards.length === 0 ? (
        <EmptyState
          icon="🃏"
          title="این مجموعه هنوز کارتی ندارد"
          description="با دکمهٔ «فلش‌کارت» اولین کارت را اضافه کنید."
        />
      ) : (
        <ul className="card-list">
          {deckCards.map((card) => {
            const due = isDue(card);
            const isEditing = editingCardId === card.id;
            return (
              <li key={card.id} className="card-row">
                {isEditing ? (
                  <CardForm
                    initialQuestion={card.question}
                    initialAnswer={card.answer}
                    submitLabel="ذخیره"
                    onSubmit={(question, answer) => updateCard(card.id, question, answer)}
                    onSuccess={() => setEditingCardId(null)}
                    onCancel={() => setEditingCardId(null)}
                  />
                ) : (
                  <div className="card-row__body">
                    <div className="card-row__top">
                      <span className="badge badge--box">جعبهٔ {card.box}</span>
                      {card.clozeGroupId && <span className="badge badge--cloze">جای خالی</span>}
                      <span className={`badge ${due ? 'badge--due' : 'badge--muted'}`}>
                        {due ? 'سررسیدشده' : 'سررسیدنشده'}
                      </span>
                    </div>
                    <p className="card-row__question">{card.question}</p>
                    <p className="card-row__answer">{card.answer}</p>
                    <p className="card-row__meta">مرور بعدی: {formatDateTime(card.nextReviewAt)}</p>
                    <div className="card-row__actions">
                      {card.clozeGroupId ? (
                        <button
                          type="button"
                          className="btn btn--small btn--ghost"
                          onClick={() => setEditingClozeGroup(card.clozeGroupId ?? null)}
                        >
                          ویرایش متن جای خالی
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--small btn--ghost"
                          onClick={() => setEditingCardId(card.id)}
                        >
                          ویرایش
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn--small btn--danger-ghost"
                        onClick={() => setPendingDeleteCardId(card.id)}
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDeleteCardId !== null}
        title="حذف کارت"
        message="این کارت حذف می‌شود. ادامه می‌دهید؟"
        confirmLabel="حذف کن"
        onCancel={() => setPendingDeleteCardId(null)}
        onConfirm={() => {
          if (pendingDeleteCardId) deleteCard(pendingDeleteCardId);
          setPendingDeleteCardId(null);
        }}
      />

      <ConfirmDialog
        open={confirmStart !== null}
        title="جلسهٔ نیمه‌تمام"
        message="یک جلسهٔ نیمه‌تمام وجود دارد. با شروع جلسهٔ جدید، جلسهٔ فعلی رها می‌شود. ادامه می‌دهید؟"
        confirmLabel="شروع جلسهٔ جدید"
        onCancel={() => setConfirmStart(null)}
        onConfirm={() => {
          const mode = confirmStart;
          setConfirmStart(null);
          if (mode) doStart(mode);
        }}
      />
    </div>
  );
}