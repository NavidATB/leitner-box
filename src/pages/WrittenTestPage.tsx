import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../state/appContext';

interface TestResult {
  cardId: string;
  question: string;
  correctAnswer: string;
  userAnswer: string;
  correct: boolean;
}

type Phase = 'test' | 'feedback' | 'done';

export function WrittenTestPage() {
  const { id = '' } = useParams();
  const { decks, cards } = useApp();
  const deck = decks.find((item) => item.id === id);
  const deckCards = useMemo(() => cards.filter((card) => card.deckId === id), [cards, id]);

  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [phase, setPhase] = useState<Phase>('test');

  if (!deck) {
    return (
      <div className="page">
        <EmptyState
          icon="🚫"
          title="مجموعه پیدا نشد"
          action={
            <Link to="/" className="btn btn--primary">
              بازگشت
            </Link>
          }
        />
      </div>
    );
  }

  if (deckCards.length === 0) {
    return (
      <div className="page">
        <EmptyState
          icon="🃏"
          title="این مجموعه کارتی ندارد"
          description="برای آزمون نوشتاری ابتدا کارت اضافه کنید."
          action={
            <Link to={`/decks/${id}`} className="btn btn--primary">
              بازگشت به مجموعه
            </Link>
          }
        />
      </div>
    );
  }

  const restart = () => {
    setIndex(0);
    setInput('');
    setResults([]);
    setPhase('test');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const current = deckCards[index];
    if (!current) return;
    const correct = input.trim() === current.answer.trim();
    setResults((prev) => [
      ...prev,
      {
        cardId: current.id,
        question: current.question,
        correctAnswer: current.answer,
        userAnswer: input,
        correct,
      },
    ]);
    setInput('');
    setPhase('feedback');
  };

  const goNext = () => {
    if (index + 1 >= deckCards.length) {
      setPhase('done');
    } else {
      setIndex(index + 1);
      setPhase('test');
    }
  };

  if (phase === 'done') {
    const correctCount = results.filter((result) => result.correct).length;
    const wrongResults = results.filter((result) => !result.correct);
    return (
      <div className="page">
        <div className="page__header">
          <div>
            <h1 className="page__title">نتیجهٔ آزمون نوشتاری</h1>
            <p className="page__subtitle">{deck.name}</p>
          </div>
        </div>
        <div className="result-grid">
          <div className="result-stat result-stat--correct">
            <span className="result-stat__value">{correctCount}</span>
            <span className="result-stat__label">پاسخ درست</span>
          </div>
          <div className="result-stat result-stat--wrong">
            <span className="result-stat__value">{wrongResults.length}</span>
            <span className="result-stat__label">پاسخ غلط</span>
          </div>
        </div>

        {wrongResults.length > 0 && (
          <section className="panel">
            <h2 className="panel__title">پاسخ‌های اشتباه</h2>
            <ul className="wrong-list">
              {wrongResults.map((result) => (
                <li key={result.cardId} className="wrong-item">
                  <p className="wrong-item__question">{result.question}</p>
                  <p className="wrong-item__row">
                    <span className="wrong-item__label">پاسخ شما:</span> {result.userAnswer || '—'}
                  </p>
                  <p className="wrong-item__row wrong-item__row--correct">
                    <span className="wrong-item__label">پاسخ درست:</span> {result.correctAnswer}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="result-actions">
          <button type="button" className="btn btn--primary" onClick={restart}>
            آزمون دوباره
          </button>
          <Link to={`/decks/${id}`} className="btn btn--ghost">
            بازگشت به مجموعه
          </Link>
        </div>
      </div>
    );
  }

  const current = deckCards[index];
  const lastResult = results[results.length - 1];

  if (phase === 'feedback' && lastResult) {
    return (
      <div className="page study-page">
        <div className="study-header">
          <div>
            <Link to={`/decks/${id}`} className="back-link">
              ← {deck.name}
            </Link>
            <div className="study-header__badges">
              <span className="badge">آزمون نوشتاری</span>
              <span className={`badge ${lastResult.correct ? 'badge--cloze' : 'badge--due'}`}>
                {lastResult.correct ? 'درست' : 'غلط'}
              </span>
              <span className="badge">
                سؤال {index + 1} از {deckCards.length}
              </span>
            </div>
          </div>
        </div>

        <div className="study-card">
          <p className="study-card__question">{lastResult.question}</p>
          <div className="study-card__answer">
            <span className="study-card__answer-label">پاسخ شما</span>
            <p>{lastResult.userAnswer || '—'}</p>
          </div>
          <div className="study-card__answer">
            <span className="study-card__answer-label">پاسخ درست</span>
            <p>{lastResult.correctAnswer}</p>
          </div>
        </div>

        <div className="study-actions">
          <button type="button" className="btn btn--primary btn--large" onClick={goNext}>
            {index + 1 >= deckCards.length ? 'پایان آزمون' : 'سؤال بعدی'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page study-page">
      <div className="study-header">
        <div>
          <Link to={`/decks/${id}`} className="back-link">
            ← {deck.name}
          </Link>
          <div className="study-header__badges">
            <span className="badge">آزمون نوشتاری</span>
            <span className="badge">
              سؤال {index + 1} از {deckCards.length}
            </span>
          </div>
        </div>
      </div>

      <form className="study-card" onSubmit={handleSubmit}>
        <p className="study-card__question">{current.question}</p>
        <label className="form__label" htmlFor="written-answer">
          پاسخ خود را بنویسید
        </label>
        <textarea
          id="written-answer"
          className="input textarea"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={2}
          autoFocus
        />
        <button type="submit" className="btn btn--primary">
          ثبت پاسخ
        </button>
      </form>
      <p className="form__hint">این آزمون مستقل است و جعبه یا زمان مرور کارت‌ها را تغییر نمی‌دهد.</p>
    </div>
  );
}