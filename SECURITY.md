# Security Policy, Architecture & Audit

---

## 1. Security Architecture & Trust Boundaries

**Sankalp** is a local-first React + TypeScript + Vite SPA deployed on Vercel (`https://aisankalp.vercel.app/`) with optional Supabase Cloud Sync.

- **Local-First Mode (`hasSupabase = false`):** All workspace data stays in browser IndexedDB (`Dexie.js`) and `localStorage` with zero external network calls or telemetry trackers.
- **Cloud Sync Mode (`hasSupabase = true`):** Uses Supabase Auth with explicit **PKCE (`flowType: 'pkce'`)**, `autoRefreshToken: true`, `persistSession: true`, and `detectSessionInUrl: true` (`src/utils/supabaseClient.ts`).
- **Trust Boundaries:**
  - *Browser Client:* Untrusted for authorization; enforces CSP, safe redirects, and PII warnings. Standard browser IndexedDB is not encrypted at rest — users on shared devices should lock their OS session and sign out.
  - *Vercel Edge:* Enforces HTTP security headers (`vercel.json`).
  - *Supabase PostgreSQL:* Authoritative server boundary enforcing **Row-Level Security (`auth.uid() = user_id`)** and server-side `updated_at` timestamps (`trigger_set_timestamp()`).

---

## 2. Implemented Security Controls

| Control | Implementation | Location |
|---|---|---|
| **PKCE OAuth & Auth Flow** | `flowType: 'pkce'`, `autoRefreshToken: true`, `detectSessionInUrl: true` | `src/utils/supabaseClient.ts` |
| **Safe Sign-Out** | `handleSignOut` calls `signOutSession('local')`, clears session AI key, logs audit event | `src/App.tsx`, `src/utils/supabaseClient.ts` |
| **Non-Enumerating Auth Feedback** | Generic error & password recovery messages prevent email enumeration | `src/components/LoginScreen.tsx` |
| **Password Policy & Cooldown** | 8+ chars, entropy scoring, common-password blocklist, cooldown after 5 failures | `src/utils/securityAudit.ts`, `src/components/LoginScreen.tsx` |
| **Same-Origin Redirect Guard** | `getSafeAuthRedirectUrl()` enforces `window.location.origin` | `src/utils/securityAudit.ts` |
| **Sanitized Security Telemetry** | Masked email identifiers (`pr***@gmail.com`), zero credential logging | `src/utils/securityAudit.ts` |
| **Ephemeral BYOK AI Keys** | `lifeos_user_ai_key` stored in `sessionStorage` only and cleared on sign-out | `src/utils/aiKeyStorage.ts` |
| **PII & Injection Hygiene** | Import PII detector (`importLogic.ts`), CSV formula sanitization (`sanitizeSpreadsheetCell`), zero `innerHTML`/`eval` | `src/utils/importLogic.ts`, `src/utils/exportPrompt.ts` |
| **Row-Level Security (RLS)** | `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)` on `items`, `tags`, `links`, `devices` | `supabase/schema.sql`, `supabase/rls-test.sql` |
| **Repo Hygiene Gate** | Blocks hardcoded JWTs, privileged role keys, deprecated auth calls, committed `.env` or `legacy/` | `scripts/check-safe.cjs` |

---

## 3. HTTP Security Headers (`vercel.json`)

Applied globally to `/(.*)`:
- `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `DENY`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`
- `Cross-Origin-Opener-Policy`: `same-origin-allow-popups`
- `Cross-Origin-Resource-Policy`: `same-origin`
- `X-Permitted-Cross-Domain-Policies`: `none`
- `Content-Security-Policy`: `default-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-ancestors 'none'; frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: blob:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://generativelanguage.googleapis.com https://api.openai.com; upgrade-insecure-requests;`

---

## 4. Known Architecture Limitations & Owner Checklist

1. **SPA Session Storage vs `HttpOnly` Cookies:** As a static Vite SPA without an SSR/BFF layer, `@supabase/supabase-js` stores session tokens in `localStorage` (mitigated via strict CSP, `nosniff`, `frame-ancestors 'none'`, and Bearer-token auth eliminating ambient-cookie CSRF). Moving to an SSR/BFF proxy (`@supabase/ssr`) is required if `HttpOnly` cookies or nonce-based CSP (removing `'unsafe-inline'`) are needed later.
2. **Client-Side BYOK AI Keys:** Keys live strictly in tab `sessionStorage` (`aiKeyStorage.ts`); for multi-user SaaS scale, proxy AI requests via a Supabase Edge Function.
3. **Owner Deployment Verification:**
   - Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured in Vercel env vars (only publishable anon key, never service keys).
   - Run `supabase/rls-test.sql` in the Supabase SQL Editor (`BEGIN ... ROLLBACK`) to verify cross-user isolation.
   - Configure Google OAuth redirect URLs, email confirmation, TOTP MFA, and Supabase rate limits in the Supabase Dashboard.

---

## 5. Reporting a Vulnerability

1. **Do not** open a public GitHub issue for unpatched vulnerabilities.
2. Report privately via GitHub **Security Advisories** (`Security -> Report a vulnerability`) or contact the repository maintainer directly with reproduction steps and affected files/routes.
