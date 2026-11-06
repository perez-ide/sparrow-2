# THREAT_MODEL.md — Sparrow Threat Model (Protect What, From Whom?)

**Version:** 1.0 · November 2026  
**Framework:** STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)  
**Assets:** User bank‑alert data, forwarding addresses, email session tokens, ad‑revenue metrics  
**Threat actors:** Malicious users (spoofed alerts, forged debits), bots (mass‑registration, rate‑limit exhaustion), scrapers (extract bank patterns), insider misuse (admin panel), third‑party ad networks (data leakage)  
**Likelihood × Impact matrix** is built into each mitigation; high‑likelihood / high‑impact items are addressed first.

## 1. Asset inventory

| Asset | Type | Owner | Protection |
|---|---|---|---|
| **Forwarding address** (private Gmail address generated for the user) | PII + infrastructure | User + Sparrow backend | Salted hash stored in Neon `alerts.forwarding_hash`; never stored in plain text; used only at ingest to route to the correct user. |
| **Bank‑alert email body** (parsed transactions) | User data | User | Encrypted at rest in Neon (TLS + Neon Postgres encryption at rest). Access restricted by RLS policies (§6 RLS_POLICIES.md). |
| **Clerk JWT / session token** | Credential | User + Clerk | `HttpOnly`, `Secure`, `SameSite=Strict` cookies. If leaked, Clerk revokes immediately; the Worker validates signature on every request. |
| **Ad impression / eCPM data** | Revenue metric | Sparrow / AdMob | Never includes user‑level data (G7 in PRD §2.3). Only aggregated counts leave the server. |
| **Bank contact directory** (phone/email/USSD) | Reference data | Sparrow (curated) | Sourced only from each bank's official contact page + CBN pages (7.15.6 PRD). No user‑generated entries. |
| **User profile (display name)** | PII‑light | User | RLS‑protected `profiles` table; editable only by the owner. |

## 2. Threat 1: Spoofed / forged bank alerts (mass‑insertion)

| STRIDE category | Spoofing |
|---|---|
| **Attack outline** | A sender forges a bank alert email and forwards it to the user's private Sparrow address. If the backend parses it as a real transaction, the user's balances/spending totals are corrupted. |
| **Likelihood** | High — every Nigerian bank emails alerts universally (PRD §1.2). |
| **Impact** | High — incorrect totals could mislead spending decisions; could hide over‑budget conditions. |
| **Defense** | 1. **DKIM + ARC verification** (A21 PRD assumption): the Email Worker checks DKIM signature and ARC chain before parsing. If either fails, the alert is marked `Unverified` and excluded from totals. <br>2. **Dedup key**: each alert carries a unique `reference` field (last‑4 of account + timestamp). The DB has a unique constraint on `reference`; duplicates are rejected. <br>3. **Manual verification flow**: if an alert is marked `Unverified`, the user sees "Something look wrong?" → Check Sheet (PRD §7.3) with the option "No, this wasn't me" → Report a Transaction (pre‑filled with bank contact + last‑4 + amount + date). <br>4. **Rate‑limit on `/forward`**: 5 req/min per address (SECURITY.md §3) prevents mass‑forged‑alert flooding. |
| **Residual risk** | A well‑crafted spoof that passes DKIM/ARC *and* has a novel reference could slip through. The PRD's "Yes/No" check‑sheet mitigates the *impact* (user confirms/rejects), not the *likelihood*. |

## 3. Threat 2: Bot‑driven mass‑registration / rate‑limit exhaustion

| STRIDE category | Denial‑of‑Service |
|---|---|
| **Attack outline** | Bots sign up for forwarding addresses (or spam the `/forward` endpoint) to exhaust the rate budget or push ad‑spend. |
| **Likelihood** | Medium — the forwarding flow is the only public API surface. |
| **Impact** | Medium — if rates are exhausted, legitimate users can't ingest alerts; ad‑spend could spike if bots trigger many requests. |
| **Defense** | 1. **Rate limiting** (SECURITY.md §3): 5 req/min per forwarding address, 1 000 aggregate/min per IP. <br>2. **CAPTCHA‑lesshone rate‑limit per IP** (Cloudflare Workers `limitRate` with Durable Objects). <br>3. **Email validity check**: Clerk ensures the email is a real, verified address (Google/Apple sign‑in or OTP-verified). <br>4. **Honeypot field** on the forwarding‑setup form (hidden, validated server‑side; if filled → reject). <br>5. **Abuse IP block** (SECURITY.md §5): after 3 rate‑limit events from the same IP within 24h, Cloudflare WAF blocks that IP for 24h. |
| **Residual risk** | Determined bots could rotate IPs (proxies) to bypass IP‑level limits. The per‑address limit (5/min) mitigates this partially; a bot would need >5 distinct addresses. The guest‑flow isolation (THREAT_MODEL.md §4) means even if a bot creates many guest sessions, no real user data is compromised. |

## 4. Threat 3: Email‑address enumeration (is this a Sparrow user?)

| STRIDE category | Information Disclosure |
|---|---|
| **Attack outline** | An actor tries random emails at the Sparrow forwarding‑setup flow to see if they're accepted or rejected, mapping valid Sparrow users. |
| **Likelihood** | Low — the flow requires a valid email + Clerk sign‑in, and the rate‑limit (5/min per IP) makes enumeration slow. |
| **Impact** | Low — even if an actor confirms an email is a Sparrow user, no bank data or financial details are exposed. |
| **Defense** | 1. **Uniform error messages**: every failure ("invalid email", "already registered", "rate‑limited") returns the same HTTP status and a generic message. <br>2. **Rate limiting** (as above) slows enumeration to < 1 email/sec per IP — impractical for mass mapping. <br>3. **Clerk's own protections**: unverified emails are rejected at the OAuth/OTP stage before they ever reach Sparrow's flow. |
| **Residual risk** | Negligible for launch; if the product grows, add reCAPTCHA or similar in Phase 3. |

## 4. Threat 4: Admin panel misuse (privilege escalation)

| STRIDE category | Elevation of Privilege |
|---|---|
| **Attack outline** | An attacker gains access to any future admin endpoint (e.g., bulk‑delete users, modify RLS policies). |
| **Likelihood** | Low at launch — no admin UI exists in v2 MVP. |
| **Impact** | High — if an admin panel is added in Phase 4, a compromised admin could delete user data, change RLS policies, or expose all forwarding addresses. |
| **Defense** | 1. **Clerk roles**: any future admin route requires `auth.jwt() →> 'role' = 'admin'` (RLS_POLICIES.md §9). The role is assigned **only** by the Sparrow team via the Clerk dashboard; it is not user‑setable. <br>2. **Least‑privilege Cloudflare Worker**: admin routes are a separate Worker path (`/admin/*`) with its own JWT validation; all other routes are unaffected. <br>3. **MFA on admin accounts**: any admin user must have Google 2‑FA enabled (Clerk supports this). <br>4. **Audit log**: every admin action writes a row to `ad_exposure_log` (future, §9 RLS_POLICIES.md) with `user_id`, `action`, `timestamp`; these logs are exported to Cloudflare Logs and monitored by Sentry. |
| **Residual risk** | Low — the admin surface is deliberately deferred to Phase 4, and even then, MFA + role‑based access + audit logging narrows the blast radius. |

## 5. Threat 5: Ad‑network data leakage (user‑level data to AdMob)

| STRIDE category | Information Disclosure |
|---|---|
| **Attack outline** | AdMob or a malicious ad creative extracts user‑level data (e.g., which banks a user uses, transaction patterns) from the app. |
| **Likelihood** | Medium — ad networks have broad access; however, the PRD explicitly states G7: "No transaction or account data reaches any ad SDK." |
| **Impact** | High — violates the privacy contract; could lead to regulatory issues under NDPA (A7). |
| **Defense** | 1. **CSP + sandbox** (SECURITY.md §5): the ad iframe is confined to `display: none` when not needed; only native ad cards (stat‑card footprint) are ever shown, and these contain **no user‑specific data** — just the mandatory "Ad" label. <br>2. **No user‑level data in ad requests**: the Cloudflare Worker that fetches an ad from AdMob sends only the app's AdMob `adUnitId` and `viewability` metrics; no `user_id`, no `forwarding_hash`, no transaction IDs. <br>3. **AdMob's own settings**: disable "personalized ads" for the App ID; serve only contextual ads. <br>4. **Network traffic inspection** (pre‑launch checklist item 7 in SECURITY.md): verify during build that no user‑level payload travels over the network during an ad session. |
| **Residual risk** | Low — the PRD's G7 is enforced at the API‑gateway level; even if an ad creative were compromised, the data it can read is confined to the iframe sandbox. |

## 6. Threat 6: Duplicate‑alert inflation (a user forwards the same alert repeatedly)

| STRIDE category | Tampering |
|---|---|
| **Attack outline** | A user (or a family member) forwards the same bank alert to Sparrow multiple times, inflating the transaction count and spending totals. |
| **Likelihood** | Medium — the forwarding flow is user‑driven; there's no technical limit other than the rate‑limit. |
| **Impact** | Medium — inflated totals mislead the "money left" figure and budget calculations. |
| **Defense** | 1. **Dedup key** (unique constraint on `reference` in the `alerts` table, RLS_POLICIES.md §2): the `reference` field is constructed as `{last4_account}_{yyyyMMddHHmm}__{sender_email_hash}`. If the same alert (same reference) is inserted twice, the DB rejects the second row. <br>2. **User‑visible count**: the app shows "X new alerts" — if a user tries to forward the same alert, they see "1 new alert" not "2". <br>3. **Rate‑limit** (as above) reduces the chance of accidental duplicate forwards. |
| **Residual risk** | A user could forward an alert from a *different* time window (different `reference`), which would be accepted as a new alert — this is by design (the app tracks each alert as a separate event). The PRD's capture‑health notice (A23) handles the case of "no alert for 14 days" rather than duplicate‑detection. |

## 7. Mitigation summary table

| # | Threat | Likelihood | Impact | Mitigation status |
|---|---|---|---|---|
| 1 | Spoofed / forged alerts | High | High | ✅ DKIM/ARC, dedup, check‑sheet, rate‑limit |
| 2 | Bot mass‑registration / rate exhaustion | Medium | Medium | ✅ per‑IP/per-address limits, honeypot, Clerk validation |
| 3 | Email enumeration | Low | Low | ✅ uniform errors, rate‑limit, Clerk protections |
| 4 | Admin panel misuse | Low | High | ✅ Clerk roles, MFA, audit log, deferred to Phase 4 |
| 5 | Ad‑network data leak | Medium | High | ✅ CSP, no user data in ad requests, AdMob settings |
| 6 | Duplicate‑alert inflation | Medium | Medium | ✅ DB unique constraint on `reference`, user‑visible count |

## 8. Monitoring & incident response

| Event | Detection | Response |
|---|---|---|
| **Sudden spike in `/forward` 429s** | Cloudflare Logs + Sentry alert (rate‑limit exceeded) | Auto‑block IP after 3 events/24h (WAF); notify on‑call via Slack/email. |
| **High `Unverified` alert rate (>15% per hour)** | Neon dashboard + custom alert (count of `status = 'Unverified'` per hour) | Investigate: are DKIM/ARC checks failing? Is a specific bank's alerts consistently failing? Update Worker parsing rules if needed. |
| **Admin role assigned to non‑admin user** | Clerk audit log + Sentry error | Immediately revoke role via Clerk dashboard; investigate how the role was set; rotate any compromised secrets. |
| **Ad‑network eCPM anomaly (>2σ from 30‑day mean)** | Cloudflare Logs + Google AdMob dashboard | Check for accidental PII in ad requests; if confirmed, disable personalized ads, rotate AdMob App ID. |
| **Git secret leak detected by truffleHog** | CI job failure | Immediately rotate the leaked key (see ENV.md §4); redeploy; post‑mortem on how it got into code. |

## 9. Privacy by design alignment

| PRD principle | How it's realized in the threat model |
|---|---|
| **G7: No transaction or account data reaches any ad SDK** | Ad requests carry only ad‑unit IDs; no `user_id`, `forwarding_hash`, or transaction IDs are sent (Threat 5). |
| **A7: NDPA applies** | All personal data (email, forwarding address, bank narrative) is stored minimally, salted, RLS‑protected (`ENABLE ROW LEVEL SECURITY` via `auth.uid()`); no sharing with third parties except Resend (covered by Resend DPA) and AdMob (covered by Google's DPA). |
| **A18: Auth order is Welcome → Age → Consent → Sign‑In** | The threat model's §2–§4 map each gate to its specific attack surface and mitigation; decline at any gate ends the flow cleanly (no account, profile, or consent record created). |
| **G5: Bank contact data stays current** | Directory sourced only from official bank pages + CBN; no user‑generated entries (Threat 4 doesn't affect this — admin surface deferred). |
| **U1: "Something look wrong?" — never "fraud/suspicious/scam"** | The check‑sheet uses neutral language; the threat model's §1 ensures forged alerts are marked `Unverified`, not labelled as fraud (Threat 1). |

---
*End of THREAT_MODEL.md*