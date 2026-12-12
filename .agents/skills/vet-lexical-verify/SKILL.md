---
name: vet-lexical-verify
description: Local verification skill and feature map for vet-lexical runtime, API contracts, PBT, and E2E validation.
---

# VetLéxico Verification Skill & Feature Map

## Stack & Runtime Architecture

- **App:** Next.js 16 (App Router) + React 19 + Prisma 7 + Zod + Jose (HS256 session cookie `session`) + `bcryptjs`.
- **Test Environment (`environment` in `.workstation.yaml`):**
  - Ephemeral PostgreSQL 16 (`docker-compose.test.yml`, port `5439`) + `prisma db push` + deterministic `scripts/db-reset.ts` (`test@vetlexical.local` / `VetLexical123!`).
  - Next.js production server on `127.0.0.1:3102` with `VET_LEXICAL_AI_MOCK=true` and `ALLOW_INSECURE_COOKIES=true`.
  - Teardown (`pnpm env:down`) stops the test server and runs `docker compose down -v`.

## Feature & Route Map

- `GET /api/health` → `{ status: "ok" }` (readiness probe).
- `POST /api/auth/login` → validates `{ email, password }`, sets HttpOnly `session` cookie (`200 { ok: true }` / `400` / `401`).
- `GET /api/auth/me` → `{ authenticated: boolean }`.
- `POST /api/auth/logout` → clears `session` cookie.
- `POST /api/words/search` → authenticated term lookup (`lib/ai.ts`, deterministic mock when `VET_LEXICAL_AI_MOCK=true`).
- `GET|POST /api/glossary`, `PUT|DELETE /api/glossary/[id]` → authenticated glossary CRUD (`200`/`201`/`400`/`401`/`404`).
- `GET|POST /api/flashcards`, `PUT|DELETE /api/flashcards/[id]`, `POST /api/flashcards/generate`, `POST /api/flashcards/bulk`, `POST /api/flashcards/from-glossary/[id]` → authenticated flashcard CRUD and AI/glossary generation.
- **UI Pages:** `/login`, `/buscar`, `/glossario`, `/flashcards`.

## Verification Commands (CLI-first)

- Fast commit gate (`< 15s`, no Docker): `ws validate --stage commit`
- Clean worktree check: `ws validate --stage commit --isolated`
- Pre-push / PR gate: `ws validate --stage pre-push`, `ws validate --stage pr`
- Mutation audit: `pnpm test:mutation` (targets `lib/contracts.ts` and `lib/ai-parser.ts`)
