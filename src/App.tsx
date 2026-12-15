import { Link, Route, Routes } from 'react-router-dom';
import { EmptyState } from './components/EmptyState';
import { Layout } from './components/Layout';
import { AllCardsPage } from './pages/AllCardsPage';
import { DeckDetailPage } from './pages/DeckDetailPage';
import { DecksPage } from './pages/DecksPage';
import { ResultPage } from './pages/ResultPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudyPage } from './pages/StudyPage';
import { WrittenTestPage } from './pages/WrittenTestPage';

function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        icon="🧭"
        title="صفحه پیدا نشد"
        description="آدرس واردشده وجود ندارد."
        action={
          <Link to="/" className="btn btn--primary">
            بازگشت به خانه
          </Link>
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DecksPage />} />
        <Route path="/decks/:id" element={<DeckDetailPage />} />
        <Route path="/decks/:id/test" element={<WrittenTestPage />} />
        <Route path="/cards" element={<AllCardsPage />} />
        <Route path="/study" element={<StudyPage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}