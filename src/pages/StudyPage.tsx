import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useCountdown } from '../hooks/useCountdown';
import { useApp } from '../state/AppContext';
import type { AnswerResult } from '../types';

const TIMED_SECONDS = 15;

export function StudyPage() {
  const navigate = useNavigate();
  const {
    session,
    cards,
    decks,
    answerCurrent,
    undoAnswer,
    redoAnswer,
    finishSession,
    canUndo,
    canRedo,
  } = useApp();

  const [revealedKey, setRevealedKey] = useState('');
  const answeredKeyRef = useRef('');

  const currentCard = useMemo(() => {
    if (!session) return undefined;
    const cardId = session.cardIds[session.currentIndex];
    return cards.find((card) => card.id === cardId);
  }, [session, cards]);

  const key = session ? `${session.id}:${session.currentIndex}` : '';

  useEffect(() => {
    if (session && session.finishedAt) {
      navigate('/result', { replace: true });
    }
  }, [session, navigate]);

  const submit = (result: AnswerResult, timedOut = false) => {
    if (!session || session.finishedAt) return;
    if (answeredKeyRef.current === key) return;
    answeredKeyRef.current = key;
    answerCurrent(result, timedOut);
  };

  const timed = session?.mode === 'timed' && !session.finishedAt && !!currentCard;
  const remaining = useCountdown(TIMED_SECONDS, timed, key, () => submit('wrong', true));
  const revealed = revealedKey === key;

  if (!session) {
    return (
      <div className="page">
        <EmptyState
          icon="▶️"
          title="جلسهٔ فعالی وجود ندارد"
          description="برای شروع، یک مجموعه را باز کنید و «شروع مطالعه» را بزنید."
          action={
            <Link to="/" className="btn btn--primary">
              رفتن به مجموعه‌ها
            </Link>
          }
        />
      </div>
    );
  }

  if (session.finishedAt) {
    return (
      <div className="page">
        <p className="notice">در حال انتقال به صفحهٔ نتیجه…</p>
      </div>
    );
  }

  const deck = decks.find((item) => item.id === session.deckId);
  const total = session.cardIds.length;
  const answered = session.answers.length;
  const correct = session.answers.filter((answer) => answer.result === 'correct').length;
  const wrong = answered - correct;
  const progress = total === 0 ? 0 : Math.round((answered / total) * 100);

  if (!currentCard) {
    return (
      <div className="page">
        <EmptyState
          icon="⚠️"
          title="کارت فعلی در دسترس نیست"
          description="ممکن است کارت حذف شده باشد. جلسه را پایان دهید."
          action={
            <button type="button" className="btn btn--primary" onClick={() => finishSession()}>
              پایان جلسه
            </button>
          }
        />
      </div>
    );
  }

  const timerWarning = timed && remaining <= 5;

  return (
    <div className="page study-page">
      <div className="study-header">
        <div>
          <Link to={`/decks/${session.deckId}`} className="back-link">
            ← {deck?.name ?? 'مجموعه'}
          </Link>
          <div className="study-header__badges">
            <span className="badge">{session.mode === 'timed' ? 'زمان‌دار' : 'عادی'}</span>
            <span className="badge">
              کارت {answered + 1} از {total}
            </span>
          </div>
        </div>
        <div className="study-counters">
          <span className="counter counter--correct">✔ {correct}</span>
          <span className="counter counter--wrong">✘ {wrong}</span>
        </div>
      </div>

      <div className="progress" aria-hidden="true">
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>

      {timed && (
        <div className={`timer ${timerWarning ? 'timer--warning' : ''}`} role="status">
          <span className="timer__value">{remaining}</span>
          <span className="timer__label">ثانیه</span>
        </div>
      )}

      <div className={`study-card ${timerWarning ? 'study-card--warning' : ''}`}>
        <p className="study-card__question">{currentCard.question}</p>
        {revealed ? (
          <div className="study-card__answer">
            <span className="study-card__answer-label">پاسخ</span>
            <p>{currentCard.answer}</p>
          </div>
        ) : (
          <button type="button" className="btn btn--secondary" onClick={() => setRevealedKey(key)}>
            نمایش پاسخ
          </button>
        )}
      </div>

      {revealed && (
        <div className="study-actions">
          <button
            type="button"
            className="btn btn--success btn--large"
            onClick={() => submit('correct')}
          >
            بلدم بودم
          </button>
          <button
            type="button"
            className="btn btn--danger btn--large"
            onClick={() => submit('wrong')}
          >
            بلد نبودم
          </button>
        </div>
      )}

      <div className="study-footer">
        {session.mode === 'normal' && (
          <div className="study-footer__history">
            <button
              type="button"
              className="btn btn--small btn--ghost"
              onClick={() => {
                answeredKeyRef.current = '';
                undoAnswer();
              }}
              disabled={!canUndo}
            >
              ↶ بازگرداندن
            </button>
            <button
              type="button"
              className="btn btn--small btn--ghost"
              onClick={redoAnswer}
              disabled={!canRedo}
            >
              ↷ دوباره
            </button>
          </div>
        )}
        <button type="button" className="btn btn--small btn--danger-ghost" onClick={finishSession}>
          پایان زودهنگام جلسه
        </button>
      </div>
    </div>
  );
}