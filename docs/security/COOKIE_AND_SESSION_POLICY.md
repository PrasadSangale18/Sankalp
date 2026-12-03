# Cookie and Session Policy

## Honest Architecture Note (`HttpOnly` Cookies)
Sankalp is currently a **static React/Vite Single-Page Application (SPA)** without a custom Node.js/Next.js SSR backend. Browsers forbid frontend JavaScript from setting `HttpOnly` cookies.

- **Current Cloud Mode (`@supabase/supabase-js`)**: Uses PKCE (`flowType: 'pkce'`), `autoRefreshToken: true`, and `persistSession: true` (browser `localStorage` managed by Supabase JS).
- **CSRF Impact**: Because API requests authenticate via `Authorization: Bearer <jwt>` headers rather than ambient cookies, classic ambient-cookie CSRF attacks do not apply to Supabase REST calls.
- **Sign-Out Lifecycle**: `handleSignOut` in `src/App.tsx` calls `signOutSession('local')` (`supabase.auth.signOut({ scope: 'local' })`) and clears local user state; `signOutSession('global')` is available to revoke all active refresh tokens across devices.

## Upgrade Path for `HttpOnly` Cookie Sessions
If Sankalp later adopts a server-side BFF / SSR layer (e.g., Vercel Serverless Functions or Next.js with `@supabase/ssr`), session tokens should be moved into `HttpOnly; Secure; SameSite=Lax; Path=/` cookies with server-validated CSRF tokens on state-changing routes.
