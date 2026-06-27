# API Reference

Base URL in local development:

```text
http://127.0.0.1:8787
```

## Health

```http
GET /api/health
```

Response:

```json
{
  "ok": true,
  "mode": "local-demo",
  "publicBaseUrl": "http://127.0.0.1:5173"
}
```

## Demo Tenant

```http
GET /api/demo/tenant
```

Returns public tenant settings used by the dashboard, including offerings, owners, and mock integration status.

## List Leads

```http
GET /api/leads
```

Returns qualification results newest-first.

## Submit Lead

```http
POST /api/public/leads/:tenantSlug
Content-Type: application/json
```

Example:

```bash
curl -X POST http://127.0.0.1:8787/api/public/leads/demo-b2b-services \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Mara Ionescu",
    "email": "mara@example.com",
    "company": "Northstar Operations",
    "website": "https://northstar.example.com",
    "region": "EU",
    "consentToContact": true,
    "companySize": "51-200",
    "serviceInterest": "Lead qualification sprint",
    "budgetRange": "EUR 15k+",
    "timeline": "Immediately",
    "requestedMeeting": true,
    "message": "We need HubSpot routing, CRM qualification, and calendar booking for an enterprise demand launch this month."
  }'
```

Important response fields:

| Field | Meaning |
|---|---|
| `icpFit` | `high`, `medium`, or `low`. |
| `urgency` | `high`, `medium`, or `low`. |
| `leadScore` | Numeric score from `0` to `100`. |
| `disposition` | `book_now`, `booked`, `human_review`, `nurture`, or `disqualify`. |
| `recommendedOwner` | Owner chosen from tenant settings. |
| `recommendedNextStep` | Operator next action. |
| `replyDraft` | Review-only draft message. |
| `calendarAction` | `booked`, `propose_slots`, or `none`. |
| `evidence` | Source-backed scoring rationale. |
| `complianceFlags` | Consent, region, or suppression-list flags. |
| `auditTrail` | Events that explain what happened. |

## Resolve Approval

```http
POST /api/approvals/:leadId/resolve
Content-Type: application/json
```

Body:

```json
{
  "approved": true
}
```

If approved and the lead has proposed slots, the mock calendar adapter books the first slot.

## Reset Demo

```http
POST /api/demo/reset
```

Clears in-memory leads and restores the demo tenant.
