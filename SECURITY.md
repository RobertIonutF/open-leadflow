# Security Policy

## Supported Versions

Security fixes target the latest `main` branch until formal releases are introduced.

## Reporting a Vulnerability

Please do not open a public issue for a vulnerability that exposes credentials, private data, tenant isolation failures, or unauthorized tool execution. Instead, contact the maintainers privately or open a minimal issue asking for a security contact if none is published yet.

## Security Boundaries

The default demo uses in-memory data and mock adapters. Production deployments must add:

- persistent tenant storage with access controls,
- encrypted OAuth/token storage,
- audit log retention,
- rate limiting,
- request authentication for internal workflow endpoints,
- prompt-injection defenses around tool calls,
- and legal/privacy review for real prospect data.

See [docs/SECURITY_MODEL.md](docs/SECURITY_MODEL.md).
