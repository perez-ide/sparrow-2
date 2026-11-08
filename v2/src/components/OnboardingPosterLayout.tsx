import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Image,
  ImageSourcePropType,
  StatusBar,
} from 'react-native'
import { Feather, FeatherIconName } from './FeatherIcon'
import { colors, fontFamilies } from '../theme/tokens'

export interface FloatingTag {
  label: string
  icon?: FeatherIconName
  top?: number
  bottom?: number
  left?: number
  right?: number
  rotate?: string
}

export interface OnboardingPalette {
  bg: string
  blob: string
  buttonBg: string
  buttonEdge: string
  dotActive: string
  dotInactive: string
  textPrimary: string
  textSecondary: string
  tagBg: string
  tagBorder: string
  iconBadgeBg: string
}

/**
 * Multi-color onboarding palettes:
 * - Translucent floating tag backgrounds ('rgba(255, 255, 255, 0.48)')
 * - Themed icon accents matching each screen's palette
 */
export const ONBOARDING_PALETTES: Record<string, OnboardingPalette> = {
  pink: {
    bg: '#FFADD8',
    blob: '#FFD4EC',
    buttonBg: '#F48BC3',
    buttonEdge: '#E574B1',
    dotActive: '#C83E8B',
    dotInactive: 'rgba(200, 62, 139, 0.25)',
    textPrimary: '#1A1317',
    textSecondary: '#3E2F37',
    tagBg: 'rgba(255, 255, 255, 0.48)',
    tagBorder: 'rgba(229, 116, 177, 0.55)',
    iconBadgeBg: 'rgba(244, 139, 195, 0.45)',
  },
  lavender: {
    bg: '#D7CDF2',
    blob: '#EAE4FC',
    buttonBg: '#C4B7E8',
    buttonEdge: '#B0A0DE',
    dotActive: '#6E56B8',
    dotInactive: 'rgba(110, 86, 184, 0.25)',
    textPrimary: '#171420',
    textSecondary: '#38334A',
    tagBg: 'rgba(255, 255, 255, 0.48)',
    tagBorder: 'rgba(176, 160, 222, 0.55)',
    iconBadgeBg: 'rgba(196, 183, 232, 0.48)',
  },
  mint: {
    bg: '#CBEAD9',
    blob: '#E5F6EC',
    buttonBg: '#A6DBC0',
    buttonEdge: '#8BCBAA',
    dotActive: '#1F5D3A',
    dotInactive: 'rgba(31, 93, 58, 0.24)',
    textPrimary: '#142019',
    textSecondary: '#2E4538',
    tagBg: 'rgba(255, 255, 255, 0.48)',
    tagBorder: 'rgba(139, 203, 170, 0.55)',
    iconBadgeBg: 'rgba(166, 219, 192, 0.48)',
  },
  buttercup: {
    bg: '#F7DF9C',
    blob: '#FDF0CA',
    buttonBg: '#ECC96E',
    buttonEdge: '#DFB753',
    dotActive: '#9E6E06',
    dotInactive: 'rgba(158, 110, 6, 0.24)',
    textPrimary: '#1E190E',
    textSecondary: '#463C27',
    tagBg: 'rgba(255, 255, 255, 0.48)',
    tagBorder: 'rgba(223, 183, 83, 0.55)',
    iconBadgeBg: 'rgba(236, 201, 110, 0.48)',
  },
  sky: {
    bg: '#C5E2F6',
    blob: '#E4F2FC',
    buttonBg: '#9DC9EA',
    buttonEdge: '#82B6DE',
    dotActive: '#1E5B94',
    dotInactive: 'rgba(30, 91, 148, 0.24)',
    textPrimary: '#121C24',
    textSecondary: '#2D4152',
    tagBg: 'rgba(255, 255, 255, 0.48)',
    tagBorder: 'rgba(130, 182, 222, 0.55)',
    iconBadgeBg: 'rgba(157, 201, 234, 0.48)',
  },
  peach: {
    bg: '#F9C4AF',
    blob: '#FDE2D7',
    buttonBg: '#F0A487',
    buttonEdge: '#E38E6E',
    dotActive: '#A8431F',
    dotInactive: 'rgba(168, 67, 31, 0.24)',
    textPrimary: '#211510',
    textSecondary: '#4A342B',
    tagBg: 'rgba(255, 255, 255, 0.48)',
    tagBorder: 'rgba(227, 142, 110, 0.55)',
    iconBadgeBg: 'rgba(240, 164, 135, 0.48)',
  },
}

/**
 * Computes the fill percentage (0..1) for each of the 3 macro top progress bars
 * in the simplified 5-step flow:
 * - Bar 0: Meet Sparrow (pageIndex 0 -> 100%)
 * - Bar 1: Account (pageIndex 1 Sign Up, 2 Banks -> 50%, 100%)
 * - Bar 2: Connect (pageIndex 3 Connect Gmail, 4 Listening -> 50%, 100%)
 */
export function getThreeBarFills(pageIndex: number): [number, number, number] {
  const bar1 = pageIndex >= 0 ? 1 : 0
  const bar2 = Math.max(0, Math.min(1, pageIndex / 2))
  const bar3 = Math.max(0, Math.min(1, (pageIndex - 2) / 2))
  return [bar1, bar2, bar3]
}

interface OnboardingPosterLayoutProps {
  palette: OnboardingPalette
  mascotSource: ImageSourcePropType
  mascotSize?: number
  /** 'center' (default) or 'right-edge' (peeking from right corner of screen) */
  mascotAlign?: 'center' | 'right-edge'
  floatingTags?: FloatingTag[]
  /** Mascot speech bubble (keep it to 8 words or fewer) */
  speech?: string
  eyebrow?: string
  title: string
  subtitle?: string
  /** Global onboarding page index (0..8) used to compute the 3-bar progress header */
  statusActiveIndex?: number
  statusTotal?: number
  totalDots?: number
  activeDotIndex?: number
  nextLabel?: string
  onNext?: () => void
  nextDisabled?: boolean
  onBack?: () => void
  onSwipeNext?: () => void
  onSwipePrev?: () => void
  rightHeaderLabel?: string
  onRightHeaderPress?: () => void
  children?: React.ReactNode
  hideBottomBar?: boolean
  /** Optional boolean when embedded inside the unified horizontal ScrollView pager */
  embeddedInPager?: boolean
}

export function OnboardingPosterLayout({
  palette,
  mascotSource,
  mascotSize = 310,
  mascotAlign = 'center',
  floatingTags = [],
  speech,
  eyebrow,
  title,
  subtitle,
  statusActiveIndex = 0,
  totalDots = 3,
  activeDotIndex = 0,
  nextLabel = 'Next',
  onNext,
  nextDisabled = false,
  onBack,
  rightHeaderLabel,
  onRightHeaderPress,
  children,
  hideBottomBar = false,
  embeddedInPager = false,
}: OnboardingPosterLayoutProps) {
  const macroFills = getThreeBarFills(statusActiveIndex)

  const Wrapper = embeddedInPager ? View : SafeAreaView

  return (
    <Wrapper style={[styles.safe, { backgroundColor: palette.bg }]}>
      {!embeddedInPager ? (
        <StatusBar barStyle="dark-content" backgroundColor={palette.bg} />
      ) : null}

      {/* Giant bottom-left sweeping circle matching the Behance reference */}
      <View
        pointerEvents="none"
        style={[
          styles.bottomLeftBlob,
          { backgroundColor: palette.blob },
        ]}
      />

      {!embeddedInPager ? (
        <>
          {/* 3-Bar Top Progress Bar (3 screens | 2 screens | 4 screens) */}
          <View style={styles.statusProgressRow}>
            {macroFills.map((fill, idx) => (
              <View
                key={idx}
                style={[
                  styles.statusTrack,
                  { backgroundColor: palette.dotInactive },
                ]}
              >
                <View
                  style={[
                    styles.statusFill,
                    {
                      width: `${Math.round(fill * 100)}%`,
                      backgroundColor:
                        fill >= 1 ? palette.dotActive : palette.textPrimary,
                    },
                  ]}
                />
              </View>
            ))}
          </View>

          {/* Top Header with sparrow. wordmark (Inter ExtraBold + orange dot) and Back/Skip */}
          <View style={styles.topHeader}>
            <View style={styles.topLeftRow}>
              {onBack ? (
                <Pressable
                  onPress={onBack}
                  style={styles.topIconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                >
                  <Feather
                    name="arrow-left"
                    size={19}
                    color={palette.textPrimary}
                  />
                </Pressable>
              ) : null}
              <Text style={[styles.logoWordmark, { color: palette.textPrimary }]}>
                sparrow<Text style={styles.logoDot}>.</Text>
              </Text>
            </View>

            {rightHeaderLabel && onRightHeaderPress ? (
              <Pressable
                onPress={onRightHeaderPress}
                style={styles.skipBtn}
                accessibilityRole="button"
              >
                <Text style={[styles.skipText, { color: palette.textPrimary }]}>
                  {rightHeaderLabel}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.topPlaceholder} />
            )}
          </View>
        </>
      ) : null}

      {/* Upper Illustration Stage — Oversized mascot + translucent themed icon tooltips */}
      <View
        style={[
          styles.illustrationZone,
          mascotAlign === 'right-edge' && styles.illustrationZoneRightEdge,
        ]}
      >
        {floatingTags.map((tag, i) => (
          <View
            key={i}
            style={[
              styles.floatingTag,
              {
                backgroundColor: palette.tagBg,
                borderColor: palette.tagBorder,
                top: tag.top,
                bottom: tag.bottom,
                left: tag.left,
                right: tag.right,
                transform: tag.rotate ? [{ rotate: tag.rotate }] : undefined,
              },
            ]}
          >
            {tag.icon ? (
              <View
                style={[
                  styles.floatingTagIconWrap,
                  { backgroundColor: palette.iconBadgeBg },
                ]}
              >
                <Feather name={tag.icon} size={12} color={palette.dotActive} />
              </View>
            ) : null}
            <Text
              style={[
                styles.floatingTagText,
                { color: palette.textPrimary },
              ]}
            >
              {tag.label}
            </Text>
          </View>
        ))}

        {speech ? (
          <View
            style={[
              mascotAlign === 'right-edge'
                ? styles.speechBubbleRightEdge
                : styles.speechBubbleCentered,
              { borderColor: palette.tagBorder },
            ]}
          >
            <Text style={[styles.speechText, { color: palette.textPrimary }]}>
              {speech}
            </Text>
            <View
              style={[
                mascotAlign === 'right-edge'
                  ? styles.speechTailPointingRight
                  : styles.speechTailPointingDown,
                {
                  backgroundColor: '#FFFFFF',
                  borderColor: palette.tagBorder,
                },
              ]}
            />
          </View>
        ) : null}

        <Image
          source={mascotSource}
          style={[
            { width: mascotSize, height: mascotSize },
            mascotAlign === 'right-edge' && styles.mascotPeekingRightEdge,
          ]}
          resizeMode="contain"
        />
      </View>

      {/* Lower Content Stage — Nested inside the bottom-left sweeping circle */}
      <View style={styles.bottomZone}>
        <View style={styles.textBlock}>
          {eyebrow ? (
            <View
              style={[
                styles.eyebrowPill,
                {
                  backgroundColor: palette.tagBg,
                  borderColor: palette.tagBorder,
                },
              ]}
            >
              <Text style={[styles.eyebrowText, { color: palette.dotActive }]}>
                {eyebrow}
              </Text>
            </View>
          ) : null}

          <Text style={[styles.title, { color: palette.textPrimary }]}>
            {title}
          </Text>

          {subtitle ? (
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              {subtitle}
            </Text>
          ) : null}

          {children ? <View style={styles.childrenSlot}>{children}</View> : null}
        </View>

        {!hideBottomBar && onNext ? (
          <View style={styles.footerRow}>
            {/* Left page indicator dots */}
            <View style={styles.dotsRow}>
              {Array.from({ length: totalDots }).map((_, idx) => {
                const isActive = idx === activeDotIndex
                return (
                  <View
                    key={idx}
                    style={[
                      styles.dot,
                      isActive
                        ? {
                            width: 26,
                            backgroundColor: palette.dotActive,
                          }
                        : {
                            width: 8,
                            backgroundColor: palette.dotInactive,
                          },
                    ]}
                  />
                )
              })}
            </View>

            {/* Right tinted pill button */}
            <Pressable
              onPress={onNext}
              disabled={nextDisabled}
              style={[
                styles.nextButton,
                {
                  backgroundColor: palette.buttonBg,
                  borderColor: palette.buttonEdge,
                  opacity: nextDisabled ? 0.42 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: nextDisabled }}
              accessibilityLabel={nextLabel}
            >
              <Text
                style={[styles.nextButtonText, { color: palette.textPrimary }]}
              >
                {nextLabel}
              </Text>
              <Feather
                name="arrow-right"
                size={16}
                color={palette.textPrimary}
              />
            </Pressable>
          </View>
        ) : null}
      </View>
    </Wrapper>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    overflow: 'hidden',
  },
  bottomLeftBlob: {
    position: 'absolute',
    width: 560,
    height: 560,
    borderRadius: 280,
    left: -120,
    bottom: -115,
  },
  statusProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 4,
    zIndex: 4,
  },
  statusTrack: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  statusFill: {
    height: '100%',
    borderRadius: 999,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 4,
    height: 42,
    zIndex: 3,
  },
  topLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoWordmark: {
    fontFamily: fontFamilies.sansExtraBold,
    fontWeight: '800',
    fontSize: 23,
    letterSpacing: -0.8,
  },
  logoDot: {
    color: colors.brandPrimary,
    fontFamily: fontFamilies.sansExtraBold,
    fontWeight: '800',
  },
  topIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.46)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topPlaceholder: {
    width: 34,
    height: 34,
  },
  skipBtn: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.46)',
  },
  skipText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
  },
  illustrationZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    zIndex: 2,
  },
  illustrationZoneRightEdge: {
    paddingRight: 0,
  },
  mascotPeekingRightEdge: {
    alignSelf: 'flex-end',
    marginRight: -16,
  },
  floatingTag: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 7,
    paddingRight: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    zIndex: 4,
  },
  speechBubbleRightEdge: {
    position: 'absolute',
    top: '26%',
    left: 20,
    maxWidth: 195,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    borderWidth: 1.5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    zIndex: 5,
    shadowColor: '#17201A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  speechBubbleCentered: {
    position: 'absolute',
    top: 18,
    alignSelf: 'center',
    maxWidth: 240,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    zIndex: 5,
    shadowColor: '#17201A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  speechText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    lineHeight: 18,
    textAlign: 'center',
  },
  speechTailPointingRight: {
    position: 'absolute',
    right: -6,
    top: '42%',
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    transform: [{ rotate: '45deg' }],
  },
  speechTailPointingDown: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    marginLeft: -5,
    width: 10,
    height: 10,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    transform: [{ rotate: '45deg' }],
  },
  floatingTagIconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingTagText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.1,
  },
  bottomZone: {
    paddingHorizontal: 26,
    paddingTop: 4,
    paddingBottom: 18,
    zIndex: 3,
  },
  textBlock: {
    marginBottom: 14,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 7,
  },
  eyebrowText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fontFamilies.serifBold,
    fontSize: 29,
    lineHeight: 35,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 335,
  },
  childrenSlot: {
    marginTop: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
  },
  nextButtonText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
  },
})
