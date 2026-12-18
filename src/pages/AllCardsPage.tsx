import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { formatDateTime } from '../lib/date';
import { isDue } from '../lib/leitner';
import { useApp } from '../state/appContext';

type StatusFilter = 'all' | 'due' | 'notdue';

function isStatusFilter(value: string): value is StatusFilter {
  return value === 'all' || value === 'due' || value === 'notdue';
}

export function AllCardsPage() {
  const { decks, cards } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [deckFilter, setDeckFilter] = useState<string>('all');

  const deckNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const deck of decks) map.set(deck.id, deck.name);
    return map;
  }, [decks]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return cards.filter((card) => {
      if (deckFilter !== 'all' && card.deckId !== deckFilter) return false;
      if (status === 'due' && !isDue(card)) return false;
      if (status === 'notdue' && isDue(card)) return false;
      if (query) {
        const haystack = `${card.question} ${card.answer}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [cards, search, status, deckFilter]);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">همهٔ کارت‌ها</h1>
          <p className="page__subtitle">جست‌وجو و فیلتر روی همهٔ فلش‌کارت‌ها.</p>
        </div>
      </div>

      <section className="panel filters">
        <div className="form__field filters__search">
          <label className="form__label" htmlFor="card-search">
            جست‌وجو در سؤال یا پاسخ
          </label>
          <input
            id="card-search"
            className="input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="مثلاً: پایتخت"
            autoComplete="off"
          />
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="status-filter">
            وضعیت مرور
          </label>
          <select
            id="status-filter"
            className="input"
            value={status}
            onChange={(event) => {
              const value = event.target.value;
              if (isStatusFilter(value)) setStatus(value);
            }}
          >
            <option value="all">همه</option>
            <option value="due">سررسیدشده</option>
            <option value="notdue">سررسیدنشده</option>
          </select>
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="deck-filter">
            مجموعه
          </label>
          <select
            id="deck-filter"
            className="input"
            value={deckFilter}
            onChange={(event) => setDeckFilter(event.target.value)}
          >
            <option value="all">همهٔ مجموعه‌ها</option>
            {decks.map((deck) => (
              <option key={deck.id} value={deck.id}>
                {deck.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      <p className="result-count">{filtered.length} کارت نمایش داده می‌شود.</p>

      {filtered.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="کارتی مطابق فیلتر پیدا نشد"
          description="عبارت جست‌وجو یا فیلترها را تغییر دهید."
        />
      ) : (
        <ul className="card-list">
          {filtered.map((card) => {
            const due = isDue(card);
            return (
              <li key={card.id} className="card-row">
                <div className="card-row__body">
                  <div className="card-row__top">
                    <span className="badge badge--box">جعبهٔ {card.box}</span>
                    <Link to={`/decks/${card.deckId}`} className="badge badge--deck">
                      {deckNames.get(card.deckId) ?? 'مجموعهٔ نامشخص'}
                    </Link>
                    {card.clozeGroupId && <span className="badge badge--cloze">جای خالی</span>}
                    <span className={`badge ${due ? 'badge--due' : 'badge--muted'}`}>
                      {due ? 'سررسیدشده' : 'سررسیدنشده'}
                    </span>
                  </div>
                  <p className="card-row__question">{card.question}</p>
                  <p className="card-row__answer">{card.answer}</p>
                  <p className="card-row__meta">مرور بعدی: {formatDateTime(card.nextReviewAt)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}