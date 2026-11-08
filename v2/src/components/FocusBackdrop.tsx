/**
 * FocusBackdrop
 *
 * Shared scrim rendered behind every menu, dropdown, sheet and modal.
 * Darkens the rest of the screen by 20% and applies a 20% blur
 * so the user's attention stays on the menu or modal that is open.
 *
 * Usage: drop it in as the FIRST child of a full-screen modal/menu container.
 * Pass `onPress` to make the scrim tap-to-dismiss.
 */
import React, { useEffect, useRef } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import { BlurView } from 'expo-blur'

export const FOCUS_DIM_OPACITY = 0.2
export const FOCUS_BLUR_INTENSITY = 20

export default function FocusBackdrop({
  onPress,
  accessibilityLabel = 'Close menu',
}: {
  onPress?: () => void
  accessibilityLabel?: string
}) {
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start()
  }, [opacity])

  return (
    <Animated.View
      pointerEvents={onPress ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFill, { opacity }]}
    >
      <BlurView
        intensity={FOCUS_BLUR_INTENSITY}
        tint="dark"
        blurMethod="dimezisBlurView"
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, styles.dim]} />
      {onPress ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
        />
      ) : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  dim: {
    backgroundColor: `rgba(16, 12, 4, ${FOCUS_DIM_OPACITY})`,
  },
})
