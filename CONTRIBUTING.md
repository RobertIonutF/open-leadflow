# Contributing

Thanks for helping improve Open LeadFlow.

## Development Setup

```bash
git clone https://github.com/RobertIonutF/open-leadflow.git
cd open-leadflow
pnpm install
cp .env.example .env
pnpm dev
```

Before opening a pull request:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Contribution Guidelines

- Keep the default local demo credential-free.
- Put unsafe actions behind approval gates.
- Add tests for new scoring, compliance, adapter, or API behavior.
- Keep tenant data isolated in new persistence work.
- Document new environment variables in `.env.example` and `docs/CONFIGURATION.md`.
- Avoid adding production vendor SDKs until a mock adapter and test path exist.

## Pull Request Checklist

- The change has tests or a clear reason tests are not needed.
- Documentation is updated for changed setup, commands, APIs, or behavior.
- The app still runs locally with only `pnpm install`, `.env`, and `pnpm dev`.
- No secrets, tokens, or private customer data are committed.
