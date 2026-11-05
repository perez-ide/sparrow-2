# Product Requirements Document
## Sparrow — Automatic Income & Expense Tracker (Nigeria-first Mobile App)

**Version:** `2.0
**Date:** November 2026
**Status:** Final Draft
**Platform:** Android first (Play Store). iOS in Phase 4. Cross-platform React Native codebase from day one.
**Framework:** React Native with Expo (development build with config plugins; Expo Go is not enough for widget, push, ads or bundled fonts). Expo SDK version: TBD, assumed current stable at build start.
**Author:** Perez
**Supersedes:** PRD v2.2 (October 2026). Companion document: User Flow & Screen Design, to be reissued as v2 from Section 8 of this PRD.

---

## 0. Design System

All other sections cite this section. No value outside these tables is allowed in implementation: every colour, typeface, size, radius, spacing and motion value comes from a token. `DESIGN.md` in the repo root is the source of truth for the builder; it is created in Phase 1 from Sections 0.1 to 0.10 and wins over this PRD if the two ever differ until the PRD is updated.

Light mode ships at launch. Dark values are defined now, every component is built theme-aware, and dark mode ships in Phase 3.

### 0.1 Colour Tokens

Amber is the primary brand colour and carries action. Forest green is the secondary brand colour and carries surfaces, trust and selection. Cream and white carry everything else. Target surface share on a typical screen: about 60% cream and white, 30% forest green, 10% amber (TBD, assumed; check on built screens).

| Token | Light | Dark | Usage |
|---|---|---|---|
| `brandPrimary` | `#F5A623` | `#FFB84D` | Primary button fill, "Needs category" chip, check-sheet icon circle, progress fill at 80–99%, hero progress fill, selected-bank check badge. Fill only (see rule below) |
| `onBrandPrimary` | `#1A1200` | `#1A1200` | Text and icons placed on `brandPrimary` |
| `brandPrimaryText` | `#7A4A00` | `#FFB84D` | Text-only buttons and inline links on light surfaces. Amber itself is never used as text on a light surface |
| `brandPrimaryTint` | `#FDF0D5` | `#2B2210` | Active-tab indicator, soft highlights, info rows |
| `brandSecondary` | `#1F5D3A` | `#2A7048` | Hero card, widget background, toggle track, segmented-control selected fill, Welcome hill (via tint) |
| `onBrandSecondary` | `#FFFFFF` | `#FFFFFF` | Text and icons placed on `brandSecondary` |
| `brandSecondaryText` | `#1F5D3A` | `#5FB488` | Green text and icons on surfaces: active tab, focus border, "Recurring" chip text |
| `brandSecondaryTint` | `#E4EEE7` | `#1B2A22` | Welcome hill, "Recurring" chip fill, mascot backing |
| `primaryText` | `#17201A` | `#F2F5F3` | Body text, headings, expense amounts |
| `secondaryText` | `#5A645D` | `#A5B3AA` | Captions, sub-labels, timestamps |
| `background` | `#F7F6F0` | `#0F1713` | Screen background |
| `cardBackground` | `#FFFFFF` | `#17211B` | Cards, tab bar, bottom sheets |
| `positive` | `#2E7D4F` | `#6FCF97` | Income amounts, positive remaining balance |
| `destructive` | `#B3261E` | `#FF8A80` | Delete, error, over-budget |
| `onDestructive` | `#FFFFFF` | `#1A0A09` | Text on `destructive` fills |
| `separator` | `#E6E4DA` | `#26322B` | Dividers, card borders |
| `borderStrong` | `#7F877F` | `#6F7A72` | Input borders and checkbox outlines (must reach 3:1) |
| `scrim` | `rgba(0,0,0,0.4)` | `rgba(0,0,0,0.6)` | Behind sheets and modals |
| `adLabelBg` | `#E6E4DA` | `#26322B` | Background of the mandatory "Ad" label |
| `warning` | alias of `brandPrimary` | alias of `brandPrimary` | Needs-attention states. Kept as its own name so it can be split from the brand colour later without touching screens |

Category colours (icon on a 40×40 circle filled at 12% of the same colour):

| Token | Light | Dark | Used by |
|---|---|---|---|
| `catGreen` | `#2E7D4F` | `#6FCF97` | Food & Groceries, Health & Pharmacy, Savings Transfer, all income categories |
| `catOchre` | `#9A6400` | `#FFB84D` | Eating Out & Snacks, Shopping, Ajo / Thrift |
| `catTeal` | `#1F7A7A` | `#5CCBCB` | Transport, Airtime & Data, Generator & Fuel |
| `catSlate` | `#4B5E6B` | `#9FB4C2` | Electricity, DSTV / GOtv, Internet, Bank Charges, Foreign Subscriptions, Cash Withdrawal, Other |
| `catClay` | `#A5532E` | `#F09A74` | Rent, School Fees, Family Support, Church / Mosque |

Rules:
1. Amber on `cardBackground` is 2.03:1 and on `background` 1.87:1. Amber is therefore a fill colour only. An amber icon sits on an amber circle with an `onBrandPrimary` glyph, never bare on a light surface.
2. Amber carries two meanings: "do this next" (primary button) and "needs your attention" (chips, check sheet, 80–99% progress). This is a recorded choice: the next action and the thing needing attention are the same moment in this product, and Sparrow never uses red for a question. Every amber state also carries a word or icon, so colour is never the only signal. The `warning` alias exists so the two meanings can be split later.
3. Expense amounts use `primaryText`, not red. `destructive` is reserved for over-budget, errors and delete.
4. Neutrals are tinted toward the green hue (cream `background`, green-grey `secondaryText` and `separator`). No pure grey.
5. No gradients for decoration. No purple-to-blue gradient, gradient border, glow or blob background. The skeleton shimmer is a functional loading effect, not decoration.
6. Hero card, widget and toggles use `brandSecondary`. The mascot body is amber-orange and disappears on `brandPrimary`, so no mascot sits on an amber fill.
7. Focus borders use `brandSecondaryText` (7.8:1 on white). v1.2 of the flow document listed `brandPrimary` for focus borders; amber fails 3:1 against white, so this PRD overrides it.

Migration map for the existing codebase (v2.2 token names):

| Old token | New token |
|---|---|
| `accent` as a fill (hero card, widget) | `brandSecondary` |
| `accent` as a primary action (buttons) | `brandPrimary` |
| `accent` as text or icon colour (active tab, links, focus) | `brandSecondaryText` or `brandPrimaryText`, as the row above |
| `accentAmber` | `brandPrimary` |
| `onAccent` | `onBrandSecondary` |
| `onAmber` | `onBrandPrimary` |

### 0.2 Typography

**Primary: Lora.** A contemporary serif with calligraphic roots and moderate contrast. It carries the headline moments: the "money left" figure, screen titles, section headings, card titles. The reason is character: a serif figure reads as a sharp friend telling you a number, where a grotesque sans reads as a bank statement. Lora is used at 18px and above only.

**Secondary: Inter.** A neutral, tall-x-height sans. It carries everything that is scanned or small: body text, captions, buttons, inputs, transaction rows, amounts in lists, and the naira sign.

Facts checked against the font files (Lora variable 400–700, Inter variable):

| Check | Lora | Inter |
|---|---|---|
| Naira sign ₦ (U+20A6) | **Missing** | Present |
| Tabular figures (`tnum`) | Present (all ten digits 650 units wide) | Present |
| Default digits | Proportional, so `tnum` must be switched on | Proportional, so `tnum` must be switched on |
| Arrow → (U+2192) | Missing | Present |

Consequences, all mandatory:
- The ₦ symbol is always set in Inter, including inside Lora headlines. A single `Money` component renders `₦` in Inter and the digits in the surrounding family. The v1.0 flow document printed black squares for ₦ because its font lacked the glyph; this rule prevents the same failure in the app.
- Arrows and other symbols are never set in Lora.
- Every figure that aligns or animates uses `fontVariant: ['tabular-nums']`, including `heroAmount` in Lora.
- Bank narrations, merchant names and any user or bank text render in Inter (broader glyph coverage, better at small sizes).

Bundled files, no network font loading: `Lora_600SemiBold`, `Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`. Subset each to Basic Latin, Latin-1, general punctuation and U+20A6 before bundling. Font payload budget: TBD, assumed 400 KB total.

Scale ratio 1.2 from a 15px body, rounded to whole pixels; `heroAmount` is a deliberate step above the ratio.

| Token | Family | Size / line | Weight | Colour | Usage |
|---|---|---|---|---|---|
| `heroAmount` | Lora | 36 / 44 | 600 | `onBrandSecondary` (on hero), `primaryText` elsewhere | "Money left to spend" only |
| `screenTitle` | Lora | 26 / 32 | 600 | `primaryText` | Tab screen titles; amount on the check sheet |
| `sectionHeading` | Lora | 22 / 28 | 600 | `primaryText` | Section titles, stat-card values |
| `cardTitle` | Lora | 18 / 24 | 600 | `primaryText` | Card titles, insight headlines |
| `amount` | Inter | 15 / 20 | 600 | `primaryText` / `positive` | Transaction row amounts |
| `body` | Inter | 15 / 22 | 400 | `primaryText` | General copy, narrations |
| `button` | Inter | 15 / 20 | 600 | by button | Button labels |
| `caption` | Inter | 13 / 18 | 400 | `secondaryText` | Sub-labels, timestamps, account names |
| `microLabel` | Inter | 11 / 14 | 500 | `secondaryText` | Badges, "Ad" label. ALL CAPS, letter-spacing 0.5 |

Rules:
- ₦ renders at 60% of the figure's size, baseline-aligned, same colour, with a floor of 12px. At 15px the symbol is therefore 12px (80%), not 9px. The floor is new in v3.0: 9px was unreadable on low-density Android screens.
- ALL CAPS is used only for `microLabel` and footer-style labels. No letter-spacing on Lora.
- Amounts use `toLocaleString('en-NG')`: thousands separators, 2 decimals on transaction rows, 0 decimals on `heroAmount` and budget summaries.
- Text scales with the system setting. `heroAmount` is capped at 1.3× (`maxFontSizeMultiplier`), everything else at 1.5×. The layout must hold at 130%.
- Android home-screen widgets and system notifications cannot rely on bundled fonts. The widget figure uses the system sans (TBD, assumed Roboto; confirm ₦ renders on a Tecno, Infinix or Itel device).

### 0.3 Spacing & Layout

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

One radius scale. Not every element is rounded to the maximum: rows are square, cards are `radius12`, only the hero and sheets use `radius16`. Safe-area insets are respected on all edges. Layout target is 360–412dp wide phones; nothing relies on width above 428dp. Content density is "organised density": data-rich cards with 24 between sections.

### 0.4 Core Components

| Component | Spec | Used when |
|---|---|---|
| Bottom tab bar | 5 tabs: Home, Transactions, Budgets, Insights, Settings. Height 56 + bottom inset. `cardBackground`, 1px `separator` top border. Active: icon and label `brandSecondaryText` on a 32×24 `radius999` `brandPrimaryTint` indicator. Inactive: `secondaryText`. Label 11px | Always |
| Hero card | `radius16`, `brandSecondary`, text `onBrandSecondary`, padding 20. `heroAmount`, days-left caption, daily-pace caption, progress bar (fill `brandPrimary`, track `onBrandSecondary` at 16%). Over budget: fill becomes `destructive`, text `onDestructive`, mascot hidden | Dashboard only |
| Stat card | `radius12`, `cardBackground`, 1px `separator`. Label `caption`, value `sectionHeading` | Income and Expenses pair on Dashboard |
| Transaction row | 64 min. Left: 40×40 category circle. Centre: narration (`body`, 1 line, ellipsis) over `caption` (account · time). Right: `amount`. Separator inset 68. No card around rows | Feed and list |
| Progress bar | Height 8, `radius999`, track `separator`. Fill `brandSecondary` below 80%, `brandPrimary` at 80–99%, `destructive` at 100%+. Always beside a text percentage | Budgets |
| Buttons | Primary: `brandPrimary` fill, `onBrandPrimary` text, 48 tall, `radius12`. Secondary: 1px `borderStrong`, `primaryText` text. Destructive: `destructive` text, no fill. Text-only: `brandPrimaryText`. Pressed: fill 12% darker (`#DB9015` in light; text contrast stays 7:1). Disabled: 40% opacity | Primary: one per screen at most |
| Input field | 48 tall, `radius8`, 1px `borderStrong`, 2px `brandSecondaryText` on focus, label above in `caption`. Amount inputs use the numeric keypad | Forms |
| Bottom sheet | `cardBackground`, `radius16` top corners, drag handle 36×4, `scrim`. Opens with `sheetOpen`, closes with `sheetClose` | Category picker, detail, manual entry, edit budget, classification, primer |
| Check sheet | Bottom-sheet variant. No drag handle, no close icon, no swipe or scrim dismiss. Icon: 40×40 `radius999` `brandPrimary` circle with 20 `TriangleAlert` in `onBrandPrimary`. Amount in `screenTitle`, tabular. Two secondary buttons of identical size and weight, then a text-only button | "Something look wrong?" only |
| Notice strip | Info-banner variant: `radius12`, 1px `separator`, 20 `TriangleAlert`, one `body` line, text-only "Review". One strip at a time, no side bar, no fill | Pending check or capture-health notice |
| Info / error banner | `radius12`, inside padding. Error: 1px `destructive` plus icon. Info: 1px `separator`. Dismissible except setup-blocking errors | Offline, errors, hints |
| Empty state | Centred mascot pose (160), `sectionHeading` title, `body` explanation, one primary button | Lists with no data |
| Badges / chips | `radius999`, 24 tall, `microLabel`. "Needs category": `brandPrimary` + `onBrandPrimary`. "Unverified": `separator` fill + `primaryText`. "Recurring": `brandSecondaryTint` + `brandSecondaryText`. "Unconfirmed recipient" and "Disputed": `separator` fill + `primaryText` + 16 `CircleHelp` / `Flag`. None uses `destructive` | Only where a real status exists |
| Native ad card | Same footprint as a stat card. Mandatory "Ad" label (`microLabel` on `adLabelBg`) top-left. Never the height or icon style of a transaction row | Feed, Insights, Budgets |
| Undo snackbar | 5 seconds, bottom, `primaryText` fill with `background` text, text-only "Undo" in `brandPrimary` (dark surface, so amber is legible) | Reversible actions |
| Toggle / segmented control | Toggle on: `brandSecondary` track, white thumb. Segmented selected: `brandSecondary` fill + `onBrandSecondary` text, `radius8` | Settings |

### 0.5 Elevation & Shadow Rules

Flat-first. Depth comes from background contrast and 1px `separator` borders. Shadows only for the bottom sheet and a lifted draggable row (`0 8px 24px rgba(0,0,0,0.12)`). Sheets and modals use `scrim`. No glassmorphism, no frosted panels.

### 0.6 Iconography

Lucide (`lucide-react-native`), outline, 2px stroke. Sizes: 24 in the tab bar, 20 in rows and buttons, 16 inline. No emoji as icons or hierarchy markers. Category icons sit in a 40×40 `radius999` circle at 12% of the category colour (icon contrast on tint is 4.26:1 or better, measured).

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

Confirm every icon name against the installed `lucide-react-native` version at build time (names change between releases).

### 0.7 Implementation Rules

1. Read `DESIGN.md` before building any screen. Use only the tokens defined there. Invent no colours, fonts, radii, shadows or component patterns.
2. No raw spacing, colour, size or radius values in implementation. Tokens only. Never hardcode hex.
3. All money is stored as integer kobo and formatted only at render. Never floating point.
4. All monetary figures use tabular figures, and ₦ is always rendered in Inter through the `Money` component.
5. No default indigo or violet accent, purple-to-blue gradient, gradient border, glow or blob background.
6. Copy is specific to Sparrow. No generic verbs or feature names (Empower, Unlock, Transform, Seamless), no placeholder names, no round-number placeholder statistics. Avoid AI writing tells: "it's not X, it's Y", rule-of-three lists, words such as delve, pivotal, crucial, tapestry, excess em dashes and bold.
7. No emoji anywhere: UI copy, notifications, code comments.
8. Every interactive element has a 44×44 minimum target and an `accessibilityLabel`. Colour is never the only carrier of meaning.
9. Text-on-colour contrast is checked with a tool, not by eye. The measured values are in Section 13.
10. Durations, easing and reduce-motion behaviour come from Section 0.9. No raw animation values.
11. All animation uses `react-native-reanimated` v3. No `Animated` from React Native core.
12. No fonts, icon fonts or remote images loaded at runtime. Fonts and mascot poses are bundled.
13. Ad units are always labelled "Ad" and never styled like a transaction row.
14. Bank phone numbers, emails and USSD codes come only from the directory (7.15.6), never from UI code.
15. Dark-mode tokens are defined and every component is theme-aware from day one. Dark mode ships in Phase 3.

### 0.8 Design Decisions (Anti-Generic Record)

| Decision | Chosen value | Reason tied to this product | Status |
|---|---|---|---|
| Theme | Light at launch, dark defined and shipped in Phase 3 | Most daytime use on Android; dark values exist so nothing is retrofitted | Decided |
| Primary colour | Amber `brandPrimary` | Chosen by Perez. Amber reads as warmth and attention, and is the colour of the mascot | Decided |
| Secondary colour | Forest green `brandSecondary` | Trust and money; carries the hero card and widget so the amber mascot stays visible on it | Decided |
| Neutrals | Cream `background`, white cards, green-grey text | Tinted toward the brand hue; keeps amber from looking harsh | Decided |
| Surface share | About 60 cream/white, 30 green, 10 amber | Keeps amber rare enough that a primary button is easy to find | TBD, assumed; verify on built screens |
| Display typeface | Lora 600 | Warm human voice for figures and titles; separates Sparrow from grotesque-sans fintech apps | Decided |
| UI typeface | Inter 400/500/600 | Small-size legibility, tabular figures, and it has the ₦ glyph Lora lacks | Decided |
| Type scale ratio | 1.2 from 15px | One ratio, whole-pixel sizes | Decided |
| Spacing scale | 4/8/12/16/20/24/32 | 8-point grid | Decided |
| Corner radius scale | 8 / 12 / 16 / 999 | Four steps; only hero and sheets use 16 | Decided |
| Shadow depth | Flat-first; shadow only on sheets and dragged rows | Density comes from borders and contrast, not layers | Decided |
| Navigation pattern | Bottom tabs (5) plus stack; sheets for edits | Conventional on Android; one-hand reach | Decided |
| Content width and density | 360–412dp, organised density | Target phones are mid-range Android | Decided |
| Tone in one word | Frank | "Sharp friend, not an advisor"; says what the alert says, not what it concludes | Decided |
| Icon library | Lucide outline, 2px | Single consistent set; contrast-safe on tints | Decided |
| Hero animation | Reanimated counter and progress fill. Lottie or Rive hero art is not in v3.0 | Keeps the build debuggable and the APK small | TBD, assumed; revisit after beta |

**Source of truth:** `DESIGN.md` in the repo root, created in Phase 1 from this table and Sections 0.1 to 0.10.

**Conventions kept on purpose:** bottom tab bar; cards for grouped stats and ads only, with plain rows for transactions; hero figure at the top of Home; one primary button per screen; standard bottom sheets; Google Sign-In button in Google's own style.

**Defaults deliberately avoided:** indigo or violet accent; Inter as display face; purple-to-blue gradients; glow or blob backgrounds; blanket rounded cards; three identical feature cards with centred icons; a pill badge above the Welcome headline; emoji as icons; round-number placeholder statistics.

### 0.9 Motion & Interaction

| Token | Config | Duration | Usage |
|---|---|---|---|
| `springSnappy` | mass 1, stiffness 300, damping 28 | physics | Sheet content, list insertion, chip tap |
| `springGentle` | mass 1, stiffness 120, damping 20 | physics (about 650 ms settle) | Hero counter, progress fill, mascot entrance |
| `easeOut200` | `cubic-bezier(0, 0, 0.2, 1)` | 200 ms | State changes: chip appear, toggles, badge count (`durationState`) |
| `easeInOut320` | `cubic-bezier(0.4, 0, 0.2, 1)` | 320 ms | Tab transitions, sheet dismiss (`durationEnter`) |
| `sheetOpen` | `cubic-bezier(0.32, 0.72, 0, 1)` | 280 ms | Bottom sheet open |
| `sheetClose` | ease-in | 220 ms | Bottom sheet close |
| `fadeIn150` | opacity 0→1, ease-out | 150 ms | Skeleton to content; every reduce-motion replacement |
| `celebrate` | `springGentle` plus one confetti burst | up to 1200 ms | Connected Celebration (2.9) only |

`easingStandard` is `easeOut200`. Reduce-motion replaces every spring or slide with `fadeIn150`, never removes the transition, and stops the mascot bob.

Interaction rules and where they apply:
- **Number roll.** `heroAmount` counts from the old value to the new over about 400 ms with `springGentle`; it never jumps. Stat cards and budget totals do the same. (Dashboard, Budgets, widget on refresh.)
- **Progress.** Fill animates 0 to target on mount and old to new on update; colour cross-fades at the 80% and 100% thresholds instead of cutting.
- **Feed insertion.** New transaction slides in from the top with a fade; several items stagger by 40 ms.
- **Skeletons, not spinners,** on Dashboard, Transactions, Budgets and Insights, matching the final layout. A 1.2 s linear shimmer.
- **Optimistic updates** for categorising, marking transfer, dismissing an insight and answering "Yes, that was me", with rollback and an error banner if the server rejects it.
- **Undo instead of confirm** where reversal is possible: manual entry delete, "Yes, that was me", dismissing an insight. Account deletion and address regeneration keep a confirmation dialog.
- **Interruptible.** A new tap cancels a running animation.
- **Tab bar.** Active icon scale 1.0 to 1.08 to 1.0 with `springSnappy`.
- **Hit slop** on 20px icons so targets reach 44×44; safe-area insets on every edge; one-time-code autofill on the email-OTP input.
- **Idempotency keys** on every state-changing request so a retried tap cannot repeat an action.
- **Not used:** ambient or live backgrounds, shader backgrounds, entrance animation on every section, hover motion. iOS-only items (continuous corners, swipe-dismiss sheets) wait for Phase 4. The predictive back gesture is supported on Android.

### 0.10 Mascot: Sparrow

A round amber-orange chick with big round glasses and a cream belly, usually holding a small bank receipt. It makes a numbers-heavy product approachable and shares the app's name. Every pose is a transparent cutout bundled in the app, named `mascot_<pose>.webp` (PNG fallback) at 1x, 2x and 3x, 60 KB maximum at 3x, no baked-in ground shadow.

**Launch pose set (8):**

| Pose | Where it appears |
|---|---|
| `peekWave` | 1.1 Welcome, cropped by the right screen edge on a `brandSecondaryTint` hill |
| `music` | 2.1 Value Promise |
| `shy` | 1.3 Consent |
| `sleepy` | 2.8 Waiting; empty and caught-up states on 3.2, 4.1, 5.1, 6.1 |
| `celebrate` | 2.9 Connected Celebration |
| `peekDesk` | 3.1 Dashboard, sitting on the hero card edge |
| `front` | 7.5 About, splash |
| `cry` | Error states that have a next-action button |

**Shelved:** `love` (its two uses were removed, see rules 3 and 4) and `angry` (see rule 2). Both stay on the art sheet and are not bundled. `wave` is held for the optional Insights tip card in Phase 3.

**Rules:**
1. One mascot in view at a time. The Dashboard shows one: the hero peek.
2. Never express disappointment about the user's money, and never draw a conclusion about an alert. No `cry` or `angry` for over-budget, overspending, low balance, Unverified alerts or check prompts. Over-budget hides the mascot or shows `front`. (The v1.2 flow document put `angry` beside Unverified alerts. That conflicts with the rule that Sparrow reports what the alert says and not what it concludes, and Unverified can be a false positive on a real forwarded alert.)
3. Not inside data entry: 4.2 Manual Entry, 3.4 Category Picker, 5.2 Edit Budget, 5.5 Budget Setup, 3.7 Classification, or any form area. There is no post-save reaction pose. (v1.2 allowed `love` or `celebrate` for 2 seconds after saving; an interstitial can follow a save, which breaks rule 5.)
4. Not on 1.2 Age Statement. It is a legal gate whose "I am under 18" answer ends the flow, so a `love` pose does not fit.
5. Never near ads: not in, on or beside a native ad card or interstitial, and never in ad creative.
6. Not on safety screens: 3.5 Check Sheet, 3.6 Report, 7.7 Contact My Bank, 7.8 Help & Support. Those are calm and neutral by design.
7. Never on an amber fill. Allowed backings: `background`, `cardBackground`, `brandPrimaryTint`, `brandSecondaryTint`, `brandSecondary`.
8. No speech bubbles, no first-person mascot copy. The mascot reacts; the screen copy speaks for the app.
9. Lists stay clean: Transactions, Budgets and Insights show the mascot only in empty or caught-up states.

**Sizes and placement:**

| Context | Pose height | Placement |
|---|---|---|
| Welcome (1.1) | 300–330dp | Bottom-right, cropped by the right edge, on a `brandSecondaryTint` hill |
| Value Promise, Consent (2.1, 1.3) | 150dp | Top-right of content, bottom edge tucked 24dp behind the first card |
| Dashboard peek (3.1) | 110dp (136 wide) | Right of the greeting, behind the hero card with the lowest 8dp hidden |
| Empty and caught-up state | 160dp | Centred above the title |
| Error state | 140dp | Centred above the title |

**Motion:** entrance `springGentle` (scale 0.94 to 1, translate Y 16 to 0, once when the screen becomes active). One idle bob (Y 0 to −6dp, 3.6 s loop) only while the screen is focused, cancelled on blur. Reduce-motion: `fadeIn150`, no bob.

**Accessibility:** decorative poses are hidden from screen readers. Where a pose accompanies a state (error, empty) the title and body carry the whole meaning.

**Assets:** new poses are generated from the existing character sheet so glasses, crest, belly colour and receipt stay identical. Production cutouts need true transparency with no light fringe on `brandSecondary` or `brandSecondaryTint`; prototype cutouts from white-background renders show a faint edge and are not shipped.

### 0.11 Copy & Tone

- **Voice:** warm, direct, Nigerian-inflected. A sharp friend, not a financial advisor.
- **Currency:** ₦ in UI copy, never "NGN".
- **Comparisons in insights:** Nigerian reference points ("₦4,300 is roughly 860 packs of indomie").
- **Pidgin variants:** opt-in only, for nudges. Example: "Wetin dey happen with your money today?"
- **Empty states:** "Once your alerts arrive, you'll see every naira here", not "Your transactions will appear here".
- **Error states:** always include a next action. Never "Something went wrong" alone.
- **No streaks, loss language or guilt escalation** in nudges.
- **Safety copy:** ask a question and offer an action. Never "fraud", "suspicious", "scam" or "hacked". The title is "Something look wrong?". Sparrow says what the alert says ("GTBank alert: debit of ₦87,500.00"), not what it concludes.
- **No first-person mascot lines.**

---

## 1. Project Overview

### 1.1 Overview Table

| Attribute | Value |
|---|---|
| Product Name | Sparrow |
| Product Type | Mobile app: automatic income and expense tracking plus budgeting |
| Primary Platform | React Native (Expo development build). Android and Play Store first; iOS App Store in Phase 4 |
| Target Market | Nigeria |
| Primary Currency | Nigerian naira (₦), stored as integer kobo |
| Test Delivery | Expo development build APK (Android sideload) |
| Hosting | Backend-as-a-service on a free tier (TBD, assumed Supabase) plus an inbound-email provider (TBD, A21) |
| Design Inspiration | Plopp-style dashboard with a forest green hero card; organised density with Monarch Money as the structural reference |
| Brand Colours | Amber (primary), forest green (secondary), cream neutrals (Section 0.1) |
| Typefaces | Lora (primary), Inter (secondary) |
| Monetization | Ads shown to all users. No subscription, no freemium, no paywalled feature |
| Document Version | 3.0 |

### 1.2 Problem Statement

Nigerian banks offer no consumer-grade account linking that a small app can use for free. The nearest options charge per call and ask users to type internet-banking credentials, a step users are wary of. Budgeting apps here therefore depend on manual entry. Someone making 10 to 15 transactions a day will not keep logging them, so the app is opened once to set a budget and forgotten. Sparrow v1 had exactly this problem, and an ad-funded product needs daily opens that a set-and-forget tool cannot supply.

Every Nigerian bank already emails an alert for each debit and credit. That stream is universal, free and needs no bank credentials. The difficulty is getting it into an app: Android restricts SMS reading to the default SMS app, iOS blocks it, and Gmail inbox access needs an expensive annual security assessment.

Market conditions that shape the product:
- Most users hold three or more accounts (salary, personal, a neobank).
- Cash spending is large and needs first-class manual entry.
- Rent is often paid once a year as a lump sum of ₦1M or more, not as a monthly debit.
- Ajo and Esusu rotating savings are common and need their own category.
- Fake alerts are widespread, so verification and trust are product features, not only compliance.
- Stamp duty on credits is invisible to most users and adds up (rule to verify at build time, A24).

### 1.3 Proposed Solution

Sparrow captures transactions from the bank alert emails the user forwards, once, to a private address Sparrow generates. A backend parses each email into a structured transaction that appears in the app. The daily experience is a dashboard answering "how much can I still spend?", an automatically categorised feed, category budgets, Nigerian-specific insights, a home-screen widget and a daily check-in nudge. When an alert looks unusual, Sparrow asks whether the user recognises it and puts the right bank contact and a ready message one tap away.

The app is free. Revenue comes from ads that never carry transaction data. Daily-engagement features are core, not extras.

### 1.4 Assumptions Register

| # | Assumption | Status |
|---|---|---|
| A1 | Product named Sparrow; replaces the BudgetList v1.0 PWA | Confirmed |
| A2 | Cross-platform React Native from day one; Android-only at launch because of the widget; iOS in Phase 4 | Confirmed |
| A3 | Gmail only at launch for forwarding. iCloud, Outlook, Yahoo in Phase 3 | Assumed |
| A4 | Wave 1 launch banks are the five Tier 1 banks: GTBank, Access, Zenith, First Bank, UBA (v2.2 listed three in A4 and five in 7.3; five is used). All other banks show "Coming soon" | Assumed |
| A5 | Backend on a free-tier BaaS (assumed Supabase) with a custom domain for forwarding addresses | TBD |
| A6 | Ads: Google AdMob alone at launch. Meta Audience Network and AppLovin mediation is added only when fill rate is below 70% (Phase 3). Verify each network's current availability before adding | Assumed |
| A7 | Users are in Nigeria; the Nigeria Data Protection Act (NDPA) applies | Assumed |
| A8 | Minimum user age is 18 | Assumed |
| A9 | Budget period defaults to the calendar month with a user-set start day | Assumed |
| A10 | All numeric targets in Section 2 are initial guesses; revisit after beta | Assumed |
| A11 | Only one real user (the builder) has validated the product so far | Fact |
| A12 | Tier 1 amount threshold defaults to ₦50,000. Presets: ₦20,000 / ₦50,000 / ₦100,000 / ₦200,000 | Assumed |
| A13 | Learning period: 14 days after the first captured alert and at least 25 captured transactions (both must be met) | Assumed |
| A14 | Night window 23:00–05:00 Africa/Lagos, minimum debit ₦20,000 | Assumed |
| A15 | Tier 1 push on by default, generic text only | Assumed |
| A16 | Foreign-merchant detection (T1-D): a WEB/ debit followed within 10 minutes by an INT'L TRANSACTION FEE debit, or a non-NGN currency on the alert. Confirm on real samples | TBD, assumed |
| A17 | Bank contact values come only from each bank's own contact page and CBN's own pages. Nothing ships unverified | Assumed |
| A18 | Auth order is Welcome, Age Statement, Consent, Sign-In. Age and consent are held on the device and written to the server immediately after sign-in, with their original timestamps. Needs legal review | TBD, assumed |
| A19 | Savings Transfer debits count as expenses in "money left", because the budget is spendable money. User can mark a transfer to own savings as a transfer | TBD, assumed |
| A20 | Budget history is kept 12 months | TBD, assumed |
| A21 | Inbound email via Cloudflare Email Routing with an Email Worker, which hands over the raw message and headers. Confirm DKIM and ARC results are available or verifiable in code. Alternatives: Postmark inbound, Mailgun routes | TBD, assumed |
| A22 | The Insights tab ships in Phase 1 with three rules (stamp duty, bank charges, month-end pace) so it is not empty at launch | Assumed |
| A23 | Capture-health notice: an active account with no alert for 14 days | TBD, assumed |
| A24 | Stamp duty on credits (₦50 above ₦10,000 in v2.2) is checked against current rules before the insight copy is written | TBD |
| A25 | Manual entry completes in under 5 seconds (v2.2 flow document said 10) | Assumed |
| A26 | Font payload under 400 KB after subsetting | TBD, assumed |

---

## 2. Goals & Success Metrics

### 2.1 Product Goals

| # | Goal | Target (assumed, revisit after beta) |
|---|---|---|
| G1 | Activation: new user completes forwarding and sees a first captured transaction | 40% of new users within 24 hours |
| G2 | Parse accuracy on supported banks | At least 95% of alerts parsed to the correct amount, direction and date |
| G3 | Capture latency, alert sent to visible in app | P90 within 5 minutes |
| G4 | Retention | D7 at least 30%, D30 at least 15% |
| G5 | Habit | Median active user opens on 5 of 7 days by week 4 |
| G6 | Ad revenue tracked from day one | ARPDAU, impressions per DAU, eCPM, fill rate per slot. No target until beta data exists |
| G7 | No transaction data reaches any ad network | Zero occurrences, verified by network inspection |
| G8 | Check-prompt load stays low | Median at most 2 Tier 1 prompts per active user per week after the learning period. A rule whose "Yes, that was me" rate exceeds 85% over 100 prompts has its threshold raised or is dropped |
| G9 | Bank contact data stays current | 100% of served directory entries verified within 90 days |
| G10 | Forwarding keeps working | At least 85% of activated accounts receive an alert in every 14-day window |

### 2.2 Non-Goals (Out of Scope at Launch)

- No bank-credential entry or open-banking aggregator
- No SMS reading or default-SMS-handler behaviour
- No Gmail API inbox access (no OAuth read scope)
- No App Store release (Phase 4)
- No streak or gamification mechanic
- No paywall, subscription or freemium tier
- No automatic money movement, round-up savings or payments
- No receipt scanning or screenshot parsing
- No shared, family or joint budgets
- No web app
- No dark mode at launch (Phase 3)
- No AI or ML insight generation; rules only
- No Budget Lists (the v1 shopping-list feature). Sparrow is now a tracker; lists are deferred to Phase 4 and their tables and screens are out of this document
- No ad mediation beyond AdMob at launch (A6)
- Sparrow does not block cards, freeze accounts, reverse transactions or contact a bank or CBN for the user. It asks, then puts the right contact and a ready message one tap away
- No in-app calling, chat or ticketing with banks
- No marketing email or SMS to users, ever

### 2.3 Success Criteria

| # | Criterion | How to Verify |
|---|---|---|
| 1 | New Gmail user completes forwarding on a physical Android phone and sees a parsed test transaction | Full onboarding run on device |
| 2 | Real alerts from each Wave 1 bank parse correctly | Replay at least 20 real alerts per bank (credit, debit, with and without narration, with and without balance); at least 95% correct |
| 3 | "Money left" equals budget minus period expenses | Unit tests plus a manual check against a known set |
| 4 | A debit of ₦200,000 or more opens the large-debit classification sheet | Send a test debit |
| 5 | Stamp-duty insight shows the correct total | Five or more qualifying credits in a period |
| 6 | Forged alerts do not affect totals | Spoofed alert sent to a test address is held as Unverified and excluded |
| 7 | No transaction or account data reaches the ad SDK | Network traffic inspection during an ad session |
| 8 | Usable on a 360dp phone, one hand, system font at 130% | Manual test on a Tecno, Itel or Infinix device |
| 9 | All Phase 1 rows in Section 12.2 and 12.7 pass | Pre-launch audit prompt (12.5) |
| 10 | A verified debit at or above threshold to a new merchant opens one check sheet after the learning period and none during it | Replay set plus device run |
| 11 | "Yes, that was me" clears the flag; the merchant is familiar afterwards | Two debits to one merchant |
| 12 | "No, this wasn't me" opens Report with the right bank, last 4, amount, date and reference; a missing reference is handled | Test with and without a reference |
| 13 | An unverified alert never opens a check sheet | Extends criterion 6 |
| 14 | Every served directory entry has `verified_at` within 90 days and a `source_url`; a tampered manifest is rejected | Directory build check plus tamper test |
| 15 | No ad on the check sheet, Report, Contact My Bank, Help & Support or notice strip; no interstitial for the rest of the session after a check | Manual run plus network inspection |
| 16 | ₦ renders correctly in every text style, including inside Lora headlines, on a low-end Android device | Visual check of every token on device |
| 17 | When an active account gets no alert for 14 days, the user sees a capture-health notice with a route back into setup | Simulate a silent account |
| 18 | Declining the age statement creates no account, profile or consent record | Database inspection after a decline |
| 19 | Built screens match `DESIGN.md`; the design audit in 12.5 reports no undefined values and no unjustified generic defaults | Audit prompt plus human review |
| 20 | Launch gate: all Phase 1 items in Section 12.2 pass verification | Section 12.5 audit |

---

## 3. Target Users & Personas

**Persona 1: The Multi-Alert Professional**
- Age 22–40, salaried, Lagos, Abuja or Port Harcourt
- Holds GTBank (salary), Access or Zenith (personal), Kuda or OPay (transfers)
- Goal: one view across banks; know what is safe to spend
- Frustration: dozens of transfers a week across banks; quit earlier budgeting apps after a week of manual entry; distrusts apps that ask for bank passwords; knows the fake-alert risk
- Device behaviour: Android, mid-range, one-handed, opens the phone in short bursts; Gmail already signed in
- Technical literacy: comfortable with apps, has never set up a Gmail forwarding rule

**Persona 2: The Side-Hustle Earner**
- Age 20–35, irregular income from several sources
- Goal: income against expenses this month; avoid running short
- Frustration: lumpy income, cash mixed with transfers, data cost; sends money home regularly, so Family Support is a large line
- Device behaviour: Android, low-end handset, limited data, often on weak signal
- Technical literacy: moderate; follows illustrated steps better than text

**Persona 3: The Careful Saver**
- Age 25–45, already saves with PiggyVest or Cowrywise and wants to find leaks
- Goal: see where money disappears (food, airtime, bank charges, generator fuel)
- Frustration: knows roughly, not exactly; distrusts credential-sharing apps
- Device behaviour: Android or iPhone (iPhone users wait for Phase 4)
- Technical literacy: high enough to read a consent screen carefully

---

## 4. Competitive Context

Named products below are examples of a category. Verify specific feature claims about any named product before this section is shared outside the team (TBD).

| Alternative | Strengths | Weaknesses | How Sparrow differs |
|---|---|---|---|
| Spreadsheets, notes and WhatsApp self-messages | Free, flexible, familiar | Every entry is manual; nothing reconciles against the bank | Entries arrive on their own from the alert |
| Manual budgeting apps (global category) | Polished budgets and charts | Depend on typing; no Nigerian categories (Ajo, generator fuel, Family Support); no naira-first copy | Automatic capture and a Nigerian category list |
| Bank apps' own spending views | Automatic, in the bank's app | One bank only; users hold three or more accounts | Combined view across banks plus a per-bank toggle |
| Aggregator-based apps (open-banking style, for example Monarch Money in the US) | Full account linking | In Nigeria they charge per call and ask for banking credentials | No credentials: reads only the alert email the user forwards |
| Savings platforms (PiggyVest, Cowrywise) | Strong savings habit | Track savings, not daily spending | Sits beside them and tags transfers to them as Savings Transfer |

---

## 5. User Roles & Access Control

Single-user product. Row-level security enforces that each user sees only their own rows (Section 12). There is no admin interface in the app. Operator tasks (publishing the bank-contact manifest, maintaining the bank registry) run through the backend dashboard and a signing script, using a service key that never ships in the app (12.2, 10.3).

| Permission | Signed-in user | Operator (outside the app) |
|---|---|---|
| Read and write own transactions, budgets, rules, flags | Yes | No access to user rows in normal operation |
| Read bank registry and bank contacts | Yes (read only) | Yes (write) |
| Publish a signed contact manifest | No | Yes |
| Export or delete own account | Yes | No |

---

## 6. Core vs Optional Features

### 6.1 Core Features (Always On)

| Feature | Description | Why it is core |
|---|---|---|
| Age statement, consent, sign-in | 18+ confirmation, plain-language consent, Google Sign-In | Legal and trust foundation |
| Forwarding setup | Guided Gmail walkthrough with in-app confirmation code | The activation moment |
| Automatic capture | Backend parses forwarded alerts into transactions | The reason the product exists |
| Capture health | Notice and fix path when alerts stop arriving | A silent failure ends the habit |
| Dashboard | "Money left to spend", income against expenses, recent feed | Daily-use surface |
| Categorisation | Auto from narration rules, soft manual prompt, Nigerian list | Makes budgets and insights meaningful |
| Budgets | Monthly total plus per category, with first-run setup | Feeds "money left" |
| Multi-account view | Combined total with a per-bank toggle | Users hold three or more accounts |
| Manual entry | One tap from any tab, under 5 seconds, editable and deletable | Cash and unparsed alerts |
| Large-debit classification | Prompts on debits of ₦200,000 or more for rent or school fees | Annual rent breaks a monthly budget |
| Bank contact directory | Verified customer-care, fraud, email and USSD contacts plus CBN escalation, always reachable from Settings | Reporting must work even when check prompts are off |
| Ads (AdMob) | Native feed cards and capped interstitials | Only revenue source |

### 6.2 Optional Features

| Feature | Default | Per-user override | When off |
|---|---|---|---|
| Recurring detection | On | Yes (dismiss per item) | Recurring chips and section hidden |
| Spending insights | On | Yes | Insights tab shows an "Insights are off" state |
| Check-in nudge | On | Yes | No notification; toggle visible in Settings |
| Pidgin nudge variants | Off | Yes | English copy only |
| Home-screen widget | Off (added from launcher) | Yes | Not applicable |
| Ad personalisation | Off | Yes, explicit opt-in | Non-personalised ads |
| Transaction check prompts (Tier 1) | On | Yes (master toggle, threshold, night rule, push) | No sheets, strips or chips; directory stays |
| Safety insight cards (Tier 2) | On | Same toggle as insights | Hidden with the Insights content |
| Church / Mosque category | Off | Yes (opt-in at budget setup or in Category rules) | Category not offered |
| App lock | Off | Yes (Phase 2, decision pending) | Not applicable |

When an optional feature is off, its UI is fully hidden: no greyed-out controls, no placeholder space.

---

## 7. Feature Specifications

Numbering: "7.x" means a feature in this section. "Screen x.y" means a screen in Section 8 and the User Flow document. Every Design line cites tokens from Section 0 and adds no new values.

### 7.1 Age Statement, Consent & Sign-In

**Overview:** Gets the user from first launch to a signed-in account with age and consent recorded, without storing anything about them before they agree.

**Entry points:** First launch (Welcome). Returning users tap "Already have an account? Sign in" and go straight to Sign-In. A changed consent version sends a returning user to screen 1.5.

**User flow:**
1. Native splash (`front` pose on `background`, Sparrow wordmark in Lora) then Welcome (1.1).
2. Welcome: lead line "No bank password needed. No PIN. No token. Ever." appears before any other claim. Sub-line "Sparrow reads your bank alert emails. That's it." One button: "Get started — it's free".
3. Age Statement (1.2): checkbox "I confirm I am 18 or older", button "Continue", secondary "I am under 18". The under-18 path shows a plain closing screen and ends the flow.
4. Consent (1.3): sections What Sparrow sees / What we store / What we never store / Who sees your data / Ads. Unchecked checkbox, button "I understand, let's go", text link "Read full privacy policy".
5. Sign-In (1.4): Google Sign-In (primary), email OTP (secondary), micro-copy "We never post to your Google account or read your emails."
6. On sign-in the server writes, in one transaction, the profile (with `age_confirmed_at` from the device timestamp) and the consent row (version, wording hash, `accepted_at` from the device timestamp, user id). No forwarding address is issued before this succeeds.

**UI specification:** Full-screen steps, no decoration beyond the mascot. No pre-checked boxes anywhere.

**Design:**
- Welcome: `background` with a `brandSecondaryTint` hill bottom-right carrying `peekWave`; headline in `screenTitle` (no oversized hero type); one `brandPrimary` button; sign-in link in `brandPrimaryText`. No badge above the headline.
- Age: no mascot (Section 0.10 rule 4). Checkbox outline `borderStrong`.
- Consent: `shy` at 150dp, top-right. Sections are plain headed text blocks, not cards. The copy is written by Perez, not generated, and goes through legal review before launch.
- Consent must: state "We never ask for your BVN"; mention the stamp-duty insight; under What we store, name the reference number the bank puts on each alert; say Sparrow asks you to confirm unusual transactions and never contacts your bank for you.

**Business logic:** Google Sign-In requests only `openid`, `email` and `profile`, never a Gmail scope. Age and consent held on the device before sign-in are discarded if the app closes before sign-in completes, and asked again. If the user declines age, no account, profile or consent record exists anywhere (criterion 18).

**Data handled:** `profiles`, `consents`. **Integrations:** Google Sign-In through the auth provider; email OTP through the auth provider's email sender.

**Edge cases:** Sign-in cancelled: stay on 1.4. Consent version bumped for a returning user: screen 1.5 shows the Consent text with a "What changed" lead-in and no age question. Account exists but has no consent row (interrupted write): treated as not onboarded and sent to 1.3.

### 7.2 Value Promise & Bank Selection

**Overview:** Tells the user what they are about to set up, then records which banks they use.

**Entry points:** Directly after sign-in.

**User flow:**
1. Value Promise (2.1): three bullets (auto-capture, money left, category insights), "Setup takes about 4 minutes. After that, it runs itself." Button "Show me how". It appears before bank selection so users know what they are setting up.
2. Bank Selection (2.2): grid of bank cards, nothing pre-selected, counter "X banks selected", link "Don't see your bank? Add it anyway".
3. Continue goes to forwarding setup for the first selected bank.

**Design:**
- Order: Tier 1 (Access, First Bank, GTBank, UBA, Zenith), Tier 2 (Fidelity, FCMB, Union, Stanbic, Ecobank, Wema, ALAT, Sterling, Polaris, Heritage, Keystone, Providus, Jaiz), neobanks (Kuda, V Bank, Carbon).
- Cards use `cardBackground` with a `separator` border. Selected: 2px `brandSecondary` border plus a `brandPrimary` check badge with an `onBrandPrimary` glyph. Check animation on tap with `springSnappy`.
- Bank logos: real logos on white tiles. Logo usage rights are TBD, assumed nominative use; confirm before store release.
- `music` pose on 2.1. No mascot on 2.2.

**Business logic:** At launch only Wave 1 banks are selectable. Every other bank shows "Coming soon"; tapping it opens a sheet "Tell me when [Bank] is ready" which stores a waitlist row and later sends a single push notification, never email (Section 2.2 forbids marketing email). "Add it anyway" creates an account with `capture_status = unknown`; alerts from it arrive as Unparsed in Needs Attention with "Add manually". Selecting several banks queues one forwarding filter step per bank.

**Data handled:** `accounts` (bank code, user id), `waitlist` (kind `bank`, value, user id).

**Edge cases:** No bank selected: the continue button is disabled with the caption "Pick at least one bank". User exits mid-setup: resumes at the same step on next open.

### 7.3 Forwarding Setup ("Connect your first bank")

**Overview:** Guides a Gmail user to forward bank alerts to a private Sparrow address. This is where most users drop off, so the illustration and the video are the main activation levers. The flow is titled "Connect your first bank" throughout, never "Forwarding Setup".

**Entry points:** After bank selection; from Accounts & Forwarding (7.17) for another bank or a fix.

**User flow (five steps plus waiting):**
1. **What and why (2.3).** Title "Connect your first bank". Warm line: "Every time GTBank sends you an alert, Sparrow reads it automatically." Buttons "Open Gmail now" (deep link) and "Continue on this phone". A "Not on Gmail?" link records a waitlist row (kind `email_provider`) and explains that Outlook, iCloud and Yahoo are coming (A3).
2. **Your private address (2.4).** Read-only `token@sparrow-domain` address, one-tap Copy, "No one else has this address. If you ever want to change it, you can generate a new one." Button "I've copied it".
3. **Add in Gmail (2.5).** Simplified illustration of the Gmail Settings path (not screenshots, which go stale), three numbered steps, a link to a 30-second unlisted video, button "I've done this".
4. **Confirm address (2.6).** The backend detects Gmail's confirmation email and shows the 6-digit code in the app, so the user never opens a second inbox. The screen updates live and advances by itself when Gmail confirms. If no code arrives within 2 minutes the screen shows "Still waiting. Gmail can take a few minutes" with a "Send the code again from Gmail" instruction; no dead end.
5. **Create filter (2.7).** Copyable sender address per bank from the bank registry, one tab per bank, "Copy GTBank sender address", button "I've created the filter".
6. **Waiting for first alert (2.8).** "Waiting for your first GTBank alert…" with live updates, "Make a small transfer and Sparrow will catch it", "Set up another bank while you wait", and a toggle "Notify me when it arrives" that opens the permission primer (2.10) if notifications are not yet allowed.
7. **Connected (2.9).** Full-screen moment with the first parsed transaction card: "Sparrow is now tracking your GTBank transactions automatically." Button "See your dashboard". After it, once: the permission primer if still pending, and (from Phase 2) the widget prompt.

**Design:** Steps 1 to 5 carry no mascot. 2.8 uses `sleepy` above the waiting message. 2.9 uses `celebrate` with the `celebrate` motion token and the parsed transaction card in a `cardBackground` card; this is the one place a card is the hero. Step 2 address field uses `body` in a `radius8` box with `borderStrong`. Step 4 success is a `positive` check, not a mascot.

**Business logic:** Token at least 16 random characters, not derived from user data. Regenerating revokes the old address at once; mail to a revoked address is discarded silently. Sparrow cannot read the user's Gmail; it sees only mail that arrives at the forwarding address. Sender addresses are built from real alert samples only (TBD per bank).

**Data handled:** `forwarding_addresses` (token, status pending then active, `activated_at`), `ingest_events`, first `transactions` row.

**Edge cases:** see Section 15.

### 7.4 Transaction Ingestion & Parsing (Backend)

**Overview:** Turns a forwarded alert into a structured, de-duplicated, verified transaction and discards the email body.

**System flow:**
1. The inbound email provider posts to an ingest function. The provider's webhook signature is verified.
2. The forwarding token is looked up. Unknown or revoked: discard silently.
3. Gmail's address-confirmation email is recognised and its code is surfaced to the app (7.3 step 4); it is not parsed as a transaction.
4. Authenticity: a valid DKIM signature from a known bank domain, or a valid ARC chain, marks the alert `verified`. Anything else is `unverified`.
5. The parser is chosen by sender domain and fields are extracted.
6. An `ingest_events` row is written (status, failure reason, sender domain; never the body). On success a `transactions` row is written.
7. The raw body is deleted immediately after a successful parse. Failed parses keep the body for at most 7 days, then purge.
8. The app receives the new row through realtime sync.

**Fields extracted:**

| Field | Rule |
|---|---|
| `amount_kobo` | Integer kobo; reject non-positive or unparseable |
| `direction` | `debit` or `credit` |
| `currency` | `NGN` by default; non-NGN stored as is, flagged `foreign_currency`, excluded from naira totals until the user answers the foreign check (7.15.2, T1-D) |
| `occurred_at` | Alert timestamp, else received time. Africa/Lagos |
| `narration` | Optional free text, rendered as plain text, never markup |
| `balance_after_kobo` | Optional |
| `account_last4` | Optional. Last 4 digits only; the full number is never stored |
| `reference` | Optional. Stored as plain text; used for de-duplication and the dispute message. Named on the consent screen |
| `narration_prefix` | NIP/, POS/, ATM/, WEB/, USSD/, AIRTIME/, VAS/, STAMP DUTY and so on |
| `counterparty_key` | Derived: merchant or beneficiary name uppercased, with prefix, terminal IDs and digits removed. Drives "familiar or new" in 7.15. Each bank parser's tests include key-normalisation cases |

**Narration prefixes and auto-category (corrected in v3.0).** v2.2 mapped prefixes to "Cash", "Transfer" and "Bills & Utilities", none of which is in the category list. This table maps only to real categories.

| Prefix | Meaning | Auto-category |
|---|---|---|
| `NIP/` | NIBSS Instant Payment | No default category; matched by user rules, then Family Support or Ajo detection (7.9), else "Needs category" |
| `POS/` | POS merchant purchase | By merchant rules: Food & Groceries, Eating Out & Snacks, Generator & Fuel, Health & Pharmacy, Shopping |
| `ATM/` | ATM withdrawal | Cash Withdrawal |
| `WEB/` | Online or card purchase | By merchant rules; non-Nigerian merchant: Foreign Subscriptions |
| `USSD/` | USSD transfer | Same as `NIP/` |
| `AIRTIME/` | Airtime top-up | Airtime & Data |
| `VAS/` | Value-added service | By biller: Electricity (IKEDC, EKEDC, IBEDC, AEDC), DSTV / GOtv, Internet; else Other |
| `STAMP DUTY` | Government levy on credits (A24) | Bank Charges |
| `SMS ALERT FEE`, `CARD MAINTENANCE`, `INT'L TRANSACTION FEE` | Bank fees | Bank Charges (a fee right after a WEB/ debit marks that debit foreign, A16) |
| `REVERSAL/` | Reversal | Paired with the original; if the original is disputed, ask "Did your bank reverse this?" |
| `LIEN/` | Funds on hold | Flag only. Not a debit; never subtracted |

**De-duplication key:** hash of user, bank, direction, amount, minute-level timestamp and reference when present. With no reference the hash also includes the email's Message-ID hash, so two genuine same-minute charges stay separate and the duplicate-charge check (7.15) can see them.

**Bank registry** (server-side reference, not user-facing): see Section 9.

**Bank coverage:** Wave 1 (launch): GTBank, Access, First Bank, UBA, Zenith. Wave 2 (Phase 3): Fidelity, FCMB, Union, Stanbic IBTC, Ecobank, Wema, ALAT (its own parser), Sterling, Polaris, Heritage, Keystone, Providus, Jaiz, Kuda, V Bank, Carbon. Wave 3 (Phase 4): OPay, Moniepoint, PalmPay, subject to confirming they send per-transaction emails. Every parser needs at least 20 real samples (credit, debit, with and without narration, with and without balance) before it ships.

**Business logic:** Rate limit per forwarding token (TBD, assumed 200 emails a day) so a spammed address cannot flood the parser. A parse failure creates an Unparsed item in Needs Attention. The user may delete it or add it manually.

**Edge cases:** see Section 15.

### 7.5 Dashboard & Multi-Account View

**Overview:** The daily-use surface. It answers "how much can I still spend?" first.

**Entry points:** Home tab; widget tap; check-push tap (opens the check sheet over it).

**Wireframe:**
```
┌──────────────────────────────────┐
│ Home                  [Combined▾]│  screenTitle (Lora) + account toggle
│ ┌──────────────────────────────┐ │
│ │ MONEY LEFT TO SPEND   (mascot│ │  hero card, brandSecondary; peekDesk
│ │ ₦80,000                      │ │  heroAmount (Lora); ₦ in Inter at 60%
│ │ 12 days left · ₦6,667 a day  │ │  caption in onBrandSecondary
│ │ ▓▓▓▓▓▓▓▓░░░░  ₦120k of ₦200k │ │  progress, fill brandPrimary
│ └──────────────────────────────┘ │
│ ┌────────────┐ ┌───────────────┐ │
│ │ Income     │ │ Expenses      │ │  stat cards, sectionHeading values
│ │ ₦250,000   │ │ ₦120,000      │ │
│ └────────────┘ └───────────────┘ │
│  (!) 1 transaction to check  Review  ← notice strip: check, else capture health
│  Needs category (3)  [soft strip]│  dismissible
│  Recent                          │  sectionHeading
│  ◉ Chicken Republic   -₦4,300    │
│  ◉ Salary             +₦250,000  │
│  ┌───────────────────────────┐   │
│  │ Ad  [native card]         │   │  between Today and Yesterday
│  └───────────────────────────┘   │
│  ◉ Yesterday…                    │
└──────────────────────────────────┘
```

**Design:** One mascot only (`peekDesk`), behind the hero card edge. Hero is the single filled `brandSecondary` block; stat cards are white with a border; the feed is plain rows. A notice strip sits above the Needs Category strip, one at a time, priority: pending check, then capture health (7.14), then nothing. Skeleton shimmer on first load. A stamp-duty callout appears when the insight triggers.

**Business logic:**
- `moneyLeft = budgetTotal − expensesThisPeriod`, excluding transfers and unverified alerts. Computed at render, never stored.
- `dailyPace = moneyLeft / daysLeft`, shown only when `moneyLeft > 0`.
- Over budget: hero fill becomes `destructive`, text `onDestructive`, copy "Over budget by ₦X", mascot hidden.
- No budget set: the hero shows the inline prompt "Set a monthly budget" which opens screen 5.5.
- Salary: if an expected salary day is set and the credit is more than 3 days late, annotate it "Salary arrived late".
- Multi-account: a "Combined / By account" toggle top-right, reachable in one tap from anywhere on the dashboard. "By account" shows the same layout for one bank. Last choice is remembered on the device.
- Starting balance for an account is optional and only used for the by-account view.

**Data handled:** reads `transactions`, `budgets`, `accounts`, `anomaly_flags`; writes `profiles.last_opened_at`.

**Edge cases:** see Section 15.

### 7.6 Categorisation

**Overview:** Assigns every transaction a Nigerian-specific category automatically, and asks only when it cannot.

**Category list:** Expense: Food & Groceries, Eating Out & Snacks, Transport, Airtime & Data, Generator & Fuel, Electricity, Rent, School Fees, DSTV / GOtv, Internet, Health & Pharmacy, Church / Mosque (opt-in), Family Support, Ajo / Thrift, Savings Transfer, Shopping, Bank Charges, Foreign Subscriptions, **Cash Withdrawal (new)**, Other. Income: Salary, Business / Freelance, Ajo Payout, Gift / Send-forth, Refund, Investment Returns, Other Income. Icons and colours are in Section 0.6.

**Rule order:** (1) the user's remembered rules, (2) built-in merchant, keyword and prefix rules, (3) none, which puts the transaction in "Needs category".

**Details:**
- **Church / Mosque:** off by default; offered once at budget setup (screen 5.5) and in Category rules (7.17) with the line "This is private and never shared."
- **Ajo / Thrift:** three or more recurring NIP/ debits of the same amount to one recipient at monthly intervals suggest the category and an Ajo tracker (7.9).
- **Savings Transfer:** debits to PiggyVest, Cowrywise, ARM, Bamboo, Risevest and similar platforms. v2.2 said "credits to"; a payment into a savings platform is a debit. Credits from them are Investment Returns or a transfer. Counts as an expense in "money left" (A19).
- **Foreign Subscriptions:** WEB/ plus a non-Nigerian merchant, with a note on exchange-rate exposure.
- **Transfers between own accounts:** "Mark as transfer" sets `is_transfer`, which removes the transaction from income, expense and budget totals. Automatic detection is Phase 3.
- **Needs Category:** a dismissible soft strip on Home and a list on Needs Attention (screen 3.2). It never blocks anything. Picking a category (screen 3.4) offers "Remember for similar transactions".

**Design:** Category picker is a bottom sheet with a search field, expense and income groups separated. No mascot (data entry).

**Data handled:** `transactions.category_id`, `category_source`, `category_rules`, `is_transfer`.

### 7.7 Budgets

**Overview:** One overall monthly budget and optional per-category budgets that feed "money left".

**Entry points:** Budgets tab; the Dashboard "Set a monthly budget" prompt; Settings → Budget & salary.

**First-run budget setup (screen 5.5), new in v3.0.** v2.2 collected the budget start day and expected salary nowhere. One sheet now collects: monthly budget (kobo, numeric keypad, ₦ prefix); period start day (1 to 28, default 1); expected salary amount and day (both optional, used for the late-salary annotation); Church / Mosque opt-in toggle. Button "Save". Nothing is mandatory except the budget amount.

**Budget Overview (5.1):** overall card (hero-style but `cardBackground`, since only one hero exists), then category rows (icon, name, "₦spent of ₦budget", progress bar plus a percentage), then a native ad at the end of the list. Tapping a row opens Edit Budget (5.2). Rent amortisation lines appear here (7.16). Empty state: `sleepy`, "Set your first budget".

**Business logic:** Amounts stored as integer kobo. Changing a budget mid-period applies to the whole period. Progress colours: `brandSecondary` below 80%, `brandPrimary` at 80–99%, `destructive` at 100% and above, always with a percentage. Per-category budgets do not need to add up to the overall budget; the overall number drives "money left". Budget history is kept 12 months (A20).

**Design:** Edit Budget and Budget Setup are bottom sheets, numeric input first. No mascot (data entry).

**Data handled:** `budgets`, `profiles.budget_period_start_day`, `expected_salary_kobo`, `expected_salary_day`.

### 7.8 Manual Entry

**Overview:** A daily-use feature for cash and unparsed alerts, not a fallback.

**Entry points:** Floating "+" on every main tab; "Add manually" on an Unparsed item (prefilled).

**User flow:** Amount (numeric keypad, ₦ prefix, kobo-accurate) first, then Income / Expense toggle, category, account (banks plus "Cash"), date (default now, future dates rejected), optional note, "Save". Target: under 5 seconds (A25), one-hand friendly, "Cash" prominent in the account picker.

**Editing and deleting (new):** v2.2 allowed note edits only. Manual entries are fully editable (amount, direction, category, account, date, note) from the detail sheet and deletable with a 5-second undo snackbar. Email-sourced entries stay read-only except category, transfer flag and dispute fields; an unverified or wrongly parsed entry can be deleted from Needs Attention.

**Design:** Bottom sheet. Primary button `brandPrimary`. No mascot and no post-save reaction. No interstitial after saving (7.13).

**Data handled:** `transactions` with `source = manual`.

### 7.9 Recurring Detection & Ajo Tracker

**Overview:** Finds repeated payments and, for Ajo, offers a small tracker.

**Recurring rule:** group debits by `counterparty_key` and amount (within 5%, TBD) at a stable interval; three occurrences create a suggestion on screen 5.3 with next expected date, amount and interval. The user confirms or dismisses each (`recurring_rules.status`). Confirmed items show a "Recurring" chip.

**Ajo tracker (screen 5.4, Phase 2):** appears when a recurring NIP/ rule is confirmed as Ajo. Fields: group name, member count (optional), monthly contribution, payout turn date (optional). Shows group name, pot size (contribution × members, when entered) and next payout date. A large matching credit suggests "Ajo Payout".

**Design:** Plain list with chips; the tracker is one `cardBackground` card. No mascot.

**Data handled:** `recurring_rules`, `ajo_groups`.

---

### 7.10 Spending Insights

**Overview:** A rules-based engine that turns transactions and budgets into short, specific cards. No transaction data goes to any external AI service.

**Entry points:** Insights tab; one callout per day on the Dashboard.

**Rules:**

| # | Rule | Phase |
|---|---|---|
| 1 | Category spike: this week at least 130% of the 4-week average and above a minimum amount (TBD) | 2 |
| 2 | Reduction opportunity: top three discretionary categories, savings at a 25% and a 50% cut | 2 |
| 3 | Budget pace: a category at 80% of budget with more than 40% of the period left | 2 |
| 4 | Stamp-duty total: monthly sum of STAMP DUTY debits. "You paid ₦350 in stamp duty this month. Your bank won't show you that." | 1 |
| 5 | Bank-charges total: "You lost ₦620 to bank charges this month." | 1 |
| 6 | Month-end pace: `moneyLeft / daysLeft` below a threshold. "End of month is close. At this pace you'll run short in X days." | 1 |
| 7 | Family Support year-to-date total | 2 |
| 8 | Foreign Subscriptions exchange-rate exposure | 2 |

Tier 2 safety cards (7.15.1) share the same feed, cap and tone. The daily-spike card is a trigger variant of rule 1 with the same dedupe key (category plus day). When the weekly cap is reached, Tier 2 cards outrank rules 2, 7 and 8.

**Limits:** at most 3 insight cards a week; one Dashboard callout a day. Copy is warm, Nigerian-inflected and specific, with Nigerian comparators.

**Design:** Cards use `cardTitle` for the headline and `body` for the line, with a dismiss control only. A native ad follows the second card. Empty state before there is data: `sleepy` with "Insights start once a few days of alerts are in". An optional tip card with the `wave` pose is held for Phase 3 and counts toward the cap; it is not on the Dashboard.

**Data handled:** `insights` (payload is numbers only), `insights.dismissed_at`.

### 7.11 Home-Screen Widget (Phase 2)

**Overview:** A 2×1 Android widget showing "Left to spend".

**Spec:** Label "Left to spend", a `heroAmount`-style figure, days-left caption. Background `brandSecondary`, text `onBrandSecondary`. Over budget: a minus sign and the text "over", not colour only. No budget: "Set a budget". Signed out: "Sign in". Tap opens the Dashboard. The widget shows a cached snapshot refreshed after each sync and uses the system sans font (Section 0.2). Setup prompt appears once after the connected celebration once the widget ships.

**Data handled:** local widget snapshot only (`moneyLeft`, `daysLeft`).

### 7.12 Notifications: Nudge & Permission

**Check-in nudge:** one a day at most; suppressed if the app was opened that day. Copy rotates, never repeats two days running without an app open:
- "You haven't checked your finances today."
- "End of month is coming. How are you looking?"
- "Salary should be close. Let's see where things stand."
- "You've been quiet today. Everything good with the account?"
- "Wetin dey happen with your money today?" (Pidgin, opt-in only)

If no alert has been captured for 14 days the nudge is replaced by a setup message: "No alerts from [Bank] for 14 days. Tap to check your setup." (7.14). No streaks, no loss language.

**Permission primer (screen 2.10, new):** Android 13 and later need a runtime notification permission, and v2.2 had no screen that asked. A bottom sheet appears after the user taps "Notify me when it arrives" on 2.8, or once after 2.9 if still pending: "Allow notifications? Sparrow can tell you when your first alert lands, nudge you once a day if you want, and flag a transaction to check." Buttons "Allow" (then the system prompt) and "Not now". After a system denial the toggle explains how to enable it in system settings. On Android 12 and below there is no prompt and the sheet is skipped.

**Data handled:** `devices.push_token`, `profiles.nudge_enabled`, `nudge_time`, `pidgin_nudge_enabled`.

### 7.13 Ads

**Principle:** dwell spots, not tap spots. A click-through rate above 2% on a non-rewarded slot is a warning sign to investigate for accidental taps, not a win.

**Slots:**

| Slot ID | Format | Placement | Rule |
|---|---|---|---|
| `ad_native_feed_home` | Native card | Home feed between the Today and Yesterday headers | Fixed position; never moves on refresh |
| `ad_native_insights` | Native card | Insights, after the second card | Readers are dwelling |
| `ad_native_budgets` | Native card | Budgets, end of the category list | End of list only |
| `ad_interstitial` | Interstitial | After saving a budget, or after categorising 3 or more transactions in one batch | Never on app open, during onboarding or during amount entry |

Removed from v2.2: the "All caught up" native slot, because it put an ad beside the sleepy mascot (Section 0.10 rule 5) and sat in the state a user reaches rarely; and "after completing manual entry" as an interstitial trigger, because manual entry is a daily, under-5-second action and an interstitial after it would punish the habit. Revisit both with beta data.

**Caps:** interstitial at most 1 per 4 minutes and 3 per day. No ads in the first 3 sessions. A failed ad load shows nothing and leaves no empty space. Safety surfaces carry no ads: the check sheet, Report, Contact My Bank, Help & Support and the notice strip. After a check sheet appears or a dispute opens, no interstitial shows for the rest of the session, because an ad beside a bank phone number can be mistaken for a bank contact.

**Mediation:** AdMob alone at launch (A6). When fill rate stays under 70%, add Meta Audience Network and AppLovin, checking each network's current availability first. Rewarded ads, MAX, Unity, Pangle and direct deals with fintechs and telcos are Phase 4 evaluations, not launch work.

**Privacy:** non-personalised ads by default (`requestNonPersonalizedAdsOnly = true`). No transaction data, balances, categories, account details or user-derived identifiers go to the ad SDK. Personalised ads only after explicit opt-in (7.17). Block loan apps, payday lenders and betting in the AdMob console. Categorise the app as Finance in the Play Store.

**Metrics per slot:** viewability (below 50% suggests a placement issue), eCPM, CTR (warning above 2%), fill rate (below 70% adds a demand source), ARPDAU (primary KPI), interstitial completion (below 60% review placement).

**Design:** "Ad" `microLabel` top-left on `adLabelBg`; same footprint as a stat card; never beside the hero card or an interactive control.

### 7.14 Capture Health (new)

**Overview:** Gmail forwarding can stop silently: a filter is deleted, forwarding is turned off, the address was regenerated. v2.2 handled this only by swapping the nudge copy. Silent failure is the fastest way to lose a user, so it gets a visible state and a way back.

**Account statuses (shown in Accounts & Forwarding, 7.17):** Waiting (no alert yet), Active, Quiet (no alert for 14 days, A23), Revoked, Needs setup (confirmation not completed).

**Flow:** when an active account goes Quiet, the Dashboard shows a notice strip: "No GTBank alerts for 14 days. Check your Gmail forwarding." Action "Fix it" opens that account's row with three choices: "Test it" (make a small transfer; waits like screen 2.8), "Redo the Gmail steps" (reopens screens 2.5 and 2.7 for that bank), "This account is just quiet" (dismisses the strip for 30 days). The nudge copy changes as in 7.12.

**Design:** Notice strip component (Section 0.4). No mascot. No amber alarm; same neutral treatment as the check strip.

**Data handled:** `accounts.last_alert_at`, `accounts.capture_state`. Metric: G10.

### 7.15 Transaction Check & Bank Contact Directory

**UI name:** "Something look wrong?" Never "Fraud alert" or "Suspicious activity". Sparrow does not tell the user a transaction is fraud; it asks whether they recognise it.

**What Sparrow does and does not do:** it notices an unusual alert, asks, and puts the right contact and a ready message one tap away. It cannot block, freeze or reverse anything and never contacts a bank or CBN for the user.

**Ground rules:** rules run only on `verified` transactions; an unverified alert keeps its existing Needs Attention path (Confirm or Delete), and a forged alert must not open a "report this to your bank" flow. Rules are fixed, no ML. No transaction data leaves the device or backend except through actions the user starts (call, copy, open mail).

#### 7.15.1 Rules

**Tier 1: check sheet**

| ID | Rule | Condition | Needs history |
|---|---|---|---|
| T1-A | Large unfamiliar debit | Debit ≥ `anomaly_threshold_kobo` (A12) to a `counterparty_key` not seen before | Yes |
| T1-B | Duplicate charge | Two debits, same amount, same `counterparty_key`, within 60 minutes, as separate alerts | No |
| T1-C | Night debit | Debit ≥ ₦20,000 between 23:00 and 05:00 Africa/Lagos (A14) | No |
| T1-D | First foreign card debit | First WEB/ debit detected as foreign (A16) for a user with none before. Replaces the separate foreign-currency confirmation in 7.4: one prompt, not two | Yes |
| T1-E | Large credit from a new sender | Credit ≥ threshold from a sender not seen before (credit variant) | Yes |

**Tier 2: insight card, no sheet.** Daily category spike (3× the user's average daily spend in the category, minimum TBD, assumed ₦10,000). Recurring amount changed by more than 20% (needs 7.9). More than 3 airtime top-ups in a day. A single debit above 50% of `balance_after` (only when the alert carries a balance). Example: "You spent ₦45,000 on Shopping today. That is 4× your usual for a day."

**Tier 3: passive chip.** A NIP/ or USSD/ debit to a first-time recipient for an exact multiple of ₦10,000 gets an "Unconfirmed recipient" chip on its row and detail sheet. Tapping offers "I know this person", which makes the recipient familiar.

**Learning period (A13).** Forwarding captures only new alerts, so on day one every merchant, sender and the first salary look unfamiliar. During the learning period T1-A, T1-D, T1-E and Tier 3 are silent. T1-B and T1-C need no history and always run. Settings → Safety prompts says so in one line.

**Familiar means:** any earlier verified transaction with the same `counterparty_key`, or one the user answered "Yes, that was me" for.

#### 7.15.2 Check sheet

```
┌────────────────────────────────────┐
│  (!)  Something look wrong?        │  brandPrimary circle, TriangleAlert in onBrandPrimary
│                                    │
│  GTBank alert · account ending 4417│  caption
│  ₦87,500.00 debit                  │  screenTitle, tabular, ₦ in Inter
│  JUMIA LAGOS · POS                 │  body
│  Today, 3:42 PM                    │  caption
│                                    │
│  Did you make this payment?        │  body
│                                    │
│  [ No, this wasn't me ]            │  secondary button
│  [ Yes, that was me   ]            │  secondary button, same size
│                                    │
│  Remind me later                   │  text-only
└────────────────────────────────────┘
```

Buttons have equal weight, "No" first. A filled "Yes" would make the dismissing answer the reflex tap, and the cost of a wrong "Yes" is a missed fraud. "Remind me later" is the only way out; hardware back does the same.

- **Yes, that was me:** `status = confirmed`; the counterparty becomes familiar. A 5-second snackbar "Marked as yours. Undo." "Change answer" lives in the detail sheet.
- **No, this wasn't me:** `status = disputed`, `dispute_status = open`, opens the Report screen (7.15.3).
- **Remind me later:** `status = reminded`. The Dashboard notice strip shows "1 transaction to check". After 24 hours unanswered the item moves to Needs Attention as "To check" and stays until answered.

**Timing.** Queued. Shown on next app open or after 5 minutes idle in the foreground, whichever comes first. Never during onboarding, manual entry, amount entry or while another sheet is open. One sheet per app open; extra pending flags appear in the strip count and in Needs Attention. If one transaction trips several rules the sheet names one: T1-B, T1-A, T1-D, T1-C, T1-E. The large-debit classification sheet (7.16) follows only after "Yes, that was me".

**Variants:**
- **Duplicate (T1-B):** "Charged twice?" listing both debits. Buttons "No, only once" / "Yes, I paid twice". "No" opens Report with both debits. If a REVERSAL/ credit arrives for either, ask "Did your bank reverse this?".
- **Credit (T1-E):** "Were you expecting this money?" Buttons "No, I wasn't" / "Yes, I was". "No" opens Report in credit mode, leading with "Check your balance in your bank app before you spend this, send any of it back, or hand over goods. If your bank asks you to return it, ask the bank to do it." The message reads "I received a credit of ₦X on [date] from [sender] that I was not expecting. Please confirm it is genuine." No "did not authorise" line.
- **Foreign (T1-D):** "Used on a foreign website?" Also resolves the foreign-currency confirmation.

**Design:** no mascot, no ad, no drag handle; calm and neutral. The amber circle is a fill with an `onBrandPrimary` glyph. Meaning is carried by the icon and the title, not by colour.

#### 7.15.3 Report a transaction (screen 3.6)

Reached from "No" on the check sheet, from a disputed transaction, and (without a transaction) from Settings.

1. **Summary:** bank name, last 4, amount, merchant or sender, date and time.
2. **What to tell [Bank]:** a message built on the device at render and never stored. Template: "I am disputing a debit of ₦87,500.00 on 24 Oct 2026 at 3:42 PM from my account ending 4417 (JUMIA LAGOS, POS). Reference: [reference]. I did not authorise this payment. Please investigate and give me a complaint reference number." With no reference, the reference sentence becomes "The alert did not include a reference." Editable before copying. Button "Copy message".
3. **Reach [Bank] now:** only fields verified in the directory: Call (`tel:`), fraud line if separate, email (Copy, and Open mail with the message prefilled), WhatsApp, X handle, dispute form link, and the block code with its action label ("Blocks the card" or "Locks the account") and the bank's stated requirements, with Dial and Copy code. Icons `Phone`, `Mail`, `MessageCircle`, `ExternalLink`, `Hash`. The `#` in USSD codes is encoded `%23` in `tel:` links. Rows are 48 tall.
4. **Your bank's complaint reference:** optional input saved to `transactions.dispute_bank_ref`. Caption: "Your bank should give you a reference number. CBN asks for proof you complained to your bank first."
5. **If your bank hasn't sorted it out:** collapsed. CBN asks the customer to complain to the bank first and allows escalation to its Consumer Protection Department if unresolved after 2 weeks (30 days in some cases); verify wording against CBN's own page before launch. Shows CBN's email and phone from the directory. Opens by itself once a dispute has been open more than 14 days; the Dashboard strip says "Still unresolved? You can take it to CBN" once.
6. **Footer:** "Contact details last checked [date]." and "Your bank will never ask for your PIN, OTP, or BVN." No ads.

If the bank has no verified entry, or its entry is older than 90 days, the screen shows "Use the number on the back of your card or in your bank's app" and the CBN section only. It works offline from the cached or bundled directory. On a device that cannot place calls the Call row copies the number instead.

#### 7.15.4 Contact My Bank

Same contact block without a transaction or message, reached from Settings → Help & Support (screen 7.8) → Contact my bank (screen 7.7). A bank picker (bottom sheet) lists connected banks first, then every bank in the directory. It shows "Contact details last checked [date]", a link "Is this number wrong? Tell us", and always shows the CBN section collapsed.

#### 7.15.5 Disputed state

`dispute_status`: none, open, resolved. A disputed debit still counts in expenses until the user marks it resolved or a paired reversal credit arrives. Rows and the detail sheet show a "Disputed" chip. The detail sheet offers "Mark as resolved", "Change answer" and an editable "Bank complaint reference".

#### 7.15.6 Bank contact directory

- **Data:** `bank_contacts` (Section 9), one row per institution plus a CBN row.
- **Source of truth:** the bank's own contact or help page, and CBN's own pages. Never a blog or aggregator. Re-verify quarterly and whenever a bank announces a change.
- **Delivery:** a versioned, signed JSON manifest over HTTPS from backend storage or a CDN. The app checks the signature against a public key in the bundle and rejects an unsigned or altered manifest. A bundled snapshot makes it work offline and on first run; the app caches the latest good copy and checks for an update at most once a day. The request carries no user identifier. Updates need no store release.
- **Freshness:** an entry older than 90 days falls back to "use the number on your card".
- **Wrong number:** the "Is this number wrong? Tell us" link opens a prefilled email with the bank name and entry version only.
- Appendix A is the verification worksheet.

#### 7.15.7 Prompt delivery

In app by default. Optional Tier 1 push on its own channel named "Transactions to check", so the user controls sound and priority in system settings. Text: "Sparrow has a transaction for you to check." It never shows an amount, merchant or bank on the lock screen. Maximum 2 a day, separate from the one-a-day nudge cap. Tapping opens the check sheet. Off when the Safety prompts push toggle is off.

#### 7.15.8 Settings: Safety prompts (screen 7.6)

Master toggle; amount threshold presets (A12); night-debit toggle; push toggle (A15); one line: "For your first two weeks Sparrow learns your normal spending, so it stays quiet about new shops and new senders." Turning the master toggle off stops new flags and hides sheets, strips and chips. Pending flags stay in Needs Attention until answered. The directory stays available.

#### 7.15.9 Data, privacy and metrics

- **Stored:** `anomaly_flags`; `transactions.reference`, `counterparty_key`, `dispute_status`, `dispute_opened_at`, `dispute_resolved_at`, `dispute_bank_ref`; four `profiles` fields. Kept for the life of the account, exported with the user's data, deleted with the account.
- **Never stored or sent:** the generated message; which bank the user called or emailed; anything said to a bank.
- **Events:** `check_shown{rule}`, `check_answer{rule, answer}`, `check_remind_later{rule}`, `report_opened`, `contact_action{type}`, `directory_update{ok}`. Counts only.
- **Tuning:** the per-rule "Yes, that was me" rate is the false-positive signal (G8).
- **Phase 3 test:** prompt delivery (sheet on open against push plus sheet), judged by answer-within-24-hours rate and "Remind me later" rate. Duplicate-charge prompts are excluded.

#### 7.15.10 Dependencies

`counterparty_key` and plain `reference` (7.4); the dedup-key change (7.4); foreign detection (A16); `verified` status (7.4); `balance_after` where present; recurring detection (7.9) for the recurring-amount card.

### 7.16 Large-Debit Classification & Rent Amortisation (new screen 3.7)

**Overview:** Annual rent and school fees are single debits of ₦200,000 or more that wreck a monthly budget. v2.2 described the prompt in the backend section but no screen existed for it.

**Trigger:** any debit at or above ₦200,000 (configurable, TBD) sets `large_debit_flag`. If the debit is also unfamiliar and fires a Tier 1 check, the check sheet comes first and this sheet follows only after "Yes, that was me". One classification sheet per app open.

**Sheet (bottom sheet, no mascot):** "This is a large debit. Is this rent, school fees, or another big one-time cost?" Options: Rent, School Fees, One-off purchase, Regular expense. A text-only "Not now" leaves it in Needs Attention as "Big debit".

**Rent:** offers "Spread over 12 months". If accepted, `amortise_monthly = true`. The full debit stays in the feed at its real amount. For budget and "money left" purposes the expense counts as one twelfth in each of 12 consecutive budget periods starting with the period of payment (TBD, assumed). Budgets shows a "Rent set-aside ₦X of ₦Y counted this month" line. Two tranches can be linked as one rent expense from the detail sheet.

**Data handled:** `transactions.large_debit_flag`, `large_debit_kind`, `amortise_monthly`.

### 7.17 Settings, Help & Support

| Screen | Contents |
|---|---|
| 7.1 Settings Home | Profile row (email, initials avatar); rows to every screen below; **Sign out** (new; v2.2 had none) |
| 7.2 Accounts & Forwarding | Connected banks with status (7.14), "Add another bank", address field with "Regenerate" (confirmation dialog: revoking is immediate and the Gmail filter must be updated), "Fix it" per account |
| 7.3 Notifications | Nudge toggle, time picker (default 18:00), **Pidgin variants toggle** (new in the flow doc; it existed only in the PRD), explanation, denied-permission help. The safety push toggle lives on 7.6 |
| 7.4 Privacy & Data | Personalised-ads toggle (off by default, plain-language line), "Export my data" (CSV or JSON, including check answers and dispute fields), "Delete my account" (confirmation dialog). Deletion removes all data within 30 days and revokes the forwarding address at once |
| 7.5 About | App version, build, privacy policy and terms links; `front` pose |
| 7.6 Safety Prompts | See 7.15.8 |
| 7.7 Contact My Bank | See 7.15.4 |
| 7.8 Help & Support (new) | Hub: "Redo the Gmail steps", "Contact Sparrow" (email), "Contact my bank", "Report a wrong bank number". Calm, no mascot, no ads |
| 7.9 Category Rules (new) | Lists every remembered rule with a delete action (the data catalogue promised "until user deletes" but no screen existed); Church / Mosque toggle |
| 7.10 App Lock (Phase 2, decision pending) | Biometric or device-credential lock; off by default. Useful on shared handsets |

**Design:** settings rows 48 tall on `cardBackground` groups with `separator` rows; chevrons only, no decorative icons. Settings screens are the AI-buildable group: build from Section 0 and the reference screens, then review copy for tone.

---

## 8. Screens & Navigation

### 8.1 Navigation Tree

```
Root Navigator (Stack)
├── Splash                           (0.1)
├── AuthStack
│   ├── WelcomeScreen                (1.1)  CRITICAL
│   ├── AgeStatementScreen           (1.2)  MEDIUM
│   ├── ConsentScreen                (1.3)  CRITICAL   (1.5 = same screen, "What changed" lead-in)
│   └── SignInScreen                 (1.4)  HIGH
├── OnboardingStack
│   ├── ValuePromiseScreen           (2.1)  CRITICAL
│   ├── SelectBanksScreen            (2.2)  CRITICAL   [Sheet] WaitlistSheet
│   ├── ForwardingSetupScreen        (2.3–2.7, five steps)
│   ├── WaitingForAlertScreen        (2.8)  HIGH       [Sheet] PermissionPrimerSheet (2.10)
│   └── ConnectedCelebrationScreen   (2.9)  CRITICAL
└── MainTabs (Bottom Tabs)
    ├── HomeTab
    │   ├── DashboardScreen          (3.1)  CRITICAL
    │   ├── NeedsAttentionScreen     (3.2)  HIGH
    │   ├── ReportTransactionScreen  (3.6)  HIGH
    │   └── [Sheets] TransactionDetail (3.3) / CategoryPicker (3.4) / CheckSheet (3.5) / LargeDebit (3.7)
    ├── TransactionsTab
    │   ├── TransactionListScreen    (4.1)  MEDIUM
    │   └── [Sheet] ManualEntrySheet (4.2, add and edit)
    ├── BudgetsTab
    │   ├── BudgetOverviewScreen     (5.1)  HIGH
    │   ├── RecurringScreen          (5.3)
    │   ├── AjoTrackerScreen         (5.4)  Phase 2
    │   └── [Sheets] EditBudget (5.2) / BudgetSetup (5.5)
    ├── InsightsTab
    │   └── InsightsFeedScreen       (6.1)  HIGH
    └── SettingsTab
        ├── SettingsHome (7.1) → AccountsAndForwarding (7.2), Notifications (7.3),
        │   PrivacyAndData (7.4), SafetyPrompts (7.6), CategoryRules (7.9),
        │   AppLock (7.10, Phase 2), About (7.5)
        └── HelpAndSupport (7.8) → ContactMyBank (7.7)
```

Priority legend. CRITICAL: designed by Perez; these screens carry brand, trust and activation. HIGH: designed by Perez with a clear sketch; layout is complex or emotion-dependent. MEDIUM: Perez sketches, AI builds from Section 0, output reviewed. AI-BUILDABLE: AI builds fully from Section 0 tokens; review copy for tone.

### 8.2 Screen Inventory

"Was" is the ID in User Flow v1.2. Mascot column follows Section 0.10. Phase is when the screen first ships.

| ID | Screen | Priority | Mascot | Was | Phase |
|---|---|---|---|---|---|
| 0.1 | Splash | MEDIUM | `front` | new | 1 |
| 1.1 | Welcome | CRITICAL | `peekWave` | 1.1 | 1 |
| 1.2 | Age Statement | MEDIUM | none | 1.3 | 1 |
| 1.3 | Consent | CRITICAL | `shy` | 1.4 | 1 |
| 1.4 | Sign-In | HIGH | none | 1.2 | 1 |
| 1.5 | Consent Update | MEDIUM | `shy` | new | 1 |
| 2.1 | Value Promise | CRITICAL | `music` | 2.1 | 1 |
| 2.2 | Bank Selection (adds "Coming soon", waitlist sheet) | CRITICAL | none | 2.2 | 1 |
| 2.3 to 2.7 | Forwarding steps 1 to 5 | CRITICAL (2.7 HIGH) | none | same | 1 |
| 2.8 | Waiting for First Alert | HIGH | `sleepy` | 2.8 | 1 |
| 2.9 | Connected Celebration | CRITICAL | `celebrate` | 2.9 | 1 |
| 2.10 | Permission Primer Sheet | MEDIUM | none | new | 1 |
| 3.1 | Dashboard | CRITICAL | `peekDesk` | 3.1 | 1 |
| 3.2 | Needs Attention | HIGH | `sleepy` (caught up) | 3.2 | 1 |
| 3.3 | Transaction Detail Sheet | MEDIUM | none | 3.3 | 1 |
| 3.4 | Category Picker Sheet | MEDIUM | none | 3.4 | 1 |
| 3.5 | Check Sheet | CRITICAL | none | 3.5 | 2 |
| 3.6 | Report a Transaction | HIGH | none | 3.6 | 2 |
| 3.7 | Large-Debit Sheet | MEDIUM | none | new | 1 |
| 4.1 | Transaction List | MEDIUM | `sleepy` (empty) | 4.1 | 1 |
| 4.2 | Manual Entry Sheet (add and edit) | HIGH | none | 4.2 | 1 |
| 5.1 | Budget Overview | HIGH | `sleepy` (empty) | 5.1 | 1 |
| 5.2 | Edit Budget Sheet | AI-BUILDABLE | none | 5.2 | 1 |
| 5.3 | Recurring | MEDIUM | none | 5.3 | 2 |
| 5.4 | Ajo Tracker | MEDIUM | none | new | 2 |
| 5.5 | Budget Setup Sheet | HIGH | none | new | 1 |
| 6.1 | Insights Feed | HIGH | `sleepy` (empty) | 6.1 | 1 |
| 7.1 to 7.5 | Settings Home, Accounts, Notifications, Privacy, About | AI-BUILDABLE | `front` on 7.5 | same | 1 |
| 7.6 | Safety Prompts | AI-BUILDABLE | none | 7.6 | 2 |
| 7.7 | Contact My Bank | AI-BUILDABLE (from 3.6) | none | 7.7 | 2 |
| 7.8 | Help & Support | AI-BUILDABLE | none | new | 1 |
| 7.9 | Category Rules | AI-BUILDABLE | none | new | 1 |
| 7.10 | App Lock | AI-BUILDABLE | none | new | 2, pending |
| 8.1 | Home-Screen Widget (2×1) | HIGH | none | 8.1 | 2 |
| 8.2 | Check-in Nudge | MEDIUM (copy by Perez) | none | 8.2 | 2 |
| 8.3 | Safety Push | MEDIUM (copy by Perez) | none | 8.3 | 2 |

Needs Attention (3.2) holds five item kinds: Unverified alerts (Confirm or Delete), Unparsed alerts (Add manually or Dismiss), "To check" items (Yes or No, same equal-weight buttons as the check sheet), Needs-category transactions, and "Big debit" items. Its "All caught up" state shows `sleepy` and no ad.

Removed from the flow: Budget Lists and List Detail (v1.2 screens 5.4 and 5.5), and the Dashboard tip-of-the-day card.

### 8.3 Conflicts Resolved Between User Flow v1.1, v1.2 and PRD v2.2

v1.2 changes v1.1 only by adding the mascot (Section 14 and a pose icon on each screen header) and mapping v1.1 token names to the new brand tokens; screen data, fields and flows are identical. The conflicts below sit across the flow documents and the PRD.

| # | Conflict | Decision |
|---|---|---|
| C1 | Screen order. PRD 7.1: Welcome, Sign-In, Value Promise, Age, Consent. Flow: Welcome, Sign-In, Age, Consent, then Value Promise. The flow also says a declined age creates no account row, yet Sign-In had already created a profile | Welcome, Age, Consent, Sign-In, Value Promise (A18). Age and consent are held on the device and written after sign-in, so a decline truly stores nothing |
| C2 | Manual entry target: 10 seconds (flow) against 5 seconds (PRD) | 5 seconds (A25) |
| C3 | Wave 1 banks: three in A4, five in 7.3; Bank Selection showed every bank as selectable | Five at launch; the rest show "Coming soon" with a push-only waitlist (A4) |
| C4 | "Notify me" for unsupported banks implied email, against "no marketing email, ever" | Push notification only; `waitlist` table |
| C5 | v1.2 puts `angry` beside Unverified alerts, against "Sparrow says what the alert says, not what it concludes" and against mascot rule 2. Unverified can be a false positive | `angry` removed; no mascot beside Unverified |
| C6 | `sleepy` mascot in the caught-up state with an ad below, against "never near ads" | Caught-up native ad slot removed (7.13) |
| C7 | Two mascots on the Dashboard (hero peek plus tip card) against "one at a time", plausible on a 640dp screen at 130% font | One mascot. Tip card moved to Insights, Phase 3 |
| C8 | Post-save `love` or `celebrate` against "no mascot in data entry", and an interstitial can follow a save | Post-save reaction removed; no interstitial after manual entry |
| C9 | `love` on the Age gate, whose "under 18" answer ends the flow | No mascot on Age. `love` and `angry` are shelved |
| C10 | v1.2 token map sets focus borders and the active tab to `brandPrimary`; amber on white is 2.03:1 | Focus border and active tab use `brandSecondaryText`; amber stays a fill (0.1 rule 7, 0.4) |
| C11 | v1.2 says it tracks a PRD v2.2 with amber primary; the v2.2 file used forest green as `accent` | This PRD makes amber primary (decided) and green secondary |
| C12 | Prefix table mapped to "Cash", "Transfer" and "Bills & Utilities", none in the category list | Added Cash Withdrawal; transfers use `is_transfer`; VAS/ maps by biller (7.4) |
| C13 | Savings Transfer described as credits to savings platforms; payments into them are debits | Corrected (7.6, A19) |
| C14 | Contact My Bank placed at "Settings → Contact my bank" (flow) and "Settings → Help & Support" (PRD) | Help & Support hub (7.8) containing Contact My Bank |
| C15 | Insights tab ships in Phase 1 but its rules were Phase 2, so the tab would be empty | Rules 4, 5 and 6 move to Phase 1 (A22) |
| C16 | Three-network ad mediation at launch against the PRD's own rule "add a demand source when fill is under 70%" | AdMob alone at launch (A6) |
| C17 | Data catalogue: remembered rules kept "until user deletes", no screen | Category Rules (7.9) |
| C18 | `budget_period_start_day` "implicit in budget setup" and `expected_salary_*` collected nowhere | Budget Setup sheet (5.5) |
| C19 | Large-debit prompt specified in the backend, no screen | Large-Debit Sheet (3.7, 7.16) |
| C20 | No notification-permission request, though Android 13 and later require one | Permission Primer (2.10) |
| C21 | Pidgin toggle existed in the PRD and data model but not in the flow's Notifications screen | Added to 7.3 |
| C22 | ₦ at 60% of figure size gives 9px at body size | Floor of 12px (0.2) |

---

## 9. Data Model

The v2.2 file said "schema unchanged from v2.0" and v2.0 was not available, so the full schema is restated here. Reconcile with the live database before migrating.

```
profiles
  id                         uuid PK = auth user id
  created_at                 timestamptz
  age_confirmed_at           timestamptz not null
  last_opened_at             timestamptz
  budget_period_start_day    int 1–28, default 1
  expected_salary_kobo       bigint null
  expected_salary_day        int 1–28 null
  large_debit_threshold_kobo bigint default 20000000   (₦200,000)
  nudge_enabled              bool default true
  nudge_time                 time default 18:00
  pidgin_nudge_enabled       bool default false
  ads_personalized_consent   bool default false
  church_mosque_enabled      bool default false
  anomaly_enabled            bool default true
  anomaly_threshold_kobo     bigint default 5000000    (₦50,000)
  anomaly_night_enabled      bool default true
  anomaly_push_enabled       bool default true

consents
  id uuid PK · user_id FK · version text · wording_hash text · accepted_at timestamptz

accounts
  id uuid PK · user_id FK · bank_code FK bank_registry · display_name text
  last4 text null · latest_balance_kobo bigint null · is_cash bool default false
  capture_state enum (waiting, active, quiet, revoked, needs_setup)
  last_alert_at timestamptz null · created_at

forwarding_addresses
  id uuid PK · user_id FK · token text unique, at least 16 random chars
  status enum (pending, active, revoked) · created_at · activated_at · revoked_at

transactions
  id uuid PK · user_id FK · account_id FK
  source enum (email, manual)
  amount_kobo bigint > 0 · direction enum (debit, credit)
  currency text default 'NGN' · foreign_currency bool default false
  occurred_at timestamptz (Africa/Lagos on display) · narration text null
  narration_prefix text null · balance_after_kobo bigint null
  reference text null (plain text) · counterparty_key text null, indexed with user_id
  category_id FK null · category_source enum (auto, user) null
  is_transfer bool default false
  verification enum (verified, unverified) — manual entries are 'verified'
  dedup_key text, unique per user
  large_debit_flag bool default false · large_debit_kind enum (rent, school_fees, one_off, regular) null
  amortise_monthly bool default false
  dispute_status enum (none, open, resolved) default none
  dispute_opened_at · dispute_resolved_at · dispute_bank_ref text null
  created_at · updated_at

categories (seed, read-only)
  id · name · kind enum (expense, income) · lucide_icon · color_token · opt_in bool · sort

category_rules
  id · user_id FK · match_type enum (counterparty_key, narration_contains)
  match_value text · category_id FK · created_at

budgets
  id · user_id FK · category_id FK null (null = overall) · amount_kobo bigint
  period_start date · created_at           (history kept 12 months, A20)

recurring_rules
  id · user_id FK · counterparty_key · amount_kobo · interval_days int
  next_expected date · status enum (suggested, confirmed, dismissed)

ajo_groups
  id · user_id FK · name · member_count int null · monthly_contribution_kobo bigint
  payout_turn_date date null · recurring_rule_id FK

insights
  id · user_id FK · kind text · payload jsonb (numbers only) · week_key text
  created_at · dismissed_at null

anomaly_flags
  id · user_id FK · transaction_id FK
  rule enum (t1_large_unfamiliar, t1_duplicate, t1_night, t1_foreign_first,
             t1_unknown_credit, t2_spike, t2_recurring_changed, t2_airtime_burst,
             t2_balance_drop, t3_unconfirmed_recipient)
  fired_at · status enum (pending, confirmed, disputed, dismissed, reminded) · resolved_at null

devices
  id · user_id FK · push_token · platform · created_at

waitlist
  id · user_id FK · kind enum (bank, email_provider) · value text · created_at · notified_at null

ingest_events (server only)
  id · user_id null · sender_domain · status · failure_reason null · received_at
failed_bodies (server only)
  ingest_event_id FK · body bytea · expires_at          (purged at 7 days)

bank_registry (server reference)
  bank_code PK · display_name · tier enum (1, 2, neobank)
  capture_channel enum (email, notification, manual)
  capture_status enum (confirmed, likely, unknown, no_email)
  sender_domains text[] · subject_patterns text[] · sample_count int
  parser_accuracy float null · notes text

bank_contacts (server reference, not user data; plus a CBN row)
  bank_code PK FK bank_registry · phones jsonb [{label, e164, display}]
  fraud_phone_e164 null · email null · whatsapp_e164 null · x_handle null
  ussd_code null · ussd_action enum (card, account) null · ussd_note null
  dispute_form_url null · in_app_only bool default false
  source_url not null · verified_at not null · manifest_version int

analytics_events (first-party, counts only; TBD store)
  id · event text · props jsonb (whitelisted keys, no money, merchant, bank or narration) · created_at
```

Removed from v2.2: `budget_lists` and `budget_items` (Budget Lists deferred to Phase 4). A `bank_requests` table was not added; `waitlist` covers banks and email providers.

**Relationships:** a user has many accounts, transactions, budgets, rules and flags; a transaction belongs to one account and one category; an anomaly flag belongs to one transaction; an Ajo group links to one recurring rule.

**Utility logic:**
- `isFamiliar(userId, counterpartyKey)`: true if an earlier verified transaction has the key, or a flag for it was answered "Yes".
- `inLearningPeriod(userId)`: first captured alert less than 14 days ago, or fewer than 25 captured transactions (A13).
- `resolveCategory(tx)`: user rules, then built-in rules, then none (7.6).
- `moneyLeft`, `dailyPace`: computed at render, never stored (9.2).

### 9.1 Row-Level Security

RLS is on for every table before launch. Every user-owned table uses an owner-only policy (`auth.uid() = user_id`) for each of SELECT, INSERT, UPDATE and DELETE; `anomaly_flags` uses the same. `bank_registry`, `bank_contacts` and `categories` are readable by any signed-in user and writable only by the service role. `ingest_events` and `failed_bodies` have no client policy at all. Policies are written in `RLS_POLICIES.md` (12.6).

### 9.2 Computed Values

| Value | Formula | Stored? |
|---|---|---|
| `moneyLeft` | `budgetTotal − expensesThisPeriod` (excludes transfers and unverified; amortised rent counts one twelfth) | Never |
| `dailyPace` | `moneyLeft / daysLeft` | Never |
| Widget snapshot | cached `moneyLeft`, `daysLeft` after each sync | Local device cache |
| Stamp-duty and bank-charge totals | sums by prefix or category in the period | `insights` |

### 9.3 Sync Notes

Reads come from a local cache of recent transactions so the Dashboard opens before the network answers (stale-while-revalidate). Manual entries and edits queue offline with idempotency keys and sync when a connection returns. New email transactions arrive by realtime sync. Local cache technology: TBD, assumed SQLite or MMKV.

### 9.4 Data Inventory

**Collected from the user**

| Data | Where | Stored in | Retention |
|---|---|---|---|
| Google token / email (OTP path) | Sign-In 1.4 | Auth provider | Until sign-out or deletion |
| Age confirmation | 1.2 | `profiles.age_confirmed_at` | Account life |
| Consent version, hash, time | 1.3 | `consents` | Account life |
| Bank selections | 2.2 | `accounts.bank_code` | Until deletion |
| Waitlist requests | 2.2, 2.3 | `waitlist` | Until notified or deletion |
| Budgets, start day, salary | 5.2, 5.5 | `budgets`, `profiles` | Budgets 12 months; rest account life |
| Manual transactions and edits | 4.2 | `transactions` | Until deleted |
| Category choices and remembered rules | 3.4 | `transactions`, `category_rules` | Until changed or deleted by user (7.9) |
| Large-debit answer | 3.7 | `transactions.large_debit_kind` | Until transaction deleted |
| Check answers | 3.5, 3.2 | `anomaly_flags` | Account life |
| Bank complaint reference, dispute state | 3.6, 3.3 | `transactions` | Until transaction deleted |
| Settings (nudge, Pidgin, ads consent, safety prompts) | 7.3, 7.4, 7.6 | `profiles` | Account life |
| Push token, device platform | system permission, app start | `devices` | Until sign-out or deletion |
| Starting balance (optional) | by-account view | `accounts.latest_balance_kobo` | Until updated |

**Extracted from bank alerts:** amount, direction, time, narration, balance after, account last 4, bank code (from sender domain), currency, reference (plain text, also hashed into the dedup key), Message-ID hash (server only), verification result.

**Produced internally:** forwarding token, dedup key, auto category, remembered rules, recurring rules, insights, widget snapshot, ingest log, `last_opened_at`, `counterparty_key`, anomaly flags, bank contact directory (reference data, request carries no user identifier), dispute message (built at render, never stored, never logged), first-party event counts.

**Never collected:** full account numbers; BVN; bank passwords, PINs or tokens; raw email body after a successful parse; failed-parse bodies after 7 days; SMS; location; contacts; camera or microphone; financial data passed to the ad SDK; transaction content sent to any external AI service; session replay or keystrokes; marketing email or SMS; what the user says or sends to a bank; which bank they called or emailed (only an action-type count).

---

## 10. Technical Architecture

### 10.1 Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | React Native with Expo (development build, config plugins) | Existing codebase; cross-platform; native modules need a dev build |
| Styling | Token module generated from `DESIGN.md`; no inline literals | Enforces Section 0 |
| Fonts | Lora 600; Inter 400, 500, 600; `expo-font` plugin, subset and bundled | No runtime font fetch; ₦ always from Inter |
| Animation | `react-native-reanimated` v3, `react-native-gesture-handler` | UI-thread; no core `Animated` |
| Icons | `lucide-react-native` | Section 0.6 |
| Local cache | TBD, assumed SQLite or MMKV | Offline reads and queued writes |
| Backend | TBD, assumed Supabase (Auth, Postgres, Realtime, Edge Functions) | Free tier, RLS, realtime; existing RLS pattern fits |
| Inbound email | TBD, assumed Cloudflare Email Routing and Email Worker (A21) | Raw message and headers available for DKIM and ARC |
| Auth | Google Sign-In plus email OTP via the auth provider | Matches 7.1; no passwords to store |
| Push | Expo Notifications with FCM | Android first |
| Ads | `react-native-google-mobile-ads` (AdMob) | A6 |
| Widget | TBD, assumed an Android widget library for React Native (Phase 2) | Verify custom-font and snapshot support |
| Directory delivery | Signed JSON manifest on backend storage or CDN; bundled snapshot | 7.15.6 |
| Error tracking | TBD, assumed Sentry (events carry no transaction content) | Required before launch (12.7) |
| Analytics | First-party event counts only | No transaction content in any payload |
| Tests | Jest unit tests, Detox end-to-end, parser replay suite | Existing setup; parser accuracy is a launch gate |

### 10.2 API & Integration Notes

| Service | Used for | Fallback if unavailable |
|---|---|---|
| Inbound email provider | Receiving forwarded alerts | Alerts queue at the provider; if retained too briefly, capture is lost for that window, so show the capture-health notice (7.14). Manual entry always works |
| Auth provider | Sign-in, OTP email | Existing session keeps working; new sign-in shows an error banner with "Try again" |
| AdMob | Ads | No ad shown, no empty space |
| FCM | Push | In-app strips and Needs Attention carry every prompt; push is never the only channel |
| Directory CDN | Manifest updates | Bundled snapshot and cached copy |
| Gmail (user's own) | Forwarding rule | None needed; Sparrow never connects to it |

### 10.3 Security Architecture

- **Authentication:** auth-provider JWT with refresh; no passwords stored; token held in the platform secure store; sign-out revokes the session.
- **Access enforcement:** server-side RLS on every table (9.1). The client never decides who can see what.
- **Secrets:** service-role key, webhook secret and signing key exist only on the server or the operator machine. Only public-by-design keys reach the app bundle. `.env` is in `.gitignore`.
- **Input handling:** every parsed email field is treated as data, validated by type, length and format, bound as a parameter and rendered as plain text. Narration is never markup.
- **Details and acceptance criteria:** Section 12.

| Key / variable | Purpose | Runs on | Visibility | Rotation |
|---|---|---|---|---|
| `SUPABASE_URL` | Backend endpoint | Browser/app | Public | On project change |
| `SUPABASE_ANON_KEY` | Client access, limited by RLS | App | Public by design | With any RLS incident |
| `SUPABASE_SERVICE_ROLE_KEY` | Ingest function, operator scripts | Server | Private | Quarterly |
| `INBOUND_WEBHOOK_SECRET` | Verify the email provider's webhook | Server | Private | Quarterly |
| `MANIFEST_SIGNING_KEY` | Sign the contact manifest | Operator machine | Private | Yearly, with overlapping public keys |
| `MANIFEST_PUBLIC_KEY` | Verify the manifest in the app | App | Public | With the signing key |
| `GOOGLE_WEB_CLIENT_ID` | Google Sign-In | App | Public | On project change |
| `ADMOB_APP_ID` | Ads | App | Public | On app change |
| `FCM_SERVER_CREDENTIALS` | Send push | Server | Private | Quarterly |
| `ERROR_TRACKING_DSN` | Error reports | App | Public by design | On project change |

### 10.4 Deployment & Domain

Not applicable at launch as a web product: there is no marketing site or web app. Domain decisions that do apply:

| Item | Decision |
|---|---|
| Forwarding addresses | Dedicated mail subdomain (TBD, assumed `in.` on the Sparrow domain) used only for inbound alerts |
| Auth email (OTP) | Sent from the auth provider's sender or a dedicated subdomain with SPF, DKIM and DMARC configured before the first send |
| Marketing email | None. No marketing sender exists |
| Store | Play Store listing categorised as Finance (ads) |

### 10.5 Analytics Events (first-party, counts only)

`onboarding_value_seen`, `onboarding_step_N_seen`, `activation_first_transaction`, `app_open`, `nudge_opened`, `capture_quiet_shown`, `capture_fix_started`, `permission_primer_shown{result}`, `check_shown{rule}`, `check_answer{rule, answer}`, `check_remind_later{rule}`, `report_opened`, `contact_action{type}`, `directory_update{ok}`. Ad metrics come from the ad network's dashboard, not from first-party events.

---

## 11. Notifications & Communication

| Trigger | Channel | Recipient | Content | Timing |
|---|---|---|---|---|
| First alert arrives during setup | Push (optional), in-app | User | "Your first alert is in. Sparrow caught it." | Immediate; only if the user turned on "Notify me" |
| Daily nudge | Push | User | Rotating copy (7.12) | At the user's chosen time (default 18:00); one a day; skipped if the app was opened |
| No alerts for 14 days | Push replaces the nudge; in-app strip | User | "No alerts from [Bank] for 14 days. Tap to check your setup." | Replaces that day's nudge |
| Transaction to check (Tier 1) | In-app sheet; optional push | User | "Sparrow has a transaction for you to check." | Queued (7.15.2); push max 2 a day |
| Bank now supported | Push, once | User on waitlist | "[Bank] is ready. Connect it in two minutes." | Once, when the parser ships |
| Dispute open over 14 days | In-app strip | User | "Still unresolved? You can take it to CBN" | Once |
| Sign-in code | Email via the auth provider | User | One-time code | Immediate |

User-configurable: nudge on or off and time, Pidgin variants, Tier 1 push (7.3, 7.6). Push channels: "Daily check-in" and "Transactions to check", separate so each can be muted in system settings. No marketing email or SMS exists, so no marketing consent or opt-out flow is needed. No ads in any notification.

---

## 12. Security, Privacy & Compliance

Product guidance, not legal advice. Describe legal exposure as risk, not as predicted penalties. Before launch, have counsel review the consent wording, privacy policy, terms and the auth order in A18.

v2.2 referred to requirements R1–R22 from v2.0 that were not in the file. They are rewritten below from the trigger list. R23–R28 keep their v2.2 numbers. Reconcile with any v2.0 copy you hold.

### 12.1 Applicability

Assumed user jurisdiction: Nigeria, Nigeria Data Protection Act (NDPA), regulator NDPC (A7).

| Trigger | Applies | Note |
|---|---|---|
| Cloud or serverless hosting | Yes | Backend, inbound email, push |
| Hosted database with a public client key | Yes | Assumed Supabase; RLS required |
| Collects user data | Yes | Email, transactions, references |
| Third-party SDKs and assets | Yes | AdMob, Google Sign-In, FCM, error tracking. Fonts and images are bundled, not fetched |
| Analytics, session replay, heatmaps | Analytics only | First-party counts; replay and keystroke capture never |
| SMS | No | |
| Marketing email | No | None exists |
| Email from own domain | Yes | OTP sender; inbound alerts are not sending |
| Subscriptions or payments | No | Ads only |
| User uploads | No | |
| Minors | No | 18+ gate (A8) |
| User accounts | Yes | |
| OAuth or social login | Yes | Google |
| Cookie sessions | No | Native app, token sessions |
| Password login | No | Google and OTP only |
| Admin area | No in app | Operator tooling outside the app (Section 5) |

### 12.2 Requirements

| # | Requirement | Applies because | Acceptance criterion | How to verify | Phase |
|---|---|---|---|---|---|
| R1 | Spend alerts and hard caps on backend, inbound email and push usage; kill switch for runaway jobs | Cloud hosting | Alert fires at a test threshold; hard cap set; kill switch stops the ingest function | Trigger a test threshold; flip the switch in staging | 1 |
| R2 | Rate limits: per forwarding token (TBD, assumed 200 emails a day), OTP requests, every public function | Public endpoints | The 201st email of the day is dropped and logged; the 6th OTP request in 10 minutes (TBD) is refused | Scripted flood test | 1 |
| R3 | RLS on every table before launch | Hosted DB with public key | The public key returns zero rows from every user table; user A cannot read user B | Automated test with the public key and two users | 1 |
| R4 | No service key or secret in the app bundle | Hosted DB | Bundle scan finds none; git history scan clean | Secret scan of bundle and history | 1 |
| R5 | Inbound webhook signature verified; ingest idempotent | Inbound email | Bad signature returns 401; replaying one email twice makes one transaction | Replay test | 1 |
| R6 | Email authenticity check | Forged alerts are a stated threat | A spoofed alert is stored `unverified`, excluded from totals, never opens a check sheet | Spoofed alert to a test address (criteria 6, 13) | 1 |
| R7 | Age gate with no storage on decline | Collects user data | Declining creates no account, profile or consent record | DB inspection after decline (criterion 18) | 1 |
| R8 | Consent recorded before any forwarding address is issued | NDPA consent | Address issuance fails without a `consents` row for the current version | Call the issue function without a row | 1 |
| R9 | Data subject rights in the app | NDPA | Export returns all user data including check answers and dispute fields; delete removes data within 30 days and revokes the address at once | Run both on a test account | 1 |
| R10 | Breach response process written down | NDPA | A one-page runbook names who decides, who is told and how fast; timings confirmed with counsel | Review by counsel | 1 |
| R11 | Data minimisation | Alert content is sensitive | Body deleted on parse success; failed bodies purged by day 7; full account number never stored; BVN never requested | DB inspection; purge job test | 1 |
| R12 | Ad SDK isolation | Trust promise | Non-personalised requests by default; no transaction, balance, category or account data in any ad request | Network capture during an ad session (criterion 7) | 1 |
| R13 | Approved third-party origins only | Third-party SDKs | Runtime network capture across a full app tour shows only the listed origins (backend, auth, AdMob, Google, FCM, error tracking, directory CDN) | Proxy capture | 1 |
| R14 | Transport security | Network use | HTTPS only; Android cleartext traffic disabled | Config review; proxy test | 1 |
| R15 | Tokens in secure storage | Accounts | Session tokens in Keystore-backed storage; none in plain files or logs | Device file inspection | 1 |
| R16 | Logs carry no financial content | Privacy | No amount, merchant, narration, reference, token or address in app, function or error logs | Log inspection after a test run | 1 |
| R17 | Session end | Accounts | Sign-out and account deletion invalidate the session | Reuse a token after sign-out | 1 |
| R18 | OAuth scopes | Google login | Scopes are `openid`, `email`, `profile` only; no Gmail scope | Inspect the consent screen and token | 1 |
| R19 | Untrusted input handling | Parser reads outside text | Fuzz set of malformed and markup-laden alerts never crashes the parser or renders markup | Parser fuzz tests | 1 |
| R20 | Forwarding token strength | Address is the capture secret | At least 16 characters from a CSPRNG; unique; revoked tokens discard mail | Token generation test | 1 |
| R21 | Email authentication on the OTP sender | Own-domain email | SPF, DKIM and DMARC pass before the first send | Header check on a test message | 1 |
| R22 | App lock (biometric or device credential) | Shared handsets | Decision pending. If built: lock after 1 minute in background (TBD); off by default | Device test | 2 |
| R23 | Directory manifest is signed; the app verifies it with a bundled public key and keeps the last good copy | Contact data could be tampered with | Tampered manifest rejected in test | Tamper test | 2 |
| R24 | Every directory entry has `source_url` on the bank's or CBN's own domain and `verified_at`; entries older than 90 days show the fallback | A wrong number is a safety risk | Build fails on a row missing either field; stale-entry UI test | Build check; UI test | 2 |
| R25 | Check rules run only on `verified` transactions | Forged alerts | Spoofed alert never opens a sheet | Replay test | 2 |
| R26 | Call, mail, WhatsApp, X, copy and USSD actions start from the user, open the system app and send nothing from Sparrow; the USSD action label shows before dialling | Privacy and safety | No network call from Sparrow during each action | Network inspection | 2 |
| R27 | Analytics for the check feature carry rule IDs and action types only | Privacy | No amount, merchant, bank, narration or reference in any payload | Payload inspection | 2 |
| R28 | The generated complaint message is built at render and never persisted or logged | Privacy | Absent from storage and logs | Storage and log inspection | 2 |
| R29 | Design consistency | UI product | All colours, fonts, radii and spacing come from `DESIGN.md` tokens; no undefined values; no unjustified indigo, gradient, glow or Inter-as-display; text-on-colour at least 4.5:1; ₦ renders in Inter everywhere | Design audit (12.5) plus human review on device | 1 |
| R30 | Accessibility rows from Section 13 pass | UI product | 44×44 targets, labels on every control, 130% font scale holds | Section 13 checks | 1 |

### 12.3 Security Baseline

Always: HTTPS everywhere; server-side input validation; secrets only in environment variables or server config; rate limiting on auth and public functions; parameterised queries; debug and verbose errors off in production; dependencies patched on a schedule with unused packages removed; failed sign-ins and unusual activity logged; keys rotated on the schedule in 10.3 and any leaked key revoked at once.

Accounts: managed auth provider with short-lived tokens and refresh; session expiry and revocation.

Multi-service: webhook signatures verified; the contact manifest is a signed payload verified in the app.

Not used: enterprise SSO, passkeys, service-to-service mutual TLS.

### 12.4 Deferred / Not Applicable

| Item | Why |
|---|---|
| SMS opt-in and STOP handling | No SMS |
| Marketing email unsubscribe, postal address, suppression list | No marketing email, ever |
| Subscription renewal terms | No subscriptions |
| Upload policy, takedown flow, malware scanning | No uploads |
| CSP, CORS, cookie flags, CSRF | Native app, no web UI |
| Password hashing, lockout, reset links | No password login |
| Price tampering and payment webhooks | No payments |
| Admin route role checks | No admin UI; operator tooling is outside the app and uses a service key kept off devices |
| Minors beyond the age gate | 18+ only |
| Session replay and heatmaps | Never used |
| Load balancer, read replicas | Not needed at launch scale |
| Image CDN tuning, code splitting, Lighthouse | No web surface |

### 12.5 Pre-Launch Audit Prompt

```
Audit this codebase before release. For each item, report PASS, FAIL or N/A with file and line as evidence, then fix every FAIL:
1. Spend and abuse: budget alerts and hard caps on backend, inbound email and push; per-token email rate limit; OTP throttling.
2. Data access: RLS enabled on every table; test every user table with the public key and with two different users; no service key or secret in client code or git history.
3. Ingest: webhook signature verified; replaying one email makes one transaction; a spoofed alert is stored unverified and excluded from totals and from check rules; raw bodies deleted on parse success; failed bodies purged by day 7.
4. Privacy: age decline stores nothing; consent row exists before a forwarding address is issued; export and delete work; logs contain no amounts, merchants, narrations, references or tokens.
5. Ads: non-personalised by default; capture network traffic during an ad session and confirm no transaction, balance, category or account data; no ad on the check sheet, Report, Contact My Bank, Help & Support or notice strip.
6. Third-party origins: run the app through a proxy for a full tour and list every origin contacted; fail on any not on the approved list.
7. Auth: Google scopes are openid, email and profile only; tokens are in secure storage; sign-out and deletion invalidate sessions.
8. Directory: manifest signature check rejects a tampered file; every entry has source_url and verified_at; entries older than 90 days show the fallback; call, mail and dial actions send nothing from the app.
9. Parser: run the fuzz set; confirm no crash and no markup rendering of narration; run the replay suite per bank and report accuracy.
10. Accessibility: every interactive element has an accessibilityLabel and a 44x44 target; layout holds at 130% font scale; the Money component announces "naira".
11. Automated tests: list tests that prove items 2, 3, 5 and 8, and add any that are missing.
Only audit items that apply: [R1–R21, R29, R30; R23–R28 once the check feature ships].

Design consistency audit:
1. Read DESIGN.md. List every colour, font, radius, shadow and spacing value used in the codebase that is not defined there.
2. Search for default indigo or violet colours, purple-to-blue gradients, gradient borders, blurred glow backgrounds, and Inter, Roboto or Arial used as a display face. Lora must carry display text and Inter must carry the ₦ glyph.
3. Search for any ₦ rendered in Lora or any arrow glyph rendered in Lora.
4. List every screen with a row of identical cards, a pill badge above a headline, emoji used as icons, or amber used as text on a light surface, and say whether the PRD justified it.
5. Check every text-on-colour pairing against WCAG AA 4.5:1 and list failures.
6. Scan copy for generic verbs (Empower, Unlock, Transform), placeholder names, round-number statistics and "it's not X, it's Y" phrasing.
7. Report each finding with file, line and the DESIGN.md token that should replace it. Do not change the design system itself.
```

This audit does not replace a human review of the built screens against `DESIGN.md`, on a phone, at the Phase 1 gate.

### 12.6 Security Companion Files

| File | Needed | Why |
|---|---|---|
| `AUTH.md` | Yes | User accounts: sign-up, session lifetime, sign-out, deletion |
| `SECURITY.md` | Yes | Always: no secrets in code, validate every input, rate limits, parameterised queries |
| `RLS_POLICIES.md` | Yes | Hosted DB with a public key. If Supabase: `auth.uid() = user_id` per table and operation. If the backend changes: state the equivalent mechanism |
| `ENV.md` | Yes | Table of every key from 10.3 and its rotation |
| `THREAT_MODEL.md` | Yes | Personal financial data. Cover forged alerts, a leaked forwarding address, a malicious forwarded email, a tampered contact manifest and account takeover |

These are generated in Phase 1 from this section and Section 10. The builder reads them before any task touching auth, data, keys or public functions, and a human reviews the auth, ingest and operator flows against them before launch. Where they disagree with Section 12, Section 12 wins and the file is regenerated.

### 12.7 Performance & Scale Readiness

All numeric thresholds are "TBD, assumed X".

| # | Requirement | Acceptance criterion | How to verify | Phase |
|---|---|---|---|---|
| P1 | Pagination | No endpoint returns an unbounded list; feed page size capped at 50 | API test with 5,000 rows | 1 |
| P2 | Indexes | `transactions(user_id, occurred_at desc)`, `(user_id, counterparty_key)`, unique `dedup_key` per user, `anomaly_flags(user_id, status)` exist | Query plans on seeded data | 1 |
| P3 | N+1 queries | Dashboard and list issue a fixed number of queries regardless of row count | Query log with 10 and 1,000 rows | 1 |
| P4 | Concurrent writes | Two parallel ingests of the same alert yield one row; parallel edits never lose a change | Parallel request test | 1 |
| P5 | Idempotent ingest and retries | Duplicate delivery changes nothing; failures retry | Replay the same event twice | 1 |
| P6 | Error tracking | Unhandled errors reach the tool with route context and no financial content | Throw a test error in staging | 1 |
| P7 | Backups | Automated backups, point-in-time restore where supported; restore tested once | Restore into a scratch database | 1 |
| P8 | Loading states | Skeletons on Dashboard, Transactions, Budgets, Insights | Manual review on throttled network | 1 |
| P9 | Cold start | Dashboard visible within 3 s on the baseline low-end device (assumed) | Device timing | 1 |
| P10 | App size | Release APK under 40 MB (assumed), fonts under 400 KB (A26) | Build report | 1 |
| P11 | Capture latency | P90 alert to visible at most 5 minutes (G3) | Timestamp comparison in beta | 1 |
| P12 | Background work | Purge job, insight generation and manifest build run as scheduled jobs with failure visibility | Kill a job mid-run | 2 |
| P13 | Rollback | A previous release can be restored (staged rollout plus OTA rollback) | Rehearsal in staging | 2 |
| P14 | Local cache | Dashboard opens from cache with no network | Airplane-mode test | 2 |
| P15 | Widget battery | Widget refresh adds no measurable drain over a day (assumed method) | Battery stats | 2 |

Omitted triggers are listed in 12.4.

---

## 13. Accessibility

Native app, so screen-reader support is `accessibilityLabel`, `accessibilityRole` and focus order; keyboard and ARIA rows do not apply (12.4).

- **Touch targets:** 44×44 minimum, 48×48 on primary actions; 20px icons use hit slop.
- **Labels:** every interactive element has an `accessibilityLabel`; labels on the check sheet are full sentences.
- **Money component:** announces the amount as "80,000 naira", not "N 80,000", so the glyph is never read wrongly or skipped.
- **Font scale:** layout holds at 130% on a 360dp device; `heroAmount` is capped at 1.3×, others at 1.5×. Sheets scroll and keep their buttons reachable.
- **Colour:** never the only signal. Progress bars carry a percentage; chips carry words; the check sheet carries an icon and a title.
- **Motion:** reduce-motion replaces springs and slides with `fadeIn150` and stops the mascot bob.
- **Decorative images:** mascot poses are hidden from screen readers (Section 0.10).
- **Trade-offs:** amber cannot be text on light surfaces (2.03:1), so text actions use `brandPrimaryText`. ₦ is 80% of size at body size to stay readable. The widget and notifications use system fonts.

**Verified contrast ratios** (WCAG 2.x relative luminance, computed with a script; text needs 4.5:1, non-text 3:1):

| Pair | Light | Dark |
|---|---|---|
| `primaryText` on `background` / `cardBackground` | 15.42 / 16.69 | 16.60 / 15.07 |
| `secondaryText` on `background` / `cardBackground` | 5.68 / 6.15 | 8.36 / 7.58 |
| `onBrandPrimary` on `brandPrimary` (buttons, chips) | 9.17 | 10.81 |
| `brandPrimaryText` on `background` / `cardBackground` | 6.91 / 7.48 | 10.60 / 9.62 |
| `brandPrimaryText` on `brandPrimaryTint` | 6.63 | 9.12 |
| `onBrandSecondary` on `brandSecondary` (hero, widget) | 7.82 | 5.98 |
| `brandSecondaryText` on `background` / `cardBackground` | 7.22 / 7.82 | 7.26 / 6.59 |
| `brandSecondaryText` on `brandSecondaryTint` | 6.59 | 5.98 |
| `positive` on `background` / `cardBackground` | 4.66 / 5.05 | 9.59 / 8.70 |
| `destructive` on `background` / `cardBackground` | 6.04 / 6.54 | 7.98 / 7.24 |
| `onDestructive` on `destructive` | 6.54 | 8.43 |
| `primaryText` on `brandPrimaryTint` / `brandSecondaryTint` | 14.79 / 14.06 | 14.29 / 13.66 |
| Pressed amber (`#DB9015`) with `onBrandPrimary` | 7.09 | not defined (dark pressed state TBD) |
| Non-text: `brandPrimary` fill on `brandSecondary` hero | 3.86 | 3.48 |
| Non-text: `borderStrong` on `cardBackground` / `background` | 3.70 / 3.42 | 3.70 / 4.08 |
| Category icon on 12% tint, five colours | 4.26 to 5.68 | 6.06 to 7.47 |
| `brandPrimary` on `cardBackground` (fill only, not text) | 2.03 | 9.62 |

The dark-mode value for pressed amber is not defined yet; define it when dark mode is built in Phase 3.

### 13.1 Check Sheet and Report Screen

| Item | Pass criterion |
|---|---|
| Focus and announcement | Focus lands on the title when the sheet opens; the screen reader reads title, amount, merchant and time in that order |
| Button labels | Each label is a full sentence, for example "No, this wasn't me. Open the report." |
| Escape route | Hardware back and "Remind me later" do the same; no dead end |
| Font scale | At 130% the sheet scrolls and both answer buttons stay reachable |
| Colour | Meaning is in the icon and title, not amber alone; the amber is a circle fill with an `onBrandPrimary` glyph |
| Motion | Reduce-motion replaces the sheet spring with `fadeIn150` |
| Targets | All actions 44×44 minimum; contact rows 48 tall |

---

## 14. Implementation Roadmap

Week ranges are "TBD, assumed". Phase 1 grew from v2.2's eight weeks because it now includes capture health, budget setup, the large-debit sheet, the permission primer, category rules, Help & Support and three insight rules.

**Phase 1: Core MVP (Weeks 1–10)**
- Design: create `DESIGN.md` from Section 0 before any screen is built; instruct the AI coding tool to read it before every UI task; build the token module and the `Money` component; subset and bundle Lora and Inter; confirm ₦ in every text style on a low-end device.
- Security: generate `AUTH.md`, `SECURITY.md`, `RLS_POLICIES.md`, `ENV.md`, `THREAT_MODEL.md` from Section 12; builder reads them before any auth, data, keys or public-function task.
- Parsers: collect at least 20 real alerts per Wave 1 bank (GTBank, Access, Zenith, First Bank, UBA); parsers with replay suites, narration-prefix extraction and key-normalisation cases.
- Backend: schema with RLS, auth, ingestion with webhook verification, forwarding addresses, de-duplication, authenticity check, rate limits, capture-state tracking, purge job, spend alerts and caps, backups, error tracking.
- App: splash; Welcome, Age, Consent, Sign-In; Value Promise, Bank Selection with waitlist, five forwarding steps, waiting and celebration screens, permission primer; Dashboard with multi-account toggle; Needs Attention; categorisation with Cash Withdrawal and Category Rules; manual entry add, edit and delete; budgets with budget setup; large-debit sheet; capture health; Insights with rules 4, 5 and 6; Settings including sign out, Help & Support, export and delete; AdMob only.
- Bank contact verification (no code): collect each Wave 1 bank's contacts from its own page with `source_url` and `verified_at` (Appendix A). Schema groundwork for `reference`, `counterparty_key` and the dedup-key change.
- Gates: all Phase 1 rows in 12.2 and 12.7; the 12.5 audit; human review of built screens against `DESIGN.md`; human review of auth, ingest and operator flows; legal review of consent, privacy policy and terms (including A18).
- Closed beta; measure G1, G2, G3 and G10.

**Phase 2: Engagement and Safety (Weeks 11–15)**
- Recurring detection and Ajo tracker; insight rules 1, 2, 3, 7 and 8; salary late annotation.
- Check-in nudge with Pidgin variants; home-screen widget and setup prompt.
- Transaction check (7.15): Tier 1 rules, check sheet, Report, Contact My Bank, disputed state, Safety prompts, signed directory delivery, Tier 1 push (R23–R28).
- App lock decision (R22); rollback rehearsal; local cache hardening; background job visibility.

**Phase 3: Polish and Coverage (Weeks 16–22)**
- Dark mode (define the dark pressed-amber value).
- Wave 2 parsers; iCloud, Outlook and Yahoo forwarding.
- Transfer detection between own accounts; transaction search; Insights tip card (`wave`).
- Tier 2 safety cards and Tier 3 chip; foreign-merchant allow-list; prompt-delivery test.
- Ad mediation if fill rate is under 70% (A6); accessibility audit; performance and battery review.
- Optional, after privacy review: let a user send one unparsed alert to the team, with account numbers redacted, to help fix a parser.

**Phase 4: Future Enhancements**
- iOS release (developer programme, iOS widget, APNs).
- Wave 3 banks (OPay, Moniepoint, PalmPay) by email or notification listener.
- Budget Lists (v1 shopping lists), if beta users ask for them.
- Rewarded ads, MAX mediation, direct advertisers, Lottie or Rive hero art.
- Aggregator API evaluation if revenue supports per-call cost; multi-currency.

---

## 15. Edge Cases

| Scenario | Expected Behaviour |
|---|---|
| User closes the app between Consent and Sign-In | Local age and consent discarded; asked again |
| Returning user, consent version changed | Screen 1.5 with "What changed"; no age question |
| Sign-in succeeds but the profile and consent write fails | Treated as not onboarded; retry the write; no forwarding address issued |
| Gmail confirmation code does not arrive in 2 minutes | "Still waiting" with resend guidance; no dead end |
| User is not on Gmail | "Not on Gmail?" records a waitlist row and explains what is coming |
| User picks a bank that is "Coming soon" | Waitlist sheet; one push when ready |
| User picks "Add it anyway" | Account with unknown capture; alerts land as Unparsed with "Add manually" |
| Forwarding goes silent for 14 days | Capture-health strip with "Fix it"; nudge replaced |
| Forwarding address regenerated | Old address revoked at once; mail to it discarded; account shows Needs setup until the Gmail filter is updated |
| Alert fails to parse | Unparsed item in Needs Attention; body kept at most 7 days |
| Unverified alert | Excluded from totals and check rules; Confirm or Delete in Needs Attention |
| Two identical charges in the same minute with no reference | Kept as two transactions (Message-ID in dedup key); T1-B fires |
| Debit of ₦200,000 or more arrives | Classification sheet (7.16); if it also trips a check, the check sheet comes first |
| User pays annual rent in two tranches | Both flagged; user can link them as one rent expense |
| Rent spread over 12 months | Full debit stays in the feed; one twelfth counts per period; Budgets shows a set-aside line |
| Foreign-currency card charge | Stored with its currency, excluded from ₦ totals until the foreign check is answered; "exchange rate applies" note |
| Salary arrives more than 3 days late | If expected salary day is set, annotate "Salary arrived late" |
| Salary arrives in two tranches | Both matched as salary; user can merge or link |
| STAMP DUTY debit arrives | Bank Charges; counted in the monthly stamp-duty insight |
| Ajo pattern detected | Suggest Ajo category and tracker (Phase 2) |
| Ajo payout credit arrives | Suggest Ajo Payout |
| Church / Mosque used | Only after opt-in; never in shared or exported summaries without an explicit user action |
| Payment into a savings platform | Savings Transfer debit; counts as an expense unless marked as a transfer (A19) |
| No budget set | Hero shows "Set a monthly budget" |
| Over budget | Hero turns `destructive`, "Over budget by ₦X", mascot hidden |
| New user, first two weeks | T1-A, T1-D, T1-E and Tier 3 silent; T1-B and T1-C still run |
| One transaction trips several rules | One check sheet, strongest rule first (T1-B, T1-A, T1-D, T1-C, T1-E) |
| Unverified alert looks unusual | No check sheet; Needs Attention path |
| User answers "No" to a credit | Credit-mode Report: check balance, do not send money back, ask the bank to handle any return |
| User taps "Yes" by mistake | 5-second Undo; later "Change answer" in the detail sheet |
| Reversal credit for a disputed debit | "Did your bank reverse this?"; on yes, pair and mark resolved |
| Report opened offline | Works from cached or bundled directory; no spinner |
| Bank missing from directory or entry over 90 days old | "Use the number on the back of your card" plus the CBN section |
| Device cannot place calls | Call row copies the number |
| Dispute open over 14 days | CBN section opens by default; one Dashboard line |
| Safety prompts turned off with flags pending | No new flags; pending stay in Needs Attention |
| User holds several accounts | Sheet and message use that account's bank and last 4 |
| Notification permission denied | Toggle explains how to enable it in system settings; nothing depends on push alone |
| Android 12 or lower | No runtime notification prompt; primer skipped |
| Offline | Reads from cache; manual entries queue and sync; offline banner on the Dashboard |
| Font missing the ₦ glyph on some device | The `Money` component always uses Inter for ₦; if Inter fails to load, fall back to the system font for that symbol |
| System font scale 130% or higher | Layout holds; `heroAmount` capped at 1.3×; sheets scroll |
| Insights tab before any data | Empty state with `sleepy`; stamp-duty and charge cards appear once data exists |
| Ad fails to load | Nothing shown, no gap |
| User deletes account | All data removed within 30 days; forwarding address revoked at once; session ends |

---

## 16. Change Log

| Version | Date | Author | Summary |
|---|---|---|---|
| 1.0 | May 2026 | Perez | BudgetList initial PRD: PWA, localStorage, list budgeting |
| 2.0 | October 2026 | Perez | Rewritten as Sparrow: email capture, backend ingestion, dashboard, multi-account, auto-categorisation, budgets, recurring, insights, widget, nudge, ads, design system |
| 2.1 | October 2026 | Perez | Cross-platform stance, animation tokens, Nigerian localisation, onboarding redesign, bank registry, ad engine, copy guidelines |
| 2.2 | October 2026 | Perez | Transaction Check and Bank Contact Directory (7.15), assumptions A12 to A17, goals G8 and G9, R23 to R28, Appendix A |
| 3.0 | November 2026 | Perez | Rewritten with the prd-writer structure. **Design:** amber is the primary brand colour and forest green the secondary; new token set with verified contrast; Lora primary and Inter secondary, with the finding that Lora has no ₦ glyph so ₦ is always Inter; ₦ size floor of 12px; mascot section (0.10) folded in with rules corrected. **Reconciled User Flow v1.1 and v1.2** (Section 8.3, 22 conflicts). **Added:** Splash, Consent Update, Permission Primer, Large-Debit Sheet, Ajo Tracker, Budget Setup, Help & Support, Category Rules, App Lock, Sign out, capture health (7.14), manual entry edit and delete, waitlist, Cash Withdrawal category, analytics event list, Section 12 rebuilt from the trigger list (R1 to R22 rewritten), performance rows, accessibility contrast table. **Removed:** Budget Lists, Dashboard tip card, `love` and `angry` poses, caught-up ad slot, interstitial after manual entry, three-network mediation at launch, unverified draft bank numbers. **Corrected:** auth order, Wave 1 count, prefix-to-category map, Savings Transfer direction, manual-entry time |

---

## Appendix A. Bank Contact Directory Verification Worksheet

v2.2 carried a draft list of phone numbers, emails and USSD codes pasted from memory. Most entries failed the checks that were run: several numbers had 12 digits where Nigerian numbers have 11, one email was wrong, one block code appeared in three different forms, and every USSD code had lost its leading and inner asterisks. A wrong number in a document is a risk if someone copies it into code, so the draft values are removed from this version. Nothing below ships until a row has `source_url` and `verified_at` (R24).

**Findings from the v2.2 spot-check (re-verify; do not copy into code)**

| Item | Finding | Source to confirm |
|---|---|---|
| CBN Consumer Protection email | The draft email was wrong; CBN publishes `cpd@cbn.gov.ng`. Confirm the phone line on CBN's site. CBN says complain to the bank first, then escalate if unresolved after 2 weeks (30 days in some cases) | cbn.gov.ng, complaints guidance |
| GTBank email | The draft address is not on GTBank's Help Centre, which lists a complaints and enquiries address and a separate card-hotlist address | gtbank.com Help Centre |
| GTBank block code | Sources disagree on the exact code; GTBank's own confirmation and stated requirements are needed | GTBank |

**Worksheet.** One row per institution; fill from the bank's own contact or help page.

| Institution | Wave | Phone(s) | Fraud line | Email | WhatsApp | X handle | USSD code and action | Dispute form | `source_url` | `verified_at` |
|---|---|---|---|---|---|---|---|---|---|---|
| GTBank | 1 | | | | | | | | | |
| Access Bank | 1 | | | | | | | | | |
| Zenith Bank | 1 | | | | | | | | | |
| First Bank | 1 | | | | | | | | | |
| UBA | 1 | | | | | | | | | |
| CBN Consumer Protection | all | | n/a | | n/a | n/a | n/a | | | |
| Wave 2 institutions (Fidelity, FCMB, Union, Stanbic IBTC, Ecobank, Wema, ALAT, Sterling, Polaris, Heritage, Keystone, Providus, Jaiz, Kuda, V Bank, Carbon) | 3 | one row each, Phase 3 | | | | | | | | |

**Procedure per bank:** open the bank's own contact or help page; copy numbers, email and USSD code exactly, including asterisks and `#`; record the page URL as `source_url` and the date as `verified_at`; add the entry to the manifest; sign and publish. Repeat quarterly and whenever a bank announces a change. Neobanks with in-app support only set `in_app_only`.
