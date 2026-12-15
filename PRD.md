# PRD — Leitner Box (برنامه‌سازی وب، تمرین دوم)

## 1. Overview
A fully client-side flashcard application based on the **Leitner box** system, built with
**React + TypeScript** (Vite). All data lives in **LocalStorage**; there is no backend.
Cards are scheduled for review based on correct/incorrect answers and per-box time intervals.

## 2. Goals
- Manage decks and flashcards (CRUD) with validation.
- Move cards between five Leitner boxes according to a fixed rule set.
- Run study sessions over due cards, including a timed mode and a resumable session.
- Search/filter cards and import/export data as JSON.
- Persist everything in LocalStorage and survive empty/corrupt data.
- Keep Leitner logic, storage, cloze parsing and JSON validation **independent of the UI**.

## 3. Core Data Model
- **Deck**: `id`, `name` (unique, non-empty).
- **Flashcard**: `id`, `question`, `answer`, `deckId`, `box` (1..5), `nextReviewAt` (ISO string).
- **StudySession**: current card, recorded answers, correct/wrong counters, startedAt, mode.
- **Settings**: `useMinutesForTesting` (intervals in minutes instead of days), `timedMode`.

Types are defined with `interface`/`type`. No `any`, no unjustified `as`, no `@ts-ignore`.

## 4. Features & Definition of Done

### 4.1 Deck & Flashcard management — DONE when
- Create / view / edit / delete decks; deck name non-empty and unique.
- Deck list shows total cards and cards ready for review.
- Deleting a deck removes its cards and its unfinished session, after user confirmation.
- Create / view / edit / delete flashcards inside a deck; question and answer non-empty.

### 4.2 LocalStorage persistence — DONE when
- Decks, cards, review state, unfinished session and settings persist across reload.
- App runs without crashing on empty or invalid stored data (safe parse + fallback).

### 4.3 Leitner logic — DONE when
- Correct answer → next box; wrong answer → box 1; box 5 + correct → stays box 5.
- Intervals for boxes 1..5 = 1, 2, 4, 8, 16 days; next review computed from the NEW box.
- A settings toggle computes intervals in **minutes** for testing.
- Logic lives in `src/lib/leitner.ts` and is unit-testable without UI.

### 4.4 Study session — DONE when
- Session starts only from due cards of a deck; cards ordered by oldest review time.
- Question shown first, then answer; user picks "knew" / "didn't know".
- Live counters of cards and correct/wrong; card state saved after each answer.
- If no due card: session does not start; nearest next review time is shown.
- Early finish allowed; unanswered cards unchanged; only one unfinished session at a time.
- Reload mid-session resumes from the same card with recorded answers.
- Result page: correct/wrong, success %, duration, number of cards whose box changed
  (+ number of cards whose time expired in timed mode).

### 4.5 Timed mode — DONE when
- 15 seconds per card; timer runs from question display to answer recording.
- Visual warning in the last 5 seconds.
- Timeout records a wrong answer and advances to next card.
- Timer survives tab changes; no duplicate answer recording; on reload the current card
  timer restarts from the beginning.

### 4.6 Search / filter / JSON — DONE when
- "All cards" page: simultaneous search over question OR answer, case-insensitive for English.
- Filter by review status (due / not due / all); search and filter combine.
- Filtered result is derived, never stored in place of the main list.
- Export decks+cards to JSON; re-import; invalid file is rejected without changing current data.

### 4.7 UI — DONE when
- Responsive; proper empty / error / loading states.
- Limited palette via CSS variables + fixed spacing/typography scale.
- Study page focuses on the card; simple CSS transitions only; answer display not tied to
  animation end; `prefers-reduced-motion` disables motion.

### 4.8 Cloze cards — DONE when
- Text like `پایتخت ایران [[تهران]] است` produces one card per `[[...]]` blank.
- Blank hidden until answer revealed; each card has its own box and review time.
- Editing text only adds new blanks / removes deleted blanks; other cards keep box & time.
- Invalid text (unclosed blank, or no blank) is rejected.

### 4.9 Bonus: Undo/Redo — DONE when
- In normal sessions, undo the last answer and redo it; card state and stats revert.
- New answer after undo clears the redo stack.
- Disabled in timed mode; history cleared on reload or session finish.

### 4.10 Bonus: Written test — DONE when
- Start a written test for a deck: show question only, user types answer.
- Show result and correct answer; trim leading/trailing spaces when comparing.
- End summary: correct/wrong counts; for each wrong show question, user answer, correct answer.
- Independent practice session; does not change any card box or review time.

## 5. Out of Scope
- No backend, no authentication, no cloud sync.
- No 3D/animation libraries (optional, no extra points).
- No multi-user or sharing features.

## 6. Tech
- Vite + React + TypeScript, pnpm, React Router.
- React Hook Form only if forms get repetitive (justify in report).

## 7. Acceptance
- `pnpm typecheck` and `pnpm build` pass with no errors and no `any`.
- All final-test scenarios in the assignment run successfully.