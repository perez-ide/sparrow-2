import React from 'react'
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import {
  useFonts,
  Lora_400Regular,
  Lora_500Medium,
  Lora_600SemiBold,
  Lora_700Bold,
} from '@expo-google-fonts/lora'
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter'
import { useTheme } from '../theme/tokens'

export default function RootLayout() {
  const theme = useTheme()
  const [fontTimedOut, setFontTimedOut] = React.useState(false)

  const [fontsLoaded, fontError] = useFonts({
    Lora_400Regular,
    Lora_500Medium,
    Lora_600SemiBold,
    Lora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_800ExtraBold,
  })

  // Safety timer: Never leave mobile users stuck on an infinite loading spinner
  // if font loading is delayed, blocked, or offline.
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setFontTimedOut(true)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  // On Web, fonts load non-blockingly via standard CSS preconnect + display:swap.
  // Rendering is never gated on font promises on web, eliminating blank/spinner freezes.
  const isReady = Platform.OS === 'web' || fontsLoaded || !!fontError || fontTimedOut

  if (!isReady) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.brandSecondary} />
      </View>
    )
  }

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'none',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
