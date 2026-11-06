import React from 'react'
import {
  View,
  StyleSheet,
  Image,
  ImageSourcePropType,
  ViewStyle,
} from 'react-native'

interface AnimatedMascotStageProps {
  source: ImageSourcePropType
  size?: number
  haloSize?: number
  haloColor?: string
  haloSecondaryColor?: string
  style?: ViewStyle
  floatDistance?: number
  accessibilityLabel?: string
}

/**
 * Static Mascot Stage (all animations removed per user request).
 */
export function AnimatedMascotStage({
  source,
  size = 280,
  haloSize = 310,
  haloColor = 'rgba(255,255,255,0.28)',
  style,
  accessibilityLabel = 'Sparrow mascot',
}: AnimatedMascotStageProps) {
  return (
    <View
      style={[
        styles.container,
        { width: Math.max(size, haloSize), height: Math.max(size, haloSize) },
        style,
      ]}
    >
      <View
        style={[
          styles.halo,
          {
            width: haloSize,
            height: haloSize,
            borderRadius: haloSize / 2,
            backgroundColor: haloColor,
          },
        ]}
      />
      <Image
        source={source}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  halo: {
    position: 'absolute',
  },
})
