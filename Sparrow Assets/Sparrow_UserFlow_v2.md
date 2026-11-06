# Sparrow

User Flow & Screen Design Document

Version 1.3 · November 2026 · Perez · Tracks PRD v3.0

This document defines every screen in the Sparrow app, who designs it, all data collected from the user and produced by the system, and the data catalogue Sparrow works with. Use it as the single reference when handing designs to a developer or an AI code-generation tool. Amber is the primary brand colour, forest green the secondary; Lora is the primary typeface and Inter the secondary. All token names are defined in PRD v3.0, Section 0.

### Priority legend

|  |  |
| --- | --- |
| CRITICAL | Design yourself. These screens carry brand, trust and activation. AI defaults will lose Nigerian users. |
| HIGH | Design yourself with a clear spec. Layout is complex or emotion-dependent; AI needs your wireframe. |
| MEDIUM | You sketch the layout; AI builds from the design system. Review the output before shipping. |
| AI-BUILDABLE | AI builds fully from the tokens. Tertiary screens: correct, consistent, minimal creative direction. |

### What changed in v1.3

- **Palette and type:** amber is primary (buttons, chips, check-sheet icon, progress 80–99%); forest green is secondary (hero card, widget, toggles, active tab text). Lora carries titles and the hero figure; Inter carries everything else. Lora has no ₦ glyph, so ₦ is always set in Inter (Section 13).
- **Reconciled v1.1 and v1.2.** v1.2 only added the mascot and a token map; screens, fields and flows were identical to v1.1. Conflicts between those files and the PRD are resolved in the table below.
- **New screens:** 0.1 Splash, 1.5 Consent Update, 2.10 Permission Primer, 3.7 Large-Debit Sheet, 5.4 Ajo Tracker, 5.5 Budget Setup, 7.8 Help & Support, 7.9 Category Rules, 7.10 App Lock.
- **Removed:** Budget Lists and List Detail (v1.2 5.4 and 5.5), Dashboard tip-of-the-day card, the angry and love mascot poses, the caught-up ad slot, the interstitial after manual entry.
- **Renumbered:** Age Statement is now 1.2 (was 1.3), Consent 1.3 (was 1.4), Sign-In 1.4 (was 1.2). Each header shows its old number.

### Flow order at a glance

**First run:** 0.1 Splash → 1.1 Welcome → 1.2 Age → 1.3 Consent → 1.4 Sign-In → 2.1 Value Promise → 2.2 Banks → 2.3 to 2.7 Forwarding → 2.8 Waiting → 2.9 Celebration (2.10 Permission Primer) → 3.1 Dashboard (inline prompt → 5.5 Budget Setup).  
**Returning user:** 1.1 Welcome → Sign in → 1.4 (→ 1.5 if consent changed) → 3.1.

### Conflicts resolved

| Item | Conflict | Decision |
| --- | --- | --- |
| Screen order | PRD put Value Promise before Age; flow put it after Consent; sign-in came before age so a decline still left a profile row | Welcome, Age, Consent, Sign-In, Value Promise. Age and consent held on device, written after sign-in |
| Manual entry time | 10 s (flow) vs 5 s (PRD) | 5 s |
| Launch banks | 3 in PRD A4, 5 in PRD 7.3, all selectable in 2.2 | 5 Tier 1 selectable, rest 'Coming soon' with push-only waitlist |
| Mascot angry beside Unverified | Contradicts 'Sparrow says what the alert says' | Removed; angry and love shelved |
| Mascot + ad in caught-up state | Breaks 'never near ads' | Caught-up ad slot removed |
| Two mascots on Dashboard | Hero peek + tip card vs 'one at a time' | One mascot; tip card moved to Insights, Phase 3 |
| Post-save mascot reaction | Breaks 'no mascot in data entry'; interstitial can follow | Removed |
| Focus border and active tab in amber | Amber on white is 2.03:1 | Green (brandSecondaryText); amber stays a fill |
| Contact My Bank location | 'Settings → Contact my bank' vs 'Help & Support' | Help & Support hub (7.8) |
| Missing screens | Large-debit prompt, budget start day and salary, notification permission, remembered-rule deletion, sign out, Pidgin toggle, Ajo tracker | Added (see new screens) |

## 1. Authentication Flow

Screens shown before the user has a Sparrow account or session. Order: Welcome, Age, Consent, Sign-In.

### 0.1. Splash NEW [MEDIUM] (mascot: front)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | None |
| Data produced | None |
| Notes | Native splash: background token, Sparrow wordmark in Lora, front pose. Under 1 second. No ad, no spinner. |

### 1.1. Welcome [CRITICAL] (mascot: peekWave)

| Field | Spec |
| --- | --- |
| Designer | YOU — design every pixel |
| Data collected | None (read-only) |
| Data produced | None stored; optional first-impression analytics event |
| Notes | Lead line 'No bank password needed. No PIN. No token. Ever.' appears before any other claim, set in screenTitle (no oversized hero type). Sub-line 'Sparrow reads your bank alert emails. That's it.' One brandPrimary button 'Get started — it's free'. Text link 'Already have an account? Sign in' goes straight to 1.4. Background with a brandSecondaryTint hill bottom-right carrying peekWave. No pill badge above the headline. |

### 1.2. Age Statement MOVED (was 1.3) [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Checkbox: user is 18 or older |
| Data produced | Held on the device until sign-in, then written to profiles.age_confirmed_at with the original timestamp |
| Form fields | Checkbox 'I confirm I am 18 or older'; primary 'Continue'; secondary 'I am under 18' (ends flow with a plain closing screen) |
| Notes | Now comes BEFORE sign-in, so a decline truly stores nothing: no account, profile or consent record exists anywhere. v1.2 put sign-in first, which had already created a profile row. No mascot: it is a legal gate whose 'under 18' answer ends the flow. |

### 1.3. Consent MOVED (was 1.4), UPDATED [CRITICAL] (mascot: shy)

| Field | Spec |
| --- | --- |
| Designer | YOU — copy is the design |
| Data collected | Explicit consent tap |
| Data produced | Held on the device until sign-in, then consents row: version, wording_hash, accepted_at (original timestamp), user_id. Written in one transaction with the profile, before any forwarding address is issued |
| Form fields | Sections: What Sparrow sees / What we store / What we never store / Who sees your data / Ads. Unchecked checkbox + 'I understand, let's go'. 'Read full privacy policy' link |
| Notes | Must say 'We never ask for your BVN'. Must mention the stamp-duty insight. 'What we store' names the reference number the bank puts on each alert. Must say Sparrow asks you to confirm unusual transactions and never contacts your bank for you. Plain language, written by you, not AI legal copy; counsel reviews before launch. Sections are plain headed text, not cards. shy pose 150dp top-right. |

### 1.4. Sign-In MOVED (was 1.2) [HIGH] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU — layout and trust copy |
| Data collected | Google account selection (OAuth), or email for OTP |
| Data produced | Auth session token, user_id, created_at; then profile + consent rows (see 1.3) |
| Form fields | Google Sign-In button (primary, Google's own style); email field (secondary); micro-copy 'We never post to your Google account or read your emails' |
| Notes | Scopes are openid, email, profile only, never a Gmail scope. One button, no decision fatigue. Email OTP input supports one-time-code autofill. If the profile + consent write fails the user is treated as not onboarded and sent to 1.3. |

### 1.5. Consent Update NEW [MEDIUM] (mascot: shy)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Explicit consent tap |
| Data produced | New consents row for the new version |
| Notes | Shown to a returning user when the consent version has changed. Same text as 1.3 with a 'What changed' lead-in. No age question. |

## 2. Onboarding Flow

One-time setup screens shown after sign-in.

### 2.1. Value Promise [CRITICAL] (mascot: music)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None |
| Data produced | Analytics: onboarding_value_seen |
| Notes | Three bullets: auto-capture / money-left / category insights. 'Setup takes about 4 minutes. After that, it runs itself.' CTA 'Show me how'. Shown after sign-in and BEFORE bank selection. music pose 150dp. |

### 2.2. Bank Selection UPDATED [CRITICAL] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | One or more bank selections; 'Tell me when ready' requests |
| Data produced | accounts rows (bank_code, user_id); waitlist rows (kind=bank) |
| Form fields | Grid of bank cards (real logos). Counter 'X banks selected'. Link 'Don't see your bank? Add it anyway' |
| Notes | Pre-select nothing. Tier 1 first (Access, First Bank, GTBank, UBA, Zenith), then Tier 2, then neobanks. NEW: at launch only the five Tier 1 banks are selectable; every other bank shows 'Coming soon' and opens a sheet 'Tell me when [Bank] is ready' (one push notification when ready, never email). 'Add it anyway' creates an account with unknown capture; its alerts arrive as Unparsed in Needs Attention. Selected card: 2px brandSecondary border + brandPrimary check badge. Bank logo usage rights: confirm before store release. |

### 2.3. Forwarding Step 1: What & Why UPDATED [CRITICAL] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None |
| Data produced | Analytics: onboarding_step_1_seen; waitlist row (kind=email_provider) if 'Not on Gmail?' tapped |
| Notes | Title 'Connect your first bank' (never 'Forwarding Setup'). CTAs 'Open Gmail now' (deep link) and 'Continue on this phone'. 'Every time GTBank sends you an alert, Sparrow reads it automatically.' NEW: 'Not on Gmail?' link explains Outlook, iCloud and Yahoo are coming. |

### 2.4. Forwarding Step 2: Private Address [CRITICAL] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None (address generated server-side) |
| Data produced | forwarding_addresses row (token, user_id, status=pending) |
| Form fields | Read-only address field with one-tap Copy; 'No one else has this address' line |
| Notes | Token at least 16 random characters from a CSPRNG, not derived from user data. CTA 'I've copied it'. |

### 2.5. Forwarding Step 3: Add in Gmail [CRITICAL] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None (instructional) |
| Data produced | None |
| Notes | Simplified illustration (not screenshots) of the Gmail Settings path. Three numbered illustrated steps. '30-second video' link (unlisted). CTA 'I've done this'. Biggest drop-off point: the illustration and video are your main activation levers. |

### 2.6. Forwarding Step 4: Confirm Address UPDATED [CRITICAL] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | Gmail confirmation code (arrives at the Sparrow address, shown in-app) |
| Data produced | forwarding_addresses.status = active, activated_at |
| Notes | Backend detects Gmail's confirmation email and shows the 6-digit code in the app; the user never opens a second inbox. Live update, green check, auto-advance. NEW: if no code in 2 minutes show 'Still waiting. Gmail can take a few minutes' with resend guidance. No dead end. |

### 2.7. Forwarding Step 5: Create Filter [HIGH] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None (pre-filled sender address for copying) |
| Data produced | ingest_events tracking begins |
| Form fields | Copyable sender address per bank from the bank registry; 'Copy GTBank sender address' |
| Notes | One tab per bank when several are selected. CTA 'I've created the filter'. |

### 2.8. Waiting for First Alert UPDATED [HIGH] (mascot: sleepy)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None (listening state) |
| Data produced | First transaction row on arrival |
| Notes | 'Make a small transfer and Sparrow will catch it.' Live-updating. 'Set up another bank while you wait'. 'Notify me when it arrives' toggle: opens the Permission Primer (2.10) if notifications are not yet allowed. sleepy above the waiting message. |

### 2.9. Connected Celebration [CRITICAL] (mascot: celebrate)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None |
| Data produced | profiles.last_opened_at; activation event |
| Notes | Full-screen moment with the first parsed transaction card (the one place a card is the hero). 'Sparrow is now tracking your GTBank transactions automatically.' celebrate motion token (up to 1200ms, one confetti burst). CTA 'See your dashboard'. After it, once: permission primer if still pending, and from Phase 2 the widget prompt. |

### 2.10. Permission Primer Sheet NEW [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | 'Allow' or 'Not now' |
| Data produced | devices.push_token on grant; analytics permission_primer_shown{result} |
| Notes | Android 13+ needs a runtime notification permission and v1.2 had no screen that asked. Bottom sheet: 'Allow notifications? Sparrow can tell you when your first alert lands, nudge you once a day if you want, and flag a transaction to check.' 'Allow' triggers the system prompt; 'Not now' dismisses. Skipped on Android 12 and below. After a system denial, toggles explain how to enable it in system settings. |

## 3. Main App: Home Tab

Daily-use screens, opened several times a day by active users.

### 3.1. Dashboard (Home) UPDATED [CRITICAL] (mascot: peekDesk)

| Field | Spec |
| --- | --- |
| Designer | YOU |
| Data collected | None; display only |
| Data produced | profiles.last_opened_at |
| Notes | Hero card (brandSecondary): 'Money left to spend' in heroAmount (Lora, ₦ in Inter at 60%), days left, daily pace, progress bar (fill brandPrimary). Stat cards Income / Expenses. ONE notice strip above the Needs Category strip, priority: pending check, then capture-health ('No GTBank alerts for 14 days', action 'Fix it'), then none. Needs Category soft strip (dismissible). Recent feed. Native ad between Today and Yesterday. Combined / By account toggle top-right, one tap. heroAmount rolls when it changes. Over budget: hero fill becomes destructive, 'Over budget by ₦X', mascot hidden. No budget: 'Set a monthly budget' opens 5.5. Stamp-duty callout if triggered. ONE mascot only (peekDesk); the tip-of-the-day card moved to Insights, Phase 3. |

### 3.2. Needs Attention UPDATED [HIGH] (mascot: sleepy (caught up))

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Category per transaction; 'Mark as transfer'; 'Dismiss'; Confirm / Delete on unverified; answer to a 'To check' item; classification of a 'Big debit' |
| Data produced | transactions.category_id, category_source='user'; category_rules if 'Remember' ticked; is_transfer; anomaly_flags.status; large_debit_kind |
| Notes | Five item kinds: Unverified alerts (Confirm or Delete), Unparsed alerts (Add manually or Dismiss), 'To check' items (equal-weight Yes / No, same as the check sheet), Needs-category transactions, 'Big debit' items. 'All caught up' shows sleepy and NO ad (the v1.2 caught-up ad slot was removed because it broke the never-near-ads mascot rule). No angry pose beside Unverified alerts: Sparrow reports what the alert says, not what it concludes. |

### 3.3. Transaction Detail Sheet UPDATED [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Category edit; 'Mark as transfer'; manual entries: all fields editable, delete; bank complaint reference; 'Mark as resolved'; 'Change answer'; 'Link as one rent expense' |
| Data produced | transactions.category_id, is_transfer, amount/narration/date (manual only); dispute_bank_ref, dispute_status, dispute_resolved_at; anomaly_flags.status |
| Notes | Email-sourced entries are read-only except category, transfer flag and dispute fields. Manual entries are fully editable and deletable with a 5-second undo snackbar. Verification badge (Verified / Unverified) prominent. Chips: Recurring, Disputed, Unconfirmed recipient (separator fill, never red). |

### 3.4. Category Picker Sheet [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Category; 'Remember for similar transactions' |
| Data produced | transactions.category_id, category_source; category_rules row if ticked |
| Notes | Nigerian category list, expense and income separated, search field at top. Includes Cash Withdrawal. Church / Mosque only if opted in. |

### 3.5. Check Sheet: 'Something look wrong?' [CRITICAL] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU — copy and button weights are the design |
| Data collected | One answer: 'No, this wasn't me', 'Yes, that was me', 'Remind me later' |
| Data produced | anomaly_flags.status (disputed / confirmed / reminded), resolved_at. 'No' sets transactions.dispute_status = open. 'Yes' makes the counterparty familiar |
| Form fields | Two secondary buttons of identical size and weight, 'No' first. Text-only 'Remind me later'. No close icon, no drag handle, no swipe or scrim dismiss |
| Components & tokens | Check sheet: cardBackground, radius16 top corners, scrim, sheetOpen. Icon: 40×40 radius999 brandPrimary circle with 20 TriangleAlert in onBrandPrimary. Amount: screenTitle, tabular, ₦ at 60% in Inter. Account line and time: caption. Question: body. Buttons: secondary, 48 tall, radius12. Reduce-motion: fadeIn150 |
| Notes | Title 'Something look wrong?'. Never 'fraud', 'suspicious', 'scam'. Content: bank and last 4, amount and direction, merchant, date and time, 'Did you make this payment?'. Equal weight is deliberate: a filled 'Yes' makes the dismissing answer the reflex tap. After 'Yes', 5-second snackbar 'Marked as yours. Undo.' Queued; shown on next app open or after 5 minutes idle; never during onboarding, manual entry, amount entry or another sheet; one per app open. Variants: duplicate ('Charged twice?'), credit ('Were you expecting this money?'), foreign ('Used on a foreign website?'). No mascot, no ads, no interstitial for the rest of the session. Silent during the learning period for familiarity rules. Screen reader: title, then amount, merchant, time; labels are full sentences. |

### 3.6. Report a Transaction [HIGH] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Bank complaint reference (optional). Copy, call, mail and dial taps are not stored |
| Data produced | transactions.dispute_bank_ref; dispute_opened_at on first open from 'No'. Analytics: report_opened, contact_action{type} (counts only). The generated message is built at render and never stored |
| Form fields | Generated message (editable) with 'Copy message'. Contact rows: Call, fraud line, email (Copy / Open mail), WhatsApp, X, dispute form, block code (Dial / Copy code). Optional 'Your bank's complaint reference'. Collapsed 'If your bank hasn't sorted it out' |
| Components & tokens | Groups on cardBackground with separator rows, 48 tall. Icons 20 outline: Phone, Mail, MessageCircle, ExternalLink, Hash. Message block: body on background with 1px separator. Secondary buttons for Copy; text-only for Open. Info banner for the footer |
| Notes | Order: summary, 'What to tell [Bank]', 'Reach [Bank] now', complaint reference, CBN section, footer. Credit mode leads with 'Check your balance in your bank app before you spend this, send any of it back, or hand over goods' and drops the 'did not authorise' line. Block code row shows what it does ('Blocks the card' or 'Locks the account') before Dial; # encoded as %23. CBN section collapsed, opens by itself after 14 days. Footer: 'Contact details last checked [date].' and 'Your bank will never ask for your PIN, OTP, or BVN.' No verified entry or older than 90 days: 'Use the number on the back of your card' plus CBN only. Works offline. No mascot, no ads. |

### 3.7. Large-Debit Sheet NEW [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Rent / School Fees / One-off purchase / Regular expense; 'Spread over 12 months'; 'Not now' |
| Data produced | transactions.large_debit_flag, large_debit_kind, amortise_monthly |
| Notes | v1.2 specified the prompt in the backend but had no screen. Triggered by a debit of ₦200,000 or more (configurable). 'This is a large debit. Is this rent, school fees, or another big one-time cost?' If the debit also trips a check, the check sheet comes first and this follows only after 'Yes, that was me'. One per app open. Rent can be spread over 12 months: the full debit stays in the feed, one twelfth counts per budget period. No mascot (data entry). |

## 4. Transactions Tab

### 4.1. Transaction List UPDATED [MEDIUM] (mascot: sleepy (empty))

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Filters: account, category, date range, direction, 'Disputed' |
| Data produced | None stored; session state |
| Notes | Chronological list, day-group separators, plain rows (no card per row). Native ad between Today / Yesterday. Filter chips (All, Income, Expenses + account selector). Floating '+' for manual entry. Rows can carry 'Disputed' and 'Unconfirmed recipient' chips. Search is Phase 3. |

### 4.2. Manual Entry Sheet (add and edit) UPDATED [HIGH] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | amount (kobo), direction, category, account (bank or Cash), date (default now), note |
| Data produced | transactions row (source=manual); edits update it |
| Form fields | Amount (numeric keypad, ₦ prefix, kobo-accurate); Income / Expense toggle; category; account (includes 'Cash'); date (future rejected); note; 'Save' primary |
| Notes | Completable in under 5 seconds (v1.2 said 10). One hand. Cash prominent. From a floating '+' on every main tab and from 'Add manually' on Unparsed items. Same sheet edits an existing manual entry. No mascot, no post-save reaction, no interstitial afterwards. |

## 5. Budgets Tab

### 5.1. Budget Overview UPDATED [HIGH] (mascot: sleepy (empty))

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | None; display only |
| Data produced | None |
| Notes | Overall budget card (cardBackground; the hero is the only brandSecondary block). Category rows: icon, name, ₦spent of ₦budget, progress bar + % text. Bar colours: brandSecondary below 80%, brandPrimary 80–99%, destructive 100%+. Rent set-aside line when amortised. Native ad at the end of the list. Tap a row for Edit Budget. |

### 5.2. Edit Budget Sheet [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Budget amount (kobo) |
| Data produced | budgets row (amount_kobo, category_id or null for overall) |
| Form fields | Numeric amount; read-only category label; 'Save' / 'Remove budget' |
| Notes | Integer kobo. Changing mid-period applies to the whole period. |

### 5.3. Recurring [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Confirm or dismiss each suggestion |
| Data produced | recurring_rules.status = confirmed or dismissed |
| Notes | Detected recurring payments with next expected date, amount, interval label, 'Recurring' chip. Phase 2. |

### 5.4. Ajo Tracker NEW [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Group name, member count (optional), monthly contribution, payout turn date (optional) |
| Data produced | ajo_groups row linked to a recurring rule |
| Notes | Phase 2. Appears when a recurring NIP/ rule is confirmed as Ajo. Shows group name, pot size (contribution × members) and next payout date. Replaces v1.2's Budget Lists screens, which are removed. |

### 5.5. Budget Setup Sheet NEW [HIGH] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Monthly budget (kobo); period start day 1–28; expected salary amount and day (both optional); Church / Mosque opt-in toggle |
| Data produced | budgets row; profiles.budget_period_start_day, expected_salary_kobo, expected_salary_day, church_mosque_enabled |
| Notes | v1.2 listed budget start day as 'implicit' and collected expected salary nowhere. This sheet collects all of it. Opens from the Dashboard 'Set a monthly budget' prompt and from Settings. Only the budget amount is mandatory. Church / Mosque line: 'This is private and never shared.' No mascot (data entry). |

## 6. Insights Tab

### 6.1. Insights Feed UPDATED [HIGH] (mascot: sleepy (empty))

| Field | Spec |
| --- | --- |
| Designer | YOU sketch → AI builds |
| Data collected | Dismiss insight |
| Data produced | insights.dismissed_at |
| Notes | Cards: category spike, reduction opportunity (25% / 50% cut), budget pace, stamp-duty total, bank-charge total, month-end pace. Phase 1 ships stamp duty, bank charges and month-end pace so the tab is not empty at launch. Native ad after the second card. Warm, Nigerian-inflected copy, e.g. 'You've paid ₦620 in bank charges this month. Your bank won't tell you that.' Tier 2 safety cards share the cap of 3 a week and outrank reduction, family-support and foreign-subscription cards. No 'fraud' wording; dismiss only. Optional tip card (wave pose) is Phase 3. |

## 7. Settings Tab

AI-buildable screens. Review output for copy tone.

### 7.1. Settings Home UPDATED [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | None |
| Data produced | None |
| Form fields | Navigation rows |
| Notes | Profile row (email, initials avatar). Rows to every sub-screen below. NEW: 'Sign out' (v1.2 had none); it revokes the session. |

### 7.2. Accounts & Forwarding UPDATED [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Add bank; regenerate address; 'Fix it' |
| Data produced | New accounts rows; token regenerated, old revoked |
| Form fields | Connected banks with status; 'Add another bank'; address with 'Regenerate' |
| Notes | NEW statuses: Waiting, Active, Quiet (no alert for 14 days), Revoked, Needs setup. 'Fix it' offers 'Test it', 'Redo the Gmail steps', 'This account is just quiet' (30-day dismiss). Regenerating revokes the old address at once and needs a confirmation dialog with a warning that the Gmail filter must be updated. |

### 7.3. Notifications UPDATED [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Nudge toggle; nudge time; Pidgin variants toggle |
| Data produced | profiles.nudge_enabled, nudge_time, pidgin_nudge_enabled |
| Notes | Default time 18:00. Explain what the nudge does. NEW: Pidgin toggle (it existed in the PRD but not here). If permission denied, explain how to enable it in system settings. The safety push toggle lives on 7.6. |

### 7.4. Privacy & Data [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Ad personalisation toggle; export request; delete request |
| Data produced | profiles.ads_personalized_consent; export file; all data deleted + address revoked |
| Notes | Personalised ads off by default with a plain-language line. Export (CSV/JSON) includes check answers and dispute fields. Deletion removes all data within 30 days and revokes the address at once; confirmation dialog. |

### 7.5. About [AI-BUILDABLE] (mascot: front)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | None |
| Data produced | None |
| Notes | App version, build, privacy policy and terms links. |

### 7.6. Safety Prompts [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Master toggle; threshold preset; night-debit toggle; push toggle |
| Data produced | profiles.anomaly_enabled, anomaly_threshold_kobo (₦20,000 / ₦50,000 / ₦100,000 / ₦200,000; default ₦50,000), anomaly_night_enabled, anomaly_push_enabled |
| Components & tokens | Settings rows 48 tall on cardBackground groups with separator. Toggle on: brandSecondary track. Segmented control: radius8, brandSecondary selected fill, onBrandSecondary text. Caption for helper lines. Chevrons only |
| Notes | 'For your first two weeks Sparrow learns your normal spending, so it stays quiet about new shops and new senders.' Master off stops new checks and hides sheets, strips and chips; pending items stay in Needs Attention; the directory stays. Phase 2. |

### 7.7. Contact My Bank UPDATED [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds from the 3.6 layout |
| Data collected | Bank selection (picker) |
| Data produced | None. Analytics: contact_action{type} |
| Notes | Now reached from Settings → Help & Support (7.8). Bank picker (bottom sheet): connected banks first, then all. Contact block as 3.6 without message or summary. 'Contact details last checked [date]', 'Is this number wrong? Tell us'. CBN section always collapsed. Numbers only from the directory, never typed into UI code. No mascot, no ads. Phase 2. |

### 7.8. Help & Support NEW [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | None |
| Data produced | None |
| Notes | Hub with 'Redo the Gmail steps', 'Contact Sparrow' (email), 'Contact my bank' (7.7), 'Report a wrong bank number'. Calm and neutral: no mascot, no ads. Resolves the v1.2 / PRD disagreement about where Contact My Bank lives. |

### 7.9. Category Rules NEW [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Delete a remembered rule; Church / Mosque toggle |
| Data produced | category_rules rows removed; profiles.church_mosque_enabled |
| Notes | The data catalogue promised remembered rules are kept 'until user deletes' but no screen existed. Lists every rule with a delete action. |

### 7.10. App Lock NEW [AI-BUILDABLE] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds |
| Data collected | Lock on / off |
| Data produced | Local setting |
| Notes | Phase 2, decision pending. Biometric or device credential, off by default. Useful on shared handsets. |

## 8. Widget & Notifications

Android home-screen widget and system notifications.

### 8.1. Home-Screen Widget (2×1) UPDATED [HIGH] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | YOU — layout critical for retention |
| Data collected | None; tap opens Dashboard |
| Data produced | None |
| Notes | Phase 2. Label 'Left to spend'. heroAmount-style figure in the system sans (widgets cannot rely on bundled Lora; confirm ₦ renders on a Tecno, Infinix or Itel device). Days-left caption. Background brandSecondary, text onBrandSecondary. Over budget: minus sign + text label, not colour only. No budget: 'Set a budget'. Signed out: 'Sign in'. Setup prompt shown once after 2.9 when the widget ships. |

### 8.2. Check-in Nudge Notification UPDATED [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds (copy by you) |
| Data collected | None |
| Data produced | None |
| Notes | Copy rotates: 'You haven't checked your finances today.' / 'End of month is coming. How are you looking?' / 'Salary should be close. Let's see where things stand.' / 'You've been quiet today. Everything good with the account?' / 'Wetin dey happen with your money today?' (Pidgin, opt-in only). One a day, suppressed if the app was opened. If no alert for 14 days it becomes 'No alerts from [Bank] for 14 days. Tap to check your setup.' Own channel 'Daily check-in'. |

### 8.3. Safety Push Notification [MEDIUM] (mascot: none)

| Field | Spec |
| --- | --- |
| Designer | AI builds (copy by you) |
| Data collected | None |
| Data produced | None |
| Components & tokens | System notification on its own channel 'Transactions to check'. App icon only |
| Notes | 'Sparrow has a transaction for you to check.' Never shows an amount, merchant or bank on the lock screen. Tier 1 only. Max 2 a day, separate from the nudge cap. Tapping opens the check sheet. Off when the 7.6 push toggle is off. |

## 9. Complete Data Catalogue

Every piece of data Sparrow collects from users, extracts from bank alerts and produces internally.

### 9.1 Collected directly from users

| Data point | Where | Table / field | Retention |
| --- | --- | --- | --- |
| Google token / email (OTP) | Sign-In 1.4 | Auth provider | Until sign-out or deletion |
| Age confirmation (18+) | Age 1.2 | profiles.age_confirmed_at | Account life |
| Consent version + hash + time | Consent 1.3 / 1.5 | consents | Account life |
| Bank selections | Bank Selection 2.2 | accounts.bank_code | Until deletion |
| NEW Waitlist requests (bank, email provider) | 2.2, 2.3 | waitlist | Until notified or deletion |
| Budget amounts (overall + category) | 5.2, 5.5 | budgets.amount_kobo | 12 months of history (assumed) |
| NEW Budget start day | Budget Setup 5.5 | profiles.budget_period_start_day | Account life |
| NEW Expected salary amount and day | 5.5 | profiles.expected_salary_kobo, expected_salary_day | Account life |
| NEW Church / Mosque opt-in | 5.5, 7.9 | profiles.church_mosque_enabled | Account life |
| Manual transaction (amount, direction, category, account, date, note) | 4.2 | transactions | Until deleted by user |
| Category assignment | 3.4 | transactions.category_id | Until changed |
| 'Remember' category rule | 3.4 | category_rules | Until user deletes (7.9) |
| NEW Large-debit answer, rent spread | 3.7 | transactions.large_debit_kind, amortise_monthly | Until transaction deleted |
| Check answer (Yes / No / Later) | 3.5, 3.2 | anomaly_flags.status, resolved_at | Account life |
| Bank complaint reference | 3.6, 3.3 | transactions.dispute_bank_ref | Until transaction deleted |
| Dispute resolved | 3.3 | transactions.dispute_status, dispute_resolved_at | Until transaction deleted |
| Nudge on/off, time, Pidgin | 7.3 | profiles.nudge_enabled, nudge_time, pidgin_nudge_enabled | Account life |
| Ad personalisation consent | 7.4 | profiles.ads_personalized_consent | Account life |
| Safety prompt settings | 7.6 | profiles.anomaly_enabled, anomaly_threshold_kobo, anomaly_night_enabled, anomaly_push_enabled | Account life |
| Starting balance (optional) | By-account view | accounts.latest_balance_kobo | Until updated |
| Push token, device platform | 2.10, app start | devices | Until sign-out or deletion |

### 9.2 Extracted from bank alert emails

| Field | Source | Table / field | Notes |
| --- | --- | --- | --- |
| Amount | Email body | transactions.amount_kobo | Never floating point |
| Direction | Body keywords | transactions.direction |  |
| Occurred time | Alert date/time | transactions.occurred_at (UTC) | Falls back to received time |
| Narration | Alert free text | transactions.narration | Plain text only, never markup |
| Balance after | Alert (optional) | transactions.balance_after_kobo | Many alerts omit it |
| Account last 4 | Alert | accounts.last4 | Full number NEVER stored |
| Bank code | Sender domain | accounts.bank_code | Derived |
| Currency | Alert | transactions.currency | Default NGN; non-NGN flagged |
| Reference | Alert (optional) | transactions.reference (plain) and hashed into dedup_key | Shown in the dispute message; named on the consent screen |
| Message-ID hash | Email header | dedup_key input (server only) | Keeps same-minute duplicate charges separate |
| Verification | DKIM / ARC check | transactions.verification | Check rules run on verified only |

### 9.3 Produced internally

| Value | How produced | Stored / used | Shared externally? |
| --- | --- | --- | --- |
| Forwarding token | Server, 16+ random chars | forwarding_addresses.token | Shown to user only |
| Dedup key | Hash of user+bank+direction+amount+minute+ref (+Message-ID when no ref) | transactions.dedup_key | No |
| Auto category | Narration vs category_rules | transactions.category_id | No |
| moneyLeft / dailyPace | Computed at render | Never stored | No |
| Recurring rules | Grouping on counterparty+amount+interval | recurring_rules | No |
| Insight cards | Rules engine (numbers only) | insights | No |
| counterparty_key | Narration minus prefix, terminal IDs, digits | transactions.counterparty_key | No |
| Anomaly flag | Fixed rules on verified transactions | anomaly_flags | No |
| NEW Account capture state | Time since last alert per account | accounts.capture_state, last_alert_at | No |
| Bank contact directory | Maintained by you from official pages | bank_contacts, signed manifest, bundled snapshot | Reference data; request carries no user identifier |
| Dispute message | Template filled at render on device | Never stored, never logged | No |
| Widget snapshot | Cached moneyLeft + daysLeft | Local device cache | No |
| Analytics event counts | App instrumentation | First-party table (TBD) | No transaction content |

### 9.4 Data Sparrow never collects

- Full bank account numbers (last 4 only)
- BVN
- Bank passwords, PINs or tokens
- Raw email body after a successful parse; failed-parse bodies after 7 days
- SMS content, location, contact list, camera or microphone
- Financial data passed to the ad SDK (ad requests are non-personalised by default)
- Transaction content sent to any external AI service
- Session replay or keystrokes
- Marketing email or SMS to users (so "notify me" for banks is push only)
- What you say or send to your bank, and which bank you called or emailed (only an action-type count)

## 10. Nigerian Bank Alert Narration Taxonomy

Reference for parser builders and category rule seed lists.

### 10.1 Core narration prefixes

| Prefix | Meaning | Auto-category (corrected in v1.3) |
| --- | --- | --- |
| NIP/ | NIBSS Instant Payment | None by default: user rules, then Family Support or Ajo detection, else Needs category. v1.2 said 'Transfer', which is not a category |
| POS/ | POS purchase | By merchant: Food & Groceries, Eating Out & Snacks, Generator & Fuel, Health & Pharmacy, Shopping |
| ATM/ | ATM withdrawal | Cash Withdrawal (new category; v1.2 said 'Cash') |
| WEB/ | Online / card purchase | By merchant; non-Nigerian merchant: Foreign Subscriptions |
| USSD/ | USSD transfer | Same as NIP/ |
| AIRTIME/ | Airtime top-up | Airtime & Data (MTN, Airtel, Glo, 9mobile) |
| VAS/ | Value-added service | By biller: Electricity (IKEDC, EKEDC, IBEDC, AEDC), DSTV / GOtv, Internet; else Other. v1.2 said 'Bills & Utilities', not a category |
| STAMP DUTY | Government levy on credits (rule to verify at build time) | Bank Charges; monthly total insight |
| SMS ALERT FEE / CARD MAINTENANCE | Bank fees | Bank Charges |
| INT'L TRANSACTION FEE | Foreign card charge | Bank Charges; a fee right after a WEB/ debit marks that debit foreign (feeds the foreign check) |
| REVERSAL/ | Reversal | Pair with original; if the original is disputed ask 'Did your bank reverse this?' |
| LIEN/ | Funds on hold | Flag only; not a debit; never subtracted |

### 10.2 Nigerian-specific categories

| Category | Kind | Lucide icon | Colour token | Auto-detect signals |
| --- | --- | --- | --- | --- |
| Food & Groceries | Expense | ShoppingBasket | catGreen | POS/SHOPRITE, POS/SPAR, POS/MARKET |
| Eating Out & Snacks | Expense | Utensils | catOchre | POS/CHICKEN REPUBLIC, POS/DOMINOS, bukka names |
| Transport | Expense | Bus | catTeal | WEB/UBER, WEB/BOLT, NIP/UBER |
| Airtime & Data | Expense | Smartphone | catTeal | AIRTIME/ + four carriers |
| Generator & Fuel | Expense | Fuel | catTeal | POS/CONOIL, NNPC, TOTAL, OANDO |
| Electricity | Expense | Zap | catSlate | VAS/IKEDC, EKEDC, IBEDC, AEDC |
| Rent | Expense | House | catClay | User-flagged large annual debit; offer 12-month spread |
| School Fees | Expense | GraduationCap | catClay | User-flagged; POS/SCHOOL |
| DSTV / GOtv | Expense | Tv | catSlate | WEB/DSTV, NIP/MULTICHOICE |
| Internet | Expense | Wifi | catSlate | WEB/SPECTRANET, IPNX, SMILE |
| Health & Pharmacy | Expense | HeartPulse | catGreen | POS/PHARMACY, HOSPITAL, MEDPLUS |
| Church / Mosque | Expense | HandHeart | catClay | User-tagged; off by default; opt-in at budget setup |
| Family Support | Expense | Users | catClay | NIP/ to recurring recipients tagged by user |
| Ajo / Thrift | Expense | Coins | catOchre | Recurring same-amount NIP/ to one recipient |
| Savings Transfer | Expense | PiggyBank | catGreen | DEBITS to PIGGYVEST, COWRYWISE, ARM, BAMBOO (v1.2 said credits) |
| Shopping | Expense | ShoppingBag | catOchre | WEB/JUMIA, KONGA, POS/MALL |
| Bank Charges | Expense | Landmark | catSlate | STAMP DUTY, SMS ALERT FEE, CARD MAINTENANCE, INT'L FEE |
| Foreign Subscriptions | Expense | Globe | catSlate | WEB/ + non-Nigerian merchant |
| Cash Withdrawal (new) | Expense | Banknote | catSlate | ATM/ |
| Other | Expense | Ellipsis | catSlate | Fallback |
| Salary | Income | Briefcase | catGreen | Regular large NIP/ credit near the same day each month |
| Business / Freelance | Income | Laptop | catGreen | NIP/ credits from several senders |
| Ajo Payout | Income | Coins | catGreen | Large NIP/ credit matching group size |
| Gift / Send-forth | Income | Gift | catGreen | NIP/ with gift narration |
| Refund | Income | Undo2 | catGreen | REVERSAL/ credits; WEB/ refunds |
| Investment Returns | Income | TrendingUp | catGreen | Credits from COWRYWISE, PIGGYTECH, BAMBOO, ARM |
| Other Income | Income | Plus | catGreen | Fallback |

## 11. Screen Priority Summary

Who designs what. Screens in Section 8 of the PRD carry the same IDs.

| Screen | Priority | Change in v1.3 |
| --- | --- | --- |
| 0.1 Splash | MEDIUM | NEW |
| 1.1 Welcome | CRITICAL |  |
| 1.2 Age Statement | MEDIUM | MOVED (was 1.3) |
| 1.3 Consent | CRITICAL | MOVED (was 1.4), UPDATED |
| 1.4 Sign-In | HIGH | MOVED (was 1.2) |
| 1.5 Consent Update | MEDIUM | NEW |
| 2.1 Value Promise | CRITICAL |  |
| 2.2 Bank Selection | CRITICAL | UPDATED |
| 2.3 Forwarding Step 1: What & Why | CRITICAL | UPDATED |
| 2.4 Forwarding Step 2: Private Address | CRITICAL |  |
| 2.5 Forwarding Step 3: Add in Gmail | CRITICAL |  |
| 2.6 Forwarding Step 4: Confirm Address | CRITICAL | UPDATED |
| 2.7 Forwarding Step 5: Create Filter | HIGH |  |
| 2.8 Waiting for First Alert | HIGH | UPDATED |
| 2.9 Connected Celebration | CRITICAL |  |
| 2.10 Permission Primer Sheet | MEDIUM | NEW |
| 3.1 Dashboard (Home) | CRITICAL | UPDATED |
| 3.2 Needs Attention | HIGH | UPDATED |
| 3.3 Transaction Detail Sheet | MEDIUM | UPDATED |
| 3.4 Category Picker Sheet | MEDIUM |  |
| 3.5 Check Sheet: 'Something look wrong?' | CRITICAL |  |
| 3.6 Report a Transaction | HIGH |  |
| 3.7 Large-Debit Sheet | MEDIUM | NEW |
| 4.1 Transaction List | MEDIUM | UPDATED |
| 4.2 Manual Entry Sheet (add and edit) | HIGH | UPDATED |
| 5.1 Budget Overview | HIGH | UPDATED |
| 5.2 Edit Budget Sheet | AI-BUILDABLE |  |
| 5.3 Recurring | MEDIUM |  |
| 5.4 Ajo Tracker | MEDIUM | NEW |
| 5.5 Budget Setup Sheet | HIGH | NEW |
| 6.1 Insights Feed | HIGH | UPDATED |
| 7.1 Settings Home | AI-BUILDABLE | UPDATED |
| 7.2 Accounts & Forwarding | AI-BUILDABLE | UPDATED |
| 7.3 Notifications | AI-BUILDABLE | UPDATED |
| 7.4 Privacy & Data | AI-BUILDABLE |  |
| 7.5 About | AI-BUILDABLE |  |
| 7.6 Safety Prompts | AI-BUILDABLE |  |
| 7.7 Contact My Bank | AI-BUILDABLE | UPDATED |
| 7.8 Help & Support | AI-BUILDABLE | NEW |
| 7.9 Category Rules | AI-BUILDABLE | NEW |
| 7.10 App Lock | AI-BUILDABLE | NEW |
| 8.1 Home-Screen Widget (2×1) | HIGH | UPDATED |
| 8.2 Check-in Nudge Notification | MEDIUM | UPDATED |
| 8.3 Safety Push Notification | MEDIUM |  |

## 12. What to Hand to AI for AI-Buildable Screens

Checklist to include with every AI code-generation prompt.

- **Design tokens:** PRD v3.0 Section 0, pasted verbatim, or `DESIGN.md` once generated.
- **Category list:** Section 10.2 above, with the Lucide icon and colour token per category.
- **Copy tone:** warm, direct, Nigerian-inflected. ₦ not NGN. No emoji. Pidgin variants for nudges, opt-in. Safety copy asks a question and never says fraud, suspicious or scam.
- **Reference screens:** export your CRITICAL and HIGH screens from Figma as PNG. For 7.6 and 7.7 attach 3.5 and 3.6.
- **Component spec:** PRD Section 0.4. AI must not deviate.
- **Ad rules:** native card same footprint as a stat card; "Ad" microLabel top-left; never beside the hero card or an interactive element. No ads on 3.5, 3.6, 7.7, 7.8, the notice strip, or any data-entry sheet. AdMob only at launch.
- **Accessibility:** 44×44 targets; accessibilityLabel on every control; colour never the only signal; the Money component announces "naira".
- **Bank contact data:** from the backend manifest, never typed into UI code.

## 13. Quick Design Rules for AI Prompts

1. All monetary figures use tabular numerals. ₦ is 60% of the figure size with a 12px floor, baseline-aligned.
2. ₦ is ALWAYS set in Inter, even inside Lora text, through the Money component. Lora has no ₦ glyph and no arrow glyph.
3. Lora (600) only at 18px and above: heroAmount, screenTitle, sectionHeading, cardTitle. Inter for everything else.
4. Expense amounts use primaryText, not red. Red is for over-budget, errors and delete.
5. Progress bars: brandSecondary below 80%, brandPrimary 80–99%, destructive 100%+, always with a text percentage.
6. Amber (brandPrimary) is a fill only. Never amber text or a bare amber icon on a light surface. Text actions use brandPrimaryText; focus and active-tab use brandSecondaryText.
7. Primary button: brandPrimary fill, onBrandPrimary text, 48 tall, radius12. One per screen at most.
8. Hero card, widget and toggles use brandSecondary. No mascot on an amber fill.
9. Bottom sheet: radius16 top corners, drag handle 36×4 (not on the check sheet), scrim, sheetOpen 280ms.
10. Icons: Lucide outline, 2px stroke. 24 in tab bar, 20 in rows and buttons, 16 inline.
11. Category icons: 40×40 radius999 circle at 12% tint of the category colour.
12. No emoji anywhere: UI copy, notifications, code comments.
13. Ad label: microLabel (ALL CAPS, 0.5px letter-spacing) on adLabelBg.
14. Never hardcode hex values; use token names.
15. Safety surfaces: the warning icon is a brandPrimary circle with an onBrandPrimary glyph. The two answer buttons on the check sheet are identical in size and weight.
16. Phone numbers, emails and USSD codes for banks come from the directory, never from UI code.
17. No gradients for decoration; no purple-to-blue gradient, glow or blob backgrounds.

## 14. Mascot: Sparrow

A round, amber-orange chick with big round glasses and a cream belly, usually holding a small bank receipt. It carries the warm, sharp-friend voice. Every pose is a transparent cutout bundled in the app. Screens that carry a pose show it in their header band in this document.

### 14.1 Launch pose set (8)

| Pose | Where |
| --- | --- |
| peekWave | 1.1 Welcome, cropped by the right edge |
| music | 2.1 Value Promise |
| shy | 1.3 Consent, 1.5 Consent Update |
| sleepy | 2.8 Waiting; empty and caught-up states on 3.2, 4.1, 5.1, 6.1 |
| celebrate | 2.9 Connected Celebration |
| peekDesk | 3.1 Dashboard, on the hero card edge |
| front | 0.1 Splash, 7.5 About |
| cry | Error states that have a next-action button |
| Shelved | love and angry (not bundled). wave is held for the Phase 3 Insights tip card |

### 14.2 Usage rules (revised)

1. One mascot in view at a time. The Dashboard shows one: the hero peek.
2. Never express disappointment about the user's money, and never draw a conclusion about an alert. Over-budget hides the mascot or shows front.
3. Not inside data entry: 4.2, 3.4, 5.2, 5.5, 3.7 or any form area. No post-save reaction.
4. Not on 1.2 Age Statement (a legal gate that can end the flow).
5. Never near ads: not in, on or beside a native ad card or interstitial.
6. Not on safety screens: 3.5, 3.6, 7.7, 7.8.
7. Never on an amber fill. Use background, cardBackground, brandPrimaryTint, brandSecondaryTint or brandSecondary.
8. No speech bubbles, no first-person mascot copy.
9. Lists stay clean: only empty or caught-up states.

### 14.3 Sizes, motion, assets

| Context | Pose height | Placement |
| --- | --- | --- |
| Welcome 1.1 | 300–330 dp | Bottom-right, cropped by the right edge, on a brandSecondaryTint hill |
| Value Promise, Consent | 150 dp | Top-right of content, bottom edge tucked 24 dp behind the first card |
| Dashboard peek 3.1 | 110 dp (136 wide) | Right of the greeting, behind the hero card, lowest 8 dp hidden |
| Empty / caught-up state | 160 dp | Centred above the title |
| Error state | 140 dp | Centred above the title |

- Entrance: springGentle, scale 0.94 to 1 and translate Y 16 to 0, about 650 ms, once. Idle bob Y 0 to −6 dp, 3.6 s loop, only while focused. Reduce-motion: fadeIn150, no bob.
- Files: transparent WebP (PNG fallback) at 1x, 2x, 3x, named mascot_<pose>.webp, 60 KB max at 3x, no baked-in shadow, no light fringe on green.
- Decorative poses are hidden from screen readers; the title and body carry the meaning.

## 15. Token Names: v1.1 to v1.3

| Printed in v1.1 | Use now |
| --- | --- |
| accent (fills: hero card, widget) | brandSecondary |
| onAccent | onBrandSecondary |
| accent (primary actions) | brandPrimary |
| accentAmber | brandPrimary |
| onAmber | onBrandPrimary |
| accent (text, active tab, focus border) | brandSecondaryText |
| accent (text-only buttons, links) | brandPrimaryText |
| Toggles and segmented control | brandSecondary track / selected fill, onBrandSecondary text |

Document prepared by Perez for Sparrow PRD v3.0 · November 2026 · Confidential
