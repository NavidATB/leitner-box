# Leitner Box — Web Programming HW2

A client-side Leitner-box flashcard app built with **React + TypeScript** (Vite).
All data is stored in the browser's **LocalStorage**; there is no backend.

## Features
- Deck & flashcard CRUD with validation
- Leitner box scheduling (5 boxes, intervals 1/2/4/8/16 days, minutes mode for testing)
- Study sessions over due cards, resumable after reload
- Timed mode (15s per card, visual warning, no duplicate submits)
- Search + review-status filter on the "All cards" page
- JSON import / export with validation
- Cloze cards (`[[blank]]`) with per-blank cards
- Bonus: Undo/Redo in normal sessions, written self-test

## Tech stack
- Vite, React, TypeScript, React Router, pnpm

## Dependencies rationale
- **react-router-dom** — client-side routing between the required pages
  (decks, flashcards, study sessions, all cards, settings).
- **@fontsource/vazirmatn** — self-hosted Vazirmatn (وزیرمتن) font for proper Persian
  typography, bundled locally so the app works fully offline with no external CDN.

## Getting started
```bash
pnpm install
pnpm dev        # start dev server
pnpm typecheck  # type check (no any)
pnpm build      # production build
```

## Project structure (target)
```
src/
  types/        # Deck, Flashcard, StudySession, Settings
  lib/          # pure logic: leitner, storage, cloze, json
  hooks/        # useLocalStorage, useTimer, useStudySession
  pages/        # Decks, DeckDetail, AllCards, StudySession, Result, Settings
  components/   # reusable UI pieces
docs/
  HW2.pdf       # assignment statement
PRD.md  AGENTS.md
```

## Docs
- `PRD.md` — product requirements & definition of done
- `AGENTS.md` — rules for AI agents working on this repo
- `report.pdf` — project report (data structure, logic/UI separation, agent workflow)