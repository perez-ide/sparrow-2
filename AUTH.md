# AUTH.md — Sparrow Authentication (Who Gets In, and How)

**Version:** 1.0 · November 2026  
**Stack:** Clerk (hosted auth) + Neon Postgres (serverless) + Cloudflare Workers (API) + Resend (email)  
**Reference:** OWASP ASVS Level 1 (core) + Level 2 (session management)

## 1. Sign‑in Flows

| Flow | Steps | Provider |
|---|---|---|
| **Google** | 1. Clerk UI opens Google OAuth consent screen  <br>2. User selects account  <br>3. Clerk issues `clerk_session` JWT (signed, HttpOnly, Secure, `SameSite=Strict`)  <br>4. Neon validates `sub` claim against `auth.users` (see RLS_POLICIES.md) | Google Cloud Console: authorized redirect `https://app.sparrow/authorize` |
| **Email OTP** | 1. User enters email on **Consent** screen  <br>2. Clerk sends magic-link via Resend to that address  <br>3. User clicks link → Clerk verifies one‑time token  <br>4. Same JWT issuance as Google flow  | Resend: `FROM <mail@sparrow.app>`, DKIM/ARC signed (see THREAT_MODEL.md) |
| **Guest (no auth)** | 1. User taps "Continue as Guest" on Splash  <br>2. Clerk creates a **guest** `clerk_session` with `isGuest: true`  <br>3. All user data is stored under a per‑guest `guest_id`  <br>4. On full sign‑in (Google or OTP), guest data migrates to the user row | No external provider; Clerk guest mode |

## 2. Sign‑up / Account Creation

- **No standalone sign‑up page.** Every path into the app requires either Google or Email OTP. This satisfies the PRD's legal gate (Age Statement → Consent → Sign‑In) and avoids a standalone registration surface that would need email verification.
- **Age Statement** (Splash → 1.1): User confirms "I am 18 or older". Declining ends the flow — no account, profile, or consent record is created (see THREAT_MODEL.md §4).
- **Consent** (1.3): Plain‑text acknowledgement: "I agree to Sparrow capturing bank alerts forwarded to my private address". No toggle cards, no legal jargon. The consent flag + timestamp are written to Neon immediately after sign‑in (A18 in PRD assumptions).
- **Profile onboarding** (1.4‑1.5): After sign‑in, user sets a display name (optional). This is stored in Neon `profiles` table, linked to `auth.users.id`.

## 3. Session Handling

| Aspect | Rule |
|---|---|
| **JWT`** | `clerk_session` cookie: `HttpOnly`, `Secure`, `SameSite=Strict`, path `/`, max Age 30 days (configurable). Rotated on each request if within 70% of TTL. |
| **Refresh** | Clerk automatic refresh via `post_message` between iframe and parent. No manual refresh endpoint needed. |
| **Device limit** | One active session per user. Revoking a session (from the Clerk dashboard or a future "log out everywhere" UI) invalidates the JWT immediately. |
| **Auto‑expiry** | Sessions expire after 30 days of inactivity. A `401` on a protected route prompts a silent re‑auth using the stored identity (Google token or OTP session). |
| **Reduce‑motion** | If the user has `reduce-motion` enabled on the device, all session‑transition animations fade with `fadeIn150` instead of `springGentle`. |
| **Concurrent sign‑in** | If a user signs in on a second device, the first session is **not** automatically terminated (unlike some SaaS products). This is a deliberate choice for the "single‑real‑user" (A11) regime, but a "Log out elsewhere" UI may be added in Phase 4. |

## 4. Password‑reset / Recovery

- **Not applicable.** The app has no password field — credentials are either a Google account or a one‑time email link. No password store, no hash, no reset flow.
- If a user loses access to their email, they must re‑initiate the Google or OTP flow from the Splash screen.

## 5. Access‑control matrix

| Resource | Who can READ | Who can INSERT | Who can UPDATE | Who can DELETE |
|---|---|---|---|---|
| `profiles` row (display name) | Owner + admin (future) | Owner | Owner | — |
| `alerts` (parsed bank alerts) | Owner only (RLS) | Neon worker (insert via API) | Owner (mark Unverified/Verified) | — |
| `lists` / `items` / `sub_lists` | Owner only (RLS) | Owner (via API) | Owner (toggle check, edit name/ceiling) | Owner (delete list → moves to `archive`) |
| `budgets` (period totals) | Owner only (RLS) | System (computed on each alert ingest) | Owner (set period start, change ceiling) | — |
| `ad_exposure_log` | Admin only (future) | System | — | — |
| `oauth_identities` (Google sub) | Owner + Clerk metadata | — | — | — |

All RLS policies are defined in `RLS_POLICIES.md` (next file). The API layer (Cloudflare Worker) is the **only** inserter of `alerts`; no client‑side raw SQL ever runs.

## 6. API rate‑limiting (public routes)

| Endpoint | Limit | Burst | Enforcer |
|---|---|---|---|
| `POST /forward` (email ingest) | 5 requests/min per forwarding address | 10/min | Cloudflare Workers `limitRate` (Durable Objects) |
| `GET /health` | 60 req/min per IP | 100/min | Same |
| `POST /auth/callback` (Clerk webhook) | 20 req/min per IP | 30/min | Same |
| All other routes | 100 req/min per IP | 200/min | Same |

- Rate limits are **per IP**; no per‑user quota at this tier (Phase 3+ may add per‑user buckets).
- A hard cap of 1 000 requests/min per IP across all routes prevents burst‑DoS.
- If fill‑rate drops below 70% (A6 in PRD assumptions), AdMob mediation may add its own limits — those are AdMob's, not Sparrow's.

## 7. Data‑retention & purge

| Data type | Retention | Purge mechanism |
|---|---|---|
| `alerts` | 12 months (circular table, oldest auto‑archived) | Neon auto‑TTL on the table; manual purge via admin API (Phase 4) |
| `profiles` | Indefinite (user owns it) | User‑initiated delete from Settings |
| `lists` / `items` | Indefinite; archived lists move to `archive` table after 90 days of inactivity | `last_activity` timestamp triggers move |
| `oauth_identities` | As long as the user account exists | deleted with the user row in Neon |

## 8. Compliance notes

- **Nigeria Data Protection Act (NDPA, A7)** applies to all personal data (email, bank‑alert content). No data is shared with third parties except Resend (email delivery, covered by Resend's own DPA) and AdMob (ad delivery, covered by Google's).
- **No transaction or account data reaches any ad SDK** (G7 in PRD §2.3). Ad units are always labelled "Ad" and never styled like a transaction row (see DESIGN.md §6). Ad network receives only aggregated impression counts, no user‑level data.
- **All environment variables** listed in `ENV.md` below. `.env` is in `.gitignore`. No secrets in client bundles.
- **Database Isolation (`ROW LEVEL SECURITY`)**: Every authenticated request sets `app.user_id` so Neon RLS policies (`USING (user_id = auth.uid())`, see `RLS_POLICIES.md`) strictly isolate user rows.

---
*End of AUTH.md*