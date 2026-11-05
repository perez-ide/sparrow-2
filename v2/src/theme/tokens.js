// Sparrow v2 — Token Theme (DESIGN.md source of truth)
// NO raw hex colours, raw spacing values, or raw animation durations.
// Every value below is a token name referenced from DESIGN.md §1–§4.
// This file is the single source of truth for all screen components.

/**
 * Colours — mapped 1:1 from DESIGN.md §1.1 and §1.2/§1.3 rules.
 * Never import or reference raw hex values in component files.
 */
export const colours = {
  // Brand colours (Amber = primary, Forest Green = secondary)
  brandPrimary: 'brandPrimary',        // #F5A623 - primary button, progress fill
  onBrandPrimary: 'onBrandPrimary',    // #1A1200 - text/icons on brandPrimary
  brandPrimaryText: 'brandPrimaryText',// #7A4A00 - text on light amber surfaces
  brandSecondary: 'brandSecondary',    // #1F5D3A - hero card, widget bg, toggle track
  onBrandSecondary: 'onBrandSecondary',// #FFFFFF - text/icons on brandSecondary
  brandSecondaryText: 'brandSecondaryText',// #1F5D3A - green text on surfaces
  brandSecondaryTint: 'brandSecondaryTint',// #E4EEE7 - Welcome hill, mascot backing
  brandPrimaryTint: 'brandPrimaryTint',// #FDF0D5 - active tab, soft highlights
  // Surface colours
  background: 'background',            // #F7F6F0 - screen background (light)
  cardBackground: 'cardBackground',    // #FFFFFF - cards, tab bar, bottom sheets
  // Money colours
  positive: 'positive',                // #2E7D4F - income amounts, positive balance
  destructive: 'destructive',          // #B3261E - delete, error, over-budget
  onDestructive: 'onDestructive',     // #FFFFFF - text on destructive fills
  // UI neutral colours
  separator: 'separator',              // #E6E4DA - dividers, card borders
  borderStrong: 'borderStrong',        // #7F877F - input borders, checkbox outlines
  scrim: 'scrim',                      // rgba(0,0,0,0.4) - behind sheets/modals
  adLabelBg: 'adLabelBg',              // #E6E4DA - background of mandatory "Ad" label
  // Warning is an alias of brandPrimary per DESIGN.md §1.3 rule 1
  warning: 'brandPrimary',
};

/**
 * Category colour tokens — from DESIGN.md §1.2 (5 canonical tokens).
 * Used on 40×40 circle icons for list categories.
 */
export const categoryColours = {
  catGreen: 'catGreen',    // #2E7D4F / #6FCF97
  catOchre: 'catOchre',    // #9A6400 / #FFB84D
  catTeal: 'catTeal',      // #1F7A7A / #5CCBCB
  catSlate: 'catSlate',    // #4B5E6B / #9FB4C2
  catClay: 'catClay',      // #A5532E / #F09A74
};

/**
 * Typography tokens — from DESIGN.md §2.
 * All fonts are bundled (Lora 600 SemiBold, Inter 400/500/600).
 * No raw pixel sizes beyond the token system.
 */
export const typography = {
  // Lora serif — headlines, section titles, money figures
  heroAmount: 'heroAmount',        // Lora 36 / 44, weight 600, onBrandSecondary/primaryText
  screenTitle: 'screenTitle',      // Lora 26 / 32, weight 600, primaryText
  sectionHeading: 'sectionHeading',// Lora 22 / 28, weight 600, primaryText
  cardTitle: 'cardTitle',          // Lora 18 / 24, weight 600, primaryText

  // Inter sans — body, captions, buttons, inputs
  amount: 'amount',                // Inter 15 / 20, weight 600, primaryText/positive
  body: 'body',                    // Inter 15 / 22, weight 400, primaryText
  button: 'button',                // Inter 15 / 20, weight 600, context-dependent
  caption: 'caption',              // Inter 13 / 18, weight 400, secondaryText
  microLabel: 'microLabel',        // Inter 11 / 14, weight 500, secondaryText, ALL CAPS, letter-spacing 0.5
};

/**
 * Spacing & layout tokens — from DESIGN.md §3.
 * All values are from the 8-point scale: 4, 8, 12, 16, 20, 24, 32
 */
export const spacing = {
  // 8-point scale
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  // Derived from DESIGN.md §3 constants
  screenHorizontalPadding: 16,     // Card internal / screen side padding
  cardInternalPadding: 16,         // General card padding (hero card: 20)
  gapBetweenCards: 12,             // Gap between adjacent cards
  gapBetweenSections: 24,          // Gap between screen sections
  radius8: 8,                      // Inputs, chips, segmented control, small buttons
  radius12: 12,                    // Cards, row groups, buttons
  radius16: 16,                    // Hero card, bottom-sheet top corners
  radius999: 999,                  // Pills, progress bars, checkboxes, icon circles

  // Minimum touch target per DESIGN.md §3
  minTarget: 44,                   // 44×44 minimum (48×48 on primary actions)
};

/**
 * Motion / animation tokens — from DESIGN.md §4.1.
 * Durations are referenced by name; the actual values are defined in the DESIGN.md token system.
 * React Native's react-native-reanimated v3 uses these token names.
 */
export const motion = {
  springSnappy: 'springSnappy',      // mass 1, stiffness 300, damping 28 — sheet content, chip tap, tab bar
  springGentle: 'springGentle',      // mass 1, stiffness 120, damping 20 — hero counter, progress fill, mascot entrance
  easeOut200: 'easeOut200',          // cubic-bezier(0,0,0.2,1), 200ms — chip appear, toggles, badges
  easeInOut320: 'easeInOut320',      // cubic-bezier(0.4,0,0.2,1), 320ms — tab transitions, sheet dismiss
  sheetOpen: 'sheetOpen',            // cubic-bezier(0.32,0.72,0,1), 280ms — bottom sheet open
  sheetClose: 'sheetClose',          // ease-in, 220ms — bottom sheet close
  fadeIn150: 'fadeIn150',            // opacity 0→1, ease-out, 150ms — skeleton-to-content, reduce-motion
  celebrate: 'celebrate',            // springGentle + confetti burst, up to 1200ms — Connected Celebration only
};

/**
 * Font family names for react-native-paper or expo-font bundling.
 * These map to the bundled fonts: Lora_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold
 */
export const fontFamilies = {
  lora600: 'Lora_600SemiBold',
  loraRegular: 'Lora_600SemiBold', // Lora only has 600 in the subset
  inter400: 'Inter_400Regular',
  inter500: 'Inter_500Medium',
  inter600: 'Inter_600SemiBold',
};

/**
 * Golden ratio / scale constants from DESIGN.md.
 * heroAmount is capped at 1.3× system font scale; everything else 1.5×; layouts hold at 130%.
 */
export const scale = {
  heroAmountRatio: 1.3,   // capped system scale multiplier
  otherRatio: 1.5,        // everything else scale multiplier
  layoutBreakpoint: 130,  // percentage — layouts must hold at 130% zoom
};

/**
 * Lora typography constants (DESIGN.md §2).
 * The ₦ naira sign always renders in Inter, even inside Lora headlines.
 * Figures aligning/animating use fontVariant: ['tabular-nums'].
 */
export const lora = {
  nairaSizePercent: 0.6,   // ₦ renders at 60% of figure size, 12px floor at 15px body
  nairaFloorPx: 12,        // 12px floor for ₦ symbol
  tabularNums: true,       // use tabular figures for aligning/animating amounts
};

/**
 * Colour contrast rules (DESIGN.md §1.3 & §8).
 * These are guidelines, not code values — but useful for verification.
 */
export const contrast = {
  amberOnCardBackground: '2.03:1',   // amber on cardBackground — fill only
  amberOnBackground: '1.87:1',       // amber on background — fill only
  brandSecondaryTextOnWhite: '7.8:1',// brandSecondaryText on white
  borderStrongMin: '3:1',            // minimum for input borders/checkbox outlines
};

/* End of tokens.js */