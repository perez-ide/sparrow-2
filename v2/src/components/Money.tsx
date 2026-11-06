/**
 * Money Component — Sparrow v2
 * - Primary digits rendered in Lora (`Lora_600SemiBold` by default) with tabular-nums
 * - ₦ symbol rendered in Inter (`Inter_600SemiBold`) at 60% of the figure's size (12px floor)
 *   because the Lora font lacks the U+20A6 ₦ glyph.
 */
import React from 'react'
import { Text, StyleSheet, TextStyle, AccessibilityProps } from 'react-native'
import { fontFamilies } from '../theme/tokens'

export interface MoneyProps extends AccessibilityProps {
  /** Amount in Kobo or Naira. If isKobo is true, amount is divided by 100 */
  amount: number
  /** Whether the amount is passed in kobo (integer) */
  isKobo?: boolean
  /** Number of decimal places (default: 0 for integer/hero amounts, 2 for transaction rows) */
  decimals?: number
  /** Base text style for color, fontSize, fontFamily */
  style?: TextStyle
  /** Custom symbol (defaults to ₦) */
  symbol?: string
  /** Whether to show sign for negative/positive (+ / -) */
  showSign?: boolean
}

export function Money({
  amount,
  isKobo = false,
  decimals = 0,
  style,
  symbol = '₦',
  showSign = false,
  ...accessibilityProps
}: MoneyProps) {
  const nairaVal = isKobo ? amount / 100 : amount
  const isNegative = nairaVal < 0
  const absVal = Math.abs(nairaVal)

  const formattedDigits = absVal.toLocaleString('en-NG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  const baseFontSize = (style?.fontSize as number) || 16
  const symbolFontSize = Math.max(12, Math.round(baseFontSize * 0.6))
  const color = style?.color

  const signPrefix = isNegative ? '−' : showSign && nairaVal > 0 ? '+' : ''
  const accessibilityLabel = `${isNegative ? 'minus ' : ''}${formattedDigits} naira`

  return (
    <Text
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="text"
      style={[styles.container, style]}
      {...accessibilityProps}
    >
      {signPrefix}
      <Text
        style={[
          styles.symbol,
          {
            fontSize: symbolFontSize,
            color: color || style?.color,
          },
        ]}
      >
        {symbol}
      </Text>
      <Text
        style={[
          styles.digits,
          style,
          {
            fontFamily: style?.fontFamily || fontFamilies.lora600,
            fontVariant: ['tabular-nums'],
          },
        ]}
      >
        {formattedDigits}
      </Text>
    </Text>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  symbol: {
    fontFamily: fontFamilies.inter600,
    includeFontPadding: false,
    marginRight: 2,
  },
  digits: {
    fontFamily: fontFamilies.lora600,
    includeFontPadding: false,
  },
})

export default Money
