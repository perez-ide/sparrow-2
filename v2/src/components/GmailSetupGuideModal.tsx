import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
  Animated,
  Easing,
  Image,
  Modal,
  StatusBar,
  Platform,
  ImageSourcePropType,
} from 'react-native'
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Check,
  Copy,
  X,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react-native'
import { Asset } from 'expo-asset'
import { fontFamilies } from '../theme/tokens'

interface GmailSetupGuideModalProps {
  visible: boolean
  onClose: () => void
  onFinish: () => void
  sparrowAddress: string
  bankFilterQuery: string
  copiedKey: string | null
  onCopy: (key: string, value: string) => void
}

interface VideoStep {
  stepNumber: number
  image: ImageSourcePropType
  title: string
  subtitle: string
  /** Target center in % (0..100) of the 2752x1536 screenshot */
  targetX: number
  targetY: number
  /** Highlight box size in % */
  boxW: number
  boxH: number
  zoomScale: number
  typingText?: string
  typingLabel?: string
  autoVerifiedNote?: string
}

const GMAIL_VIDEO_STEPS: VideoStep[] = [
  {
    stepNumber: 1,
    image: require('../../assets/gmail-steps/1.webp'),
    title: '1. Tap the Settings gear icon',
    subtitle:
      'Open mail.google.com in your browser (on phone, request Desktop site) and click the Settings gear at the top right.',
    targetX: 78.45,
    targetY: 12.1,
    boxW: 4.5,
    boxH: 6.8,
    zoomScale: 1.55,
  },
  {
    stepNumber: 2,
    image: require('../../assets/gmail-steps/2.webp'),
    title: '2. Click "See all settings"',
    subtitle:
      'In the Quick settings panel on the right, click "See all settings".',
    targetX: 84.4,
    targetY: 24.0,
    boxW: 18.2,
    boxH: 5.8,
    zoomScale: 1.5,
  },
  {
    stepNumber: 3,
    image: require('../../assets/gmail-steps/3.webp'),
    title: '3. Open "Forwarding and POP/IMAP"',
    subtitle:
      'In the top Settings tab bar, select "Forwarding and POP/IMAP".',
    targetX: 58.0,
    targetY: 25.6,
    boxW: 13.0,
    boxH: 4.8,
    zoomScale: 1.55,
  },
  {
    stepNumber: 4,
    image: require('../../assets/gmail-steps/4.webp'),
    title: '4. Click "Add a forwarding address"',
    subtitle:
      'Under the Forwarding section, click the "Add a forwarding address" button.',
    targetX: 39.8,
    targetY: 28.2,
    boxW: 13.0,
    boxH: 4.6,
    zoomScale: 1.58,
  },
  {
    stepNumber: 5,
    image: require('../../assets/gmail-steps/5.webp'),
    title: '5. Paste your Sparrow address & click Next',
    subtitle:
      'Paste your private Sparrow address into the popup input box and click "Next".',
    targetX: 62.8,
    targetY: 66.8,
    boxW: 7.4,
    boxH: 6.2,
    zoomScale: 1.48,
    typingText: 'tunde-4829@track.sparrow.ng',
    typingLabel: 'TYPING SPARROW ADDRESS',
  },
  {
    stepNumber: 6,
    image: require('../../assets/gmail-steps/6.webp'),
    title: '6. Click "Proceed" to confirm',
    subtitle:
      'Click "Proceed". Sparrow\'s backend automatically opens the confirmation email from Google and clicks Confirm for you.',
    targetX: 38.2,
    targetY: 34.0,
    boxW: 6.5,
    boxH: 5.2,
    zoomScale: 1.55,
    autoVerifiedNote: 'Sparrow auto-confirms Google\'s link in ~2s',
  },
  {
    stepNumber: 7,
    image: require('../../assets/gmail-steps/7.webp'),
    title: '7. Address verified — click "creating a filter!"',
    subtitle:
      'Refresh Gmail Settings and your Sparrow address is active. Click "creating a filter!" so only bank alerts are forwarded.',
    targetX: 57.1,
    targetY: 37.9,
    boxW: 9.0,
    boxH: 4.2,
    zoomScale: 1.52,
  },
  {
    stepNumber: 8,
    image: require('../../assets/gmail-steps/8.webp'),
    title: '8. Enter your bank sender & click "Create filter"',
    subtitle:
      'Paste your bank alert email (e.g. GeNS@gtbank.com) into the "From" field and click "Create filter".',
    targetX: 49.5,
    targetY: 49.6,
    boxW: 7.8,
    boxH: 5.2,
    zoomScale: 1.48,
    typingText: 'GeNS@gtbank.com',
    typingLabel: 'TYPING BANK SENDER',
  },
  {
    stepNumber: 9,
    image: require('../../assets/gmail-steps/9.webp'),
    title: '9. Tick "Forward it to" & click "Create filter"',
    subtitle:
      'Check "Forward it to", select your Sparrow address, and click the blue "Create filter" button.',
    targetX: 57.8,
    targetY: 75.2,
    boxW: 9.4,
    boxH: 5.8,
    zoomScale: 1.42,
  },
  {
    stepNumber: 10,
    image: require('../../assets/gmail-steps/10.webp'),
    title: '10. Click "Save Changes" — all done',
    subtitle:
      'Click "Save Changes" at the bottom of Settings. Every future bank alert now flows into Sparrow automatically.',
    targetX: 53.5,
    targetY: 89.4,
    boxW: 8.2,
    boxH: 4.8,
    zoomScale: 1.5,
  },
]

const STEP_DURATION_MS = 5400

export function GmailSetupGuideModal({
  visible,
  onClose,
  onFinish,
  sparrowAddress,
  bankFilterQuery,
  copiedKey,
  onCopy,
}: GmailSetupGuideModalProps) {
  const [stepIdx, setStepIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [typedCount, setTypedCount] = useState(0)
  const [viewportSize, setViewportSize] = useState({ width: 350, height: 197 })

  const zoomAnim = useRef(new Animated.Value(0)).current
  const rippleScale = useRef(new Animated.Value(0.3)).current
  const rippleOpacity = useRef(new Animated.Value(0)).current
  const stepProgress = useRef(new Animated.Value(0)).current

  const step = GMAIL_VIDEO_STEPS[stepIdx]

  const runStepAnimation = useCallback(() => {
    zoomAnim.setValue(0)
    rippleScale.setValue(0.3)
    rippleOpacity.setValue(0)
    stepProgress.setValue(0)
    setTypedCount(0)

    // 1. Hold briefly so user reads caption, then smooth Ken Burns zoom toward target
    Animated.sequence([
      Animated.delay(450),
      Animated.timing(zoomAnim, {
        toValue: 1,
        duration: 1100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start()

    // 2. Click ripple pulse after zoom/typing settles, followed by a ~2s digest pause
    const clickDelay = step.typingText ? 2600 : 1800
    Animated.sequence([
      Animated.delay(clickDelay),
      Animated.parallel([
        Animated.timing(rippleScale, {
          toValue: 1.65,
          duration: 850,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(rippleOpacity, {
            toValue: 0.95,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.timing(rippleOpacity, {
            toValue: 0,
            duration: 670,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start()

    // 3. Timeline bar progress across the 5.4s step
    if (isPlaying) {
      Animated.timing(stepProgress, {
        toValue: 1,
        duration: STEP_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start()
    }
  }, [isPlaying, rippleOpacity, rippleScale, step.typingText, stepProgress, zoomAnim])

  useEffect(() => {
    if (!visible) return
    runStepAnimation()
  }, [visible, stepIdx, runStepAnimation])

  // Live character-by-character typing effect for Step 5 and Step 8
  useEffect(() => {
    if (!visible || !step.typingText) return
    const fullText = step.typingText
    let current = 0
    const startTimer = setTimeout(() => {
      const interval = setInterval(() => {
        current += 1
        setTypedCount(current)
        if (current >= fullText.length) {
          clearInterval(interval)
        }
      }, 65)
    }, 600)
    return () => clearTimeout(startTimer)
  }, [visible, stepIdx, step.typingText])

  // Eagerly prefetch all 10 walkthrough screenshots when opened
  useEffect(() => {
    if (!visible) return
    Asset.loadAsync(GMAIL_VIDEO_STEPS.map((s) => s.image as number)).catch(
      () => {}
    )
  }, [visible])

  // Auto-advance timer while playing (5.4s per step = ~54s + intro/outro = 1 min)
  useEffect(() => {
    if (!visible || !isPlaying) return
    const timer = setTimeout(() => {
      if (stepIdx < GMAIL_VIDEO_STEPS.length - 1) {
        setStepIdx((prev) => prev + 1)
      } else {
        setIsPlaying(false)
      }
    }, STEP_DURATION_MS)
    return () => clearTimeout(timer)
  }, [visible, isPlaying, stepIdx])

  if (!visible) return null

  const scale = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, step.zoomScale],
  })

  // Center the exact interaction point (step.targetX%, step.targetY%) in the viewport when zoomed in
  const targetPanX = ((50 - step.targetX) / 100) * viewportSize.width
  const targetPanY = ((50 - step.targetY) / 100) * viewportSize.height

  const translateX = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, targetPanX],
  })
  const translateY = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, targetPanY],
  })

  const handleRestart = () => {
    setStepIdx(0)
    setIsPlaying(true)
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalRoot}>
        <StatusBar barStyle="dark-content" backgroundColor="#FAF7F0" />

        {/* Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.topTitleRow}>
            <View style={styles.liveVideoBadge}>
              <Play size={11} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.liveVideoBadgeText}>1-MIN VIDEO GUIDE</Text>
            </View>
            <Text style={styles.topTitleText}>
              Gmail Alert Forwarding (10 steps)
            </Text>
          </View>

          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Close tutorial"
          >
            <X size={18} color="#2B261D" />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* PLAYABLE REMOTION VIDEO STAGE */}
          <View style={styles.videoCard}>
            <Pressable
              style={styles.videoViewport}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout
                if (width > 0 && height > 0) {
                  setViewportSize({ width, height })
                }
              }}
              onPress={() => setIsPlaying((p) => !p)}
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'Pause video' : 'Play video'}
            >
              <Animated.View
                style={[
                  styles.cameraLayer,
                  {
                    transform: [{ scale }, { translateX }, { translateY }],
                  },
                ]}
              >
                <Image
                  source={step.image}
                  style={styles.screenshotImg}
                  resizeMode="contain"
                />

                {/* Glowing Highlight Box */}
                <View
                  style={[
                    styles.targetHighlightBox,
                    {
                      left: `${step.targetX - step.boxW / 2}%`,
                      top: `${step.targetY - step.boxH / 2}%`,
                      width: `${step.boxW}%`,
                      height: `${step.boxH}%`,
                    },
                  ]}
                />

                {/* Click Ripple */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.clickRipple,
                    {
                      left: `${step.targetX}%`,
                      top: `${step.targetY}%`,
                      opacity: rippleOpacity,
                      transform: [{ scale: rippleScale }],
                    },
                  ]}
                />
              </Animated.View>

              {/* Live Typing Motion Graphic Overlay Pill (Steps 5 & 8) */}
              {step.typingText ? (
                <View style={styles.typingHudOverlay}>
                  <Text style={styles.typingHudLabel}>{step.typingLabel}</Text>
                  <Text style={styles.typingHudValue}>
                    {step.typingText.slice(0, typedCount)}
                    <Text style={styles.typingHudCaret}>|</Text>
                  </Text>
                </View>
              ) : null}

              {/* Step 6 Auto-Confirm Overlay Pill */}
              {step.autoVerifiedNote ? (
                <View style={styles.autoVerifyPill}>
                  <ShieldCheck size={14} color="#F5A623" />
                  <Text style={styles.autoVerifyPillText}>
                    {step.autoVerifiedNote}
                  </Text>
                </View>
              ) : null}

              {/* Corner Step Counter Badge */}
              <View style={styles.cornerStepPill}>
                <Text style={styles.cornerStepPillText}>
                  STEP {step.stepNumber} / {GMAIL_VIDEO_STEPS.length}
                </Text>
              </View>
            </Pressable>

            {/* Segmented Timeline Progress Bar */}
            <View style={styles.timelineBarRow}>
              {GMAIL_VIDEO_STEPS.map((s, idx) => {
                const isDone = idx < stepIdx
                const isCurrent = idx === stepIdx
                return (
                  <Pressable
                    key={s.stepNumber}
                    style={styles.timelineSegmentTrack}
                    onPress={() => {
                      setStepIdx(idx)
                      setIsPlaying(false)
                    }}
                    hitSlop={6}
                  >
                    {isDone ? (
                      <View
                        style={[styles.timelineSegmentFill, { width: '100%' }]}
                      />
                    ) : isCurrent ? (
                      <Animated.View
                        style={[
                          styles.timelineSegmentFill,
                          {
                            width: stepProgress.interpolate({
                              inputRange: [0, 1],
                              outputRange: ['0%', '100%'],
                            }),
                          },
                        ]}
                      />
                    ) : null}
                  </Pressable>
                )
              })}
            </View>

            {/* Video Controls + Current Step Caption */}
            <View style={styles.videoCaptionBody}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepSubtitle}>{step.subtitle}</Text>

              <View style={styles.playerControlsRow}>
                <Pressable
                  style={styles.iconControlBtn}
                  onPress={() => {
                    setIsPlaying(false)
                    setStepIdx((prev) => Math.max(0, prev - 1))
                  }}
                  disabled={stepIdx === 0}
                  accessibilityRole="button"
                  accessibilityLabel="Previous step"
                >
                  <SkipBack
                    size={16}
                    color={stepIdx === 0 ? '#B5AEA0' : '#17201A'}
                  />
                </Pressable>

                <Pressable
                  style={styles.playPauseMainBtn}
                  onPress={() => {
                    if (
                      !isPlaying &&
                      stepIdx === GMAIL_VIDEO_STEPS.length - 1
                    ) {
                      handleRestart()
                    } else {
                      setIsPlaying((p) => !p)
                    }
                  }}
                  accessibilityRole="button"
                >
                  {isPlaying ? (
                    <>
                      <Pause size={15} color="#FFFFFF" fill="#FFFFFF" />
                      <Text style={styles.playPauseMainText}>Pause</Text>
                    </>
                  ) : stepIdx === GMAIL_VIDEO_STEPS.length - 1 ? (
                    <>
                      <RotateCcw size={15} color="#FFFFFF" />
                      <Text style={styles.playPauseMainText}>Replay video</Text>
                    </>
                  ) : (
                    <>
                      <Play size={15} color="#FFFFFF" fill="#FFFFFF" />
                      <Text style={styles.playPauseMainText}>Play video</Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  style={styles.iconControlBtn}
                  onPress={() => {
                    setIsPlaying(false)
                    setStepIdx((prev) =>
                      Math.min(GMAIL_VIDEO_STEPS.length - 1, prev + 1)
                    )
                  }}
                  disabled={stepIdx === GMAIL_VIDEO_STEPS.length - 1}
                  accessibilityRole="button"
                  accessibilityLabel="Next step"
                >
                  <SkipForward
                    size={16}
                    color={
                      stepIdx === GMAIL_VIDEO_STEPS.length - 1
                        ? '#B5AEA0'
                        : '#17201A'
                    }
                  />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Quick-Jump Step Pills (1 to 10) */}
          <View style={styles.stepJumperSection}>
            <Text style={styles.sectionLabel}>JUMP TO ANY STEP</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.stepPillsRow}
            >
              {GMAIL_VIDEO_STEPS.map((s, idx) => {
                const active = idx === stepIdx
                return (
                  <Pressable
                    key={s.stepNumber}
                    style={[
                      styles.stepChip,
                      active && styles.stepChipActive,
                    ]}
                    onPress={() => {
                      setStepIdx(idx)
                      setIsPlaying(false)
                    }}
                  >
                    <Text
                      style={[
                        styles.stepChipText,
                        active && styles.stepChipTextActive,
                      ]}
                    >
                      Step {s.stepNumber}
                    </Text>
                  </Pressable>
                )
              })}
            </ScrollView>
          </View>

          {/* Copyable Values for Step 5 & Step 8 */}
          <View style={styles.copyCardsStack}>
            <View style={styles.copyCard}>
              <View style={styles.copyCardTop}>
                <Text style={styles.copyCardLabel}>
                  FOR STEP 5 · YOUR SPARROW ADDRESS
                </Text>
                <Pressable
                  style={[
                    styles.copyBtn,
                    copiedKey === 'modal-address' && styles.copyBtnCopied,
                  ]}
                  onPress={() => onCopy('modal-address', sparrowAddress)}
                >
                  {copiedKey === 'modal-address' ? (
                    <Check size={13} color="#FFFFFF" />
                  ) : (
                    <Copy size={13} color="#FFFFFF" />
                  )}
                  <Text style={styles.copyBtnText}>
                    {copiedKey === 'modal-address' ? 'Copied' : 'Copy'}
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.copyMonoValue} selectable>
                {sparrowAddress}
              </Text>
            </View>

            <View style={styles.copyCard}>
              <View style={styles.copyCardTop}>
                <Text style={styles.copyCardLabel}>
                  FOR STEP 8 · BANK SENDER FILTER
                </Text>
                <Pressable
                  style={[
                    styles.copyBtn,
                    copiedKey === 'modal-filter' && styles.copyBtnCopied,
                  ]}
                  onPress={() => onCopy('modal-filter', bankFilterQuery)}
                >
                  {copiedKey === 'modal-filter' ? (
                    <Check size={13} color="#FFFFFF" />
                  ) : (
                    <Copy size={13} color="#FFFFFF" />
                  )}
                  <Text style={styles.copyBtnText}>
                    {copiedKey === 'modal-filter' ? 'Copied' : 'Copy'}
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.copyMonoValue} selectable>
                {bankFilterQuery}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Primary CTA */}
        <View style={styles.bottomBar}>
          <Pressable
            style={styles.finishBtn}
            onPress={onFinish}
            accessibilityRole="button"
          >
            <Text style={styles.finishBtnText}>
              Start listening for alerts
            </Text>
            <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: '#FAF7F0',
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EAE4D7',
  },
  topTitleRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveVideoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1F5D3A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveVideoBadgeText: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: '#FFFFFF',
  },
  topTitleText: {
    flexShrink: 1,
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    color: '#17201A',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EFECE3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 16,
  },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    overflow: 'hidden',
    shadowColor: '#1A1200',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  videoViewport: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#101412',
    overflow: 'hidden',
    position: 'relative',
  },
  cameraLayer: {
    width: '100%',
    height: '100%',
  },
  screenshotImg: {
    width: '100%',
    height: '100%',
  },
  targetHighlightBox: {
    position: 'absolute',
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: '#F5A623',
    backgroundColor: 'rgba(245, 166, 35, 0.18)',
  },
  clickRipple: {
    position: 'absolute',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: '#F5A623',
    backgroundColor: 'rgba(245, 166, 35, 0.30)',
  },
  typingHudOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(23, 32, 26, 0.94)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#F5A623',
  },
  typingHudLabel: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 9,
    letterSpacing: 0.7,
    color: '#F5A623',
  },
  typingHudValue: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: '#FFFFFF',
    marginTop: 1,
  },
  typingHudCaret: {
    color: '#F5A623',
    fontFamily: fontFamilies.sansBold,
  },
  autoVerifyPill: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(31, 93, 58, 0.94)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  autoVerifyPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#FFFFFF',
  },
  cornerStepPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(16, 20, 18, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  cornerStepPillText: {
    fontFamily: fontFamilies.sansBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: '#FFFFFF',
  },
  timelineBarRow: {
    flexDirection: 'row',
    gap: 3,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  timelineSegmentTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E8E3D7',
    overflow: 'hidden',
  },
  timelineSegmentFill: {
    height: '100%',
    backgroundColor: '#1F5D3A',
  },
  videoCaptionBody: {
    padding: 16,
    gap: 8,
  },
  stepTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 18,
    color: '#17201A',
  },
  stepSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13.5,
    lineHeight: 20,
    color: '#4E5650',
  },
  playerControlsRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  iconControlBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3EFE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPauseMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#1F5D3A',
    paddingHorizontal: 20,
    height: 38,
    borderRadius: 19,
  },
  playPauseMainText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
  stepJumperSection: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.7,
    color: '#787062',
  },
  stepPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#EFECE3',
    borderWidth: 1,
    borderColor: '#E2DDD2',
  },
  stepChipActive: {
    backgroundColor: '#1F5D3A',
    borderColor: '#1F5D3A',
  },
  stepChipText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#4E5650',
  },
  stepChipTextActive: {
    color: '#FFFFFF',
  },
  copyCardsStack: {
    gap: 10,
  },
  copyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: '#E5DFD2',
    gap: 6,
  },
  copyCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  copyCardLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: '#6F675A',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1F5D3A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  copyBtnCopied: {
    backgroundColor: '#2E7D4F',
  },
  copyBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#FFFFFF',
  },
  copyMonoValue: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: '#17201A',
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#EAE4D7',
    backgroundColor: '#FAF7F0',
  },
  finishBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#1F5D3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  finishBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
})
