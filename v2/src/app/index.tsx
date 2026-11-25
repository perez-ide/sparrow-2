import React, { useEffect } from 'react'
import {
  View,
  StyleSheet,
  Image,
  StatusBar,
  Pressable,
} from 'react-native'
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg'
import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import { MASCOT } from '../constants/mascot'
import { preloadCoreAssets } from '../constants/preloadAssets'
import { SparrowWordmark } from '../components/SparrowWordmark'
import StandaloneBudgetScreen from './budget'

/**
 * 0.1 Splash Screen
 * Exact match to `Sparrow Assets/Splash Screen.svg`:
 * - LinearGradient x1="0" y1="0" x2="402" y2="874"
 *   stop offset="0.449691" stop-color="#174D36"
 *   stop offset="1" stop-color="#416E43"
 * - No extra circles
 * - Centered `sparrow.` wordmark (#ECDADA + #F5A623 dot)
 * - Peeking mascot anchored at bottom
 */
export default function SplashScreen() {
  const router = useRouter()
  const isStandaloneBudget = Boolean(
    Constants.expoConfig?.extra?.standaloneBudget
  )

  useEffect(() => {
    if (isStandaloneBudget) return
    preloadCoreAssets()
    const timer = setTimeout(() => {
      router.replace('/onboarding/welcome')
    }, 1400)

    return () => clearTimeout(timer)
  }, [isStandaloneBudget])

  if (isStandaloneBudget) {
    return <StandaloneBudgetScreen />
  }

  return (
    <Pressable
      style={styles.container}
      onPress={() => router.replace('/onboarding/welcome')}
      accessibilityRole="button"
      accessibilityLabel="Sparrow Splash Screen. Tap to continue."
    >
      <StatusBar barStyle="light-content" backgroundColor="#174D36" />

      {/* Exact diagonal SVG LinearGradient from Splash Screen.svg */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 402 874" preserveAspectRatio="none">
          <Defs>
            <LinearGradient
              id="splashGrad"
              x1="0"
              y1="0"
              x2="402"
              y2="874"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0.449691" stopColor="#174D36" />
              <Stop offset="1" stopColor="#416E43" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="402" height="874" fill="url(#splashGrad)" />
        </Svg>
      </View>

      <View style={styles.centerStage}>
        <SparrowWordmark variant="light" size="lg" />
      </View>

      <View style={styles.mascotDock}>
        <Image
          source={MASCOT.splashPeek}
          style={styles.mascotImage}
          resizeMode="contain"
          accessibilityLabel="Sparrow mascot peeking from the bottom edge"
        />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#174D36',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  centerStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 48,
  },
  mascotDock: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  mascotImage: {
    width: 397,
    height: 224,
    marginBottom: -4,
  },
})
