import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { formatDuration } from '../lib/date';
import { computeSessionStats } from '../lib/sessionStats';
import { useApp } from '../state/appContext';

export function ResultPage() {
  const { session, decks, clearSession } = useApp();
  const navigate = useNavigate();

  if (!session || !session.finishedAt) {
    return (
      <div className="page">
        <EmptyState
          icon="📊"
          title="نتیجه‌ای برای نمایش نیست"
          description="ابتدا یک جلسهٔ مطالعه را کامل کنید."
          action={
            <Link to="/" className="btn btn--primary">
              بازگشت به مجموعه‌ها
            </Link>
          }
        />
      </div>
    );
  }

  const stats = computeSessionStats(session);
  const deck = decks.find((item) => item.id === session.deckId);

  return (
    <div className="page result-page">
      <div className="page__header">
        <div>
          <h1 className="page__title">نتیجهٔ جلسه</h1>
          <p className="page__subtitle">
            {deck?.name ?? 'مجموعه'} · {session.mode === 'timed' ? 'زمان‌دار' : 'عادی'}
          </p>
        </div>
      </div>

      <div className="result-grid">
        <div className="result-stat">
          <span className="result-stat__value">{stats.total}</span>
          <span className="result-stat__label">کل کارت‌ها</span>
        </div>
        <div className="result-stat result-stat--correct">
          <span className="result-stat__value">{stats.correct}</span>
          <span className="result-stat__label">پاسخ درست</span>
        </div>
        <div className="result-stat result-stat--wrong">
          <span className="result-stat__value">{stats.wrong}</span>
          <span className="result-stat__label">پاسخ غلط</span>
        </div>
        <div className="result-stat">
          <span className="result-stat__value">{stats.successRate}%</span>
          <span className="result-stat__label">درصد موفقیت</span>
        </div>
        <div className="result-stat">
          <span className="result-stat__value">{formatDuration(stats.durationMs)}</span>
          <span className="result-stat__label">مدت جلسه</span>
        </div>
        <div className="result-stat">
          <span className="result-stat__value">{stats.boxChanged}</span>
          <span className="result-stat__label">کارت‌هایی که جعبه‌شان تغییر کرد</span>
        </div>
        {session.mode === 'timed' && (
          <div className="result-stat result-stat--wrong">
            <span className="result-stat__value">{stats.timedOut}</span>
            <span className="result-stat__label">کارت‌هایی که زمانشان تمام شد</span>
          </div>
        )}
      </div>

      <div className="result-actions">
        <Link to={`/decks/${session.deckId}`} className="btn btn--primary">
          بازگشت به مجموعه
        </Link>
        <Link to="/" className="btn btn--ghost">
          همهٔ مجموعه‌ها
        </Link>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            clearSession();
            navigate('/');
          }}
        >
          پایان و پاک کردن جلسه
        </button>
      </div>
    </div>
  );
}