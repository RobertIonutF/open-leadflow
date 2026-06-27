# Architecture

Open LeadFlow is structured as a local-first SaaS starter with clean seams between the customer-facing product, workflow orchestration, agent decisioning, and external systems.

## Layers

```text
Website/chat/form
  -> Public API
  -> Lead validation
  -> Qualification agent
  -> Compliance guardrails
  -> CRM adapter
  -> Calendar adapter
  -> Audit trail
  -> Operator dashboard
```

## Runtime Components

| Area | Location | Responsibility |
|---|---|---|
| React UI | `src/` | Operator dashboard, lead submission demo, queue, latest result, audit trail. |
| API | `server/app.ts` | Express app, routes, validation, adapter orchestration, static serving. |
| Domain schema | `server/domain.ts` | Zod schemas and TypeScript types shared by server logic. |
| Agent logic | `server/agent.ts` | Produces structured qualification output from lead data and tenant settings. |
| Scoring | `server/scoring.ts` | Deterministic ICP, urgency, evidence, and lead score calculation. |
| Compliance | `server/compliance.ts` | Consent, region, and suppression-list checks. |
| Adapters | `server/adapters/` | Mock CRM and calendar integration boundaries. |
| Store | `server/store.ts` | In-memory demo tenant and lead state. |
| n8n template | `integrations/n8n/` | Optional orchestration template for webhook-driven workflows. |

## Data Flow

1. A lead is posted to `POST /api/public/leads/:tenantSlug`.
2. The request is validated with `leadSubmissionSchema`.
3. The tenant configuration is loaded from the workflow store.
4. `qualifyLead` computes score, fit, urgency, disposition, owner, draft reply, evidence, flags, and audit events.
5. The CRM adapter writes a mock contact and note.
6. If the lead is qualified and requested a meeting, the calendar adapter proposes slots and may auto-book.
7. The result is stored newest-first in local memory and returned to the caller.
8. The dashboard fetches `/api/leads` and renders the queue and latest audit trail.

## Why Mock Adapters Exist

The default repo must work for any contributor after clone. Mock adapters let contributors test behavior without:

- HubSpot OAuth apps,
- Google Workspace consent screens,
- n8n servers,
- or model-provider API keys.

Production adapters should preserve the same TypeScript interface and test contract before replacing the mocks.

## Approval Model

The v1 system only auto-books when all of these are true:

- the tenant allows auto-booking,
- the lead requested a meeting,
- the score is above the tenant threshold,
- there are no hard compliance flags,
- and the workflow did not mark the record for human review.

Outbound email sending is intentionally not automated in the starter. The reply draft is generated for review.

## Production Upgrade Path

1. Replace in-memory store with Postgres or another tenant-aware database.
2. Add auth for operators and signed webhook authentication for public/internal APIs.
3. Replace `MockCrmAdapter` with HubSpot OAuth and API calls.
4. Replace `MockCalendarAdapter` with Google Calendar free/busy and event creation.
5. Add model-provider adapter behind `qualifyLead`, while retaining deterministic fallback tests.
6. Move workflow retries and approvals into n8n or a durable queue.
7. Add tracing, rate limiting, secret rotation, and deployment runbooks.
