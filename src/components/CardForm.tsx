import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ActionResult } from '../types';

interface CardFormProps {
  initialQuestion?: string;
  initialAnswer?: string;
  submitLabel: string;
  onSubmit: (question: string, answer: string) => ActionResult;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CardForm({
  initialQuestion = '',
  initialAnswer = '',
  submitLabel,
  onSubmit,
  onSuccess,
  onCancel,
}: CardFormProps) {
  const [question, setQuestion] = useState(initialQuestion);
  const [answer, setAnswer] = useState(initialAnswer);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onSubmit(question, answer);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    if (!initialQuestion && !initialAnswer) {
      setQuestion('');
      setAnswer('');
    }
    onSuccess?.();
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__field">
        <label className="form__label" htmlFor="card-question">
          سؤال
        </label>
        <textarea
          id="card-question"
          className="input textarea"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="متن سؤال"
          rows={2}
        />
      </div>
      <div className="form__field">
        <label className="form__label" htmlFor="card-answer">
          پاسخ
        </label>
        <textarea
          id="card-answer"
          className="input textarea"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          placeholder="متن پاسخ"
          rows={2}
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