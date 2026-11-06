// DESIGN.md — Sparrow Design System (Source of Truth)
// Primary Font: Lora (Lora_400Regular, Lora_500Medium, Lora_600SemiBold, Lora_700Bold)
// Secondary Font: Inter (Inter_400Regular, Inter_500Medium, Inter_600SemiBold)
// Brand Wordmark Font: Inter_800ExtraBold with #F5A623 orange dot

import { useColorScheme } from 'react-native'

export const lightColours = {
  // Brand tokens
  brandPrimary: '#F5A623',
  onBrandPrimary: '#1A1200',
  brandPrimaryText: '#7A4A00',
  brandPrimaryTint: '#FDF0D5',
  brandSecondary: '#1F5D3A',
  onBrandSecondary: '#FFFFFF',
  brandSecondaryText: '#1F5D3A',
  brandSecondaryTint: '#E4EEE7',

  // Surface tokens
  primaryText: '#17201A',
  secondaryText: '#5A645D',
  background: '#F7F6F0',
  cardBackground: '#FFFFFF',

  // Semantic money tokens
  positive: '#2E7D4F',
  destructive: '#B3261E',
  onDestructive: '#FFFFFF',

  // UI Neutrals
  separator: '#E6E4DA',
  borderStrong: '#7F877F',
  scrim: 'rgba(0, 0, 0, 0.4)',
  adLabelBg: '#E6E4DA',
  warning: '#F5A623',
}

export const darkColours = {
  brandPrimary: '#FFB84D',
  onBrandPrimary: '#1A1200',
  brandPrimaryText: '#FFB84D',
  brandPrimaryTint: '#2B2210',
  brandSecondary: '#2A7048',
  onBrandSecondary: '#FFFFFF',
  brandSecondaryText: '#5FB488',
  brandSecondaryTint: '#1B2A22',

  primaryText: '#F2F5F3',
  secondaryText: '#A5B3AA',
  background: '#0F1713',
  cardBackground: '#17211B',

  positive: '#6FCF97',
  destructive: '#FF8A80',
  onDestructive: '#1A0A09',

  separator: '#26322B',
  borderStrong: '#6F7A72',
  scrim: 'rgba(0, 0, 0, 0.6)',
  adLabelBg: '#26322B',
  warning: '#FFB84D',
}

// 5 Canonical Category Tokens (DESIGN.md §1.2)
export const categoryColoursLight = {
  catGreen: '#2E7D4F', // Food, Health, Savings Transfer, all Income
  catOchre: '#9A6400', // Eating Out, Shopping, Ajo / Thrift
  catTeal: '#1F7A7A',  // Transport, Airtime & Data, Generator & Fuel
  catSlate: '#4B5E6B', // Electricity, DSTV, Internet, Bank Charges, Cash, Other
  catClay: '#A5532E',  // Rent, School Fees, Family Support, Church/Mosque
}

export const categoryColoursDark = {
  catGreen: '#6FCF97',
  catOchre: '#FFB84D',
  catTeal: '#5CCBCB',
  catSlate: '#9FB4C2',
  catClay: '#F09A74',
}

export const colors = lightColours
export const colours = lightColours
export const categoryColors = categoryColoursLight
export const categoryColours = categoryColoursLight

export const fontFamilies = {
  // Primary Font Family — Lora
  lora400: 'Lora_400Regular',
  lora500: 'Lora_500Medium',
  lora600: 'Lora_600SemiBold',
  lora700: 'Lora_700Bold',
  serif: 'Lora_400Regular',
  serifMedium: 'Lora_500Medium',
  serifSemiBold: 'Lora_600SemiBold',
  serifBold: 'Lora_700Bold',

  // Secondary Font Family — Inter (+ ExtraBold for Wordmark)
  inter400: 'Inter_400Regular',
  inter500: 'Inter_500Medium',
  inter600: 'Inter_600SemiBold',
  inter800: 'Inter_800ExtraBold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  sansBold: 'Inter_600SemiBold',
  sansExtraBold: 'Inter_800ExtraBold',
}

export const typography = {
  // Primary hierarchy — Lora
  heroAmount: {
    fontFamily: fontFamilies.lora600,
    fontSize: 36,
    lineHeight: 44,
    fontWeight: '600' as const,
  },
  screenTitle: {
    fontFamily: fontFamilies.lora600,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600' as const,
  },
  sectionHeading: {
    fontFamily: fontFamilies.lora600,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  cardTitle: {
    fontFamily: fontFamilies.lora600,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  amount: {
    fontFamily: fontFamilies.inter600,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as const,
  },
  button: {
    fontFamily: fontFamilies.inter600,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as const,
  },

  // Secondary hierarchy — Inter
  body: {
    fontFamily: fontFamilies.inter400,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  caption: {
    fontFamily: fontFamilies.inter400,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  microLabel: {
    fontFamily: fontFamilies.inter600,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
    letterSpacing: 0.8,
  },
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  screenHorizontalPadding: 16,
  cardInternalPadding: 16,
  heroCardPadding: 20,
  gapBetweenCards: 12,
  gapBetweenSections: 24,
  minTarget: 44,
  primaryTarget: 52,
}

export const radii = {
  radius8: 8,
  radius12: 12,
  radius16: 16,
  radius24: 24,
  radius999: 999,
}

export const motion = {
  springSnappy: { mass: 1, stiffness: 300, damping: 28 },
  springGentle: { mass: 1, stiffness: 120, damping: 20 },
  easeOut200: 200,
  easeInOut320: 320,
  sheetOpen: 280,
  sheetClose: 220,
  fadeIn150: 150,
  celebrate: 1200,
}

export const scale = {
  heroAmountRatio: 1.3,
  otherRatio: 1.5,
  layoutBreakpoint: 130,
}

export const lora = {
  nairaSizePercent: 0.6,
  nairaFloorPx: 12,
  tabularNums: true,
}

export interface Theme {
  mode: 'light' | 'dark'
  colors: typeof lightColours
  colours: typeof lightColours
  categoryColors: typeof categoryColoursLight
  categoryColours: typeof categoryColoursLight
  typography: typeof typography
  spacing: typeof spacing
  radii: typeof radii
  motion: typeof motion
  fontFamilies: typeof fontFamilies
  lora: typeof lora
}

export function useTheme(): Theme {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'

  const activeColors = isDark ? darkColours : lightColours
  const activeCategory = isDark ? categoryColoursDark : categoryColoursLight

  return {
    mode: isDark ? 'dark' : 'light',
    colors: activeColors,
    colours: activeColors,
    categoryColors: activeCategory,
    categoryColours: activeCategory,
    typography,
    spacing,
    radii,
    motion,
    fontFamilies,
    lora,
  }
}
