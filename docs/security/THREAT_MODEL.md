# Sankalp Threat Model

## Critical Assets
1. **User Identity & Session Tokens** (Supabase JWT / refresh token in Cloud Mode).
2. **Personal Life OS Data** (`items`, `notes`, `journal` entries, `principles`, `goals` in IndexedDB & Postgres).
3. **Optional User-Provided AI Keys** (`lifeos_user_ai_key` for Gemini/OpenAI BYOK).

## Threats & Mitigations
| Threat | Attack Vector | Impact | Mitigation |
|---|---|---|---|
| **XSS / Script Injection** | Malicious content in notes or third-party scripts | Session/API key theft | Strict CSP in `vercel.json` (no `unsafe-eval`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`). |
| **Cross-User Data Access (IDOR)** | Manipulating `user_id` or `item.id` in API calls | Unauthorized data read/write | Postgres RLS (`auth.uid() = user_id`) enforced server-side on all 4 tables in `supabase/schema.sql`. |
| **Account Enumeration** | Probing login/reset/resend endpoints for email existence | Privacy leak | Generic non-enumerating responses in `LoginScreen.tsx`. |
| **OAuth Code Interception / Open Redirect** | Manipulating `redirectTo` or intercepting auth code | Account takeover | Explicit PKCE (`flowType: 'pkce'`) + same-origin `getSafeAuthRedirectUrl()`. |
| **Clickjacking** | Framing `aisankalp.vercel.app` in malicious iframe | UI redressing | `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`. |
| **BYOK AI Key Exposure via XSS** | Reading `localStorage.getItem('lifeos_user_ai_key')` | User AI quota abuse | Documented in `REMAINING_SECURITY_RISKS.md`; recommended migration to server-side Edge Function proxy for multi-user deployments. |
