import { useState } from 'react';
import type { FormEvent } from 'react';
import { parseCloze } from '../lib/cloze';
import type { ActionResult } from '../types';

interface ClozeFormProps {
  initialText?: string;
  submitLabel: string;
  onSubmit: (text: string) => ActionResult;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ClozeForm({
  initialText = '',
  submitLabel,
  onSubmit,
  onSuccess,
  onCancel,
}: ClozeFormProps) {
  const [text, setText] = useState(initialText);
  const [error, setError] = useState('');

  const preview = parseCloze(text);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onSubmit(text);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    if (!initialText) setText('');
    onSuccess?.();
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__field">
        <label className="form__label" htmlFor="cloze-text">
          متن جای خالی (هر عبارت داخل [[ ]] یک جای خالی است)
        </label>
        <textarea
          id="cloze-text"
          className="input textarea"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="مثال: پایتخت ایران [[تهران]] است."
          rows={3}
        />
        <p className="form__hint">
          {preview.ok
            ? `${preview.blanks.length} جای خالی شناسایی شد.`
            : 'برای پیش‌نمایش، متن معتبر وارد کنید.'}
        </p>
      </div>
      {error && <p className="form__error">{error}</p>}
      <div className="form__actions">
        <button type="submit" className="btn btn--primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            انصراف
          </button>
        )}
      </div>
    </form>
  );
}