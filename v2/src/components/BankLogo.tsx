import React from 'react'
import { View, Image, StyleSheet, StyleProp, ViewStyle, ImageStyle } from 'react-native'
import { getBankLogo } from '../constants/bankLogos'

interface BankLogoProps {
  bankId: string
  size?: number
  style?: StyleProp<ViewStyle>
  imageStyle?: StyleProp<ImageStyle>
  backgroundColor?: string
  borderRadius?: number
}

export function BankLogo({
  bankId,
  size = 36,
  style,
  imageStyle,
  backgroundColor = 'transparent',
  borderRadius = 8,
}: BankLogoProps) {
  const logoSource = getBankLogo(bankId)

  if (!logoSource) {
    return (
      <View
        style={[
          styles.fallbackContainer,
          {
            width: size,
            height: size,
            borderRadius,
            backgroundColor: backgroundColor === 'transparent' ? '#EAE5D9' : backgroundColor,
          },
          style,
        ]}
      />
    )
  }

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor,
        },
        style,
      ]}
    >
      <Image
        source={logoSource}
        style={[
          styles.image,
          {
            width: size,
            height: size,
            borderRadius,
          },
          imageStyle,
        ]}
        resizeMode="contain"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fallbackContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
})
