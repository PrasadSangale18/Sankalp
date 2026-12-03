# Database Security

## Supabase PostgreSQL (`supabase/schema.sql`)
- **Row Level Security (RLS)** is enabled on `items`, `tags`, `links`, and `devices`.
- Every policy enforces `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`.
- `updated_at` is enforced server-side via `trigger_set_timestamp()` so client clock tampering cannot corrupt sync cursors.
- Only `VITE_SUPABASE_ANON_KEY` (publishable anon key) is referenced in `.env.example` and client code; privileged admin keys are never included in the frontend bundle.

## Verification Script
`supabase/rls-test.sql` provides an isolated `BEGIN ... ROLLBACK` test suite verifying cross-user `SELECT`, `INSERT`, `UPDATE`, and `DELETE` isolation across all 4 tables in the Supabase SQL Editor.

## Local Browser Storage (Dexie / IndexedDB)
- Local-first mode stores items in browser IndexedDB on the user's device. Standard browser IndexedDB is not encrypted at rest; users on shared devices should lock their OS session and sign out when finished.
