# Configuration

Configuration is loaded from `.env` by `server/config.ts`.

## Required For Local Demo

No third-party credentials are required.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8787` | Express API port. |
| `CORS_ORIGIN` | `http://127.0.0.1:5173` | Allowed Vite dev origin. |
| `PUBLIC_BASE_URL` | `http://127.0.0.1:5173` | Public URL returned by health checks and future links. |
| `VITE_API_BASE_URL` | empty | Frontend API override. Leave empty for Vite proxy. |

## Optional Future Live Integrations

These variables are placeholders for adapters that replace the mock implementations:

| Variable | Intended use |
|---|---|
| `OPENAI_API_KEY` | Model-provider adapter for live qualification or drafting. |
| `MODEL_PROVIDER` | `mock` by default; future values could be `openai` or another provider. |
| `HUBSPOT_ACCESS_TOKEN` | Server-side token for a private HubSpot app or development adapter. |
| `GOOGLE_CLIENT_ID` | Google OAuth client id. |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret. |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL for Google integrations. |
| `N8N_WEBHOOK_URL` | n8n webhook URL for external workflow orchestration. |

## Tenant Settings

The demo tenant lives in `server/store.ts`:

- `slug`
- `supportedRegions`
- `offerings`
- `owners`
- `suppressionList`
- `autoBookQualifiedInbound`
- `minimumAutoBookScore`
- `integrationModes`

For production, move tenant settings into persistent storage and expose them only to authenticated operators.
