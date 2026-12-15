# AGENTS.md — Working rules for AI agents on this repo

This file is the contract for any AI agent (Cline, Copilot, etc.) working on this project.
The human author is responsible for reading, testing and the final quality of all code.

## Project facts
- Stack: **Vite + React + TypeScript**, package manager **pnpm**, routing **React Router**.
- Fully client-side. Persistence via **LocalStorage** only. No backend.
- Pure logic lives in `src/lib/` and must not import React or UI components.

## Commands
- Install: `pnpm install`
- Dev server: `pnpm dev`
- Type check: `pnpm typecheck`   (must be clean, no `any`)
- Build: `pnpm build`
- Lint: `pnpm lint`

## Hard rules (do NOT violate)
1. **No `any`**, no unjustified `as`, no `@ts-ignore`. If a type is hard, model it properly.
2. Do not store derived data (filter/search results) in state in place of the source list.
3. Keep Leitner logic, storage, cloze parsing, JSON validation **out of components**.
4. Do not add a dependency without a stated reason (report it in the final PDF).
5. Do not change the Leitner interval table or its tests to make things "pass".
6. Do not commit `node_modules/`, `dist/`, `.env.local`.
7. One concern per commit, clear message (no `update` / `final`).
8. Never disable a feature to hide a bug; fix the root cause.

## Common agent mistakes to avoid (learned)
- **Timer leaks / double submit**: always clear `setInterval`/`setTimeout` in the
  `useEffect` cleanup; guard against recording the same card twice (idempotent answer).
- **Losing cards on filter clear**: keep the full list as source of truth; compute the
  filtered view with `useMemo`, never overwrite the source.
- **Cloze edit wiping progress**: when re-parsing edited cloze text, match existing cards
  (by blank content/index) and preserve their `box` and `nextReviewAt`.
- **Multiple unfinished sessions**: enforce a single active session invariant.
- **Unsafe LocalStorage parse**: wrap `JSON.parse` in try/catch and validate shape; fall
  back to defaults on corrupt data.
- **Tying answer reveal to animation end**: never block showing the answer on `transitionend`.

## Definition of done for any change
- Types compile, `pnpm build` passes, no `any`.
- Manual test of the affected scenario (including reload and empty/corrupt data).
- Logic changes covered by a small pure function or test when possible.