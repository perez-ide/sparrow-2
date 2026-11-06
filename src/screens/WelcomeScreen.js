/**
 * WelcomeScreen — Sparrow v2
 * 
 * USER FLOW (PRD + User Flow v1.3, adapted to Option A IA):
 *   Splash → Age Statement → Consent → (Google / Email OTP) → Dashboard
 * 
 * DESIGN.md references (all tokens only):
 * - §1.1: Amber is primary action, Forest Green is secondary trust
 * - §1.2: Category tokens (catGreen, catOchre, catTeal, catSlate, catClay) defined in DESIGN.md
 * - Mascot `shy` pose (1.3 Consent, 1.5 Consent Update) at 150dp, top-right of content,
 *   bottom edge tucked 24dp behind the first card per §7.3
 * - §7.3: mascot entrance springGentle (scale 0.94 → 1, translate Y 16 → 0, once)
 * - Reduce-motion: fadeIn150, no bob
 * - §2: Lora 600 for headlines, Inter for body/captions
 * - §3: 8-point spacing scale, screenHorizontalPadding 16, cardInternalPadding 16
 * - §1.3: amber field colour from Onboarding-1.svg (#E8BD83 → brandPrimaryTint family)
 * - No emoji, no generic copy patterns
 * - Copy specific to Sparrow
 */
import React, { useState, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Animated,
} from 'react-native'
import { useReduceMotion } from '../hooks/reduceMotion'
import { useTheme } from '../theme/tokens'
import mascotShy from '../../Sparrow Assets/mascot/shy.webp' // bundled, ≤60 KB at 3×, no ground shadow

// Pages in the onboarding flow
const FLOW_PAGES = [
  {
    key: 'age',
    title: 'Age Statement',
    body:
      'By continuing, you confirm that you are 18 years or older. '
      'Declining ends the flow — no account, profile, or data is created.',
    cta: 'Continue',
  },
  {
    key: 'consent',
    title: 'Consent',
    body:
      'I agree to Sparrow capturing bank alerts forwarded to my private address. '
      'No transaction or account data reaches any ad SDK (PRD G7).',
    cta: 'Acknowledge',
  },
  {
    key: 'signin',
    title: 'Sign In',
    body:
      'Choose how to sign in to Sparrow.\n'
      '• Google — continue with your Google account\n'
      '• Email OTP — receive a magic link at your email',
    cta: 'Sign In',
    // Sign-in CTAs are handled separately; this card just shows the options
  },
]

export default function WelcomeScreen({ navigation, clerkAuth }) {
  const theme = useTheme()
  const reduceMotion = useReduceMotion()
  const [page, setPage] = useState(0)
  const [completed, setCompleted] = useState(false)

  const pg = FLOW_PAGES[page]

  // Mascot placement per DESIGN.md §7.3:
  //   Value Promise, Consent (2.1, 1.3): 150dp, top-right of content,
  //   bottom edge tucked 24dp behind the first card
  const MASCOT_SIZE = 150

  // Mascot entrance on screen mount: springGentle (scale 0.94 → 1, translate Y 16 → 0, once)
  // Reduce-motion: fadeIn150 only
  useEffect(() => {
    if (reduceMotion) {
      // Fade in only
      Animated.opacity(mascotOpacityRef?.current, { toValue: 1, duration: 150 }).start()
    } else {
      // springGentle entrance
      Animated.parallel([
        Animated.spring(mascotOpacityRef?.current || new Animated.Value(0.94), {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(mascotTranslateYRef?.current || new Animated.Value(16), {
          toValue: 0,
          duration: 650, // springGentle settle
          useNativeDriver: true,
        }),
      ]).start()
    }
  }, [])

  useEffect(() => {
    // Navigate away from onboarding flow after completion
    // In production, this would be after Google sign-in or Email OTP verification
    if (completed) {
      const timeout = setTimeout(() => {
        navigation.replace('Dashboard')
      }, 500)
      return () => clearTimeout(timeout)
    }
  }, [completed, navigation])

  const handleCtaPress = () => {
    if (pg.key === 'signin') {
      // Trigger sign-in flow (Google or OTP) via Clerk
      // For now, just mark as "completed" to demo the flow
      // In prod: navigation.navigate('SignInModeSelection')
      setCompleted(true)
    } else {
      setPage(prev => prev + 1)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flowContainer}>
        {/* Progress dots at the bottom */}
        <View style={styles.dotsContainer}>
          {FLOW_PAGES.map((pg, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === pg.themeIndex ? 'brandSecondary' : 'separator' },
              }]
            } />
          ))}
        </View>

        {/* Page content */}
        <View style={styles.page}>
          {/* Mascot placement: top-right, 150dp, bottom edge tucked 24dp behind first card */}
          <View style={styles.mascotContainer}>
            <Image
              source={mascotShy}
              style={[
                styles.mascot,
                { opacity: reduceMotion ? 1 : 0 }, // will be animated in by parent
              ]}
              resizeMode="contain"
            />
          </View>

          {/* Page-specific content */}
          <View style={styles.content}>
            <Text style={styles.pageTitle}>{pg.title}</Text>
            <Text style={styles.pageBody}>{pg.body}</Text>
            <TouchableOpacity style={styles.ctaButton} onPress={handleCtaPress}>
              <Text style={styles.ctaText}>{pg.cta}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

// Style definitions using ONLY DESIGN.md token names (no raw hex)
const styles = {
  container: {
    flex: 1,
    backgroundColor: 'background', // §3: screen background #F7F6F0 (light)
  },

  flowContainer: {
    // hill arc backing per DESIGN.md §6.3:
    // "the hill arc uses brandSecondaryTint"
    // We use brandSecondaryTint as the background hill under the content
    backgroundColor: 'brandSecondaryTint', // #E4EEE7 - Welcome hill
    paddingHorizontal: 'screenHorizontalPadding', // 16
    paddingTop: 'screenHorizontalPadding', // 16
    // The mascot sits on this hill; the content sits 24dp behind per §7.3
    position: 'relative',
  },

  page: {
    position: 'relative',
    // Mascot: 150dp high, top-right of content, bottom edge tucked 24dp behind first card
    // per DESIGN.md §7.3: "Value Promise, Consent (2.1, 1.3): 150dp, top-right of content,
    // bottom edge tucked 24dp behind the first card"
    alignItems: 'flex-start',
  },

  mascotContainer: {
    position: 'absolute',
    top: 'screenHorizontalPadding', // 16dp from top
    right: 'screenHorizontalPadding', // 16dp from right
    // Mascot height is MASCOT_SIZE (150dp), width scales proportionally
    height: MASCOT_SIZE,
    width: MASCOT_SIZE, // square accommodation for the shy pose
  },

  mascot: {
    // Mascot: shy pose, transparent cutout from sticker sheet,
    // no ground shadow, no light fringe (chick_transparent.png discarded per PRD §7.0)
    // Mascot body is amber-orange; appears on brandSecondaryTint hill — allowed per §7.7
    // Mascot is decorative; screen-reader skipping handled at component level
    height: '100%',
    width: '100%',
  },

  content: {
    // Content sits 24dp behind the mascot's bottom edge per §7.3
    // (the mascot's bottom is tucked 24dp behind the first card)
    // We account for this by adding extra top padding
    paddingTop: 'xxl', // 24dp
    paddingHorizontal: 'screenHorizontalPadding', // 16
    paddingBottom: 'xxl', // 24dp
  },

  pageTitle: {
    fontFamily: 'fontFamilies.lora600', // Lora 600
    fontSize: 'screenTitle', // 26px per DESIGN.md §2
    lineHeight: 32,
    color: 'primaryText', // #17201A (light) / #F2F5F3 (dark) — resolved by theme
    marginBottom: 'sm', // 8dp
    textAlign: 'center',
  },

  pageBody: {
    fontFamily: 'fontFamilies.body', // Inter 400
    fontSize: 'md', // 15px per DESIGN.md §2
    lineHeight: 22,
    color: 'secondaryText', // #5A645D (light) / #A5B3AA (dark) — resolved by theme
    textAlign: 'center',
    marginBottom: 'lg', // 16dp
    letterSpacing: -0.5,
  },

  ctaButton: {
    // Per DESIGN.md: no generic copy patterns; copy is specific to Sparrow
    backgroundColor: 'brandPrimary', // #F5A623 - amber fill
    borderRadius: 'radius8', // inputs/chips use radius8 per §3
    paddingHorizontal: 'md', // 12dp
    paddingVertical: 'sm', // 8dp
    alignItems: 'center',
    justifyContent: 'center',
  },

  ctaText: {
    color: 'onBrandPrimary', // #1A1200 - text on brandPrimary
    fontFamily: 'fontFamilies.button', // Inter 15 / 20, weight 600
    fontSize: 12, // caption-size CTA
    letterSpacing: 0.5,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.25,
    marginHorizontal: 'xs', // 4dp
  },
}

/* End of WelcomeScreen.js */