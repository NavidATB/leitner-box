import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ActionResult } from '../types';

interface DeckFormProps {
  initialName?: string;
  submitLabel: string;
  onSubmit: (name: string) => ActionResult;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DeckForm({
  initialName = '',
  submitLabel,
  onSubmit,
  onSuccess,
  onCancel,
}: DeckFormProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onSubmit(name);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    if (!initialName) setName('');
    onSuccess?.();
  };

  return (
    <form className="form form--inline" onSubmit={handleSubmit} noValidate>
      <div className="form__field">
        <label className="form__label" htmlFor="deck-name">
          نام مجموعه
        </label>
        <input
          id="deck-name"
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="مثلاً: واژگان انگلیسی"
          autoComplete="off"
        />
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