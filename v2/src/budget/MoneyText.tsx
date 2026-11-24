import React from 'react'
import { Text, TextStyle, StyleProp } from 'react-native'
import { useTheme } from '../theme/tokens'

interface MoneyTextProps {
  kobo: number
  fontSize?: number
  lineHeight?: number
  family?: 'serif' | 'sans'
  weight?: '400' | '500' | '600' | '700'
  color?: string
  showSign?: boolean
  strikethrough?: boolean
  forceDecimals?: boolean
  style?: StyleProp<TextStyle>
}

/**
 * Renders Nigerian Naira amounts per DESIGN.md §2:
 * - The Naira sign (₦, U+20A6) always uses Inter at 60% of the figure's size (min 12px)
 *   because Lora lacks the ₦ glyph cleanly across mobile web fonts.
 * - Digits use tabular numerals (`tabular-nums`) and `en-NG` formatting.
 */
export function MoneyText({
  kobo,
  fontSize = 15,
  lineHeight,
  family = 'sans',
  weight = '600',
  color,
  showSign = true,
  strikethrough = false,
  forceDecimals = false,
  style,
}: MoneyTextProps) {
  const { colors, fontFamilies } = useTheme()
  const resolvedColor = color || colors.primaryText

  const absKobo = Math.abs(Math.round(kobo || 0))
  const hasCents = forceDecimals || absKobo % 100 !== 0
  const nairaValue = absKobo / 100
  const digits = nairaValue.toLocaleString('en-NG', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })

  const symbolSize = Math.max(12, Math.round(fontSize * 0.6))
  const isNegative = kobo < 0 && showSign

  const digitFamily =
    family === 'serif'
      ? weight === '700'
        ? fontFamilies.serifBold
        : weight === '500'
        ? fontFamilies.serifMedium
        : weight === '400'
        ? fontFamilies.serif
        : fontFamilies.serifSemiBold
      : weight === '500'
      ? fontFamilies.inter500
      : weight === '400'
      ? fontFamilies.inter400
      : fontFamilies.inter600

  const spokenAmount = `${isNegative ? 'minus ' : ''}${digits} naira`

  return (
    <Text
      accessibilityLabel={spokenAmount}
      style={[
        {
          fontFamily: digitFamily,
          fontSize,
          lineHeight: lineHeight ?? Math.round(fontSize * 1.25),
          color: resolvedColor,
          fontVariant: ['tabular-nums'],
          textDecorationLine: strikethrough ? 'line-through' : 'none',
        },
        style,
      ]}
    >
      {isNegative ? '-' : ''}
      <Text
        style={{
          fontFamily: fontFamilies.inter600,
          fontSize: symbolSize,
          color: resolvedColor,
          textDecorationLine: strikethrough ? 'line-through' : 'none',
        }}
      >
        {'\u20A6'}
      </Text>
      {digits}
    </Text>
  )
}

export default MoneyText
