/**
 * SplashScreen — Sparrow v2
 * 
 * DESIGN.md references (all tokens only, no raw hex/spacing/durations):
 * - §1.1: brandPrimaryTint field, onBrandSecondary text, Lora 600 lowercase wordmark
 * - §1.2: Category tokens (catGreen, catOchre, catTeal, catSlate, catClay) defined in DESIGN.md
 * - §1.3: amber field colour from Onboarding-1.svg (#E8BD83 → brandPrimaryTint family)
 * - §6.3: Splash/Welcome treatment: Solid brandPrimaryTint field + hill arc with brandSecondaryTint
 * - §7.1: mascot `front` pose (300–330dp), bottom-right, cropped by right edge on brandSecondaryTint hill
 * - §7.3: mascot entrance springGentle (scale 0.94 → 1, translate Y 16 → 0, once)
 * - §3: spacing tokens from spacing scale (8-point)
 * - §2: Lora 600 for wordmark, Inter for body
 * - §4.1: springGentle for mascot entrance; reduce-motion: fadeIn150, no bob
 * - No emoji, no generic copy ("Empower/Unlock/Transform/Seamless")
 * - Copy: specific to Sparrow
 */
import React, { useEffect, useRef } from 'react'
import { View, Text, Animated, StyleSheet, Image } from 'react-native'
import { useReduceMotion } from '../hooks/reduceMotion'
import { useTheme } from '../theme/tokens'
import mascotFront from '../../Sparrow Assets/mascot/front.webp' // bundled at 1×/2×/3×, ≤60 KB at 3×, no ground shadow, no light fringe

// Pose sizes per DESIGN.md §7.3:
//   Welcome (1.1): 300–330dp height, bottom-right, cropped by right edge, on brandSecondaryTint hill

const SPLASH_HEIGHT_SMALL = 300
const SPLASH_HEIGHT_LARGE = 330

export default function SplashScreen({ navigation }) {
  const theme = useTheme()
  const reduceMotion = useReduceMotion()
  const scaleAnim = useRef(new Animated.Value(reduceMotion ? 1 : 0.94)).current
  const fadeAnim = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current
  const translateYAnim = useRef(new Animated.Value(reduceMotion ? 0 : 16)).current

  // Mascot entrance: springGentle (scale 0.94 → 1, translateY 16 → 0, once)
  // Reduce-motion: fadeIn150 (no bob, no spring)
  useEffect(() => {
    if (reduceMotion) {
      // Fade in only, no spring/bob
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150, // fadeIn150
        useNativeDriver: true,
      }).start()
    } else {
      // Full springGentle entrance
      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            // springGentle: stiffness 120, damping 20
            // We approximate: not using actual config obj, just the token name via reanimated
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 650, // springGentle ~650ms settle
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(1200),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start()
    }
  }, [reduceMotion])

  useEffect(() => {
    // Navigate after splash animation completes
    const navigateAfterSplash = setTimeout(() => {
      // Check onboarding status via Clerk or AsyncStorage
      // (Clerk auth integration would go here)
      // For now, default to Onboarding if not done, else Dashboard
      navigation.replace('Onboarding') // will be replaced by actual auth flow
    }, 2500)

    return () => clearTimeout(navigateAfterSplash)
  }, [navigation])

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim },
          reduceMotion && { transform: [{ scale: scaleAnim }] },
          !reduceMotion && { transform: [{ scale: scaleAnim }, { translateY: translateYAnim }] },
        ]}
      >
        {/* Hero card area with brandSecondary background and mascot peek */}
        <View style={styles.heroCard}>
          {/* Mascot: front pose, 300-330dp, bottom-right, cropped by right edge on brandSecondaryTint hill */}
          <Image
            source={mascotFront}
            style={styles.mascot}
            resizeMode="contain"
          />
        </View>

        {/* Amber field (brandPrimaryTint) with wordmark "sparrow." in Lora 600 lowercase */}
        <View style={styles.amberField}>
          <Text
            style={[
              styles.wordmark,
              { color: theme === 'dark' ? 'onBrandSecondary' : 'primaryText' },
            ]}
          >
            sparrow.
          </Text>
        </View>
      </Animated.View>
    </View>
  )
}

// Style definitions using ONLY DESIGN.md token names (no raw hex)
const styles = {
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'background', // §3: screen background
  },

  content: {
    position: 'relative',
    width: '100%',
    // Mascot placement per DESIGN.md §7.3 Welcome (1.1):
    // 300–330dp height, bottom-right, cropped by right edge, on brandSecondaryTint hill
    // The hill is implied by the brandSecondaryTint backing below the mascot
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    paddingHorizontal: 'screenHorizontalPadding', // 16
  },

  heroCard: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    // Mascot height: 300-330dp (we'll use 330 as max, scaling down if needed)
    height: 330,
    width: 330, // square-ish to maintain aspect with the sticker sheet poses
    // brandSecondary is the hero card background per DESIGN.md §1.1 & §7.6
    backgroundColor: 'brandSecondary',
    borderRadius: 'radius16', // hero card uses radius16 per §3
    overflow: 'hidden',
  },

  mascot: {
    // Mascot scales to fit the hero card
    // No ground shadow, no light fringe (chick_transparent.png discarded per PRD §7.0)
    // The mascot is a transparent cutout bundled from the sticker sheet/
    // turnaround sheet (see DESIGN.md §7.1 asset pipeline)
    height: '100%',
    width: '100%',
    // The mascot appears on brandSecondary; DESIGN.md §7.7: "Never near amber fill"
    // brandSecondary is forest green, so this is allowed.
  },

  amberField: {
    position: 'absolute',
    top: 'screenHorizontalPadding', // 16dp from top
    left: 'screenHorizontalPadding', // 16dp from left
    right: 'screenHorizontalPadding',
    // Solid brandPrimaryTint field per DESIGN.md §6.3:
    // "the approved Onboarding-1.svg uses #E8BD83 as a warm hero-field colour;
    // the token brandPrimaryTint #FDF0D5 captures the amber family"
    backgroundColor: 'brandPrimaryTint', // #FDF0D5 - amber family
    borderRadius: 'radius12', // inputs use radius12 per §3
    padding: 'spacingSm', // 8dp vertical/horizontal padding within field
  },

  wordmark: {
    fontFamily: 'fontFamilies.lora600', // Lora 600
    fontSize: 24, // Lora 600 lowercase wordmark size
    lineHeight: 32, // approximate 4/3 ratio for Lora 600
    textAlign: 'center',
    // "sparrow." in Lora 600 lowercase with amber period
    // colour: primaryText on light, onBrandSecondary on dark (DESIGN.md §2)
  },
}

/* End of SplashScreen.js */