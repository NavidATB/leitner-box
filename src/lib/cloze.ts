export type ClozeParseResult =
  | { ok: true; blanks: string[] }
  | { ok: false; error: string };

const BLANK_REGEX = /\[\[([^[\]]*)\]\]/g;

/**
 * Parse a cloze text such as `پایتخت ایران [[تهران]] است`.
 * Rejects unclosed blanks and texts without any blank.
 */
export function parseCloze(text: string): ClozeParseResult {
  const openCount = (text.match(/\[\[/g) ?? []).length;
  const closeCount = (text.match(/\]\]/g) ?? []).length;

  if (openCount !== closeCount) {
    return { ok: false, error: 'جای خالی بسته‌نشده وجود دارد (تعداد [[ و ]] برابر نیست).' };
  }
  if (openCount === 0) {
    return { ok: false, error: 'متن باید حداقل یک جای خالی [[...]] داشته باشد.' };
  }

  const blanks: string[] = [];
  for (const match of text.matchAll(BLANK_REGEX)) {
    const content = match[1].trim();
    if (content.length === 0) {
      return { ok: false, error: 'جای خالی نمی‌تواند خالی باشد.' };
    }
    blanks.push(content);
  }

  if (blanks.length === 0) {
    return { ok: false, error: 'متن معتبر شامل جای خالی نیست.' };
  }
  if (blanks.length !== openCount) {
    return { ok: false, error: 'ساختار جای خالی نامعتبر است (جای خالی تودرتو مجاز نیست).' };
  }
  return { ok: true, blanks };
}

/**
 * Build the question text for one blank: the target blank is hidden (`____`),
 * other blanks are shown as their content.
 */
export function buildClozeQuestion(text: string, targetIndex: number): string {
  let index = 0;
  return text.replace(BLANK_REGEX, (_full, content: string) => {
    const current = index;
    index += 1;
    return current === targetIndex ? '____' : content;
  });
}

/**
 * Reconstruct the original cloze text from the generated cards of one group.
 * Each card hides exactly one blank (`____`), so replacing it with `[[answer]]`
 * restores the source text.
 */
export function reconstructClozeText(
  cards: { question: string; answer: string; clozeTemplate?: string }[],
): string {
  const first = cards[0];
  if (!first) return '';
  if (first.clozeTemplate) return first.clozeTemplate;
  return first.question.replace('____', `[[${first.answer}]]`);
}