import { NavLink, Outlet } from 'react-router-dom';
import { useApp } from '../state/appContext';

export function Layout() {
  const { session } = useApp();
  const hasActiveSession = !!session && !session.finishedAt;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <NavLink to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              🗂️
            </span>
            <span>جعبهٔ لایتنر</span>
          </NavLink>
          <nav className="nav" aria-label="ناوبری اصلی">
            <NavLink to="/" end className="nav__link">
              مجموعه‌ها
            </NavLink>
            <NavLink to="/cards" className="nav__link">
              همهٔ کارت‌ها
            </NavLink>
            <NavLink to="/settings" className="nav__link">
              تنظیمات
            </NavLink>
            {hasActiveSession && (
              <NavLink to="/study" className="nav__link nav__link--active-session">
                جلسهٔ در حال اجرا
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}