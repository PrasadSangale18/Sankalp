# Sankalp Security Controls

| Control | Implementation | Location |
|---|---|---|
| **PKCE OAuth & Auth Flow** | `flowType: 'pkce'`, `autoRefreshToken: true`, `detectSessionInUrl: true` | `src/utils/supabaseClient.ts` |
| **Non-Enumerating Auth Feedback** | Generic error & recovery messages | `src/components/LoginScreen.tsx` |
| **Password Policy & Blocklist** | 8+ chars, entropy check, common-password rejection | `src/utils/securityAudit.ts` |
| **Progressive Failed-Attempt Cooldown** | Client-side cooldown after 5 consecutive failures (complements Supabase server rate limits) | `src/components/LoginScreen.tsx` |
| **Same-Origin Redirect Guard** | `getSafeAuthRedirectUrl()` enforces `window.location.origin` | `src/utils/securityAudit.ts` |
| **Sanitized Security Event Log** | Masked email telemetry, zero credential/token logging | `src/utils/securityAudit.ts` |
| **HTTP Security Headers & CSP** | HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, scoped CSP | `vercel.json` |
| **Row Level Security (RLS)** | `auth.uid() = user_id` on `items`, `tags`, `links`, `devices` | `supabase/schema.sql` |
