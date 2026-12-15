import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DeckForm } from '../components/DeckForm';
import { EmptyState } from '../components/EmptyState';
import { isDue } from '../lib/leitner';
import { useApp } from '../state/AppContext';
import type { Deck } from '../types';

interface DeckStat {
  total: number;
  due: number;
}

export function DecksPage() {
  const { decks, cards, createDeck, renameDeck, deleteDeck } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Deck | null>(null);

  const stats = useMemo(() => {
    const map = new Map<string, DeckStat>();
    for (const deck of decks) map.set(deck.id, { total: 0, due: 0 });
    for (const card of cards) {
      const entry = map.get(card.deckId);
      if (!entry) continue;
      entry.total += 1;
      if (isDue(card)) entry.due += 1;
    }
    return map;
  }, [decks, cards]);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">مجموعه‌ها</h1>
          <p className="page__subtitle">مجموعه‌های خود را بسازید و کارت‌ها را مدیریت کنید.</p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setShowCreate((value) => !value)}
        >
          {showCreate ? 'بستن فرم' : '+ مجموعهٔ جدید'}
        </button>
      </div>

      {showCreate && (
        <section className="panel">
          <DeckForm
            submitLabel="ساخت مجموعه"
            onSubmit={createDeck}
            onSuccess={() => setShowCreate(false)}
            onCancel={() => setShowCreate(false)}
          />
        </section>
      )}

      {decks.length === 0 ? (
        <EmptyState
          icon="🗂️"
          title="هنوز مجموعه‌ای ندارید"
          description="اولین مجموعه را بسازید و سپس فلش‌کارت اضافه کنید."
          action={
            <button type="button" className="btn btn--primary" onClick={() => setShowCreate(true)}>
              ساخت مجموعه
            </button>
          }
        />
      ) : (
        <ul className="deck-list">
          {decks.map((deck) => {
            const stat = stats.get(deck.id) ?? { total: 0, due: 0 };
            const isEditing = editingId === deck.id;
            return (
              <li key={deck.id} className="deck-card">
                {isEditing ? (
                  <DeckForm
                    initialName={deck.name}
                    submitLabel="ذخیره"
                    onSubmit={(name) => renameDeck(deck.id, name)}
                    onSuccess={() => setEditingId(null)}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <>
                    <div className="deck-card__main">
                      <Link to={`/decks/${deck.id}`} className="deck-card__name">
                        {deck.name}
                      </Link>
                      <div className="deck-card__stats">
                        <span className="badge">{stat.total} کارت</span>
                        <span className={`badge ${stat.due > 0 ? 'badge--due' : 'badge--muted'}`}>
                          {stat.due} آمادهٔ مرور
                        </span>
                      </div>
                    </div>
                    <div className="deck-card__actions">
                      <Link to={`/decks/${deck.id}`} className="btn btn--small btn--primary">
                        مشاهده
                      </Link>
                      <button
                        type="button"
                        className="btn btn--small btn--ghost"
                        onClick={() => setEditingId(deck.id)}
                      >
                        ویرایش نام
                      </button>
                      <button
                        type="button"
                        className="btn btn--small btn--danger-ghost"
                        onClick={() => setPendingDelete(deck)}
                      >
                        حذف
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="حذف مجموعه"
        message={`با حذف «${pendingDelete?.name ?? ''}»، همهٔ کارت‌ها و جلسهٔ نیمه‌تمام آن هم حذف می‌شوند. این کار قابل بازگشت نیست.`}
        confirmLabel="حذف کن"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteDeck(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}