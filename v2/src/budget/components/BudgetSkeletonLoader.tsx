import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

interface BudgetSkeletonLoaderProps {
  contentOnly?: boolean
}

export function BudgetSkeletonLoader({
  contentOnly = false,
}: BudgetSkeletonLoaderProps) {
  const pulse = useRef(new Animated.Value(0.45)).current

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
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
    animation.start()
    return () => animation.stop()
  }, [pulse])

  const body = (
    <Animated.View style={[styles.listsWrap, { opacity: pulse }]}>
      {/* Overview Card Skeleton */}
      <View style={styles.overviewCard}>
        <View style={styles.rowBetween}>
          <View style={styles.col}>
            <View style={[styles.bar, { width: 88, height: 10 }]} />
            <View style={[styles.bar, { width: 112, height: 22, marginTop: 6 }]} />
          </View>
          <View style={[styles.col, { alignItems: 'flex-end' }]}>
            <View style={[styles.bar, { width: 68, height: 10 }]} />
            <View style={[styles.bar, { width: 96, height: 22, marginTop: 6 }]} />
          </View>
        </View>
        <View style={[styles.bar, { width: '100%', height: 8, borderRadius: 999 }]} />
        <View style={styles.rowBetween}>
          <View style={[styles.bar, { width: 118, height: 20, borderRadius: 999 }]} />
          <View style={[styles.bar, { width: 92, height: 12 }]} />
        </View>
      </View>

      {/* Search Bar Skeleton */}
      <View style={styles.searchSkeleton}>
        <View style={[styles.bar, { width: 16, height: 16, borderRadius: 8 }]} />
        <View style={[styles.bar, { width: '55%', height: 13 }]} />
      </View>

      {/* Budget List Card Skeletons */}
      {[0, 1, 2].map((idx) => (
        <View key={idx} style={styles.listCard}>
          <View style={styles.rowBetween}>
            <View style={styles.listLeft}>
              <View style={styles.dot} />
              <View style={{ flex: 1, gap: 6 }}>
                <View
                  style={[
                    styles.bar,
                    { width: idx === 0 ? '58%' : idx === 1 ? '46%' : '64%', height: 15 },
                  ]}
                />
                <View style={[styles.bar, { width: '72%', height: 11 }]} />
                <View style={[styles.bar, { width: '44%', height: 10 }]} />
              </View>
            </View>
            <View style={[styles.bar, { width: 34, height: 20, borderRadius: 6 }]} />
          </View>
          <View style={[styles.bar, { width: '100%', height: 6, borderRadius: 999 }]} />
        </View>
      ))}
    </Animated.View>
  )

  if (contentOnly) {
    return body
  }

  return (
    <View
      style={styles.fullContainer}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading your budgets"
    >
      <Animated.View style={[styles.headerRow, { opacity: pulse }]}>
        <View style={{ gap: 6 }}>
          <View style={[styles.bar, { width: 108, height: 24 }]} />
          <View style={[styles.bar, { width: 96, height: 12 }]} />
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.bar, { width: 96, height: 38, borderRadius: 999 }]} />
          <View style={[styles.bar, { width: 38, height: 38, borderRadius: 19 }]} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.segmentSkeleton, { opacity: pulse }]}>
        <View style={[styles.segmentPill, styles.segmentPillActive]} />
        <View style={styles.segmentPill} />
        <View style={styles.segmentPill} />
      </Animated.View>

      {body}
    </View>
  )
}

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segmentSkeleton: {
    flexDirection: 'row',
    backgroundColor: '#F5F0E4',
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 4,
  },
  segmentPill: {
    flex: 1,
    height: 32,
    borderRadius: 9,
  },
  segmentPillActive: {
    backgroundColor: '#FFFFFF',
  },
  listsWrap: {
    gap: 12,
  },
  overviewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  col: {
    gap: 2,
  },
  searchSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 12,
  },
  listLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5DFD2',
  },
  bar: {
    backgroundColor: '#EAE4D7',
    borderRadius: 6,
  },
})

export default BudgetSkeletonLoader
