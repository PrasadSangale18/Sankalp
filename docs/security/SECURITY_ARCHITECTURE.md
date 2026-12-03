# Sankalp Security Architecture

## Overview
Sankalp is a Local-First Life OS built with React, TypeScript, Vite, Dexie (IndexedDB), and optional Supabase Cloud Sync (`@supabase/supabase-js`), deployed as a static SPA on Vercel (`https://aisankalp.vercel.app/`).

## Authentication & Identity Modes
1. **Cloud Mode (`hasSupabase = true`)**:
   - Uses Supabase Auth (`VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`) configured with **PKCE (`flowType: 'pkce'`)**, automatic token refresh, and URL session detection in `src/utils/supabaseClient.ts`.
   - Supports Email/Password, Google OAuth (PKCE), Magic Link (OTP), Password Reset, and Verification Resend.
2. **Local-First Mode (`hasSupabase = false`)**:
   - Operates offline/device-only using browser IndexedDB (Dexie). No remote authentication or cloud sync occurs in this mode.

## Trust Boundaries
- **Browser Client (`https://aisankalp.vercel.app`)**: Untrusted execution environment for authorization decisions; stores local Dexie data and Supabase client session.
- **Vercel Edge**: Delivers static assets with strict HTTP response headers (`vercel.json`: CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **Supabase Auth & Postgres**: Trusted server-side identity issuer and data store enforcing Row Level Security (`auth.uid() = user_id`) on `items`, `tags`, `links`, and `devices`.
