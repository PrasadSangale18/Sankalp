# Sankalp Authentication Audit

## Scope
Audited `src/components/LoginScreen.tsx`, `src/utils/supabaseClient.ts`, `src/App.tsx`, `vercel.json`, `.env.example`, and `supabase/schema.sql`.

## Findings & Remediations
1. **Missing Explicit PKCE Flow (`src/utils/supabaseClient.ts`) — High → Fixed**
   - *Finding*: `createClient(url, key)` used default implicit configuration without explicit `flowType: 'pkce'`.
   - *Fix*: Configured `auth: { flowType: 'pkce', autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }`.
2. **Incomplete Sign-Out (`src/App.tsx`) — Medium → Fixed**
   - *Finding*: `onSignOut` only cleared React state (`setUser(null)`) without calling `supabase.auth.signOut()`.
   - *Fix*: Added `handleSignOut` calling `signOutSession('local')` + `logSecurityEvent('logout', ...)`.
3. **Account Enumeration in Login/Reset (`src/components/LoginScreen.tsx`) — Medium → Fixed**
   - *Finding*: Raw Supabase auth errors and `"Password recovery email sent to ${email}"` revealed whether an email existed.
   - *Fix*: Replaced with generic, non-enumerating messages.
4. **Overly Broad CSP (`vercel.json`) — High → Fixed**
   - *Finding*: CSP allowed `'unsafe-eval'` in `script-src` and `https:` wildcard in `connect-src`, and lacked `frame-ancestors 'none'`.
   - *Fix*: Removed `'unsafe-eval'`, added `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and scoped `connect-src` to Supabase, Gemini, and OpenAI endpoints.
5. **Misleading `"Encrypted IndexedDB"` UI Claim (`src/components/LoginScreen.tsx`) — Informational → Fixed**
   - *Finding*: Footer claimed `"Encrypted IndexedDB"`, which browser Dexie does not provide by default.
   - *Fix*: Replaced with accurate telemetry (`PKCE Cloud Auth` / `Postgres RLS Isolated` or `Local-First Mode` / `Device IndexedDB`).
