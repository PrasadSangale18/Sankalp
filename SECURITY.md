# Security Policy

## Architecture & Privacy Principles

- **Offline-First Storage:** All workspace data resides locally in IndexedDB (`Dexie.js`) by default.
- **Zero Telemetry:** Sankalp includes no third-party analytics trackers, advertising pixels, or behavioral telemetry beacons.
- **Optional Cloud Isolation:** When Supabase sync is enabled, Row-Level Security (`RLS`) policies enforce strict per-user isolation across `items`, `tags`, `links`, and `device_sync` tables (`supabase/schema.sql`).
- **Client-Side Safety:** Credentials, keys, and `.env` files must never be committed to version control (`npm run check:safe` checks for accidental leaks).

## Reporting a Vulnerability

If you discover a security vulnerability in Sankalp:

1. **Do not** disclose it publicly in a GitHub issue before it is fixed.
2. Report it privately via GitHub **Security Advisories** (`Security -> Report a vulnerability`) or by contacting the repository maintainer directly.
3. Include a clear description, affected files or routes, reproduction steps, and suggested remediation if available.

We aim to acknowledge reports promptly and release fixes as quickly as possible.
