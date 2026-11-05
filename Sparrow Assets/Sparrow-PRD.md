# Product Requirements Document
## Sparrow — Automatic Income & Expense Tracker (Android-first Mobile App)

**Version:** 2.0
**Date:** October 2026
**Status:** Draft
**Platform:** Android first; iOS after launch budget allows (single React Native codebase)
**Framework:** React Native (existing Sparrow codebase). Development builds required for native modules (home-screen widget, push, ads). Expo vs bare workflow — TBD, assumed Expo development build with config plugins.
**Author:** Perez
**Supersedes:** BudgetList v1.0 (May 2026, PWA, localStorage, list-based budgeting)

---

## 0. Design System

All other sections reference this section. No ad-hoc values are permitted in implementation. Every colour, font, radius, and spacing value must come from the tokens below.

> Hex values below are assumed starting values based on the existing forest green / amber brand (case study, LinkedIn). TBD — replace with exact values from the brand assets before build. Light mode ships at launch; dark values are defined now and ship in Phase 3.

### 0.1 Colour Tokens

| Token | Light Value | Dark Value | Usage |
|---|---|---|---|
| `accent` | `#1F5D3A` | `#5FB488` | Primary interactive elements, active tab, primary buttons, progress fill |
| `accentAmber` | `#F5A623` | `#FFB84D` | Highlights, warning progress state, widget accent. Fill and icon use only; never text on light backgrounds |
| `onAccent` | `#FFFFFF` | `#0F1713` | Text/icons placed on `accent` fills |
| `onAmber` | `#1A1200` | `#1A1200` | Text/icons placed on `accentAmber` fills |
| `primaryText` | `#14201A` | `#F2F5F3` | Body text, headings, expense amounts |
| `secondaryText` | `#5B6B62` | `#A5B3AA` | Captions, sub-labels, timestamps |
| `background` | `#F6F7F4` | `#0F1713` | Screen background |
| `cardBackground` | `#FFFFFF` | `#17211B` | Card surfaces, tab bar, bottom sheets |
| `positive` | `#2E7D4F` | `#6FCF97` | Income amounts, positive remaining balance |
| `destructive` | `#B3261E` | `#FF8A80` | Delete, error, over-budget state |
| `separator` | `#E3E7E2` | `#26322B` | Dividers, card borders |
| `scrim` | `rgba(0,0,0,0.4)` | `rgba(0,0,0,0.6)` | Behind bottom sheets and modals |
| `adLabelBg` | `#E3E7E2` | `#26322B` | Background of the mandatory "Ad" label |

Expense amounts use `primaryText`, not red. `destructive` is reserved for over-budget, errors, and delete, so red keeps its meaning.

### 0.2 Typography

Typeface: Inter, bundled in the app binary (no network font loading). TBD — assumed. Verify the naira sign (₦, U+20A6) renders in the bundled build; if missing, render the symbol with the system font.

| Token | Size | Weight | Colour | Usage |
|---|---|---|---|---|
| `heroAmount` | 36px | 600 | `primaryText` | "Money left to spend" figure |
| `screenTitle` | 28px | 700 | `primaryText` | Tab screen titles |
| `sectionHeading` | 20px | 600 | `primaryText` | Section titles inside screens |
| `cardTitle` | 17px | 600 | `primaryText` | Card and row titles |
| `amount` | 17px | 600 | `primaryText` / `positive` | Transaction row amounts |
| `body` | 15px | 400 | `primaryText` | General copy, narrations |
| `caption` | 13px | 400 | `secondaryText` | Sub-labels, timestamps, account names |
| `microLabel` | 11px | 500 | `secondaryText` | Badges, "Ad" label. ALL CAPS, letter-spacing 0.5px |

Rules:
- All monetary figures use tabular (monospaced) numerals.
- The ₦ symbol renders at 60% of the figure's font size, baseline-aligned, same colour.
- ALL CAPS is used only for `microLabel` and footer-style labels.
- Amounts are formatted with `toLocaleString('en-NG')`, thousands separators, 2 decimals on transaction rows, 0 decimals on `heroAmount` and budget summaries.

### 0.3 Spacing & Layout

| Item | Value |
|---|---|
| Spacing scale | 4, 8, 12, 16, 20, 24, 32 |
| Screen horizontal padding | 16 |
| Card internal padding | 16 |
| Gap between cards | 12 |
| Gap between sections | 24 |
| `radius8` | Inputs, chips, small buttons |
| `radius12` | Cards, rows groups |
| `radius16` | Hero card, bottom sheet top corners |
| `radius999` | Pills, progress bars, checkboxes |
| Minimum touch target | 44×44 (48×48 preferred on primary actions) |

Safe-area insets are respected on all edges. Layout target: 360–412dp wide Android phones. Content never relies on a width above 428dp.

### 0.4 Core Components

| Component | Spec |
|---|---|
| Bottom tab bar | 5 tabs: Home, Transactions, Budgets, Insights, Settings. Height 56 + bottom inset. Background `cardBackground`, 1px `separator` top border. Active: `accent` icon + label. Inactive: `secondaryText`. Label 11px. |
| Hero card | `radius16`, background `accent`, text `onAccent`. Holds `heroAmount`, days-left caption, progress bar. Padding 20. |
| Stat card | `radius12`, `cardBackground`, 1px `separator`. Label `caption`, value `sectionHeading`. |
| Transaction row | Height 64 min. Left: 40×40 category icon circle. Centre: narration (`body`, 1 line, ellipsis) + `caption` (account · time). Right: `amount`. Separator inset 68 from left. |
| Progress bar | Height 8, `radius999`, track `separator`. Fill `accent` below 80%, `accentAmber` at 80–99%, `destructive` at 100%+. Always accompanied by a text value so colour is never the only signal. |
| Buttons | Primary: `accent` fill, `onAccent` text, 48 tall, `radius12`. Secondary: 1px `accent` border, `accent` text. Destructive: `destructive` text, no fill. Text-only: `accent` text. Pressed state: 12% darker fill. Disabled: 40% opacity. |
| Input field | 48 tall, `radius8`, 1px `separator` border, `accent` 2px border on focus, label above in `caption`. Amount inputs use numeric keypad. |
| Bottom sheet | `cardBackground`, `radius16` top corners, drag handle 36×4, `scrim` behind. Opens 280ms `cubic-bezier(0.32, 0.72, 0, 1)`, closes 220ms ease-in. |
| Empty state | Centred inline illustration (simple SVG), `sectionHeading` title, `body` explanation, one primary button. |
| Error / info banner | `radius12`, full width inside padding. Error: `destructive` 1px border + icon. Info: `separator` border. Dismissible except setup-blocking errors. |
| Badges / chips | `radius999`, 24 tall, `microLabel`. "Needs category": `accentAmber` fill + `onAmber` text. "Unverified": `separator` fill + `primaryText`. "Recurring": `accent` 12% tint + `accent` text. |
| Native ad card | Same footprint as a Stat card, mandatory "Ad" label (`microLabel` on `adLabelBg`) top-left, clearly distinguishable from transaction rows. |

### 0.5 Elevation & Shadow Rules

Flat-first. Depth comes from background contrast (`background` vs `cardBackground`) and 1px `separator` borders. Shadows are used only for the bottom sheet and a lifted draggable row (`0 8px 24px rgba(0,0,0,0.12)`). Modals and sheets use the `scrim` token behind them.

### 0.6 Iconography

Lucide icon set (`lucide-react-native`), outline style, 2px stroke. Sizes: 24 in tab bar, 20 in rows and buttons, 16 inline with text. Active tab icon uses `accent`; inactive uses `secondaryText`. Category icons are Lucide outline icons inside a 40×40 `radius999` circle tinted with the category colour at 12%.

### 0.7 Implementation Rules

1. Never hardcode hex values, font sizes, or spacing. Use tokens.
2. All monetary amounts are stored as integer kobo and formatted only at render time. Never use floating point for money.
3. All monetary figures use tabular numerals.
4. No emoji anywhere in the UI, copy, notifications, or code comments.
5. Dark mode tokens are defined now so components are built theme-aware from day one. Dark mode ships in Phase 3.
6. Every interactive element has a minimum 44×44 touch target and an `accessibilityLabel`.
7. Colour is never the only carrier of meaning (budget state always has a text value; income/expense always has a sign or label).
8. Layout and animation use only tokens defined here. New tokens require a change to this section first.
9. No third-party fonts, icon fonts, or remote images are loaded at runtime.
10. Ad units are always labelled "Ad" and never styled to look like a transaction row.

---

## 1. Project Overview

### 1.1 Overview Table

| Attribute | Value |
|---|---|
| Product Name | Sparrow |
| Product Type | Mobile app (personal finance: automatic income and expense tracking plus budgeting) |
| Primary Platform | Android (iOS after launch) |
| Target Market | Nigeria |
| Primary Currency | Nigerian naira (₦), stored as integer kobo |
| Hosting | Backend-as-a-service on free tier at launch (TBD — assumed Supabase) plus an inbound-email provider (TBD) |
| Design Inspiration / Style | Card-based "organized density" (reference: Monarch Money layout). Clear hierarchy and spacing, data-rich cards |
| Brand Colours | Forest green and amber (see Section 0.1) |
| Monetization | Ads shown to all users. No subscription, no freemium, no paywalled features |
| Document Version | 2.0 |

### 1.2 Problem Statement

Nigerian banks do not offer consumer-grade account linking that a small app can use for free. The closest options are aggregator APIs that charge per call and ask users to type their internet-banking credentials, a step users are documented as being wary of. As a result, budgeting apps in this market depend on manual entry. For someone making 10 to 15 transactions a day, manual logging is a habit they will not keep, so the app gets opened once to set a budget and is then forgotten.

Sparrow v1 has this exact problem. It plans budgets but does not record what was actually spent or earned, so the builder, its only user for two months, has no daily reason to open it. An ad-funded product needs daily opens, so a set-and-forget budgeting tool cannot support its own business model.

Every Nigerian bank already sends a transaction alert for each debit and credit, by SMS and by email. That stream of alerts is the one data source that is universal, free, and requires no bank credentials. The friction is getting it into an app: Android restricts SMS reading to default-SMS-handler apps, iOS blocks it entirely, and Gmail inbox access is a restricted Google scope that requires an annual third-party security assessment.

### 1.3 Proposed Solution

Sparrow captures transactions from bank alert emails that the user forwards, once, to a private address Sparrow generates for them. A backend parses each forwarded email into a structured transaction, which appears in the app automatically. The user's daily experience is a dashboard that answers one question ("how much can I still spend?") plus an automatically categorized feed, category budgets, recurring-payment detection, spending insights, a home-screen widget, and a light daily check-in nudge.

The app is free to download and use. Revenue comes from non-intrusive ads shown to every user, which is why daily engagement features (widget, nudge, insights) are central rather than optional extras.

### 1.4 Assumptions Register

| # | Assumption | Status |
|---|---|---|
| A1 | The product is named Sparrow and replaces the BudgetList v1.0 PWA PRD | TBD — confirm |
| A2 | Android first. Native widget, push notifications, and AdMob require a native app, so the v1 PWA approach no longer fits | Assumed |
| A3 | Launch email provider is Gmail only. Other providers (iCloud, Outlook, Yahoo) follow later | Assumed |
| A4 | Launch bank coverage: GTBank, Access, Zenith (the banks examined during research). Final list TBD | Assumed |
| A5 | Backend on a free-tier BaaS (assumed Supabase) with a custom domain for the forwarding addresses | TBD |
| A6 | Ad network: Google AdMob | Assumed |
| A7 | Users are Nigeria-based, so the Nigeria Data Protection Act (NDPA) applies | Assumed |
| A8 | Minimum user age is 18 | Assumed |
| A9 | Budget period defaults to the calendar month, with a user-set start day (many users are paid late in the month) | Assumed |
| A10 | All numeric success targets in Section 2 are initial guesses to be revisited after beta | Assumed |
| A11 | Only one real user (the builder) has validated the product so far | Fact |

---

## 2. Goals & Success Metrics

### 2.1 Product Goals

| # | Goal | Target (assumed — revisit after beta) |
|---|---|---|
| G1 | Activation: new users complete forwarding setup and see their first auto-captured transaction | 40% of new users within 24 hours |
| G2 | Parse accuracy on supported-bank alerts | At least 95% of alerts parsed into correct amount, direction, and date |
| G3 | Capture latency from the alert being sent to the transaction appearing in the app | P90 of 5 minutes or less |
| G4 | Retention | D7 at least 30%, D30 at least 15% |
| G5 | Habit: active users open the app on most days | Median active user opens the app on at least 5 of 7 days by week 4 |
| G6 | Ad revenue tracked per daily active user (ARPDAU), ad impressions per DAU, and eCPM from day one | Tracked, no target until beta data exists |
| G7 | No transaction data is ever sent to an ad network | Zero occurrences (verified by network inspection) |

### 2.2 Non-Goals (Out of Scope for v2.0)

- No bank-credential entry and no open-banking aggregator integration at launch
- No SMS reading and no default-SMS-handler behaviour
- No Gmail API inbox access (no OAuth read scope on user mailboxes)
- No iOS release at launch
- No streak or gamification mechanic of any kind
- No paywall, subscription, freemium tier, or reward-gated features. Ads are the only revenue
- No automatic money movement, round-up savings, or payments
- No receipt scanning, photo attachments, or screenshot parsing
- No sharing, family or joint budgets
- No web app
- No dark mode at launch (Phase 3)

### 2.3 Success Criteria

| # | Criterion | How to Verify |
|---|---|---|
| 1 | A new Gmail user can complete forwarding setup from a phone and see a parsed test transaction | Run the full onboarding on a physical Android phone with a fresh Gmail account |
| 2 | Real alert emails from each launch bank parse correctly | Replay at least 20 real alerts per bank (credit, debit, with and without narration, with and without balance); at least 95% parsed correctly |
| 3 | Dashboard "money left to spend" equals budget minus period expenses | Unit tests plus manual check against a known transaction set |
| 4 | Per-account toggle shows combined and per-bank views that reconcile | Combined total equals sum of per-account figures in tests |
| 5 | Soft categorization prompt never blocks the dashboard | Leave 10 transactions uncategorized, confirm all screens remain fully usable |
| 6 | Forged or unverified emails do not affect totals | Send a spoofed alert to a test address; it is held as Unverified and excluded |
| 7 | No transaction or account data reaches the ad SDK | Inspect network traffic of an ad-serving session |
| 8 | App is usable on a 360dp-wide phone with one hand and system font scale up to 130% | Manual device test |
| 9 | All Phase 1 items in Section 12.2 pass verification | Run the pre-launch audit prompt (Section 12.5) and the verification column of 12.2 |

---

## 3. Target Users & Personas

Personas are hypotheses based on one real user (the builder) and observation of the market. They should be validated in beta.

**Persona 1: "The Multi-Alert Professional"**
- Age 22–40, salaried or running a small business in Lagos, Abuja, or Port Harcourt
- Goal: know at any moment how much is safe to spend before the next pay date
- Frustrations: dozens of transfers and POS payments per week, spending scattered across two or three banks, no single view; has tried budgeting apps and abandoned them after a week of manual entry
- Device: Android, mobile-only, Gmail account, uses bank apps and receives email alerts
- Technical literacy: comfortable with apps, not comfortable with email-rule or settings-level configuration

**Persona 2: "The Side-Hustle Earner"**
- Age 20–35, income arrives irregularly from several sources
- Goal: see income versus expenses so far this month and avoid running short
- Frustrations: income is lumpy, so budgets set once go stale; a mix of cash and transfers
- Device: mid-range Android, data-conscious (expects the app to work offline and be light on data)
- Technical literacy: low to moderate

**Persona 3: "The Careful Saver"**
- Age 25–45, already saves with a fintech product and wants to understand leaks
- Goal: spot categories where money disappears (food, snacks, airtime, bank charges) and cut them
- Frustrations: knows roughly where money goes, but not exactly; distrusts apps that ask for bank passwords
- Device: Android or iPhone (iOS is a later release)
- Technical literacy: moderate

---

## 4. Competitive Context

### 4.1 Comparable Products

| Product | Strengths | Weaknesses | How We Differ |
|---|---|---|---|
| Bank and neobank in-app spending summaries | Accurate for that bank, zero setup | Cover one institution only; users hold several accounts | Sparrow combines all of a user's banks in one view |
| Global budgeting apps (YNAB, Monarch) | Mature budgeting and reporting UX | Bank linking relies on aggregators built for other markets; Nigerian bank coverage should be verified before launch; paid subscriptions | Built for Nigerian alert formats, naira, free with ads |
| SMS-reading expense trackers (e.g. PennyWise, mainly built for India) | Fully automatic, on-device, private | Android only; depends on the SMS permission, which Google Play restricts to default-handler apps or approved exceptions | Email capture works on Android and iOS and does not need the SMS permission |
| Open-banking aggregators (e.g. Mono) used by Nigerian fintechs | Real balances and transaction history. Mono reports roughly 8 million linked accounts, about 12% of Nigerian bank accounts | Built for businesses and priced per API call (historical reports of about $0.05 per call; current pricing unverified), which is hard to fund from ad revenue; users must enter internet-banking credentials, and Mono's own founders describe user hesitation about that; the Central Bank of Nigeria has not approved a full open-banking launch | No bank credentials, no per-call cost. Trade-off: Sparrow sees only what alerts contain |

If no direct competitor does this well for Nigeria, the adjacent solution today is manual notes, spreadsheets, and scrolling through bank alert emails.

### 4.2 Capture Methods Considered

| Method | Decision | Reason |
|---|---|---|
| Email forwarding to a Sparrow address | **Chosen** | Free, works on Android and iOS, needs no restricted permissions, needs no bank credentials |
| Direct SMS reading (Android) | Rejected | Play policy requires default-SMS-handler status or an approved exception; not possible on iOS; some users have SMS alerts switched off to avoid noise or fees |
| Gmail API read access | Rejected | `gmail.readonly` is a restricted scope requiring verification plus an annual third-party security assessment (reported around $500 per year) |
| Aggregator API (Mono-type) | Rejected for launch | Per-call cost and credential entry; revisit if revenue allows |
| Screenshot parsing | Rejected | Still one manual action per transaction |
| Manual entry | Fallback only | Users with 10–15 transactions a day will not sustain it |
| Dual-icon app acting as default SMS app | Rejected | Technically possible (activity aliases) but still ties the product to default-SMS-handler status and does not work on iOS |
| Android notification-listener capture (reading bank-app push notifications) | Not evaluated | Candidate to research as an Android-only supplement (see Section 14, Phase 4) |

---

## 5. User Roles & Access Control

Single-user product. No in-app access roles are needed. Each user can see only their own data (enforced by database row-level security, Section 12). Backend administration is done by the developer through the hosting provider's console; there is no admin UI at launch.

---

## 6. Core vs Optional Features

### 6.1 Core Features (Always On)

| Feature | Description | Why it is core |
|---|---|---|
| Account, age statement, consent | Sign-in, 18+ statement, privacy consent | Required for a private forwarding address and legal compliance |
| Forwarding setup | Select banks, get a unique address, guided Gmail setup | The one-time step that makes everything else automatic |
| Automatic transaction capture | Backend parses forwarded alert emails into transactions | The reason the product exists |
| Dashboard | "Money left to spend", income vs expenses, recent feed | Daily-use surface |
| Categorization | Automatic from narration, soft manual prompt when unclear | Makes budgets and insights meaningful |
| Category budgets | Monthly budget overall and per category | Feeds "money left to spend" |
| Multi-account view | Combined total with toggle to per-bank view | Users hold several accounts |
| Manual entry (fallback) | Add a transaction by hand | Cash spending and unparsed alerts are never captured automatically |
| Ads | Native feed ad and capped interstitial, privacy-safe | The only revenue source |

### 6.2 Optional Features

| Feature | Default State | Per-User Override Allowed | When Off: UI Impact |
|---|---|---|---|
| Recurring transaction detection | On | Yes (dismiss per item) | Recurring chips and the Recurring section are hidden |
| Spending insights (section and feed callouts) | On | Yes (callouts can be turned off separately) | Insights tab content and feed callouts are hidden; tab remains with an "Insights are off" empty state and a turn-on button |
| Check-in nudge notification | On | Yes | No notification is sent; the Settings toggle stays visible |
| Home-screen widget | Off (user adds it from the Android launcher) | Yes | Not applicable; widget exists only when the user places it |
| Budget Lists (v1 planner carry-over) | On | Yes | Lists section is hidden from the Budgets tab |

When an optional feature is disabled, its UI elements are completely hidden. No greyed-out controls and no placeholder space.

---

## 7. Feature Specifications

### 7.1 Account, Age Statement & Consent

**Overview:** Every user has an account because each user needs a private forwarding address and synced data. Sign-in is passwordless to avoid password handling and SMS-OTP cost.

**Entry Points:** First launch; Settings → Account.

**User Flow:**
1. User opens the app and sees the Welcome screen with a one-line value statement.
2. User signs in with Google Sign-In or an email one-time code (TBD — assumed both).
3. User confirms "I am 18 or older". If not confirmed, sign-in ends and no data is stored.
4. User sees a consent screen: what Sparrow reads (forwarded bank alert emails), what it stores (amount, direction, date, narration, balance if present, last 4 digits of account), what it never stores (full account numbers, raw email body after parsing, bank passwords), and that no transaction data is shared with advertisers. Plain language, with a link to the privacy policy.
5. User taps "I agree". The consent version, wording hash, and timestamp are stored.
6. User proceeds to Forwarding Setup (7.2).

**UI Specification:** Full-screen steps, `screenTitle`, `body` copy, one primary button per screen. Consent checkbox is unchecked by default.

**Business Logic:** Under-18 statement blocks account creation. Consent is versioned; a new version re-prompts on next launch. Account deletion and data export are available in Settings → Privacy & Data (see Section 12).

**Data Handled:** `profiles`, `consents`.

**API/Integration Notes:** Auth provider (TBD — assumed Supabase Auth with Google and email OTP).

**Edge Cases:** User declines consent: stays on the consent screen with an explanation; no account data is created. Sign-in fails offline: show retry with offline message.

### 7.2 Forwarding Setup

**Overview:** A one-time guided flow that connects the user's Gmail to their private Sparrow address. This is the most important onboarding step. Its completion rate is goal G1 and the single biggest product risk (see Section 15).

**Entry Points:** Onboarding after consent; Settings → Accounts & Forwarding (to add a bank or redo setup).

**User Flow:**
1. User selects one or more banks from the supported list.
2. Sparrow shows the user's unique forwarding address (format `<token>@<sparrow-domain>`, token random and not derived from the user's name) with a Copy button.
3. Sparrow shows a short tip: "Add a description when you transfer money. It lets Sparrow categorize the spend automatically."
4. Step-by-step Gmail walkthrough (screen per step, with illustrations):
   a. Open Gmail in a browser. Gmail's forwarding settings are not available in the Gmail mobile app, so on a phone the user opens Gmail in the browser and switches to the desktop site.
   b. Settings → See all settings → Forwarding and POP/IMAP → Add a forwarding address → paste the Sparrow address.
   c. Gmail sends a confirmation message to the Sparrow address. Sparrow's backend detects it and shows the confirmation link or code inside the app, so the user does not need a second inbox.
   d. User confirms in Gmail.
   e. Create a filter: From = the bank's alert sender address(es) (pre-filled and copyable from Sparrow) → Forward it to the Sparrow address.
5. Sparrow shows a "Waiting for your first alert" state that updates live when the first email arrives.
6. On the first successfully parsed alert, Sparrow shows "Connected" and takes the user to the Dashboard.

**UI Specification:**
```
┌──────────────────────────────────┐
│ ‹ Back          Step 2 of 5      │
│                                  │
│  Forward your bank alerts        │  ← screenTitle
│  Copy your private address       │  ← body
│  ┌────────────────────────────┐  │
│  │ k7x2m9qa4p@sparrow-...     │  │  ← input style, read-only
│  │                   [ Copy ] │  │
│  └────────────────────────────┘  │
│                                  │
│  [ Open Gmail ]  (primary)       │
│  I'll do this later (text)       │
└──────────────────────────────────┘
```
States: default, copied (toast), waiting (progress indicator), connected (check icon), error (banner with retry).

**Business Logic:**
- Attempt to deep-link to Gmail's web filter creation with the sender pre-filled. This is not an official API and may not work. If it does not, show the copyable sender list as the fallback. TBD — verify before build.
- Forwarding addresses can be regenerated in Settings. Regenerating revokes the old address immediately; mail to a revoked address is discarded.
- Sparrow cannot read the user's Gmail. It only sees mail that arrives at the forwarding address.
- Bank sender addresses and subject patterns must be collected from real alerts during development. TBD — do not hardcode guessed sender addresses.

**Data Handled:** `forwarding_addresses`, `accounts`, `ingest_events`.

**API/Integration Notes:** Inbound email provider receives mail at the Sparrow domain and posts it to a backend function (see 7.3).

**Edge Cases:**
- User forwards but never completes the filter: only the confirmation email arrives; the app stays in "Waiting" and after 24 hours sends one setup reminder (Section 11).
- Gmail confirmation email arrives but cannot be recognized: show a Resend instruction (in Gmail's Forwarding settings, choose to resend the confirmation) and a link to the written walkthrough.
- User uses a non-Gmail provider: show "Gmail only for now" with a notify-me option. TBD.

### 7.3 Transaction Ingestion & Parsing (Backend)

**Overview:** Converts each forwarded bank email into a structured transaction without storing the raw email longer than needed.

**Entry Points:** Inbound email webhook.

**User Flow (system):**
1. The inbound email provider posts the message to the ingest function. The function verifies the provider's webhook signature.
2. The function looks up the forwarding address by its token. Unknown or revoked: discard silently.
3. It checks email authenticity. If the original bank message carries a valid DKIM signature for a known bank domain (or a valid ARC chain from the forwarder), status is `verified`. Otherwise status is `unverified`. TBD — test how each bank's alerts look after Gmail forwarding.
4. It selects the bank parser by sender domain, then extracts fields.
5. It writes an `ingest_events` row (status, failure reason, sender domain; never the body) and, if parsing succeeded, a `transactions` row.
6. It deletes the raw message body immediately after a successful parse. For failed parses, the body is kept for at most 7 days (TBD) so the user can retry or delete it, then purged.
7. The app receives the new row through sync/realtime.

**Fields extracted:**

| Field | Rule |
|---|---|
| `amount_kobo` | Integer kobo; reject non-positive or unparseable |
| `direction` | `debit` or `credit` |
| `currency` | `NGN` by default; non-NGN stored as-is, flagged `foreign_currency` and excluded from naira totals until the user confirms |
| `occurred_at` | Timestamp from the alert; fall back to the received time. Africa/Lagos time zone |
| `narration` | Optional. Free text from the alert |
| `balance_after_kobo` | Optional. Many alerts do not include a balance (for some banks it is an opt-in setting) |
| `account_last4` | Optional. Only the last 4 digits are ever stored |
| `reference` | Optional. Used for de-duplication |

**Business Logic:**
- Per-bank parser modules with a shared test suite. Each bank's parser is built from at least 20 real alert samples (credit, debit, with and without narration, with and without balance). TBD — samples to be collected.
- Bank charges that arrive as their own alerts (for example SMS or transfer fees, stamp duty, VAT) are parsed like any other debit and auto-categorized as Bank Charges.
- De-duplication key: hash of user + bank + direction + amount + minute-level timestamp + reference when present. A duplicate is dropped.
- Unrecognized format: `ingest_events.status = unparsed`; the user sees a "Couldn't read this alert" item in Needs Attention with options to add it manually or dismiss.

**Data Handled:** Writes `ingest_events`, `transactions`, `accounts` (last balance seen); reads `forwarding_addresses`.

**API/Integration Notes:** Inbound email provider (TBD — candidates to evaluate on free-tier limits and cost: Cloudflare Email Routing with an Email Worker, Amazon SES inbound, a transactional provider's inbound webhook). Fallback if the provider is down: mail is retried by the sender's mail server; ingest function is idempotent via the de-duplication key.

**Edge Cases:** See Section 15.

### 7.4 Dashboard

**Overview:** The home screen. It answers "how much can I still spend?" in one glance and then shows income versus expenses and the latest activity.

**Entry Points:** App launch; Home tab; tapping the widget; tapping the nudge notification.

**User Flow:**
1. User opens the app and sees the hero card with money left to spend.
2. User scrolls to income vs expenses, then the recent transaction feed.
3. User taps the Combined / By account toggle to switch views (see 7.5).
4. User taps a transaction to open its detail sheet; taps an uncategorized item's chip to categorize it (7.6).

**UI Specification:**
```
┌──────────────────────────────────┐
│ Home                  [Combined▾]│  ← screenTitle + toggle
│ ┌──────────────────────────────┐ │
│ │ MONEY LEFT TO SPEND          │ │  ← hero card (accent)
│ │ ₦80,000                      │ │  ← heroAmount
│ │ 12 days left · about ₦6,667/d│ │  ← caption
│ │ ▓▓▓▓▓▓▓▓░░░░░░  ₦120k of ₦200k│ │  ← progress bar + text
│ └──────────────────────────────┘ │
│ ┌────────────┐ ┌───────────────┐ │
│ │ Income     │ │ Expenses      │ │  ← stat cards
│ │ ₦250,000   │ │ ₦120,000      │ │
│ └────────────┘ └───────────────┘ │
│  Needs category (3)              │  ← soft prompt strip
│  Recent                          │  ← sectionHeading
│  ◉ Chicken Republic     -₦4,300  │
│  ◉ Salary               +₦250,000│
│  [ Ad ] native card              │
│  ...                             │
└──────────────────────────────────┘
```
States: loading (skeleton cards), empty (first-use: "Waiting for your first alert" with setup status), populated, offline (cached data with "Last updated" caption), error banner.

**Business Logic:**
- `moneyLeft = budgetTotal − expensesThisPeriod`, where `budgetTotal` is the overall monthly budget (or the sum of category budgets if no overall budget is set) and `expensesThisPeriod` is the sum of debits in the current budget period, excluding transactions marked as transfers.
- `daysLeft` = days remaining in the budget period including today. `dailyPace = moneyLeft / daysLeft`, shown only when `moneyLeft > 0`.
- If `moneyLeft` is negative: the hero card shows the overspend with `destructive` treatment and the caption "Over budget by ₦X".
- If no budget is set: the hero card shows an inline prompt "Set a monthly budget" instead of a figure.
- Income = sum of credits in the period, excluding transfers.

**Data Handled:** Reads `transactions`, `budgets`, `accounts`.

**Edge Cases:** Budget period rollover at the configured start day: figures reset at 00:00 Africa/Lagos on that day. Amounts above ₦999,999,999 use compact notation.

### 7.5 Multi-Account View

**Overview:** Users hold money in several banks. The dashboard defaults to a single combined view and offers a one-tap switch to per-bank detail.

**User Flow:**
1. User taps the Combined / By account toggle at the top of the dashboard.
2. In By account view, the hero card is replaced by one card per bank showing the latest known balance and that bank's income and expenses for the period.
3. User taps a bank card to filter the transaction feed to that bank.

**Business Logic:**
- Combined view totals all non-transfer transactions across accounts. The hero "money left" figure is the same in both views (it is budget-based, not balance-based).
- Per-bank balance is the latest `balance_after_kobo` seen in an alert. If a bank's alerts do not include balances, the card shows "Balance not in alerts" with a help link explaining how to turn balance in alerts on at the bank, or an option to enter a starting balance (Sparrow then adds and subtracts captured transactions). TBD — verify per bank.
- Toggle state is remembered per user.

**Data Handled:** `accounts`, `transactions`.

**Edge Cases:** One connected bank: the toggle is hidden and the combined view is shown. Transfer between the user's own accounts appears as a debit and a credit; the user can mark the pair as a transfer, which excludes both from income and expenses (see Section 15).

### 7.6 Categorization

**Overview:** Gives every transaction a category automatically where the alert allows, and asks gently where it does not.

**User Flow:**
1. A new transaction arrives. The categorizer matches the narration against rules (7.6 logic below).
2. High-confidence match: category is set silently, marked `auto`.
3. No narration or low confidence: transaction is saved as uncategorized and shows a "Needs category" chip in the feed and a count strip on the dashboard. Nothing blocks the user.
4. User taps the chip, picks a category from a bottom sheet, and optionally ticks "Remember for similar transactions".
5. The category is saved with source `user`; if "remember" is ticked, a per-user rule is created.

**Business Logic:**
- Rule order: (1) the user's own remembered rules, (2) built-in keyword/merchant rules, (3) none.
- Built-in rules are a maintained keyword list (for example merchant names and common narrations). TBD — seed list to be created from real alerts.
- Default expense categories (TBD — adjustable): Food & Groceries, Eating Out & Snacks, Transport, Airtime & Data, Bills & Utilities, Shopping, Health, Education, Family & Gifts, Savings & Investments, Entertainment, Bank Charges, Other. Income categories: Salary, Business, Gifts Received, Other Income.
- Debits and credits only ever offer categories of their own kind.
- Re-categorizing a transaction never changes its amount or date.

**Data Handled:** `transactions.category_id`, `categories`, `category_rules`.

**Edge Cases:** Plain bank transfers with no narration always go to the soft prompt. The "Needs category" count strip is dismissible per day and never shows a blocking dialog.

### 7.7 Category Budgets

**Overview:** Users set a monthly budget overall and per category. Progress against these budgets drives the hero figure and insights.

**User Flow:**
1. User opens the Budgets tab and sees the overall budget card and a list of categories with progress bars.
2. User taps the overall budget or a category and edits the amount in a bottom sheet (numeric keypad).
3. Progress bars update as transactions arrive.

**UI Specification:** Overall budget card (stat card style). Category rows: icon, name, `₦spent of ₦budget`, progress bar per Section 0.4 (green below 80%, amber at 80–99%, red at 100%+) with the percentage as text.

**Business Logic:**
- Budgets are per period, defaulting to monthly from the configured start day. Changing a budget mid-period applies to the whole period.
- Category budgets are optional. If the overall budget is not set, it defaults to the sum of category budgets.
- A category with no budget still tracks spending and shows no bar.

**Data Handled:** `budgets`, `transactions`.

### 7.8 Manual Entry (Fallback)

**Overview:** Captures what alerts cannot: cash payments and alerts Sparrow could not read. It is a fallback, not the primary path.

**User Flow:** Tap "+" on the Transactions tab → sheet with amount, income/expense toggle, category, account (or "Cash"), date (default now), note → Save. The sheet is fully usable with one hand and can be completed in under 10 seconds.

**Business Logic:** Manual entries have `source = manual`. A "Cash" pseudo-account exists for cash spending. Manual entries are editable and deletable; email-sourced entries can be re-categorized and marked as transfer, but amount and date are not editable.

**Edge Cases:** Amount zero or empty blocks Save. Future dates are rejected.

### 7.9 Recurring Transaction Detection

**Overview:** Automatically spots repeating payments (subscriptions, regular transfers, rent, airtime top-ups) so users see fixed commitments.

**Business Logic:**
- Group transactions by user, direction, normalized narration, and amount within a 5% tolerance.
- A group becomes a recurring candidate at 3 or more occurrences with consistent spacing: weekly (7 ± 1 days) or monthly (30 ± 3 days). TBD — thresholds to be tuned on real data.
- Candidates are flagged with a "Recurring" chip and listed in a Recurring section (under the Budgets tab) with next expected date and amount.
- User can confirm or dismiss. Dismissed groups are not flagged again.
- Detection runs in the backend after each new transaction; the result is a `recurring_rules` row and a link from each matching transaction.

**Data Handled:** `recurring_rules`, `transactions.recurring_id`.

**Edge Cases:** Transactions without narration cannot be grouped by narration and are only grouped on amount plus account when 4 or more occurrences exist (TBD).

### 7.10 Spending Insights

**Overview:** Points out where money is leaking and quantifies what changing it could save. It is a rules-based engine at launch, not an AI model.

**Entry Points:** Insights tab (dedicated section); insight callouts inserted into the dashboard feed.

**User Flow:**
1. A weekly job (and a refresh on app open) evaluates the user's spending.
2. When a rule fires, an insight card is created and appears in the Insights tab. High-importance insights are also surfaced as a single callout card in the dashboard feed.
3. User can dismiss an insight, or turn insight callouts off in Settings.

**Business Logic:**
- Rule 1 (category spike): this week's category spend is at least 130% of its trailing 4-week average and above a minimum amount (TBD).
- Rule 2 (reduction opportunity): for the top 3 discretionary categories, compute savings if spend were cut by 25% and 50%.
- Example copy: "You spent ₦15,000 on Eating Out & Snacks this week. Cutting that in half would save about ₦32,500 a month." The monthly figure is `weeklySavings × 52 / 12`.
- Rule 3 (budget pace): category at 80% of budget with more than 40% of the period remaining.
- At most 1 dashboard callout per day and 3 insight cards per week (TBD) so insights stay useful, not noisy.
- Insight copy is generated from templates with the user's numbers. No transaction text is sent to any external AI service at launch.

**Data Handled:** `insights`, reads `transactions`, `budgets`.

**Edge Cases:** Fewer than 2 weeks of history: show only budget-pace insights. Insight references a category the user later recategorized: insight is regenerated on the next run.

### 7.11 Home-Screen Widget

**Overview:** Puts "money left to spend" on the Android home screen so users see it without opening the app.

**User Flow:** User long-presses the home screen, adds the Sparrow widget, and sees the current figure. Tapping the widget opens the Dashboard.

**UI Specification:** Small widget (2×1): label "Left to spend", `heroAmount`-style figure, days left. Background `accent`, text `onAccent`. When over budget, the figure is shown with a minus sign and a text label; colour alone is not used.

**Business Logic:** Widget data is a cached snapshot written by the app after each sync. It refreshes when the app syncs and on a system schedule (platform-limited). If the snapshot is older than 24 hours, the widget shows "Open Sparrow to update". The widget never displays individual transaction details.

**Data Handled:** Local cache (`moneyLeft`, `daysLeft`, `updatedAt`).

**Edge Cases:** No budget set: widget shows "Set a budget". User signed out: widget shows "Sign in".

### 7.12 Check-in Nudge Notification

**Overview:** A light, Duolingo-style reminder when the user has not opened the app that day. It is a nudge, not a streak.

**Business Logic:**
- If the app has not been opened by the user's nudge time (default 6:00 PM Africa/Lagos, adjustable), send a single push notification. Never more than one per day.
- Copy rotates among a small set of friendly lines, always on the theme "You haven't checked your finances today". No streak counts, no loss language, no guilt escalation.
- Tapping the notification opens the Dashboard.
- Nudge is suppressed if the user has opened the app that day, has turned the nudge off, or has not completed setup.

**Data Handled:** `devices` (push token), `profiles.nudge_time`, `profiles.nudge_enabled`, `last_opened_at`.

**API/Integration Notes:** Firebase Cloud Messaging (assumed) for push. On Android 13+, the notification permission must be requested in context (after first successful capture), not on first launch.

**Edge Cases:** Permission denied: the Settings toggle explains how to enable it; no repeat prompts.

### 7.13 Ads

**Overview:** Ads are the only revenue. They must support daily engagement, not undermine it, and must never touch financial data.

**Formats and placement:**

| Format | Placement | Rule |
|---|---|---|
| Native ad card | In the Home and Transactions feeds | At most 1 per 8 transaction rows (TBD); always labelled "Ad"; same footprint as a Stat card; never directly under the hero card |
| Interstitial | After a natural completion (for example saving a budget or categorizing a batch) | Maximum 1 per 4 minutes and 3 per day (TBD); never on app open; never during onboarding, forwarding setup, error states, or when the user is entering an amount |
| Banner | Not used | Persistent banners conflict with the dense dashboard layout |

**Business Logic:**
- No ads during the first 3 sessions, so the user can finish setup and see value first. TBD — assumed.
- Ad requests are non-personalized by default. No transaction data, balances, categories, account details, or user identifiers derived from them are passed to the ad SDK. Personalized ads only after explicit opt-in consent (Settings → Privacy & Data).
- Block high-risk ad categories where the ad network allows it (for example betting and loan offers), since the product handles money decisions. TBD — assumed.
- If an ad fails to load, nothing is shown; no empty placeholder space.
- Track impressions per DAU, eCPM, fill rate, and ARPDAU.

**Data Handled:** None of the user's financial data. Ad SDK receives only what the SDK needs to serve non-personalized ads.

**API/Integration Notes:** Google AdMob (assumed). Fallback if the network is unavailable or revenue is poor: evaluate additional networks via mediation (Phase 4).

**Edge Cases:** Offline: no ads. Accessibility: ads carry an accessibility label identifying them as ads.

### 7.14 Budget Lists (v1 Carry-Over)

**Overview:** The list-based planner from BudgetList/Sparrow v1: named lists with priced items, a budget ceiling per list, and a remaining balance. It is retained as a planning tool for one-off goals (for example "Groceries", "Travel"). It is distinct from category budgets, which track actual spending.

**Entry Points:** Budgets tab → Lists section.

**Retained behaviour from v1.0:**
- Multiple named lists, each with an accent colour, items, and a budget ceiling
- Items have a name, price, and checkbox; checked items move to a Completed group; checked items still count as spent in the list total
- Drag-to-reorder for unchecked items; edit, duplicate, delete via a bottom action sheet
- Per-list header with total spent and a footer with Budget and Remaining (positive in `positive`, negative in `destructive`, with a text label)
- Prices stored as integer kobo

**Changed from v1.0:**
- The visual language now uses Section 0 tokens (v1 reproduced Apple Reminders; that is no longer the brand direction)
- Data lives in the synced database instead of browser `localStorage`
- The 12-colour list accent picker uses the new palette; TBD
- Home-screen aggregate card (v1 NF8) is replaced by the dashboard
- List totals are separate from the monthly "money left to spend" figure and do not feed it unless the user links a list to a category (Phase 3, TBD)

**Edge Cases:** Existing v1 local data is imported once on first launch of v2.0 if present (builder's own data); otherwise nothing to migrate.

---

## 8. Screens & Navigation

### 8.1 Navigation Tree

```
Root Navigator (Stack)
├── AuthStack
│   ├── WelcomeScreen
│   ├── SignInScreen
│   ├── AgeStatementScreen
│   └── ConsentScreen
├── OnboardingStack
│   ├── SelectBanksScreen
│   ├── ForwardingSetupScreen (steps 1–5)
│   └── WaitingForFirstAlertScreen
└── MainTabs (Bottom Tabs)
    ├── HomeTab
    │   ├── DashboardScreen (Combined / By account toggle)
    │   ├── NeedsAttentionScreen
    │   └── [Sheet] TransactionDetailSheet / CategoryPickerSheet
    ├── TransactionsTab
    │   ├── TransactionListScreen (filters: account, category, date)
    │   └── [Sheet] ManualEntrySheet
    ├── BudgetsTab
    │   ├── BudgetOverviewScreen (overall + categories)
    │   ├── RecurringScreen
    │   ├── ListsScreen → ListDetailScreen
    │   └── [Sheet] EditBudgetSheet
    ├── InsightsTab
    │   └── InsightsFeedScreen
    └── SettingsTab
        ├── AccountsAndForwardingScreen
        ├── NotificationsScreen
        ├── PrivacyAndDataScreen (consent, ads choice, export, delete account)
        └── AboutScreen
```

### 8.2 Screen Summary

| Screen | Entry | Purpose | Key Components |
|---|---|---|---|
| Dashboard | App launch, Home tab, widget, nudge | Daily glance | Hero card, stat cards, feed, soft category strip, native ad |
| Needs Attention | Soft category strip | Categorize items and review unparsed or unverified alerts | Transaction rows with chips |
| Transactions | Tab | Browse and filter all activity | List, filters, "+" button |
| Budgets | Tab | Set and track budgets | Overall card, category rows, Lists and Recurring entry rows |
| Insights | Tab | Spending leaks and savings estimates | Insight cards |
| Accounts & Forwarding | Settings | Add banks, view or regenerate address, re-run setup | Bank list, address field |
| Privacy & Data | Settings | Consent, ad personalization opt-in, data export, account deletion | Toggles, buttons with confirmation |

Transitions: standard native stack transitions, 320ms; bottom sheets per Section 0.4.

---

## 9. Data Model

Server database: relational (assumed Postgres). Device: a local SQLite mirror for offline-first use, synced with the server. All money fields are integer kobo. All timestamps are stored in UTC and displayed in Africa/Lagos.

**Table: profiles**
- `id` — uuid, primary key, FK to auth user
- `created_at` — timestamptz
- `age_confirmed_at` — timestamptz, not null (account creation blocked without it)
- `budget_period_start_day` — int 1–28, default 1
- `nudge_enabled` — bool, default true
- `nudge_time` — time, default 18:00
- `insight_callouts_enabled` — bool, default true
- `ads_personalized_consent` — bool, default false
- `last_opened_at` — timestamptz, nullable

**Table: consents**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `version` — text
- `wording_hash` — text
- `accepted_at` — timestamptz

**Table: forwarding_addresses**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `token` — text, unique, at least 16 random characters, not derived from user data
- `status` — enum (`pending`, `active`, `revoked`)
- `created_at`, `activated_at`, `revoked_at` — timestamptz

**Table: accounts**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `bank_code` — text (`gtbank`, `access`, `zenith`, `cash`, ...)
- `last4` — text(4), nullable. Full account numbers are never stored
- `nickname` — text, nullable
- `latest_balance_kobo` — bigint, nullable
- `balance_as_of` — timestamptz, nullable
- `balance_source` — enum (`alert`, `user_entered`, `none`)

**Table: categories**
- `id` — uuid, primary key
- `user_id` — uuid, nullable (null = built-in)
- `name` — text
- `kind` — enum (`expense`, `income`)
- `icon` — text
- `colour_token` — text

**Table: category_rules**
- `id` — uuid, primary key
- `user_id` — uuid, nullable (null = built-in)
- `match_text` — text (normalized narration fragment)
- `category_id` — uuid, FK categories

**Table: transactions**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `account_id` — uuid, FK accounts
- `direction` — enum (`debit`, `credit`)
- `amount_kobo` — bigint, > 0
- `currency` — text, default `NGN`
- `narration` — text, nullable
- `balance_after_kobo` — bigint, nullable
- `occurred_at` — timestamptz
- `category_id` — uuid, nullable (null = needs category)
- `category_source` — enum (`auto`, `user`, `none`)
- `source` — enum (`email`, `manual`)
- `verification` — enum (`verified`, `unverified`)
- `is_transfer` — bool, default false
- `recurring_id` — uuid, nullable, FK recurring_rules
- `dedup_key` — text, unique per user
- `created_at`, `updated_at` — timestamptz

**Table: budgets**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `category_id` — uuid, nullable (null = overall monthly budget)
- `amount_kobo` — bigint

**Table: recurring_rules**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `normalized_narration` — text
- `typical_amount_kobo` — bigint
- `interval_days` — int
- `next_expected_at` — date
- `status` — enum (`suggested`, `confirmed`, `dismissed`)

**Table: insights**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `rule` — text
- `payload` — jsonb (numbers used in the template)
- `created_at` — timestamptz
- `dismissed_at` — timestamptz, nullable

**Table: ingest_events** (server-only)
- `id` — uuid, primary key
- `user_id` — uuid, nullable
- `received_at` — timestamptz
- `sender_domain` — text
- `auth_result` — enum (`verified`, `unverified`)
- `status` — enum (`parsed`, `unparsed`, `duplicate`, `discarded`)
- `failure_reason` — text, nullable
- `raw_body` — text, nullable, kept at most 7 days and only for `unparsed` rows (TBD)

**Table: devices**
- `id` — uuid, primary key
- `user_id` — uuid, FK profiles
- `push_token` — text
- `platform` — text
- `created_at` — timestamptz

**Tables: budget_lists, budget_items** (v1 carry-over, see 7.14)
- `budget_lists`: `id`, `user_id`, `name`, `accent_token`, `budget_kobo`, `created_at`
- `budget_items`: `id`, `list_id`, `user_id`, `name`, `price_kobo`, `checked`, `sort_order`, `created_at`

### 9.1 Row-Level Security Policies

Row-level security is ON for every table before launch.

| Table | Policy |
|---|---|
| profiles, consents, forwarding_addresses, accounts, transactions, budgets, recurring_rules, insights, devices, budget_lists, budget_items | Select/insert/update/delete only where `user_id = auth.uid()` (for `profiles`, `id = auth.uid()`) |
| categories, category_rules | Select where `user_id is null or user_id = auth.uid()`; insert/update/delete only where `user_id = auth.uid()` |
| ingest_events | No client policy. Server-side service role only |

The service-role key is never shipped in the app. Writes that must be server-authoritative (ingestion, forwarding address creation) go through server functions.

### 9.2 Computed Values (never stored)

```
budgetTotal       = overall budget (budgets row with category_id null) or sum of category budgets
expensesThisPeriod= sum(amount_kobo) for debits in current period, excluding is_transfer and unverified
incomeThisPeriod  = sum(amount_kobo) for credits in current period, excluding is_transfer and unverified
moneyLeft         = budgetTotal - expensesThisPeriod
daysLeft          = days remaining in period, including today
dailyPace         = moneyLeft / daysLeft          (shown only if moneyLeft > 0)
categoryProgress  = categorySpent / categoryBudget
monthlySavings    = weeklySavings * 52 / 12
```

### 9.3 Sync Notes

- Device-local SQLite mirrors the tables the user can read. Pull changes by `updated_at`. Local edits (category, budgets, manual entries, lists) are pushed when online. Conflict rule: last write wins per row (TBD).
- `schemaVersion` is stored on device; migrations run sequentially on app update.

---

## 10. Technical Architecture

### 10.1 Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | React Native (existing Sparrow codebase) | Already built; one codebase for Android now and iOS later |
| Styling | React Native `StyleSheet` driven by Section 0 tokens | No runtime dependency; enforces token use |
| Local data | SQLite (TBD library) | Offline-first, kobo-accurate arithmetic already proven in v1 |
| Backend / API | BaaS with serverless functions (TBD — assumed Supabase Edge Functions) | Free tier, minimal ops for a solo builder |
| Database | Postgres (TBD — assumed Supabase) | Relational model, row-level security |
| ORM / Query Layer | None; the BaaS client and SQL | Fewer moving parts |
| Authentication | Google Sign-In plus email one-time code (TBD — assumed Supabase Auth) | Passwordless; no SMS cost |
| File / Media Storage | Not applicable at launch | No uploads |
| Payment Gateway | Not applicable | No payments or subscriptions |
| Email (outbound) | Transactional provider for sign-in codes (TBD) | Auth emails only; no marketing email |
| Email (inbound) | Inbound email provider on a Sparrow-owned domain (TBD; see 7.3) | Receives forwarded alerts |
| Real-time | BaaS realtime channel, or polling as fallback | Live "waiting for first alert" and feed updates |
| Search | Not applicable | |
| Push | Firebase Cloud Messaging (assumed) | Standard for Android |
| Ads | Google AdMob (assumed) | Standard Android ad network |
| Widget | Native Android App Widget module | Required for home-screen widget |
| Hosting / Deployment | Google Play (Android); BaaS-hosted functions | |
| Analytics | Minimal first-party event counts for goals G1–G6 (TBD) | No session replay; off until consent where required |

**Launch cost constraint:** the builder's budget is minimal. Known fixed costs are the Google Play developer registration (one-time, reported at $25) and a domain name. Everything else must fit free tiers at launch. TBD — verify current free-tier limits for the BaaS, the inbound email provider, and push before committing.

### 10.2 API & Integration Notes

| Service | Used for | Key configuration | Fallback |
|---|---|---|---|
| Inbound email provider | Receiving forwarded alerts at `@<sparrow-domain>` | MX records, webhook with signature verification, SPF/DKIM/DMARC on the domain | Sender mail servers retry; ingestion is idempotent via `dedup_key` |
| BaaS auth | Sign-in | Google client ID, OTP email template | Email OTP if Google Sign-In fails |
| AdMob | Ads | App ID, ad unit IDs, non-personalized default, category blocks | No ads shown if SDK or network fails |
| FCM | Nudge and setup-reminder push | Server key held only on the backend | In-app prompt on next open |
| Gmail (user-side) | User creates a forwarding rule | No Sparrow access to the user's Gmail | Written walkthrough and copyable sender list |

### 10.3 Security Architecture

- Authentication: managed provider, short-lived access tokens, refresh with revocation; sign-out revokes the session and the device push token.
- Authorization: database row-level security on every table (Section 9.1); no client-side-only checks.
- Secrets: service keys and provider keys live only in server environment variables; none in the app bundle.
- Inbound email: webhook signature verification, unguessable forwarding tokens, authenticity check before a transaction counts toward totals, rate limiting.
- Input handling: all parsed email fields are treated as untrusted; parsers validate types and ranges; narration text is rendered as plain text, never as markup.
- Detailed requirements, acceptance criteria, and compliance obligations are in Section 12.

---

## 11. Notifications & Communication

| Trigger Event | Channel | Recipient | Content Summary |
|---|---|---|---|
| App not opened by the user's nudge time | Push | User | A friendly line such as "You haven't checked your finances today". One per day at most; no streaks |
| Forwarding started but no alert parsed within 24 hours | Push (once) | User | Reminder to finish the Gmail filter step. Sent once per setup |
| Sign-in code requested | Email | User | One-time code, expires in 10 minutes (TBD) |
| First transaction captured | In-app | User | "Connected" confirmation on the setup screen |

- Delivery timing: nudge at the user's chosen time; setup reminder 24 hours after setup start; sign-in code immediate.
- User-configurable: nudge on/off and time. The setup reminder stops once setup completes.
- In-app notification UI: none at launch beyond the feed, Needs Attention strip, and insight cards; no bell or inbox.
- Email service: transactional only (sign-in codes). No marketing email, no SMS.
- Android 13+ notification permission is requested after the first captured transaction, not at first launch.

---

## 12. Security, Privacy & Compliance

This section is product guidance, not legal advice. Because Sparrow handles users' financial information, shows ads, and operates under Nigerian law, have a qualified lawyer review the terms of use, privacy policy, consent flows, and ad-consent approach before launch. Legal exposure is described as risk only; no fine amounts are asserted.

### 12.1 Applicability

| Trigger | Applies? | Note |
|---|---|---|
| Deployed on cloud or serverless host | Yes | BaaS plus serverless functions |
| Hosted database with a public client key | Yes | Assumed Supabase; anon key is shipped in the app |
| Collects user data | Yes | Financial transaction data derived from bank alerts, plus account identity |
| Third-party assets | Yes | AdMob SDK and FCM. Fonts and icons are bundled |
| Analytics / session replay | Minimal analytics only | No session replay, no keystroke or form recording |
| Sends SMS | No | SMS is not used for capture or sign-in |
| Sends marketing email | No | Transactional sign-in codes only |
| Sends email from its own domain | Yes | Sign-in codes; the domain also receives forwarded alerts |
| Charges recurring subscriptions | No | Ad-funded, no billing |
| Accepts user uploads | No | No uploads at launch |
| Has a web UI | No (static legal pages only) | Privacy policy and terms are hosted as static pages |
| Possible minors | No | 18+ only; age statement required |
| Has user accounts | Yes | Required for forwarding addresses and sync |
| Jurisdiction | Nigeria | TBD — assumed Nigeria Data Protection Act (NDPA) applies |

### 12.2 Requirements

| # | Requirement | Applies because | Acceptance criterion | How to verify | Phase |
|---|---|---|---|---|---|
| R1 | Spend and budget caps on backend and inbound email | Cloud hosting | Billing alerts configured; hard caps or free-tier limits enforced; a kill switch can disable ingestion and functions | Inspect provider settings; trigger a test alert | 1 |
| R2 | Rate limits on every public endpoint | Cloud hosting | Auth, ingest webhook, and any public function reject requests above the configured rate with a 429 | Load test with a script exceeding the limit | 1 |
| R3 | Row-level security on every table | Hosted DB with public key | RLS enabled on all tables in Section 9; the anon/public key returns zero rows for any user's protected data; a user token cannot read another user's rows | Query each table with the anon key and with user A's token targeting user B's `user_id` | 1 |
| R4 | Service-role and provider secrets never in the app | Public client key | No service key, FCM server key, or webhook secret in the app bundle or repository | Search the built bundle and repo for secrets | 1 |
| R5 | Age gate | Collects user data | Sign-up requires an 18+ statement; if declined, no account row, profile, or consent is created | Decline in a test run and inspect the database | 1 |
| R6 | Consent and lawful basis (NDPA) | Collects financial data | Consent screen states what is read, stored, and never stored; consent version, wording hash, and timestamp are stored before any forwarding address is issued | Complete onboarding and inspect `consents`; confirm no address exists without consent | 1 |
| R7 | Data minimization for alert emails | Financial data | Raw email body is deleted immediately after successful parse; only parsed fields are stored; only the last 4 digits of an account number are stored; no bank passwords are ever requested | Ingest a test alert and inspect all tables and logs for the body and full numbers | 1 |
| R8 | Email authenticity handling | Spoofed fake credit alerts are a known problem in Nigeria | An email that fails authenticity checks is stored as `unverified` and excluded from income, expense, and "money left" until the user confirms it | Send a spoofed alert to a test address and check totals | 1 |
| R9 | Forwarding address secrecy and revocation | Unauthenticated inbound channel | Tokens are at least 16 random characters; regenerating revokes the old address immediately; mail to a revoked or unknown address is discarded | Regenerate an address, send to the old one, confirm discard | 1 |
| R10 | Webhook signature verification | Inbound provider posts to a public function | Requests with a missing or invalid signature are rejected and logged | Send an unsigned request | 1 |
| R11 | Ad data isolation | Ads on a finance app | No transaction, balance, category, or account data reaches the ad SDK; ad requests are non-personalized by default | Inspect network traffic during an ad-serving session; confirm personalization flag is off by default | 1 |
| R12 | Ad personalization consent | Ads plus NDPA | Personalized ads are only possible after explicit opt-in in Settings → Privacy & Data; withdrawing consent switches back immediately | Toggle consent and inspect ad requests | 1 |
| R13 | Ad placement and labelling | Trust and Play policy | Every ad carries an "Ad" label; no interstitial appears on app open, in onboarding, or during amount entry; frequency caps hold | Manual test script across screens; automated frequency test | 1 |
| R14 | Account deletion and data export | User accounts (NDPA data-subject rights) | Settings offers export (CSV or JSON of the user's transactions) and permanent deletion; deletion removes profile, transactions, accounts, forwarding addresses, devices, insights within 30 days (TBD) and revokes the forwarding address immediately | Create data, delete the account, confirm removal; run an export and check completeness | 1 |
| R15 | Session management | User accounts | Sign-out revokes the session and push token; access tokens are short-lived | Sign out and replay an old token | 1 |
| R16 | Breach response procedure | Financial data | A written incident procedure exists covering detection, user notification, and regulator notification within NDPA timelines | Review the document; legal review of timelines | 1 |
| R17 | Play Console declarations and privacy policy | Distribution via Google Play | Data safety form, ads declaration, and any applicable financial-features declaration are completed accurately; privacy policy URL is live and matches actual behaviour | Review the console submission against the data inventory | 1 |
| R18 | Domain email security | Sends and receives mail on own domain | SPF, DKIM, and DMARC configured and passing before first send | Check with a mail-tester tool | 1 |
| R19 | Third-party origin list | Third-party SDKs | Every third-party SDK and network origin the app contacts is listed with its purpose | Review traffic capture against the list | 1 |
| R20 | Analytics limits | Minimal analytics | Analytics collects event counts only; no transaction content; no session replay; off until consent where required | Inspect analytics payloads | 1 |
| R21 | Accessibility checks for the mobile app | Public consumer app | Meets Section 13 criteria | Run the Section 13 checklist | 1 |
| R22 | Biometric or PIN app lock (optional, TBD — decision pending) | Financial data on a shared or lost phone | If adopted: when enabled, the app requires biometric or device PIN on every cold start and after 5 minutes in the background | Enable the lock, background the app, relaunch | 2 |

### 12.3 Security Baseline

- **Backend baseline:** HTTPS everywhere; server-side input validation; secrets only in environment variables; rate limiting on auth and ingestion; CORS allowlist for any browser-facing function.
- **Accounts:** managed auth provider; scoped, short-lived tokens; session revocation; account deletion and data export.
- Browser-only controls (HSTS, CSP) apply only to the static legal pages.

### 12.4 Deferred / Not Applicable

| Trigger | Why not applicable |
|---|---|
| SMS | Not used for capture or sign-in |
| Marketing email | No marketing email at launch |
| Subscription billing | No paid tier |
| User uploads / takedown flow | No uploads at launch |
| Minors / children's data | 18+ only |
| Session replay and heatmaps | Not used |
| Enterprise SSO and service-to-service protocols | Single-user consumer product |
| Web UI accessibility rows | No web application; static legal pages only |

### 12.5 Pre-Launch Audit Prompt

Copy this into your AI coding tool before deployment:

```
Audit this codebase and backend configuration before deployment. For each item, report PASS, FAIL, or N/A with the file and line as evidence, then fix every FAIL:
1. Spend and abuse: billing alerts, free-tier limits or hard caps, rate limits on auth and the inbound email webhook, a kill switch for ingestion.
2. Data access: row-level security enabled on every table in the schema; no service-role key, FCM key, or webhook secret in the app bundle or repo; test with the public anon key and with user A's token against user B's rows.
3. Privacy: age statement blocks account creation with no data stored; consent record stored before any forwarding address is issued; raw email body deleted after parse; only last 4 digits of account numbers stored; no analytics payload contains transaction content; no session replay.
4. Inbound email: webhook signature verified; unknown or revoked tokens discarded; unauthenticated alerts stored as unverified and excluded from totals; duplicate alerts dropped.
5. Ads: ad requests non-personalized by default; no transaction, balance, category, or account data passed to the ad SDK; "Ad" label on every unit; frequency caps and no ads on app open, onboarding, or amount entry.
6. Account lifecycle: data export works; account deletion removes all user data and revokes the forwarding address; sign-out revokes the session and push token.
7. Domain email: SPF, DKIM, and DMARC pass.
8. Accessibility: touch targets of at least 44x44, accessibility labels, TalkBack navigation, font scaling to 130%, contrast, no colour-only meaning.
Only audit items that apply to this product: cloud hosting, hosted database with public key, user data collection, third-party SDKs, own-domain email, user accounts, ads.
```

---

## 13. Accessibility

| Area | Requirement |
|---|---|
| Touch targets | Minimum 44×44 for every interactive element; 48×48 preferred for primary actions |
| Colour contrast | Body text and amounts meet WCAG AA (4.5:1) in light mode; large text at least 3:1; verify every token pairing with a contrast checker before build. Amber is used only for fills and icons, with `onAmber` text on top, never amber text on a light background |
| Screen reader (TalkBack / VoiceOver) | Every interactive element has an `accessibilityLabel`; amounts are read as "4,300 naira, debit"; progress bars announce "62 percent of budget used"; ads announce "Advertisement" |
| Font scaling | Layouts support system font scale up to at least 130% without clipping; `heroAmount` may shrink to fit one line |
| Colour independence | Budget state and income/expense are always shown with text or a sign in addition to colour |
| Motion | Respect the system reduce-motion setting; replace slide transitions with fades |
| Known trade-offs | The widget is limited by Android launcher rules; it uses large text and a clear text label instead of relying on colour |

---

## 14. Implementation Roadmap

Week ranges assume a solo builder and are estimates. TBD — adjust after the Phase 1 prototype.

**Phase 1 — Core MVP (Weeks 1–8)**

- Collect real alert samples from launch banks (GTBank, Access, Zenith; TBD) and build parsers with test suites
- Backend: database schema, RLS on every table, auth, ingestion function, inbound email provider, forwarding addresses, de-duplication, authenticity check
- App: account, age statement, consent, bank selection, forwarding setup flow with Gmail walkthrough and in-app confirmation capture
- Dashboard (hero, income vs expenses, feed), multi-account toggle, categorization with soft prompt, category budgets, manual entry
- Ads: AdMob with non-personalized default, native card and capped interstitial, privacy-safe configuration
- Privacy and data: data export, account deletion, privacy policy and terms pages
- Every launch-blocking row of Section 12.2 (R1–R21), Play Console declarations, and the pre-launch audit (12.5)
- Closed beta with a small group; measure G1–G3 before widening

Play Store submission requires the Play developer fee; if funds are not yet available, ship the beta as a side-loaded APK to testers.

**Phase 2 — Engagement (Weeks 9–12)**

- Recurring transaction detection
- Spending insights (dedicated tab plus feed callouts)
- Check-in nudge notification and setup reminder
- Home-screen widget
- Biometric app lock (R22), subject to decision
- Tune parsers and categorization rules from beta data

**Phase 3 — Polish & Coverage (Weeks 13–18)**

- Dark mode
- Additional banks and neobanks
- Budget Lists polish; optional link between a list and a category
- Transfer detection between the user's own accounts (suggest, don't force)
- Performance and battery review; accessibility audit

**Phase 4 — Future Enhancements**

- iOS release (Apple developer program cost, iOS-specific widget and notification work)
- Additional email providers (iCloud, Outlook, Yahoo) for forwarding
- Evaluate Android notification-listener capture as a supplement for users who cannot set up forwarding (not yet researched)
- Evaluate an aggregator API once revenue supports per-call costs
- Ad mediation and additional ad networks
- Multi-currency support
- Shared or family budgets

---

## 15. Edge Cases

| Scenario | Expected Behaviour |
|---|---|
| User is on a phone with no desktop access and cannot reach Gmail forwarding settings | Setup walkthrough explains the browser desktop-site route with screenshots. Setup progress is saved. Manual entry remains available. This is the top activation risk and is tracked as G1 |
| Gmail forwarding confirmation is received but the user does not tap it | App shows "Confirm in Gmail to finish" with a Resend instruction; no transactions are expected until confirmed |
| Forwarding is working, then stops (user deletes the filter, Gmail pauses it) | If no alert is captured for 14 days (TBD) and the user has transacted recently, show an info banner "Alerts stopped arriving. Check your Gmail filter". No push at launch |
| Same alert arrives twice (bank resend or double forward) | Dropped by the de-duplication key; only one transaction exists |
| Alert format changes or is not recognized | Stored as unparsed; appears in Needs Attention with "Add manually" and "Dismiss"; no data is lost silently; parse-failure rate is monitored |
| Alert has no narration | Soft category prompt; nothing blocks the user |
| Alert has no balance | Per-bank balance shows "Balance not in alerts" with the setup help; totals are unaffected |
| Spoofed or unauthenticated alert | Held as Unverified, excluded from totals, user can confirm or delete it |
| Transfer between the user's own accounts (debit at one bank, credit at another) | Counted as expense plus income until the user marks the pair as a transfer, then excluded from both. Phase 3 suggests this automatically |
| Refund or reversal credit | Treated as a normal credit; the user may mark it as a refund of a category (TBD) |
| Foreign-currency alert | Stored with its currency, excluded from naira totals until confirmed, shown with a currency label |
| Bank charges (fees, stamp duty, VAT) arrive as separate alerts | Parsed as separate debits and categorized as Bank Charges |
| Cash spending | Only captured by manual entry; the Cash pseudo-account holds it |
| Budget period rolls over | Figures reset at 00:00 Africa/Lagos on the configured start day; history is preserved |
| Month has fewer days than the configured start day | Start day is limited to 1–28 |
| User changes a budget mid-period | New amount applies to the whole current period |
| Over budget | Hero shows the overspend with text, widget shows a minus sign with a label |
| No budget set | Hero shows "Set a monthly budget"; widget shows "Set a budget" |
| Offline | App works from the local database; ads do not load; sync resumes automatically; dashboard shows a "Last updated" caption |
| Ad fails to load | Nothing shown, no empty space |
| Notification permission denied | Nudge cannot be sent; Settings explains how to enable; no repeated prompts |
| User regenerates forwarding address | Old address is revoked immediately; user must update their Gmail filter; app shows the new address with the same walkthrough |
| User deletes their account | Data deleted per R14; the forwarding address is revoked immediately |
| Existing v1 local data present | Imported once on first launch of v2.0, then ignored |
| Device clock or time zone differs from Africa/Lagos | Timestamps are stored in UTC and displayed in Africa/Lagos for period boundaries |

---

## 16. Change Log

| Version | Date | Author | Summary of Changes |
|---|---|---|---|
| 1.0 | May 2026 | Perez | BudgetList initial PRD: PWA, localStorage, Apple Reminders-style list budgeting, no backend |
| 2.0 | October 2026 | Perez | Rewritten as Sparrow. Added automatic transaction capture via email forwarding, backend ingestion and parsing, accounts and sync, dashboard with "money left to spend", multi-account toggle, auto plus soft categorization, category budgets, recurring detection, insights, home-screen widget, check-in nudge, ad-funded monetization, Android-first native scope, security and compliance section, and a new design system (forest green and amber). v1 list planner retained as Budget Lists |
