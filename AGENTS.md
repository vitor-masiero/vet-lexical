<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Delivery Gates

- Run `pnpm verify:delivery` before closing any feature task and report the active local URL (`http://127.0.0.1:3102`) with test credentials.
- Every new `app/api/**` route requires documentation in `docs/api-contracts.md` and coverage in `tests/contract/api.contract.spec.ts` (enforced by `pnpm check:contracts`).
- Every new user-facing feature requires E2E coverage in `tests/e2e/`.
