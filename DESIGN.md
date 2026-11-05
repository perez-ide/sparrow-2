# DESIGN.md — Sparrow Design System (Source of Truth)

**Version:** 1.0 · November 2026 · tracks PRD v3.0 and User Flow v1.3
**Status:** Active. This file is created in Phase 1 from PRD §0.1–0.10 and wins over the PRD if the two ever differ, until the PRD is updated.
**Audience:** AI code-generation tools and human developers. Read this file before building any screen. Use only the tokens defined here. Invent no colours, fonts, radii, shadows, durations or component patterns.

**Visual direction in one line:** Plopp's layout rhythm (cream surfaces, hero card with a peeking mascot, pill tab bar) + the amber/cream onboarding fields and Lora serif headlines from the approved Onboarding SVGs + forest-green trust surfaces for money moments. Data-rich, warm, flat.

---

## 1. Colour Tokens

Amber is the primary brand colour and carries action. Forest green is the secondary brand colour and carries surfaces, trust and selection. Cream and white carry everything else. Target surface share on a typical screen: about 60% cream and white, 30% forest green, 10% amber (verify on built screens). Light mode ships at launch; dark values are defined now and every component is built theme-aware. Dark mode ships in Phase 3.

### 1.1 Core tokens

| Token | Light | Dark | Usage |
|---|---|---|---|
| `brandPrimary` | `#F5A623` | `#FFB84D` | Primary button fill, "Needs category" chip, check-sheet icon circle, progress fill at 80–99%, hero progress fill, selected-bank check badge. Fill only — never text or bare icons on a light surface |
| `onBrandPrimary` | `#1A1200` | `#1A1200` | Text and icons placed on `brandPrimary` |
| `brandPrimaryText` | `#7A4A00` | `#FFB84D` | Text-only buttons and inline links on light surfaces. Amber itself is never used as text on a light surface (2.03:1 fails) |
| `brandPrimaryTint` | `#FDF0D5` | `#2B2210` | Active-tab indicator, soft highlights, info rows |
| `brandSecondary` | `#1F5D3A` | `#2A7048` | Hero card, widget background, toggle track, segmented-control selected fill, Welcome hill (via tint) |
| `onBrandSecondary` | `#FFFFFF` | `#FFFFFF` | Text and icons on `brandSecondary` |
| `brandSecondaryText` | `#1F5D3A` | `#5FB488` | Green text/icons on surfaces: active tab, focus border, "Recurring" chip text (7.8:1 on white) |
| `brandSecondaryTint` | `#E4EEE7` | `#1B2A22` | Welcome hill, "Recurring" chip fill, mascot backing |
| `primaryText` | `#17201A` | `#F2F5F3` | Body text, headings, expense amounts |
| `secondaryText` | `#5A645D` | `#A5B3AA` | Captions, sub-labels, timestamps |
| `background` | `#F7F6F0` | `#0F1713` | Screen background |
| `cardBackground` | `#FFFFFF` | `#17211B` | Cards, tab bar, bottom sheets |
| `positive` | `#2E7D4F` | `#6FCF97` | Income amounts, positive remaining balance |
| `destructive` | `#B3261E` | `#FF8A80` | Delete, error, over-budget only |
| `onDestructive` | `#FFFFFF` | `#1A0A09` | Text on `destructive` fills |
| `separator` | `#E6E4DA` | `#26322B` | Dividers, card borders |
| `borderStrong` | `#7F877F` | `#6F7A72` | Input borders, checkbox outlines (≥3:1) |
| `scrim` | `rgba(0,0,0,0.4)` | `rgba(0,0,0,0.6)` | Behind sheets and modals |
| `adLabelBg` | `#E6E4DA` | `#26322B` | Background of the mandatory "Ad" label |
| `warning` | alias of `brandPrimary` | alias | Needs-attention states. Own name so the two amber meanings can split later without touching screens |

### 1.2 Category colours (icon on a 40×40 circle filled at 12% of the same colour)

| Token | Light | Dark | Used by |
|---|---|---|---|
| `catGreen` | `#2E7D4F` | `#6FCF97` | Food & Groceries, Health & Pharmacy, Savings Transfer, all income categories |
| `catOchre` | `#9A6400` | `#FFB84D` | Eating Out & Snacks, Shopping, Ajo / Thrift |
| `catTeal` | `#1F7A7A` | `#5CCBCB` | Transport, Airtime & Data, Generator & Fuel |
| `catSlate` | `#4B5E6B` | `#9FB4C2` | Electricity, DSTV / GOtv, Internet, Bank Charges, Foreign Subscriptions, Cash Withdrawal, Other |
| `catClay` | `#A5532E` | `#F09A74` | Rent, School Fees, Family Support, Church / Mosque |

**Mapping from v1's 12-accent palette:** v1 stored 12 named accent colours. v2 consolidates these into the 5 canonical tokens above. During the v1→v2 rebuild (Option A), each v1 list's accent colour is assigned the nearest canonical token:
- `accent1` → `catGreen` (income-adjacent)
- `accent2` → `catOchre`
- `accent3` → `catTeal`
- `accent4` → `catSlate`
- `accent5` → `catClay`
- `accent6` → `catGreen` (reused for variety)
- `accent7` → `catOchre`
- `accent8` → `catTeal`
- `accent9` → `catSlate`
- `accent10` → `catClay`
- `accent11` → `catGreen`
- `accent12` → `catOchre`

New lists built on v2 use only the 5 tokens. Additional colours may be added in Phase 4.

### 1.3 Colour rules

1. Amber on `cardBackground` is 2.03:1 and on `background` 1.87:1, so amber is a fill colour only. An amber icon sits on an amber circle with an `onBrandPrimary` glyph, never bare on a light surface.
2. Amber carries two meanings: "do this next" (primary button) and "needs your attention" (chips, check sheet, 80–99% progress). This is a recorded choice: the next action and the thing needing attention are the same moment in this product. Every amber state also carries a word or icon, so colour is never the only signal.
3. Expense amounts use `primaryText`, not red. `destructive` is reserved for over-budget, errors and delete.
4. Neutrals are tinted toward the green hue (cream `background`, green-grey `secondaryText`/`separator`). No pure grey.
5. No gradients for decoration. No purple-to-blue gradient, gradient border, glow or blob background. The skeleton shimmer is a functional loading effect, not decoration.
6. Hero card, widget and toggles use `brandSecondary`. The mascot body is amber-orange and disappears on `brandPrimary`, so no mascot sits on an amber fill.
7. Focus borders use `brandSecondaryText` (7.8:1 on white), never `brandPrimary`.
8. Expense amounts use `primaryText`; income amounts pair `amount` with `positive`.

---

## 2. Typography

**Primary: Lora 600** — a contemporary serif with calligraphic roots. Carries the headline moments: the "money left" figure, screen titles, section headings, card titles. Used at 18px and above only. Reason: a serif figure reads as a sharp friend telling you a number, where a grotesque sans reads as a bank statement.

**Secondary: Inter 400/500/600** — neutral, tall x-height sans. Carries everything scanned or small: body, captions, buttons, inputs, transaction rows, amounts in lists, and the naira sign.

| Check | Lora | Inter |
|---|---|---|
| Naira sign ₦ (U+20A6) | **Missing** | Present |
| Tabular figures (`tnum`) | Present, but proportionals by default — switch on | Present, switch on |
| Arrow → (U+2192) | Missing | Present |

Consequences (mandatory):
- **The ₦ symbol is always set in Inter**, including inside Lora headlines, through the single `Money` component. Arrows and other symbols are never set in Lora.
- Every figure that aligns or animates uses `fontVariant: ['tabular-nums']`, including `heroAmount` in Lora.
- Bank narrations and any user/bank text render in Inter (broader glyph coverage at small sizes).

Bundled files (no network loading): `Lora_600SemiBold`, `Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`. Subset each to Basic Latin, Latin-1, general punctuation and U+20A6 before bundling. Font payload budget: 400 KB total.

Scale ratio 1.2 from a 15px body, whole pixels; `heroAmount` is a deliberate step above the ratio.

| Token | Family | Size / line | Weight | Colour | Usage |
|---|---|---|---|---|---|
| `heroAmount` | Lora | 36 / 44 | 600 | `onBrandSecondary` on hero, `primaryText` elsewhere | "Money left to spend" only |
| `screenTitle` | Lora | 26 / 32 | 600 | `primaryText` | Tab screen titles; amount on the check sheet |
| `sectionHeading` | Lora | 22 / 28 | 600 | `primaryText` | Section titles, stat-card values |
| `cardTitle` | Lora | 18 / 24 | 600 | `primaryText` | Card titles, insight headlines, list-card names |
| `amount` | Inter | 15 / 20 | 600 | `primaryText` / `positive` | Transaction row amounts |
| `body` | Inter | 15 / 22 | 400 | `primaryText` | General copy, narrations |
| `button` | Inter | 15 / 20 | 600 | by button | Button labels |
| `caption` | Inter | 13 / 18 | 400 | `secondaryText` | Sub-labels, timestamps, account names |
| `microLabel` | Inter | 11 / 14 | 500 | `secondaryText` | Badges, "Ad" label. ALL CAPS, letter-spacing 0.5 |

Type rules:
- ₦ renders at 60% of the figure's size, baseline-aligned, same colour, with a **12px floor**. At 15px the symbol is therefore 12px (80%). (9px was unreadable on low-density Android screens.)
- ALL CAPS only for `microLabel` and footer labels. No letter-spacing on Lora.
- Money formats via `toLocaleString('en-NG')`: thousands separators, 2 decimals on transaction rows, 0 decimals on `heroAmount` and budget summaries.
- Text scales with the system setting: `heroAmount` capped at 1.3×, everything else 1.5×. Layout must hold at 130%.
- Android widgets and system notifications cannot rely on bundled fonts; the widget figure uses the system sans (assumed Roboto) — verify ₦ renders on a Tecno, Infinix or Itel device before release.

---

## 3. Spacing, Layout & Elevation

| Item | Value |
|---|---|
| Spacing scale (8-point, with 4 for tight pairs) | 4, 8, 12, 16, 20, 24, 32 |
| Screen horizontal padding | 16 |
| Card internal padding | 16 (hero card 20) |
| Gap between cards | 12 |
| Gap between sections | 24 |
| `radius8` | Inputs, chips, segmented control, small buttons |
| `radius12` | Cards, row groups, buttons |
| `radius16` | Hero card, bottom-sheet top corners |
| `radius999` | Pills, progress bars, checkboxes, icon circles |
| Minimum touch target | 44×44 (48×48 on primary actions) |

One radius scale; not every element is maximally rounded. Rows are square, cards are `radius12`, only the hero and sheets use `radius16`. Respect safe-area insets on all edges. Layout target is 360–412dp phones; nothing relies on width above 428dp. Density is "organised density": data-rich cards, 24 between sections.

**Elevation:** flat-first. Depth comes from background contrast and 1px `separator` borders. Shadows only on the bottom sheet and a lifted draggable row (`0 8px 24px rgba(0,0,0,0.12)`). Sheets and modals use `scrim`. No glassmorphism, no frosted panels. (Continuous/squircle corners are an iOS nicety — deferred to Phase 4, matching the PRD's platform plan.)

---

## 4. Motion & Interaction

### 4.1 Motion tokens

| Token | Config | Duration | Usage |
|---|---|---|---|
| `springSnappy` | mass 1, stiffness 300, damping 28 | physics | Sheet content, list insertion, chip tap, tab-bar icon pulse |
| `springGentle` | mass 1, stiffness 120, damping 20 | physics (~650 ms settle) | Hero counter, progress fill, mascot entrance |
| `easeOut200` | `cubic-bezier(0, 0, 0.2, 1)` | 200 ms | State changes: chip appear, toggles, badges, every standard state transition |
| `easeInOut320` | `cubic-bezier(0.4, 0, 0.2, 1)` | 320 ms | Tab transitions, sheet dismiss |
| `sheetOpen` | `cubic-bezier(0.32, 0.72, 0, 1)` | 280 ms | Bottom sheet open |
| `sheetClose` | ease-in | 220 ms | Bottom sheet close |
| `fadeIn150` | opacity 0→1, ease-out | 150 ms | Skeleton-to-content; every reduce-motion replacement |
| `celebrate` | `springGentle` + one confetti burst | up to 1200 ms | Connected Celebration (2.9) only |

`easingStandard` is `easeOut200` (~0.2 s, the "snappy state" speed). Reduce-motion replaces every spring or slide with `fadeIn150` — never removes the transition — and stops the mascot bob and ambient motion.

### 4.2 Interaction rules

- **Number roll (numericText):** `heroAmount` counts old → new over ~400 ms with `springGentle`; it never jumps. Stat cards, budget totals and list-card totals do the same. (Dashboard, Budgets, Lists, widget on refresh.)
- **Progress:** fill animates 0 → target on mount and old → new on update; colour cross-fades at the 80% and 100% thresholds instead of cutting.
- **Feed insertion:** new transaction slides in from the top with a fade; several stagger by 40 ms.
- **Skeletons, not spinners,** on Dashboard, Transactions, Budgets and Insights, matching the final layout; 1.2 s linear shimmer.
- **Optimistic updates** for categorising, marking transfer, dismissing an insight, ticking a list item, and answering "Yes, that was me" — with rollback plus an error banner if the server rejects.
- **Undo instead of confirm** where reversal is possible: manual-entry delete, list/item deletions, "Yes, that was me", dismissing an insight. Account deletion and address regeneration keep a confirmation dialog.
- **Interruptible:** a new tap cancels a running animation.
- **Tab bar:** active icon scales 1.0 → 1.08 → 1.0 with `springSnappy`.
- **Hit slop** on 20px icons so targets reach 44×44; one-time-code autofill on the email-OTP input.
- **Idempotency keys** on every state-changing request so a retried tap cannot repeat an action.
- Onboarding fields may use a one-time mascot entrance + hill settle (screen 1 of the approved SVG language); everything else follows the tokens above.
- **Not used:** ambient or live backgrounds, shader backgrounds, entrance animation on every section, hover motion. iOS-only items (continuous corners, swipe-dismiss rubber-banding) wait for Phase 4. The predictive-back gesture is supported on Android.

All animation uses `react-native-reanimated` v3. No `Animated` from React Native core. No raw animation values in screens — tokens only.

---

## 5. Iconography

Lucide (`lucide-react-native`), outline, 2px stroke. Sizes: 24 in the tab bar, 20 in rows and buttons, 16 inline. No emoji as icons or hierarchy markers. Category icons sit in a 40×40 `radius999` circle at 12% of the category colour. Confirm icon names against the installed `lucide-react-native` version at build time.

| Category | Kind | Lucide icon | Colour |
|---|---|---|---|
| Food & Groceries | Expense | `ShoppingBasket` | `catGreen` |
| Eating Out & Snacks | Expense | `Utensils` | `catOchre` |
| Transport | Expense | `Bus` | `catTeal` |
| Airtime & Data | Expense | `Smartphone` | `catTeal` |
| Generator & Fuel | Expense | `Fuel` | `catTeal` |
| Electricity | Expense | `Zap` | `catSlate` |
| Rent | Expense | `House` | `catClay` |
| School Fees | Expense | `GraduationCap` | `catClay` |
| DSTV / GOtv | Expense | `Tv` | `catSlate` |
| Internet | Expense | `Wifi` | `catSlate` |
| Health & Pharmacy | Expense | `HeartPulse` | `catGreen` |
| Church / Mosque | Expense | `HandHeart` | `catClay` |
| Family Support | Expense | `Users` | `catClay` |
| Ajo / Thrift | Expense | `Coins` | `catOchre` |
| Savings Transfer | Expense | `PiggyBank` | `catGreen` |
| Shopping | Expense | `ShoppingBag` | `catOchre` |
| Bank Charges | Expense | `Landmark` | `catSlate` |
| Foreign Subscriptions | Expense | `Globe` | `catSlate` |
| Cash Withdrawal | Expense | `Banknote` | `catSlate` |
| Other | Expense | `Ellipsis` | `catSlate` |
| Salary | Income | `Briefcase` | `catGreen` |
| Business / Freelance | Income | `Laptop` | `catGreen` |
| Ajo Payout | Income | `Coins` | `catGreen` |
| Gift / Send-forth | Income | `Gift` | `catGreen` |
| Refund | Income | `Undo2` | `catGreen` |
| Investment Returns | Income | `TrendingUp` | `catGreen` |
| Other Income | Income | `Plus` | `catGreen` |

---

## 6. Core Components

### 6.1 From the PRD (§0.4)

| Component | Spec | Used when |
|---|---|---|
| Bottom tab bar | 5 tabs: Home, Transactions, Budgets, Insights, Settings. Height 56 + bottom inset. `cardBackground`, 1px `separator` top border. Active: icon + label `brandSecondaryText` on a 32×24 `radius999` `brandPrimaryTint` indicator. Inactive: `secondaryText`. Label 11px | Always |
| Hero card | `radius16`, `brandSecondary`, text `onBrandSecondary`, padding 20. `heroAmount`, days-left caption, daily-pace caption, progress bar (fill `brandPrimary`, track `onBrandSecondary` at 16%). Over budget: fill `destructive`, text `onDestructive`, mascot hidden | Dashboard only |
| Stat card | `radius12`, `cardBackground`, 1px `separator`. Label `caption`, value `sectionHeading` (number-rolls) | Income/Expenses pair on Dashboard |
| Transaction row | 64 min tall. Left: 40×40 category circle. Centre: narration (`body`, 1 line, ellipsis) over `caption` (account · time). Right: `amount`. Separator inset 68. No card around rows | Feed and lists |
| Progress bar | Height 8, `radius999`, track `separator`. Fill `brandSecondary` below 80%, `brandPrimary` at 80–99%, `destructive` at 100%+. Always beside a text percentage | Budgets, lists |
| Buttons | Primary: `brandPrimary` fill, `onBrandPrimary` text, 48 tall, `radius12` — one per screen at most. Secondary: 1px `borderStrong`, `primaryText`. Destructive: `destructive` text, no fill. Text-only: `brandPrimaryText`. Pressed: fill 12% darker (`#DB9015` light; text contrast stays 7:1). Disabled: 40% opacity | Everywhere |
| Input field | 48 tall, `radius8`, 1px `borderStrong`, 2px `brandSecondaryText` on focus, label above in `caption`. Amount inputs use the numeric keypad | Forms |
| Bottom sheet | `cardBackground`, `radius16` top corners, drag handle 36×4, `scrim`. Opens `sheetOpen`, closes `sheetClose` | Category picker, detail, manual entry, edit budget, classification, primer |
| Check sheet | Bottom-sheet variant. No drag handle, no close icon, no swipe or scrim dismiss. Icon: 40×40 `radius999` `brandPrimary` circle with 20 `TriangleAlert` in `onBrandPrimary`. Amount in `screenTitle`, tabular. Two secondary buttons identical in size and weight, then a text-only button | "Something look wrong?" only |
| Notice strip | Info-banner variant: `radius12`, 1px `separator`, 20 `TriangleAlert`, one `body` line, text-only "Review". One at a time, no fill | Pending check or capture-health notice |
| Info / error banner | `radius12`. Error: 1px `destructive` + icon. Info: 1px `separator`. Dismissible except setup-blocking errors | Offline, errors, hints |
| Empty state | Centred mascot pose (160dp), `sectionHeading` title, `body` explanation, one primary button | Lists with no data |
| Badges / chips | `radius999`, 24 tall, `microLabel` ("Needs category": `brandPrimary` + `onBrandPrimary`. "Unverified": `separator` + `primaryText`. "Recurring": `brandSecondaryTint` + `brandSecondaryText`. "Unconfirmed recipient"/"Disputed": `separator` + `primaryText` + 16 `CircleHelp`/`Flag`). None uses `destructive` | Only where a real status exists |
| Native ad card | Same footprint as a stat card. Mandatory "Ad" label (`microLabel` on `adLabelBg`) top-left. Never the height or icon style of a transaction row | Feed, Insights, Budgets |
| Undo snackbar | 5 seconds, bottom, `primaryText` fill with `background` text, text-only "Undo" in `brandPrimary` (dark surface, so amber is legible) | Reversible actions |
| Toggle / segmented control | Toggle on: `brandSecondary` track, white thumb. Segmented selected: `brandSecondary` fill + `onBrandSecondary` text, `radius8` | Settings |
| Money | Single component. Renders ₦ in Inter at 60% of figure size (12px floor), digits in the surrounding family with tabular figures, formats `en-NG`, number-rolls on value change | Every monetary figure |

### 6.2 Sparrow additions (v1 features rebuilt in the v2 system)

These components re-home the v1 feature set (Option A: Lists live inside the Budgets tab) using only the tokens above. No new colours, radii or durations are introduced.

| Component | Spec | Used when |
|---|---|---|
| List card | `radius12`, `cardBackground`, 1px `separator`. Left: 8×36 vertical accent bar in the list's accent colour (accent set = category colour tokens, replacing v1's 12-colour palette). Centre: list name `cardTitle` (Lora), `caption` meta (period · n items · next due date, amber dot when within 3 days). Right: spent/budget Money (`amount`-scale) + 8px progress bar. Number-roll on totals | Budgets tab list section, Home recent |
| Item row | 56 min. Left: 24×24 `radius8` checkbox — unchecked 2px `borderStrong`; checked `brandSecondary` fill with 16 white `Check`; press animates with `springSnappy`. Centre: name `body` (strikethrough `secondaryText` when checked), `caption` qty × unit price when present. Right: line total `amount`-scale. Inline price validation error shows as 1px `destructive` border + 11px error caption | List detail |
| Sub-list row | Indent 24, 20 `ChevronDown/Up`, name `button`-weight, roll-up total `amount`-scale, 12% `catSlate` tint chip with child count. Expands with `easeOut200`; nested only to 2 levels | List detail |
| Calendar month grid | 7 columns, day cells 40×40. Spend-dots row under a day (max 3 dots + "+n"): dot 6px, category-colour filled. Selected day: `radius999` `brandPrimaryTint` backing. Month header with `ChevronLeft/Right` 20 + `screenTitle`-scaled month text. Day with budget event shows 1px `borderStrong` outline | Calendar screen; period pickers |
| Period chip bar | Horizontal row of `radius999` chips (Weekly / Fortnightly / Monthly / Custom): selected `brandSecondary` + `onBrandSecondary`; unselected 1px `separator` + `secondaryText`. Ending-soon chips add a 6px amber dot | Home, List detail header, Calendar |
| Split calculator sheet | Bottom sheet. Preamble: list total `screenTitle`-scaled Money (number-roll). N-stepper (2–10): `radius8` segmented control. Mode toggle: All items / Checked only (`brandSecondary` track). Result rows: per-person amount `sectionHeading`, rounding remainder shown as a `caption` line ("₦12 remainder to the host"). Primary button "Copy split summary" → clipboard + undo snackbar confirmation | Split sheet |
| Export sheet | Bottom sheet. Scope picker (one list / multiple lists) as checklist rows with `radius8` checkboxes; preview of CSV row count in `caption`; primary "Export as CSV" triggers native share; 20 `FileDown`/`Share2` icons | Export |
| Search bar | 48 tall, `radius8` (dropout to `radius12` when focused), 1px `borderStrong` → 2px `brandSecondaryText` on focus, 20 `Search` + `caption` "Search lists, items, transactions", 20 `X` clear when non-empty. Debounced 200 ms, results swap with `fadeIn150` | Home, List detail, Transactions |
| History row | 56 min. Left: 40×40 `radius999` circle 12% `catSlate` with 20 period-specific icon. Centre: period label `body` + range `caption`. Right: period total Money (`amount`-scale). Tap opens archived period detail | Lists history |
| Archived banner strip | Full-width 1px `separator` strip inside List detail: "This list ended {date} · Archived" `caption` + text-only "Restore". No destructive action | Archived list detail |

### 6.3 Screen-treatment map (inspo-derived, expressed in tokens)

| Surface | Treatment | Reference |
|---|---|---|
| Splash / Welcome | Solid `brandPrimaryTint` field (the approved Onboarding-1.svg uses `#E8BD83` as a warm hero-field colour; the token `brandPrimaryTint` `#FDF0D5` captures the amber family, and the hill arc uses `brandSecondaryTint`) with wordmark "sparrow." in Lora 600 lowercase with amber period; mascot cropped by the bottom/right edge | Onboarding-1.svg |
| Legal/onboarding gates | Cream field, centred mascot, big Lora serif headline low on the screen | Onboarding-2.svg |
| Dashboard | Plopp rhythm: cream background, hero card with mascot peeking over its top edge (8dp hidden), stat pair, notice strip, plain transaction rows | Plopp shot (PRD-named) |
| Budgets tab | Overview card, then category budget rows with % chips, then the Lists section | Budget Space rows + v1 list cards |
| List detail | Fireart-style clean rows; progress bar on footer; search field on top | Fireart rows |
| Insights | Stat tiles + Spending Trend summary + Budget-vs-Actual rows; native ad after the second card | Fireart insights |
| Calendar | Devignedge month grid with spend-date dots | Devignedge calendar |
| Budget Setup sheet | finpal-style conversational setup rows ("Not yet set →") | finpal onboarding |

---

## 7. Mascot: Sparrow

A round amber-orange chick with big round glasses and a cream belly, usually holding a small bank receipt. It makes a numbers-heavy product approachable and shares the app's name. Every pose is a transparent cutout bundled in the app, named `mascot_<pose>.webp` (PNG fallback) at 1×/2×/3×, **60 KB maximum at 3×**, no baked-in ground shadow, no light fringe on `brandSecondary`/`brandSecondaryTint` (prototype cutouts from white-background renders show a faint edge and are not shipped).

### 7.1 Launch pose set (8)

| Pose | Where it appears |
|---|---|
| `peekWave` | 1.1 Welcome, cropped by the right screen edge on a `brandSecondaryTint` hill |
| `music` | 2.1 Value Promise |
| `shy` | 1.3 Consent, 1.5 Consent Update |
| `sleepy` | 2.8 Waiting; empty and caught-up states on 3.2, 4.1, 5.1, 6.1 |
| `celebrate` | 2.9 Connected Celebration |
| `peekDesk` | 3.1 Dashboard, sitting on the hero card edge |
| `front` | 0.1 Splash, 7.5 About |
| `cry` | Error states that have a next-action button |

**Asset pipeline:** The 8 launch poses are cut from the `Eight Expressive Chick Sticker Sheet.png` (the authoritative source showing all poses on a consistent 3× grid) or generated from the `Chick Character Turnaround Sheet.png` so glasses, crest, belly colour and receipt stay identical. 

**Discard / prototype quality:** `chick_transparent.png` is a prototype cutout on a white background and shows a faint light-fringe edge on `brandSecondary`/`brandSecondaryTint` — the PRD §7.0 explicitly says such cutouts "are not shipped." Do not use this file for bundled assets. `Sly Chick Hatching in Glasses.png` is an extra pose with a glossier/smoother render style; it is not part of the launch pose set (it may be used for pre-release marketing only, not in-app). The individual pose PNGs/JPG files (`Cheerful Chick with Glasses.png`, `Thoughtful Chick with Round Glasses.png`, `Curious Chick with Glasses and Receipt.png`) are reference illustrations; poses for bundling must be cut from the sticker sheet or turnaround sheet to maintain consistent stroke weight, glass tint and cream belly shade.

`love` and `angry` are shelved (art sheet only, not bundled). `wave` is held for the optional Phase 3 Insights tip card. New poses are generated from the existing character sheet so glasses, crest, belly colour and receipt stay identical; the egg-hatching art is an option for pre-release marketing only.

### 7.2 Usage rules

1. One mascot in view at a time. The Dashboard shows one: the hero peek.
2. Never express disappointment about the user's money, and never draw a conclusion about an alert. No `cry`/`angry` for over-budget, overspending, low balance, Unverified alerts or check prompts. Over-budget hides the mascot or shows `front`.
3. Not inside data entry (manual entry, category picker, edit budget, budget setup, classification, forms). No post-save reaction pose.
4. Not on the Age Statement (a legal gate that can end the flow).
5. Never near ads: not in, on or beside a native ad card or interstitial, and never in ad creative.
6. Not on safety screens (check sheet, report, contact-my-bank, help & support). Those stay calm and neutral.
7. Never on an amber fill. Allowed backings: `background`, `cardBackground`, `brandPrimaryTint`, `brandSecondaryTint`, `brandSecondary`.
8. No speech bubbles, no first-person mascot copy. The mascot reacts; the screen copy speaks for the app.
9. Lists stay clean: Transactions, Budgets and Insights show the mascot only in empty or caught-up states.

### 7.3 Sizes, placement, motion

| Context | Pose height | Placement |
|---|---|---|
| Welcome (1.1) | 300–330dp | Bottom-right, cropped by the right edge, on a `brandSecondaryTint` hill |
| Value Promise, Consent (2.1, 1.3) | 150dp | Top-right of content, bottom edge tucked 24dp behind the first card |
| Dashboard peek (3.1) | 110dp (136 wide) | Right of the greeting, behind the hero card, lowest 8dp hidden |
| Empty / caught-up state | 160dp | Centred above the title |
| Error state | 140dp | Centred above the title |

Motion: entrance `springGentle` (scale 0.94 → 1, translate Y 16 → 0, once on screen active). One idle bob (Y 0 → −6dp, 3.6 s loop) only while the screen is focused, cancelled on blur. Reduce-motion: `fadeIn150`, no bob. Decorative poses are hidden from screen readers; where a pose accompanies a state, the title and body carry the whole meaning.

Sparrow lists component mapping (Option A): list cards never carry a mascot; the Budgets tab may show `sleepy` only in its empty/caught-up state, `peekDesk` on the Home hero only.

---

## 8. Accessibility & Platform

- Every interactive element: 44×44 minimum target (48×48 primary), `accessibilityLabel`, and colour never the sole carrier of meaning.
- Text-on-colour contrast is verified with a tool: amber pairings, `borderStrong` (≥3:1), `brandSecondaryText` on white (7.8:1). Measured values live in PRD §13.
- `heroAmount` capped at 1.3× system font scale, everything else 1.5×; layouts hold at 130%.
- Money component announces "₦aira" semantics ("twelve thousand five hundred naira") not symbol-first strings.
- Screen-reader ordering: title → body → action; mascot decorative roles skipped.
- Fonts and mascot poses are bundled assets; nothing loads at runtime. Font payload ≤400 KB; mascot ≤60 KB per pose at 3×.
- Bank phone numbers, emails and USSD codes come only from the directory payload, never UI code.
- Ad units always labelled "Ad", never styled like a transaction row.
- Predictive-back supported; one-time-code autofill on OTP inputs; idempotency keys on all state-changing calls.

---

## 9. Implementation Rules (binding)

1. Read `DESIGN.md` before building any screen. Tokens only — no raw spacing, colour, size, radius or duration values. Never hardcode hex.
2. All money is stored as integer kobo and formatted only at render. Never floating point.
3. All monetary figures use tabular figures; ₦ always renders in Inter through the `Money` component.
4. No default indigo/violet accent, purple-to-blue gradient, gradient border, glow or blob background.
5. Copy is specific to Sparrow: no generic verbs (Empower, Unlock, Transform, Seamless), no placeholder names, no round-number placeholder statistics, no AI-writing tells ("it's not X, it's Y", rule-of-three lists, delve/pivotal/crucial/tapestry, excess em dashes).
6. No emoji anywhere: UI copy, notifications, code comments.
7. All animation via `react-native-reanimated` v3; durations/easing only from §4.1.
8. Dark-mode tokens defined now; every component theme-aware; dark ships Phase 3.
9. Expo development build with config plugins (Expo Go is not enough for widget, push, etc.). Expo SDK: current stable at build start.
10. Version note: identical component names to v1 codebase (ListCard, ItemRow, SplitCalculatorSheet, ExportSheet, ProgressBar, Toast…) must be re-implemented against these tokens — v1 styles are not copied over.

---

## 10. Asset Manifest (bundled)

| Asset | Spec |
|---|---|
| Fonts | `Lora_600SemiBold`, `Inter_400/500/600` (variable files subset at build), ≤400 KB total, include U+20A6 |
| Mascot poses ×8 | `mascot_peekwave|music|shy|sleepy|celebrate|peekdesk|front|cry.webp` (+.png fallbacks), 1×/2×/3×, ≤60 KB at 3×, true transparency, no fringe on green, no baked shadow. `peekWave`/`peekDesk` derived from the character turnaround sheet |
| App icon | Chick on `brandSecondary` field (Sly-chick render re-cut to PNG maskable icon; verify at all adaptive-icon radii) |
| Native splash | Token background (`background`), "sparrow." wordmark in Lora, `front` pose, under 1 s, no spinner |
| Wordmark | "sparrow." Lora 600 lowercase; period in `brandPrimary` |
| Bank logos | 2× border treatment per flow doc; usage rights confirmed before store release; else generic `Landmark` tile on 12% `catSlate` |
| Widget (Phase 2) | `brandSecondary` background, system sans figure — confirm ₦ renders on Tecno/Infinix/Itel before launch |

---

## 11. Open Items (carry from PRD)

| # | Item | When resolved |
|---|---|---|
| 1 | Surface-share check (60/30/10) on built screens | After first Dashboard build |
| 2 | ₦ in widget + Lora/Inter subset sizes | Beta build |
| 3 | lucide icon-name drift check vs installed version | Every build |
| 4 | Bank logo usage rights | Before store release |
| 5 | Amber surface share vs "warning" alias split | Post-beta |
| 6 | Hero counter implementation (Reanimated-based, no Lottie/Rive) | Prototype then confirm post-beta |
