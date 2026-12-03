# Remaining Security Risks & Owner Action Items

1. **`HttpOnly` Cookie Session Proxy (Architecture Limitation)**
   - Static Vite SPA + `@supabase/supabase-js` stores Supabase session tokens in `localStorage` (cannot set `HttpOnly` cookies from browser JS). Mitigated via strict CSP, `nosniff`, and `frame-ancestors 'none'`. Moving to an SSR/BFF proxy (`@supabase/ssr`) is required for `HttpOnly` cookies.
2. **BYOK AI API Keys in `localStorage` (`lifeos_user_ai_key`)**
   - User-provided Gemini/OpenAI keys stored in `localStorage` are accessible to same-origin scripts if an XSS vulnerability ever existed. For multi-user cloud deployments, proxy AI calls through a Supabase Edge Function instead of storing keys in the browser.
3. **Inline Scripts (`'unsafe-inline'` in `script-src`)**
   - `vercel.json` retains `'unsafe-inline'` in `script-src` for Vite/PWA compatibility; migrating to nonce-based CSP on an edge/SSR server would further harden against XSS.
4. **Supabase Dashboard Configuration Required**
   - Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in Vercel environment variables for Cloud Auth.
   - Configure Google OAuth Client ID/Secret and authorized redirect URLs (`https://aisankalp.vercel.app/`) in Supabase Auth Settings.
   - Enable email confirmation, TOTP MFA, and server-side rate limits in Supabase Dashboard.
   - Note: `npm audit` was not executed in this local pass; run `npm audit` before production release.
