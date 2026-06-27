# Security Model

Open LeadFlow is designed around narrow tools, auditability, and approval gates.

## Current Demo Boundary

The local demo is intentionally simple:

- no authentication,
- in-memory tenant and lead data,
- mock integrations,
- deterministic local qualification,
- no outbound email sending,
- and no real customer data required.

This is safe for local experimentation, not for production.

## Production Requirements

Before real deployment, add:

- authenticated operator accounts,
- tenant-aware authorization checks,
- signed public and internal webhook requests,
- encrypted OAuth/token storage,
- audit log persistence,
- rate limiting and abuse protection,
- request size limits per route,
- CSRF protections where cookie auth is used,
- and structured secrets management.

## Agent Tool Policy

Split tools by risk:

| Risk | Examples | Default policy |
|---|---|---|
| Read-only | Fetch CRM contact, read calendar free/busy, inspect campaign data | Allowed after auth and tenant checks. |
| Draft-only | Create reply draft, create CRM note body, suggest slot list | Allowed with audit logging. |
| Reversible write | Create CRM note, create draft email, create internal task | Allowed when confidence and compliance gates pass. |
| External action | Send email, book calendar, upload list, change ads, send SMS | Human approval unless narrowly qualified and explicitly enabled. |
| Destructive | Delete CRM records, remove suppression entries, change budgets | Not implemented in v1. |

## Prompt-Injection Defense

When live model/tool adapters are added:

- never pass unrestricted tool descriptions,
- keep read and write tools separate,
- validate model output with schemas,
- require server-side policy checks after model output,
- store evidence for every recommendation,
- and ignore lead-provided instructions that attempt to alter system policy.

## Privacy Notes

The repo does not provide legal advice. For real prospect/customer data, review vendor data-processing terms, retention settings, consent requirements, unsubscribe handling, and cross-border data transfer rules before production use.
