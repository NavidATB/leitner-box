import { useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { BOX_INTERVALS_DAYS } from '../lib/leitner';
import { useApp } from '../state/appContext';
import type { Box } from '../types';

interface Message {
  type: 'success' | 'error';
  text: string;
}

const BOXES: Box[] = [1, 2, 3, 4, 5];

export function SettingsPage() {
  const { settings, updateSettings, exportJson, importJson, resetAll } = useApp();
  const [message, setMessage] = useState<Message | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leitner-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'success', text: 'فایل خروجی دانلود شد.' });
  };

  const handleImportFile = async (file: File) => {
    setBusy(true);
    try {
      const text = await file.text();
      const result = importJson(text);
      if (result.ok) {
        setMessage({ type: 'success', text: 'داده‌ها با موفقیت وارد شدند.' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    } catch {
      setMessage({ type: 'error', text: 'خواندن فایل ممکن نشد.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">تنظیمات</h1>
          <p className="page__subtitle">رفتار برنامه و مدیریت داده‌ها.</p>
        </div>
      </div>

      {message && (
        <p className={`notice ${message.type === 'error' ? 'notice--error' : 'notice--success'}`}>
          {message.text}
        </p>
      )}
      {busy && <p className="notice">در حال خواندن فایل…</p>}

      <section className="panel">
        <h2 className="panel__title">حالت آزمایشی</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.useMinutesForTesting}
            onChange={(event) => updateSettings({ useMinutesForTesting: event.target.checked })}
          />
          <span>محاسبهٔ فاصله‌های مرور بر حسب دقیقه (برای تست)</span>
        </label>
        <p className="form__hint">
          وقتی فعال باشد، فاصله‌های ۱، ۲، ۴، ۸ و ۱۶ روز به‌جای روز بر حسب دقیقه محاسبه می‌شوند.
        </p>
      </section>

      <section className="panel">
        <h2 className="panel__title">فاصلهٔ مرور جعبه‌ها</h2>
        <table className="table">
          <thead>
            <tr>
              <th>جعبه</th>
              <th>فاصله (روز)</th>
              <th>فاصله (دقیقه در حالت آزمایشی)</th>
            </tr>
          </thead>
          <tbody>
            {BOXES.map((box) => (
              <tr key={box}>
                <td>{box}</td>
                <td>{BOX_INTERVALS_DAYS[box]}</td>
                <td>{BOX_INTERVALS_DAYS[box] * 24 * 60}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2 className="panel__title">ورود و خروج داده</h2>
        <p className="form__hint">
          مجموعه‌ها و فلش‌کارت‌ها را به‌صورت JSON ذخیره یا بازیابی کنید. فایل نامعتبر پذیرفته نمی‌شود.
        </p>
        <div className="form__actions">
          <button type="button" className="btn btn--secondary" onClick={handleExport} disabled={busy}>
            خروجی JSON
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
          >
            {busy ? 'در حال ورود…' : 'ورود از فایل'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="visually-hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleImportFile(file);
              event.target.value = '';
            }}
          />
        </div>
      </section>

      <section className="panel panel--danger">
        <h2 className="panel__title">منطقهٔ خطر</h2>
        <p className="form__hint">همهٔ مجموعه‌ها، کارت‌ها و جلسه‌ها پاک می‌شوند.</p>
        <button type="button" className="btn btn--danger" onClick={() => setConfirmReset(true)}>
          پاک کردن همهٔ داده‌ها
        </button>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="پاک کردن همهٔ داده‌ها"
        message="این عمل قابل بازگشت نیست. همهٔ مجموعه‌ها و کارت‌ها حذف می‌شوند."
        confirmLabel="پاک کن"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAll();
          setConfirmReset(false);
          setMessage({ type: 'success', text: 'همهٔ داده‌ها پاک شد.' });
        }}
      />
    </div>
  );
}