# HTTP Security Headers & Browser Protection

Configured in `vercel.json` for all routes (`/(.*)`):

| Header | Value | Purpose |
|---|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Enforces HTTPS across subdomains |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME-type sniffing |
| `X-Frame-Options` | `DENY` | Legacy clickjacking protection |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits cross-origin referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()` | Disables unused hardware/tracking APIs |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | Isolates browsing context while allowing OAuth popups |
| `Cross-Origin-Resource-Policy` | `same-origin` | Restricts cross-origin asset embedding |
| `X-Permitted-Cross-Domain-Policies` | `none` | Disables Adobe/Flash cross-domain policy files |
| `Content-Security-Policy` | `default-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: blob:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://generativelanguage.googleapis.com https://api.openai.com; upgrade-insecure-requests;` | Blocks `'unsafe-eval'`, objects, framing, and scopes `connect-src` to trusted APIs |
