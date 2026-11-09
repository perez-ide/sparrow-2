/**
 * App Tour — first-run interactive walkthrough of Sparrow's essential features.
 *
 * - Starts automatically after the user signs in and lands on the Dashboard.
 * - Walks Dashboard -> Transactions -> Budgets -> Insights -> Settings, navigating
 *   between tabs automatically and spotlighting each core feature.
 * - Completion (or skip) is persisted in AsyncStorage, and can be replayed
 *   anytime from Settings or triggered fresh on a new login.
 *
 * Screens mark elements with `useTourTarget('<id>')` and spread the result
 * onto a View: `<View {...heroTarget}>`.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useRouter } from 'expo-router'
import Svg, { Defs, Mask, Rect } from 'react-native-svg'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react-native'
import { fontFamilies } from '../../theme/tokens'
import { MASCOT } from '../../constants/mascot'

const STORAGE_KEY = 'sparrow.appTour.completed.v1'

/** In-memory flag set when user completes login/onboarding so tour runs immediately. */
let pendingLoginTour = false

export function markTourPendingAfterLogin() {
  pendingLoginTour = true
  AsyncStorage.removeItem(STORAGE_KEY).catch(() => {})
}

type TabRoute =
  | '/(tabs)'
  | '/(tabs)/transactions'
  | '/(tabs)/budgets'
  | '/(tabs)/insights'
  | '/(tabs)/settings'

interface TourStep {
  id: string
  route: TabRoute
  /** Element to spotlight. Omit for a centred card (intro). */
  targetId?: string
  title: string
  body: string
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'intro',
    route: '/(tabs)',
    title: 'Welcome to Sparrow',
    body: 'You are signed in. Let us take a quick 30-second tour from your Dashboard across your tabs.',
  },
  {
    id: 'home-hero',
    route: '/(tabs)',
    targetId: 'home-hero',
    title: 'Money left to spend',
    body: 'This is what is left of your budget this month, plus your 30-day pace grid. It updates automatically whenever a bank alert arrives.',
  },
  {
    id: 'home-log-cash',
    route: '/(tabs)',
    targetId: 'home-log-cash',
    title: 'Paid with cash?',
    body: 'Tap here anytime to record cash spending in two seconds so your safe-to-spend balance stays accurate.',
  },
  {
    id: 'home-filters',
    route: '/(tabs)',
    targetId: 'home-filters',
    title: 'Switch bank or month',
    body: 'Filter by a single bank or inspect any past month. Opening a dropdown blurs the background to keep focus.',
  },
  {
    id: 'transactions',
    route: '/(tabs)/transactions',
    targetId: 'tx-list',
    title: 'Every alert, cleaned up',
    body: 'Your bank alerts land here with clear names. Tap any item marked "Needs category" to sort it once — Sparrow remembers forever.',
  },
  {
    id: 'budgets',
    route: '/(tabs)/budgets',
    targetId: 'budget-lists',
    title: 'Plan your spending',
    body: 'Create lists like Market or Utility Bills and tick items off as you buy. Swipe right on a list to pin it, or swipe left to delete.',
  },
  {
    id: 'insights',
    route: '/(tabs)/insights',
    targetId: 'insights-chart',
    title: 'See where money goes',
    body: 'Press and hold any month on the cashflow chart to pop open a focused breakdown of your income and expenses.',
  },
  {
    id: 'settings',
    route: '/(tabs)/settings',
    targetId: 'settings-forwarding',
    title: 'Your alert address & banks',
    body: 'Copy your Sparrow forwarding address, connect another bank, or replay this tour from Settings anytime.',
  },
]

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

type TargetRef = React.RefObject<View | null>

interface TourContextValue {
  registerTarget: (id: string, ref: TargetRef) => void
  unregisterTarget: (id: string, ref: TargetRef) => void
  startTour: () => void
  isTourActive: boolean
}

const TourContext = createContext<TourContextValue | null>(null)

export function useTour() {
  const ctx = useContext(TourContext)
  if (!ctx) throw new Error('useTour must be used inside <TourProvider>')
  return ctx
}

/** Mark a view as a tour target. Spread the result onto a <View>. */
export function useTourTarget(id: string) {
  const ctx = useContext(TourContext)
  const ref = useRef<View>(null)

  useEffect(() => {
    if (!ctx) return
    ctx.registerTarget(id, ref)
    return () => ctx.unregisterTarget(id, ref)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  return { ref, collapsable: false as const }
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

export function TourProvider({ children }: { children: React.ReactNode }) {
  const targets = useRef(new Map<string, TargetRef>())
  const [stepIdx, setStepIdx] = useState<number | null>(null)

  const registerTarget = useCallback((id: string, ref: TargetRef) => {
    targets.current.set(id, ref)
  }, [])
  const unregisterTarget = useCallback((id: string, ref: TargetRef) => {
    if (targets.current.get(id) === ref) targets.current.delete(id)
  }, [])

  const startTour = useCallback(() => {
    pendingLoginTour = false
    setStepIdx(0)
  }, [])

  const finishTour = useCallback(() => {
    pendingLoginTour = false
    setStepIdx(null)
    AsyncStorage.setItem(STORAGE_KEY, 'true').catch(() => {})
  }, [])

  // First signed-in visit (or fresh login): auto-start once the Dashboard has laid out.
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    if (pendingLoginTour) {
      pendingLoginTour = false
      timer = setTimeout(() => {
        if (!cancelled) setStepIdx(0)
      }, 550)
      return () => {
        cancelled = true
        if (timer) clearTimeout(timer)
      }
    }

    AsyncStorage.getItem(STORAGE_KEY)
      .then((done) => {
        if (cancelled || done === 'true') return
        timer = setTimeout(() => {
          if (!cancelled) setStepIdx(0)
        }, 700)
      })
      .catch(() => {})
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  const value = useMemo(
    () => ({
      registerTarget,
      unregisterTarget,
      startTour,
      isTourActive: stepIdx !== null,
    }),
    [registerTarget, unregisterTarget, startTour, stepIdx]
  )

  return (
    <TourContext.Provider value={value}>
      {children}
      {stepIdx !== null ? (
        <TourOverlay
          stepIdx={stepIdx}
          targets={targets.current}
          onStep={setStepIdx}
          onFinish={finishTour}
        />
      ) : null}
    </TourContext.Provider>
  )
}

/* ------------------------------------------------------------------ */
/* Overlay                                                             */
/* ------------------------------------------------------------------ */

interface Rect4 {
  x: number
  y: number
  width: number
  height: number
}

const SPOT_PADDING = 8
const SPOT_RADIUS = 18
const CARD_MARGIN = 16
const CARET = 10

function TourOverlay({
  stepIdx,
  targets,
  onStep,
  onFinish,
}: {
  stepIdx: number
  targets: Map<string, TargetRef>
  onStep: (idx: number) => void
  onFinish: () => void
}) {
  const router = useRouter()
  const { width: rawW, height: H } = useWindowDimensions()
  const W = Platform.OS === 'web' ? Math.min(rawW, 430) : rawW
  const webOffsetX = Platform.OS === 'web' ? Math.max(0, (rawW - 430) / 2) : 0
  const step = TOUR_STEPS[stepIdx]
  const isLast = stepIdx === TOUR_STEPS.length - 1
  const isIntro = !step.targetId

  const [spot, setSpot] = useState<Rect4 | null>(null)
  const [ready, setReady] = useState(false)
  const [cardHeight, setCardHeight] = useState(0)

  const fade = useRef(new Animated.Value(0)).current
  const pulse = useRef(new Animated.Value(0)).current

  // Navigate to the step's tab, then measure its target.
  useEffect(() => {
    let cancelled = false
    let attempts = 0
    setReady(false)
    fade.setValue(0)

    router.navigate(step.route)

    const show = (rect: Rect4 | null) => {
      if (cancelled) return
      setSpot(rect)
      setReady(true)
      Animated.timing(fade, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start()
    }

    const tryMeasure = () => {
      if (cancelled) return
      if (!step.targetId) {
        show(null)
        return
      }
      const node = targets.get(step.targetId)?.current
      if (!node) {
        if (++attempts < 20) setTimeout(tryMeasure, 100)
        else show(null)
        return
      }
      node.measureInWindow((x, y, width, height) => {
        if (cancelled) return
        if (width === 0 && height === 0 && ++attempts < 20) {
          setTimeout(tryMeasure, 100)
          return
        }
        const maxBottom = H - 90
        const clampedHeight = Math.min(height, Math.max(48, maxBottom - y))
        show({
          x: x - webOffsetX - SPOT_PADDING,
          y: y - SPOT_PADDING,
          width: width + SPOT_PADDING * 2,
          height: clampedHeight + SPOT_PADDING * 2,
        })
      })
    }

    // Give a freshly-focused tab a moment to lay out.
    const t = setTimeout(tryMeasure, 320)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx])

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [pulse])

  const goNext = () => (isLast ? finish() : onStep(stepIdx + 1))
  const goBack = () => stepIdx > 0 && onStep(stepIdx - 1)
  const finish = () => {
    router.navigate('/(tabs)')
    onFinish()
  }

  // Tooltip card placement: below the spotlight if it sits in the top half.
  const cardWidth = Math.min(W - CARD_MARGIN * 2, 360)
  const cardLeft = (W - cardWidth) / 2
  let cardTop = (H - cardHeight) / 2
  let caretLeft = 0
  let caretOnTop = true
  if (spot) {
    const spotCentreY = spot.y + spot.height / 2
    const placeBelow = spotCentreY < H / 2
    caretOnTop = placeBelow
    cardTop = placeBelow
      ? spot.y + spot.height + CARET + 6
      : spot.y - cardHeight - CARET - 6
    cardTop = Math.max(48, Math.min(cardTop, H - cardHeight - 32))
    const spotCentreX = spot.x + spot.width / 2
    caretLeft = Math.max(
      SPOT_RADIUS,
      Math.min(
        spotCentreX - cardLeft - CARET,
        cardWidth - SPOT_RADIUS - CARET * 2
      )
    )
  }

  const ringScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.025],
  })
  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 0.45],
  })

  const translateY = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  })

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={finish}
    >
      <View style={StyleSheet.absoluteFill}>
        {/* Scrim with a rounded cut-out over the target */}
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <Mask id="tour-hole" x="0" y="0" width={W} height={H}>
              <Rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
              {spot && ready ? (
                <Rect
                  x={spot.x}
                  y={spot.y}
                  width={spot.width}
                  height={spot.height}
                  rx={SPOT_RADIUS}
                  ry={SPOT_RADIUS}
                  fill="#000000"
                />
              ) : null}
            </Mask>
          </Defs>
          <Rect
            x="0"
            y="0"
            width={W}
            height={H}
            fill="rgba(16, 12, 4, 0.62)"
            mask="url(#tour-hole)"
          />
        </Svg>

        {/* Pulsing amber ring around the spotlight */}
        {spot && ready ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.ring,
              {
                left: spot.x,
                top: spot.y,
                width: spot.width,
                height: spot.height,
                opacity: Animated.multiply(fade, ringOpacity),
                transform: [{ scale: ringScale }],
              },
            ]}
          />
        ) : null}

        {/* Skip */}
        {!isIntro ? (
          <Pressable
            style={styles.skipBtn}
            onPress={finish}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Skip tour"
          >
            <Text style={styles.skipText}>Skip tour</Text>
            <X size={14} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        ) : null}

        {/* Tooltip card */}
        {ready ? (
          <Animated.View
            onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}
            style={[
              styles.card,
              {
                width: cardWidth,
                left: cardLeft,
                top: cardTop,
                opacity: cardHeight ? fade : 0,
                transform: [{ translateY }],
              },
            ]}
          >
            {spot ? (
              <View
                style={[
                  styles.caret,
                  caretOnTop ? styles.caretTop : styles.caretBottom,
                  { left: caretLeft },
                ]}
              />
            ) : null}

            {isIntro ? (
              <Image
                source={MASCOT.wave}
                style={styles.mascot}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            ) : (
              <View style={styles.stepPillRow}>
                <View style={styles.stepPill}>
                  <Text style={styles.stepPillText}>
                    STEP {stepIdx} OF {TOUR_STEPS.length - 1}
                  </Text>
                </View>
              </View>
            )}

            <Text style={[styles.title, isIntro && styles.titleCentered]}>
              {step.title}
            </Text>
            <Text style={[styles.body, isIntro && styles.bodyCentered]}>
              {step.body}
            </Text>

            {isIntro ? (
              <View style={styles.introActions}>
                <Pressable
                  style={styles.primaryBtnWide}
                  onPress={goNext}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryBtnText}>Show me around</Text>
                  <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
                </Pressable>
                <Pressable
                  style={styles.textBtn}
                  onPress={finish}
                  accessibilityRole="button"
                >
                  <Text style={styles.textBtnText}>Skip for now</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.footer}>
                <View style={styles.dots}>
                  {TOUR_STEPS.slice(1).map((s, i) => (
                    <View
                      key={s.id}
                      style={[styles.dot, i + 1 === stepIdx && styles.dotActive]}
                    />
                  ))}
                </View>

                <View style={styles.footerBtns}>
                  {stepIdx > 1 ? (
                    <Pressable
                      style={styles.backBtn}
                      onPress={goBack}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel="Previous step"
                    >
                      <ArrowLeft size={16} color="#1F5D3A" strokeWidth={2.4} />
                    </Pressable>
                  ) : null}
                  <Pressable
                    style={styles.primaryBtn}
                    onPress={goNext}
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryBtnText}>
                      {isLast ? 'Done' : 'Next'}
                    </Text>
                    {isLast ? (
                      <Check size={15} color="#FFFFFF" strokeWidth={2.6} />
                    ) : (
                      <ArrowRight size={15} color="#FFFFFF" strokeWidth={2.4} />
                    )}
                  </Pressable>
                </View>
              </View>
            )}
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    borderRadius: SPOT_RADIUS,
    borderWidth: 2.5,
    borderColor: '#F5A623',
  },
  skipBtn: {
    position: 'absolute',
    top: 58,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(26, 18, 0, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  skipText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  card: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    shadowColor: '#1A1200',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 22,
    elevation: 16,
  },
  caret: {
    position: 'absolute',
    width: CARET * 2,
    height: CARET * 2,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
    borderRadius: 3,
  },
  caretTop: { top: -CARET + 2 },
  caretBottom: { bottom: -CARET + 2 },
  mascot: {
    width: 96,
    height: 96,
    alignSelf: 'center',
    marginBottom: 6,
  },
  stepPillRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  stepPill: {
    backgroundColor: '#E4EEE7',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stepPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: '#1F5D3A',
  },
  title: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 19,
    color: '#17201A',
    marginBottom: 6,
  },
  titleCentered: { textAlign: 'center', fontSize: 22 },
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: 14.5,
    lineHeight: 21,
    color: '#4E5650',
  },
  bodyCentered: { textAlign: 'center' },
  introActions: {
    marginTop: 18,
    gap: 6,
  },
  footer: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2DDD2',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#1F5D3A',
  },
  footerBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E4EEE7',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: '#1F5D3A',
  },
  primaryBtnWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1F5D3A',
  },
  primaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  textBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  textBtnText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 14,
    color: '#5A645D',
  },
})
