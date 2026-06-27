# Integrations

Open LeadFlow ships with mock adapters by default. This keeps the project usable immediately after clone while preserving clear extension points for live systems.

## Current Mock Integrations

| Integration | File | Behavior |
|---|---|---|
| HubSpot CRM | `server/adapters/crm.ts` | Generates mock contact and note ids, then appends a CRM writeback audit event. |
| Google Calendar | `server/adapters/calendar.ts` | Proposes the next three business-day slots and books the first eligible slot. |
| n8n | `integrations/n8n/inbound-lead.workflow.json` | Template showing the webhook-to-API orchestration path. |
| Model provider | `server/agent.ts` | Deterministic local qualification and draft generation. |

## Replacing The CRM Adapter

Preserve this behavior when adding HubSpot:

1. Upsert contact by email.
2. Attach company information where available.
3. Create a note with score, fit, urgency, evidence, flags, and recommended next step.
4. Return contact and note ids.
5. Add an audit event.
6. Do not expose HubSpot tokens to the frontend.

## Replacing The Calendar Adapter

Preserve this behavior when adding Google Calendar:

1. Query free/busy using tenant booking rules.
2. Return ISO timestamps for proposed slots.
3. Create events only when approval/auto-book rules allow it.
4. Store event ids in the qualification result.
5. Add an audit event.

## Adding n8n

The template in `integrations/n8n/inbound-lead.workflow.json` demonstrates:

1. Webhook receives lead payload.
2. HTTP node calls `POST /api/public/leads/demo-b2b-services`.
3. IF node branches on `humanReviewRequired`.
4. Review branch can notify Slack/email or pause workflow.
5. Qualified branch can continue to CRM/calendar automations.

Import the JSON in n8n, update the API base URL, and add authentication before exposing it publicly.

## Adding A Live Model Provider

Recommended adapter contract:

- Input: validated lead, tenant settings, compliance flags, deterministic score.
- Output: the same structured shape already returned by `qualifyLead`.
- Guardrails: schema validation, timeout, retry limit, no automatic tool execution, and fallback to deterministic scoring.

Do not let model output directly decide sends, list uploads, CRM deletes, budget changes, or SMS/voice actions.
