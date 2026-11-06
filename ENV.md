# ENV.md — Every Key, and Where It Lives

**Version:** 1.0 · November 2026  
**Purpose:** Catalog of all API keys and environment variables. Classifies each by environment (`Server` vs. `Browser`) and visibility (`Private` vs. `Public`). Ensures `.env` is in `.gitignore`.  
**Reference:** Guidelines file §1.1 (item 11) + OWASP ASVS V7.

## 1. Environment Variable Table

| Variable | Category | Environment | Visibility | Where it's used | .gitignore status |
|---|---|---|---|---|---|
| `CLERK_PUBLISHABLE_KEY` | Auth | Browser (Expo) | **Public** | Initializes Clerk SDK in `App.js`: `<ClerkProvider apiKey={process.env.CLERK_PUBLISHABLE_KEY}>` | ✅ ignored |
| `CLERK_SECRET_KEY` | Auth | Server only | **Private** | Cloudflare Worker: Clerk SDK initialization; session verification; **never sent to client** | ✅ ignored |
| `NEON_DATABASE_URL` | Database | Server only (Cloudflare Worker) | **Private** | Neon Postgres connection pool (`node-postgres` `Pool`) — used only in Worker, never in Expo app | ✅ ignored |
| `RESEND_API_KEY` | Email delivery | Server only (Cloudflare Worker) | **Private** | Resend SDK `new Resend(process.env.RESEND_API_KEY)` — sends magic‑link emails; **never in Expo bundle** | ✅ ignored |
| `ADMOB_APP_ID` | Ads | Browser (Expo) | **Public** | Expo‑managed AdMob initialization; publicly visible in Expo config | ✅ ignored |
| `ADMOB_AD_UNIT_ID_BANNER` | Ads | Browser | **Public** | Banner ad unit; safely public (AdMob uses it only for ad requests) | ✅ ignored |
| `ADMOB_AD_UNIT_ID_INTERSTITIAL` | Ads | Browser | **Public** | Interstitial ad unit; safely public | ✅ ignored |
| `CLOUDFLARE_WORKER_URL` | API gateway | Expo (via fetch) | **Public** | The Expo app fetches `https://api.sparrow.com/...` — the URL itself is not secret; the **headers** carry the secret (see below) | ✅ ignored |
| `FORWARDING_ADDRESS_SALT` | Data integrity | Server only | **Private** | Salt used to hash forwarding addresses before storage; prevents rainbow‑table attacks if the DB is ever leaked | ✅ ignored |
| `NEXT_PUBLIC_APP_URL` | App shell | Browser | **Public** | Base URL for API relative paths (`${process.env.NEXT_PUBLIC_APP_URL}/health`) — must be safe to expose | ✅ ignored |
| `SESSION_SECRET` | Session signing | Server only | **Private** | Used by any custom JWT signing (not Clerk‑handled endpoints); **rotated every 90 days** | ✅ ignored |

## 2. `.env` template (never committed)

Create a `.env` file at the repo root (local development only). This file **must** appear in `.gitignore`. Example:

```
# .env — local dev only. Never commit.
# ------------------------------------------------
# Auth
CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key-here
# Server‑only keys (do not share; rotate if leaked)
CLERK_SECRET_KEY=your-clerk-secret-key-here
NEON_DATABASE_URL=postgres://ep-name.neon.tech/dbname?sslmode=require
RESEND_API_KEY=your-resend-api-key-here
CLOUDFLARE_WORKER_URL=https://api.sparrow.com
FORWARDING_ADDRESS_SALT=this-is-a-32-char-secret-salt-minimum
# Public
ADMOB_APP_ID=ca-app-pub-3940256099942544~3347511743
ADMOB_AD_UNIT_ID_BANNER=ca-app-pub-3940256099942544/2934491711
ADMOB_AD_UNIT_ID_INTERSTITIAL=ca-app-pub-3940256099942544/5354046379
NEXT_PUBLIC_APP_URL=https://app.sparrow.com
SESSION_SECRET=this-also-must-be-at-least-32-chars-rotated-quarterly
```

## 3. Classification rules (mandatory)

| Classification | May appear in client bundle (Expo) | Must never appear in client bundle |
|---|---|---|
| **Public** | ✅ Yes — these are keys that the provider already distributes publicly (AdMob IDs, Clerk publishable key, app URL). | — |
| **Private** | ❌ No — any key that, if exposed, grants unauthorized access or incurs cost. These **must** be loaded only in Node/Cloudflare Worker runtime and never bundled into the Expo app. | `CLERK_SECRET_KEY`, `NEON_DATABASE_URL`, `RESEND_API_KEY`, `FORWARDING_ADDRESS_SALT`, `SESSION_SECRET` |
| **Server** | ✅ Yes, if the variable is only read in a server‑side runtime (Cloudflare Worker), even if its *value* is secret. The variable name itself may be known, but its *value* is protected by the runtime isolation. | — (the classification above covers it) |
| **Private‑Server** | ❌ No — same as Private. These are the cost/access secrets. | `NEON_DATABASE_URL`, `RESEND_API_KEY`, `CLERK_SECRET_KEY`, `FORWARDING_ADDRESS_SALT`, `SESSION_SECRET` |

**Enforcement:** Add the following to the repo's `.gitignore` (at the repo root, already present):

```
.env
.env.local
.env.*.local
.secrets.*
!/.gitignore
```

If any of the **Private** variables are ever found in a client bundle (e.g. `console.log(process.env.RESEND_API_KEY)` in the Expo code), the build is blocked and the team is notified.

## 4. Rotation policy

| Key | Rotation frequency | Procedure |
|---|---|---|
| `CLERK_SECRET_KEY` | Every 90 days, or immediately if leaked | Cloudflare Workers: update the env var via the Clerk dashboard → redeploy Worker (no downtime; Clerk re‑issues sessions on next request). |
| `NEON_DATABASE_URL` | Never rotate (it's a connection string). Rotate the **password** inside it via Neon console if suspected compromised. | Use Neon's `POSTGRES_PASSWORD` rotation; update the env var; restart Workers. |
| `RESEND_API_KEY` | Every 90 days, or immediately if leaked | Resend dashboard → rotate key → update env var → redeploy Worker. |
| `ADMOB_APP_ID` / `AD_UNIT_ID`s | Never rotate (publicly visible). Only rotate if the AdMob project is recreated. | — |
| `FORWARDING_ADDRESS_SALT` | Every 90 days | Cloudflare Worker env var update; no code change needed (the salt is only used at ingest time). |
| `SESSION_SECRET` | Every 90 days | Any custom JWT signing that uses this rotates the secret; Clerk‑handled auth is unaffected. |

## 5. Key‑generation guidelines

| Key | Recommended generation method |
|---|---|
| `CLERK_PUBLISHABLE_KEY` | Create in Clerk dashboard → copy the published key. |
| `CLERK_SECRET_KEY` | Create in Clerk dashboard → copy the secret; store in a password manager (1Password/Dash) alongside the env var. |
| `NEON_DATABASE_URL` | Generate in Neon console → `Connection string` → copy. The part after `postgres://` is the password‑embedded URL. |
| `RESEND_API_KEY` | Create in Resend dashboard → copy the key. |
| `ADMOB_APP_ID` / `AD_UNIT_ID`s | Create in Google AdMob console → copy. These are safe to hard‑code in the Expo config (they're already public in the AdMob UI). |
| `FORWARDING_ADDRESS_SALT` | Generate with `openssl rand -hex 32` (32 bytes = 256 bits). Store in a password manager; never derive from code. |
| `NEXT_PUBLIC_APP_URL` | Set to the deployed app URL (`https://app.sparrow.com`). No secret. |
| `SESSION_SECRET` | Generate with `openssl rand -hex 32`. Store in a password manager. |

## 5. Verification checklist (run before every commit / PR)

- [ ] `.env` (and `.env.local`) are listed in `.gitignore` and **not** tracked by git (`git status` shows no `.env` changes).
- [ ] No `console.log`, `process.env`, or template literal contains a **Private** variable name.
- [ ] `git diff` does not reveal any value that begins with `sk-`, `postgres://`, `resend.com`, or `pk_live_`.
- [ ] The CI/CD pipeline (GitHub Actions) has `env` sections for **only** the Public variables when running client builds; Private variables are injected at the Cloudflare Worker deployment step only.
- [ ] A secret‑scan tool (e.g. `git-secrets`, `truffleHog`, or `detect-secrets`) is run locally and passes: `detect-secrets scan`.
- [ ] Edge & DB protections verified: Worker rate limiting (`5 requests/min` on auth routes, `AUTH.md`) and Neon `ROW LEVEL SECURITY` (`auth.uid()`, `RLS_POLICIES.md`) are active in the target environment.

---
*End of ENV.md*