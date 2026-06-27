# Testing

Run the full suite:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm smoke:local
```

## Current Test Coverage

| File | Coverage |
|---|---|
| `server/scoring.test.ts` | High-intent booking eligibility and weak-lead nurture routing. |
| `server/compliance.test.ts` | EU consent and suppression-list hard stops. |
| `server/app.test.ts` | API validation, CRM writeback, booking, and newest-first lead storage. |

## Acceptance Scenarios

The repo should prove these scenarios before a release:

- A fresh clone can install dependencies and run `pnpm dev`.
- `GET /api/health` returns `ok: true`.
- A valid high-intent lead returns a structured result and gets booked in mock mode.
- Invalid submissions return a `400` with validation details.
- EU leads without consent require review.
- Suppressed emails cannot be sent or booked automatically.
- `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.
- `pnpm smoke:local` starts the built app and verifies the hot inbound booking path.

## Future Test Additions

- OAuth adapter contract tests for HubSpot and Google.
- Persistence tests once the in-memory store is replaced.
- Playwright dashboard tests for the full submit-and-review flow.
- Prompt-injection tests for any live model/tool adapter.
- Multi-tenant isolation tests for production storage.
