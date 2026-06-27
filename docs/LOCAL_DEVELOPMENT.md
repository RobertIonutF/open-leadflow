# Local Development

## Prerequisites

- Node.js 20.19 or newer
- pnpm 11 or newer

Recommended install:

```bash
corepack enable
corepack prepare pnpm@11.5.3 --activate
```

## Setup

```bash
git clone https://github.com/RobertIonutF/open-leadflow.git
cd open-leadflow
pnpm install
cp .env.example .env
pnpm dev
```

The dev command starts two processes:

- API: `http://127.0.0.1:8787`
- Web: `http://127.0.0.1:5173`

The Vite dev server proxies `/api` requests to the Express API.

## Demo Reset

The dashboard has a reset button. You can also reset state through the API:

```bash
curl -X POST http://127.0.0.1:8787/api/demo/reset
```

## Running One Side Only

```bash
pnpm dev:api
pnpm dev:web
```

## Production-Style Local Run

```bash
pnpm build
pnpm start
```

Then open:

```text
http://127.0.0.1:8787
```

`pnpm start` serves both the API and the built `dist/` frontend.

You can test that production-style path automatically:

```bash
pnpm smoke:local
```

## Troubleshooting

If pnpm blocks `esbuild` postinstall scripts, run:

```bash
pnpm approve-builds esbuild
pnpm install
```

The repository includes `pnpm-workspace.yaml` with `esbuild` approved for normal installs.

If the UI says the local API is unavailable, check:

```bash
curl http://127.0.0.1:8787/api/health
```

If the API is healthy but the UI still fails, verify `VITE_API_BASE_URL` is blank in `.env` when using the local proxy.
