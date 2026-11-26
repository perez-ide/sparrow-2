import React, { useEffect, useRef } from 'react'
import { Animated, Image, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { SparrowWordmark } from '../../components/SparrowWordmark'
import { MASCOT } from '../../constants/mascot'

/**
 * Full-screen Sparrow splash shown while checking the initial cloud session.
 */
export function BudgetSplashView() {
  return (
    <View style={styles.splashContainer}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 402 874"
          preserveAspectRatio="none"
        >
          <Defs>
            <LinearGradient
              id="budgetSplashGrad"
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
          <Rect
            x="0"
            y="0"
            width="402"
            height="874"
            fill="url(#budgetSplashGrad)"
          />
        </Svg>
      </View>

      <View style={styles.splashCenter}>
        <SparrowWordmark variant="light" size="lg" />
      </View>

      <View style={styles.splashMascotDock} pointerEvents="none">
        <Image
          source={MASCOT.splashPeek}
          style={styles.splashMascotImage}
          resizeMode="contain"
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </View>
    </View>
  )
}

/**
 * Warm-sand skeleton loader shown after sign-in while budgets are syncing.
 */
export function BudgetSkeletonLoader() {
  const pulse = useRef(new Animated.Value(0.45)).current

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    )
    anim.start()
    return () => anim.stop()
  }, [pulse])

  return (
    <Animated.View style={[styles.skeletonWrap, { opacity: pulse }]}>
      <View style={styles.skeletonCard}>
        <View style={styles.skeletonRowBetween}>
          <View style={styles.skeletonCol}>
            <View style={[styles.bar, { width: 82, height: 10 }]} />
            <View style={[styles.bar, { width: 112, height: 22 }]} />
          </View>
          <View style={[styles.skeletonCol, { alignItems: 'flex-end' }]}>
            <View style={[styles.bar, { width: 68, height: 10 }]} />
            <View style={[styles.bar, { width: 96, height: 22 }]} />
          </View>
        </View>
        <View style={[styles.bar, { width: '100%', height: 7, borderRadius: 999 }]} />
        <View style={styles.skeletonRowBetween}>
          <View style={[styles.bar, { width: 120, height: 18, borderRadius: 999 }]} />
          <View style={[styles.bar, { width: 78, height: 12 }]} />
        </View>
      </View>

      <View style={styles.skeletonSearch}>
        <View style={[styles.bar, { width: '55%', height: 12 }]} />
      </View>

      {[0, 1, 2].map((idx) => (
        <View key={idx} style={styles.skeletonListCard}>
          <View style={styles.skeletonListTop}>
            <View style={styles.skeletonDot} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={[styles.bar, { width: idx === 1 ? '48%' : '62%', height: 15 }]} />
              <View style={[styles.bar, { width: '74%', height: 11 }]} />
              <View style={[styles.bar, { width: '44%', height: 10 }]} />
            </View>
            <View style={[styles.bar, { width: 34, height: 20, borderRadius: 6 }]} />
          </View>
          <View style={[styles.bar, { width: '100%', height: 6, borderRadius: 999 }]} />
        </View>
      ))}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#174D36',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  splashCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  splashMascotDock: {
    position: 'absolute',
    bottom: -14,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  splashMascotImage: {
    width: 190,
    height: 150,
  },
  skeletonWrap: {
    gap: 12,
  },
  skeletonCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 12,
  },
  skeletonRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skeletonCol: {
    gap: 6,
  },
  skeletonSearch: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    justifyContent: 'center',
  },
  skeletonListCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 10,
  },
  skeletonListTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  skeletonDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5DFD0',
  },
  bar: {
    backgroundColor: '#EAE4D5',
    borderRadius: 6,
  },
})
