# SECURITY.md — Sparrow Rules Your Agent Can Never Break

**Version:** 1.0 · November 2026  
**Reference standards:** OWASP ASVS 4.0.3, OWASP A03 Injection, OWASP Top 10 2021  
**Stack:** Clerk (auth), Neon Postgres (database), Cloudflare Workers (API), Resend (email), AdMob (ads)  
**This file is the source of truth for every AI agent. Never commit secrets to git. Never skip validation.**

## 1. Absolute Bans (never, under any circumstance)

| # | Rule | Why |
|---|---|---|
| 1 | **No secrets in code** — not even in comments, feature flags, or build scripts. Every API key, JWT secret, DB password, Resend key, AdMob App ID / Ad Unit ID must live **only** in environment variables (`.env` at runtime, never checked in). | Prevents total account takeover if a repo is public or leaked. |
| 2 | **No raw SQL concatenation** — all queries use parameterized binds (`$1`, `$2`, etc. via `node-postgres` or Prisma). Never `SELECT * FROM alerts WHERE user_id = '${userId}'`. | Prevents SQL injection (OWASP A03). |
| 3 | **No client‑side database access** — the Cloudflare Worker is the sole gateway to Neon. The Expo app never sends a Postgres query directly. | Eliminates an entire attack surface; client code is publicly inspectable. |
| 4 | **No CORS wildcard** — `Access-Control-Allow-Origin` must be an exact array: `["https://app.sparrow.com"]`. Never `*` on production routes. | Prevents credential leakage via malicious sites. |
| 5 | **No debug mode in production** — `NODE_ENV=production` must be set on every deployment. Never leave `NODE_ENV=development`. | Exposes stack traces, internal paths, and potential RCE vectors. |

## 2. Input Validation (mandatory on every public endpoint)

| Field | Type | Rules |
|---|---|---|
| **Email address** (forwarding setup, OTP) | `string` | Must match `^[\w-\.]+@([\w-]+\.)+[\w-]{2,}$`. Reject if missing, malformed, or already registered to another guest. |
| **Bank alert body** (ingest endpoint) | `string` | Max 10 000 chars. Strip control characters (`\r`, `\n` → single space). Remove non‑printable ASCII < 32 except tab. |
| **Naira amount** (manual entry) | `integer` (kobo) | `0 <= amount <= 999_999_999` (i.e. ₦9 999 999.99). Reject negatives or > 10 digits. |
| **Category name** (list / budget) | `string` | Whitelist: the 5 canonical tokens (`catGreen`, `catOchre`, `catTeal`, `catSlate`, `catClay`). Reject anything else. |
| **Bank code** (directory lookup) | `string` | Must match the 5‑Tier‑1 list: `GTBank`, `Access`, `Zenith`, `FirstBank`, `UBA`. All others are “Coming soon” — never insert a custom bank code. |
| **OTP token** (email verification) | `string` | Exactly 6 digits. Reject if not `/^\d{6}$/`. |
| **Any free‑form text** (e.g. narration, merchant name) | `string` | Max 500 chars. HTML‑escape before rendering. Strip `<script`, `onerror`, `onload`, `on*` attributes. |

**Server‑side validation always runs first.** Client‑side UI validation is a UX convenience *only*; never trust it.

## 3. Rate Limiting (prevent abuse & billing exhaustion)

| Route | Limit | Enforcer |
|---|---|---|
| `POST /forward` (email ingest) | **5 requests/min** per forwarding address, **burst 10/min** | Cloudflare Workers `limitRate` (Durable Object) |
| `GET /health` | **60 req/min** per IP, **burst 100/min** | Same |
| `POST /auth/callback` (Clerk webhook) | **20 req/min** per IP, **burst 30/min** | Same |
| All other public routes | **100 req/min** per IP, **burst 200/min** | Same |
| **Hard cap** | **1 000 req/min** aggregate per IP across all routes | Same |

- If a limit is exceeded, return `429 Too Many Requests` with `Retry-After: 60`.
- Limits are **per IP**; no per‑user quota at launch (Phase 3+ may add per‑user buckets).
- All limits reset after 60 idle minutes per IP.

## 4. Security Headers (set by Cloudflare Workers on every response)

| Header | Value | Reason |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; frame-ancestors 'none';` | Reduces XSS surface; only self‑hosted scripts, inline only for React hydration. |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | HSTS — forces HTTPS forever. |
| `X-Frame-Options` | `DENY` | Prevents click‑jacking. |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME‑type sniffing. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits referral data leakage. |
| `Permissions-Policy` | `geolocation=(), microphone=(), camera=()` | No site‑by‑site camera/mic without explicit user gesture (the app never asks). |

## 5. Session & Cookie Rules

| Rule | Detail |
|---|---|
| `Secure` flag | Cookie sent **only** over HTTPS. Never over plain HTTP. |
| `HttpOnly` flag | JS cannot read the cookie. Prevents XSS token theft. |
| `SameSite=Strict` | Cookie not sent on cross‑site requests. Mitigates CSRF. |
| **CSRF protection** | Because `SameSite=Strict` is set, CSRF is largely mitigated. As an extra layer, include a `csrf` field in any POST body that changes state; the Worker validates it against the session. (Clerk’s own CSRF protection is also in effect.) |
| **Session revocation** | From the Clerk dashboard or a future "Log out everywhere" UI. Invalidates the JWT immediately; subsequent API calls get `401`. |
| **Cookie‑less fallback** | If a user disables cookies, the app falls back to `clerk_jwt` passed as a Bearer token in the `Authorization` header. This is a Phase 2 feature. |

## 6. Rate‑limit abuse response

If the worker detects rate‑limit abuse (e.g. same IP hitting `/forward` 50 times in 2 minutes):

1. Return `429` with `Retry-After: 60`.
2. Log the event (IP, endpoint, timestamp) to Cloudflare Logs.
3. After 3 such events from the same IP within 24 hours, automatically add the IP to a temporary Cloudflare WAF block (24 hours).
4. The user sees a friendly message: "Too many attempts. Try again in a minute."

## 7. Dependency hygiene (never skip)

| Action | Frequency |
|---|---|
| `npm audit --production` | On every CI build (GitHub Actions) |
| `npm outdated` | Weekly (manual check) |
| `npm install <pkg> --save-exact` | Pin all versions; no `^` or `~` prefixes in `package.json`. |
| `dependabot` (GitHub) | Enabled on the repo; auto‑create PRs for security updates. |
| **Critical:** Never add a package without reviewing its security tag. If a package has a CVE reported in the last 12 months, request a review before adding. |

## 6. Pre‑Launch Security Checklist (27 checks — must pass before any store release)

1. ✅ Authentication: Server‑issued session authentication (Clerk + Neon RLS)  
2. ✅ API Keys: All keys stored in `.env`; `.env` included in `.gitignore`  
3. ✅ Database Security: Strict RLS policies (`ENABLE ROW LEVEL SECURITY` with `auth.uid()`); no user can see another's rows  
4. ✅ HTTPS Enforcement: HSTS set; HTTP→HTTPS redirect on the Worker  
5. ✅ Password Hashing: **Not applicable** (no passwords; OAuth + OTP only)  
6. ✅ Server‑Side Validation: Every public endpoint validates payload before DB touch  
7. ✅ XSS Protection: CSP, `nosniff`, output encoding in place  
8. ✅ Logging & Monitor: Cloudflare Logs + Sentry (or equivalent) enabled; alerts on `429`, `5xx`, unexpected `401`s  
9. ✅ Admin Route Lockdown: Any admin route requires `isAdmin: true` claim from Clerk; no hard‑coded roles  
10. ✅ Parameterized Queries: Confirmed — no string concatenation in any SQL  
11. ✅ Environment Variables: Server secrets (`CLERK_SECRET_KEY`, `NEON_DATABASE_URL`, `RESEND_API_KEY`, `ADMOB_APP_ID`, `ADMOB_AD_UNIT_ID`) all in `.env`; client bundles contain only public keys (`CLIENT_PUBLIC_KEY`)  
12. ✅ Rate Limiting: All public routes rate‑limited as in §3  
13. ✅ CORS Restrictions: Exact allowlist; never `*` in production  
14. ✅ Security Headers: All 7 headers from §5 deployed  
15. ✅ Session Cookies: `Secure`, `HttpOnly`, `SameSite=Strict` confirmed  
16. ✅ CSRF Protection: Double‑submit cookie pattern (Clerk native + custom `csrf` field on state‑changing POSTs)  
17. ✅ Password Reset Links: Not applicable (no passwords)  
18. ✅ File Upload Restrictions: **Not applicable** (no user file uploads in v2 MVP; CSV export is server‑generated only)  
19. ✅ Price & Payment Verification: **Not applicable** (ad‑funded, no subscription, no paywall)  
20. ✅ Debug Mode: `NODE_ENV=production` on every production deployment; verified in CI  
21. ✅ Dependencies: `npm audit` clean; `dependabot` enabled; no vulnerable packages  
22. ✅ Exposed Files: `.env`, `.git/config`, `db-dump.sql`, backup archives all excluded from repo (verified via `.gitignore`)  
23. ✅ Git History: `git log --oneline` shows no committed secrets; `git secret` scan run on import  
24. ✅ Revoke Compromised Keys: Procedure documented in `THREAT_MODEL.md` §7; if a key is ever leaked, rotate it within 1 hour and revoke the old one in the provider console  
25. ✅ Security Review / Audit: Full run of this checklist + `THREAT_MODEL.md` before every store release  
26. ✅ Automated Protection Testing: Integration tests run in CI that hit rate limits, try SQL injection payloads, verify CSP blocks inline scripts  
27. ✅ Zero transaction data to ad SDK: Network‑traffic inspection during an ad session confirms no user‑level data leaves the device/server

---
*End of SECURITY.md*