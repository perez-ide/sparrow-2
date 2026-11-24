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

  // Keep all React Native Web <Modal> portals centered inside the 430px mobile frame
  // and ensure the browser tab favicon always uses the Sparrow app icon.
  React.useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return

    const viewportMeta = document.querySelector('meta[name="viewport"]')
    if (viewportMeta) {
      viewportMeta.setAttribute(
        'content',
        'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no'
      )
    }

    if (!document.getElementById('sparrow-mobile-modal-constraint')) {
      const style = document.createElement('style')
      style.id = 'sparrow-mobile-modal-constraint'
      style.textContent = `
        html, body { background-color: #111A15; touch-action: manipulation; }
        input, textarea, select { font-size: 16px !important; }
        div[aria-modal="true"] {
          max-width: 430px !important;
          width: 100% !important;
          margin: 0 auto !important;
          left: 0 !important;
          right: 0 !important;
          overflow: hidden !important;
        }
      `
      document.head.appendChild(style)
    }

    if (!document.getElementById('sparrow-web-favicon')) {
      const faviconAsset = require('../../assets/favicon.png') as
        | string
        | { uri?: string }
        | number
      const faviconHref =
        typeof faviconAsset === 'string'
          ? faviconAsset
          : typeof faviconAsset === 'object' && faviconAsset?.uri
          ? faviconAsset.uri
          : '/sparrow-favicon.png?v=sparrow2'

      document
        .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]')
        .forEach((node) => {
          if (node.getAttribute('href') === '/favicon.ico') {
            node.parentNode?.removeChild(node)
          }
        })

      const iconLink = document.createElement('link')
      iconLink.id = 'sparrow-web-favicon'
      iconLink.rel = 'icon'
      iconLink.type = 'image/png'
      iconLink.href = faviconHref
      document.head.appendChild(iconLink)
    }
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
    <View style={styles.webBackdrop}>
      <View style={styles.mobileViewport}>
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
          <Stack.Screen name="budget" />
        </Stack>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#111A15' : undefined,
  },
  mobileViewport: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
