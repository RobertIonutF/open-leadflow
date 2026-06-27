# Open LeadFlow

Open LeadFlow is an open-source starter for building an agentic lead-generation SaaS. It captures inbound leads, qualifies them with evidence-backed scoring, writes CRM-style notes, proposes or books meetings, and keeps compliance-sensitive actions behind approval gates.

The repository runs locally without HubSpot, Google, n8n, or model-provider credentials. Mock adapters are enabled by default so anyone can clone it, submit a sample lead, inspect the agent output, and run the tests in minutes.

## What It Does

- Captures inbound leads through a public API that can sit behind a website form, chat widget, or n8n webhook.
- Produces structured qualification output: ICP fit, urgency, score, disposition, owner, next step, reply draft, evidence, compliance flags, and audit trail.
- Simulates HubSpot CRM writeback and Google Calendar booking with local mock adapters.
- Enforces US/EU-oriented safety rails: consent checks, suppression-list checks, human review for risky cases, and no automatic send path in v1.
- Ships a React operator dashboard for submitting leads, inspecting the lead queue, and reviewing qualification output.
- Includes tests for scoring, compliance, API validation, CRM writeback, and booking.

## Quick Start

Prerequisites:

- Node.js 20.19 or newer
- pnpm 11 or newer

```bash
git clone https://github.com/RobertIonutF/open-leadflow.git
cd open-leadflow
pnpm install
cp .env.example .env
pnpm dev
```

Open the app:

- Web UI: `http://127.0.0.1:5173`
- API health: `http://127.0.0.1:8787/api/health`

Run verification:

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm smoke:local
```

## Local Demo Flow

1. Start `pnpm dev`.
2. Open the web UI.
3. Submit the prefilled sample inbound lead.
4. Review the qualification result, score, disposition, evidence, compliance flags, proposed slots, and audit trail.
5. Inspect the stored lead queue.

The hot sample lead should move through the full mock workflow:

```text
lead received -> qualified -> CRM writeback -> calendar slots -> booked
```

## Project Structure

```text
open-leadflow/
  server/                  Express API, scoring, compliance, adapters, tests
  src/                     React operator dashboard
  docs/                    Architecture, setup, API, integrations, testing
  integrations/n8n/        Importable n8n workflow template
  .github/workflows/       CI for lint, typecheck, test, build
```

## Core Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Run API and Vite UI together. |
| `pnpm dev:api` | Run only the Express API on port `8787`. |
| `pnpm dev:web` | Run only the Vite UI on port `5173`. |
| `pnpm test` | Run Vitest tests. |
| `pnpm typecheck` | Typecheck frontend and server code. |
| `pnpm lint` | Run Oxlint. |
| `pnpm build` | Typecheck and build the frontend bundle. |
| `pnpm start` | Serve the API and built frontend bundle. |
| `pnpm smoke:local` | Start the built app, hit health/UI/API, submit a lead, and verify booking. |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Local development](docs/LOCAL_DEVELOPMENT.md)
- [Configuration](docs/CONFIGURATION.md)
- [API reference](docs/API.md)
- [Integrations](docs/INTEGRATIONS.md)
- [Testing](docs/TESTING.md)
- [Security model](docs/SECURITY_MODEL.md)

## Production Notes

This repository is a safe starting point, not a finished regulated marketing platform. Before using it for real outreach, replace mock adapters, add persistent tenant storage, implement OAuth, review privacy terms for your model and integration vendors, and get legal review for your exact market, channel, and consent model.

The v1 posture is intentionally conservative: improve lead quality and speed-to-lead before increasing outbound volume.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
