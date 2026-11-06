import React from 'react'
import { View, Text, StyleSheet, ViewStyle } from 'react-native'
import { useTheme } from '../theme/tokens'

interface SparrowWordmarkProps {
  /** 'dark' renders dark text (#1E1E1E) for warm canvases; 'light' renders cream text (#ECDADA) for dark green canvases */
  variant?: 'dark' | 'light'
  /** Size preset: 'sm' (onboarding/dashboard header) or 'lg' (centered Splash screen) */
  size?: 'sm' | 'lg'
  style?: ViewStyle
}

/**
 * Sparrow Wordmark (`sparrow.`)
 * - Lowercase `sparrow` in Inter ExtraBold (`Inter_800ExtraBold`)
 * - Orange period dot (`#F5A623` `brandPrimary`)
 */
export function SparrowWordmark({
  variant = 'dark',
  size = 'sm',
  style,
}: SparrowWordmarkProps) {
  const { colors, fontFamilies } = useTheme()

  const textColor = variant === 'light' ? '#ECDADA' : '#1E1E1E'
  const fontSize = size === 'lg' ? 44 : 23
  const dotSize = size === 'lg' ? 10 : 6

  return (
    <View
      style={[styles.row, style]}
      accessibilityRole="header"
      accessibilityLabel="Sparrow"
    >
      <Text
        style={[
          styles.word,
          {
            fontFamily: fontFamilies.inter800,
            fontSize,
            lineHeight: fontSize * 1.1,
            color: textColor,
          },
        ]}
      >
        sparrow
      </Text>
      <View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: colors.brandPrimary,
            marginBottom: size === 'lg' ? 8 : 4,
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  word: {
    letterSpacing: -1.1,
    fontWeight: '800',
  },
  dot: {
    marginLeft: 2,
  },
})

export default SparrowWordmark
