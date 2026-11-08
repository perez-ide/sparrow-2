export const PROMO_WIDTH = 1080
export const PROMO_HEIGHT = 1920
export const PROMO_FPS = 30
export const PROMO_DURATION_FRAMES = 900 // Exact 30.0s @ 30fps

// Beat-Sync Editing Skill: 124 BPM -> 14.516 frames per beat
export const BPM = 124
export const FRAMES_PER_BEAT = (60 / BPM) * PROMO_FPS

/**
 * Exact Design Tokens from v2/src/constants/theme.ts & v2/src/app/(tabs)/*.tsx
 */
export const TOKENS = {
  brandPrimary: '#F5A623',
  brandPrimaryDark: '#DB9015',
  onBrandPrimary: '#1A1200',
  brandPrimaryText: '#7A4A00',
  brandPrimaryTint: '#FDF0D5',

  brandSecondary: '#1F5D3A',
  brandSecondaryDark: '#143F27',
  onBrandSecondary: '#FFFFFF',
  brandSecondaryText: '#1F5D3A',
  brandSecondaryTint: '#E4EEE7',

  primaryText: '#17201A',
  secondaryText: '#5A645D',
  background: '#F7F6F0',
  darkBackground: '#040B07',
  darkStageGlow: '#165836',
  cardBackground: '#FFFFFF',

  positive: '#2E7D4F',
  destructive: '#B3261E',
  onDestructive: '#FFFFFF',
  separator: '#E6E4DA',
  borderStrong: '#7F877F',

  // Category tokens from v2/src/app/(tabs)/insights.tsx
  catGreen: '#2E7D4F',
  catOchre: '#9A6400',
  catTeal: '#1F7A7A',
  catSlate: '#4B5E6B',
  catClay: '#A5532E',
} as const

export const MOTION = {
  springSnappy: { mass: 0.9, stiffness: 280, damping: 26 },
  springGentle: { mass: 1, stiffness: 120, damping: 20 },
  springRolodex: { mass: 1, stiffness: 190, damping: 22 },
  springChassis: { mass: 1.15, stiffness: 115, damping: 18 },
} as const

export const FONTS = {
  serif: '"Lora", Georgia, "Times New Roman", serif',
  sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
} as const

/**
 * Exact 30-day matrix states from v2/src/app/(tabs)/index.tsx
 */
export const BUDGET_CYCLE_GRID: Array<Array<'ok' | 'over' | 'left'>> = [
  ['ok', 'ok', 'ok', 'over', 'ok', 'ok'],
  ['ok', 'ok', 'over', 'ok', 'ok', 'ok'],
  ['ok', 'ok', 'ok', 'over', 'ok', 'ok'],
  ['left', 'left', 'left', 'left', 'left', 'left'],
  ['left', 'left', 'left', 'left', 'left', 'left'],
]

/**
 * Exact 12-month stacked capsule data from v2/src/app/(tabs)/insights.tsx
 */
export const CASHFLOW_MONTHS = [
  { m: 'Jan', inc: 42, exp: 30 },
  { m: 'Feb', inc: 48, exp: 34 },
  { m: 'Mar', inc: 38, exp: 28 },
  { m: 'Apr', inc: 52, exp: 35 },
  { m: 'May', inc: 46, exp: 32 },
  { m: 'Jun', inc: 56, exp: 38 },
  { m: 'Jul', inc: 50, exp: 36 },
  { m: 'Aug', inc: 60, exp: 40 },
  { m: 'Sep', inc: 54, exp: 34 },
  { m: 'Oct', inc: 64, exp: 42 },
  { m: 'Nov', inc: 72, exp: 44, selected: true },
  { m: 'Dec', inc: 24, exp: 16 },
]
