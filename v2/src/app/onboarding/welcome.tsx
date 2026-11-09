import React, { useState, useRef, useMemo, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  Linking,
  Platform,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import Svg, { Rect, Path, Circle, Polygon } from 'react-native-svg'
import { Feather } from '../../components/FeatherIcon'
import { MASCOT } from '../../constants/mascot'
import { preloadCoreAssets } from '../../constants/preloadAssets'
import { colors, fontFamilies } from '../../theme/tokens'
import { markTourPendingAfterLogin } from '../../components/tour/AppTour'
import { BankLogo } from '../../components/BankLogo'
import {
  OnboardingPosterLayout,
  ONBOARDING_PALETTES,
  OnboardingPalette,
  getThreeBarFills,
} from '../../components/OnboardingPosterLayout'
import { GmailSetupGuideModal } from '../../components/GmailSetupGuideModal'
import { NIGERIAN_BANKS } from './banks'

const SPARROW_FORWARD_ADDRESS = 'tunde-4829@track.sparrow.ng'
/** Sparrow WhatsApp direct support contact */
const SUPPORT_WHATSAPP = '2348000000000'
/** Gmail forwarding settings url (opens in browser) */
const GMAIL_FORWARDING_URL =
  'https://mail.google.com/mail/u/0/#settings/fwdandpop'

const LAST_PAGE = 4

/**
 * Official high-resolution brand emblems for each Nigerian bank
 */
export function BankBrandEmblem({ id }: { id: string }) {
  return <BankLogo bankId={id} size={40} borderRadius={10} />
}

export default function WelcomeOnboardingScreen({
  initialPageProp,
}: {
  initialPageProp?: number
}) {
  const router = useRouter()
  const params = useLocalSearchParams<{ page?: string; banks?: string }>()
  const { width: rawScreenWidth } = useWindowDimensions()
  const screenWidth =
    Platform.OS === 'web' ? Math.min(rawScreenWidth, 430) : rawScreenWidth
  const scrollRef = useRef<ScrollView>(null)

  const getSlideStyle = (idx: number) => ({
    width: screenWidth,
    flex: 1,
    display: (Platform.OS === 'web' && pageIndex !== idx ? 'none' : 'flex') as
      | 'none'
      | 'flex',
  })

  const startingPage = useMemo(() => {
    if (typeof initialPageProp === 'number') return initialPageProp
    if (params.page) {
      const parsed = parseInt(params.page, 10)
      if (!isNaN(parsed) && parsed >= 0 && parsed <= LAST_PAGE) return parsed
    }
    return 0
  }, [initialPageProp, params.page])

  const [pageIndex, setPageIndex] = useState(startingPage)

  // Sign Up state (Page 1)
  const [isAgeAndPrivacyChecked, setIsAgeAndPrivacyChecked] = useState(false)
  const [emailMode, setEmailMode] = useState(false)
  const [email, setEmail] = useState('')

  // Banks state (Page 2)
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>(() => {
    if (params.banks) {
      const ids = params.banks
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (ids.length > 0) return ids
    }
    return ['gtbank', 'access']
  })

  // Connect state (Page 3)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [howToVisible, setHowToVisible] = useState(false)

  // Live Listening / Connected state (Page 4)
  const [alertCaught, setAlertCaught] = useState(false)

  useEffect(() => {
    preloadCoreAssets()
  }, [])

  useEffect(() => {
    if (startingPage > 0 && screenWidth > 0) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollTo({
          x: startingPage * screenWidth,
          animated: false,
        })
      }, 20)
      return () => clearTimeout(timer)
    }
  }, [startingPage, screenWidth])

  const selectedBanks = useMemo(() => {
    const matched = NIGERIAN_BANKS.filter((b) => selectedBankIds.includes(b.id))
    return matched.length > 0 ? matched : [NIGERIAN_BANKS[0]]
  }, [selectedBankIds])

  const senderFilterQuery = useMemo(() => {
    if (selectedBanks.length === 1) return selectedBanks[0].senderEmail
    return selectedBanks.map((b) => b.senderEmail).join(' OR ')
  }, [selectedBanks])

  const toggleBank = (id: string) => {
    setSelectedBankIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleCopy = (key: string, value: string) => {
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  const handleCopyAndOpenGmail = () => {
    handleCopy('open-gmail', SPARROW_FORWARD_ADDRESS)
    Linking.openURL(GMAIL_FORWARDING_URL).catch(() => {})
  }

  const handleWhatsAppHelp = () => {
    const text = encodeURIComponent(
      'Hi Sparrow, help me connect my bank email alerts.'
    )
    Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}?text=${text}`).catch(
      () => {}
    )
  }

  const goToPage = (targetIndex: number) => {
    if (targetIndex < 0) return
    if (targetIndex > LAST_PAGE) {
      (markTourPendingAfterLogin(), router.replace('/(tabs)'))
      return
    }
    setPageIndex(targetIndex)
    scrollRef.current?.scrollTo({
      x: targetIndex * screenWidth,
      animated: true,
    })
  }

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (screenWidth <= 0) return
    const nearest = Math.round(e.nativeEvent.contentOffset.x / screenWidth)
    if (nearest >= 0 && nearest <= LAST_PAGE && nearest !== pageIndex) {
      setPageIndex(nearest)
    }
  }

  const activePalette: OnboardingPalette = useMemo(() => {
    if (pageIndex === 0) return ONBOARDING_PALETTES.pink
    if (pageIndex === 1) return ONBOARDING_PALETTES.buttercup
    if (pageIndex === 2) return ONBOARDING_PALETTES.sky
    if (pageIndex === 3) return ONBOARDING_PALETTES.peach
    return alertCaught ? ONBOARDING_PALETTES.mint : ONBOARDING_PALETTES.lavender
  }, [pageIndex, alertCaught])

  const macroFills = getThreeBarFills(pageIndex)

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: activePalette.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={activePalette.bg} />

      {/* 3-Bar Top Progress Header */}
      <View style={styles.statusProgressRow}>
        {macroFills.map((fill, idx) => (
          <View
            key={idx}
            style={[
              styles.statusTrack,
              { backgroundColor: activePalette.dotInactive },
            ]}
          >
            <View
              style={[
                styles.statusFill,
                {
                  width: `${Math.round(fill * 100)}%`,
                  backgroundColor:
                    fill >= 1
                      ? activePalette.dotActive
                      : activePalette.textPrimary,
                },
              ]}
            />
          </View>
        ))}
      </View>

      {/* Top Header with Back button, sparrow. wordmark, and prominent Stuck? WhatsApp us button */}
      <View style={styles.topHeader}>
        <View style={styles.topLeftRow}>
          {pageIndex > 0 ? (
            <Pressable
              onPress={() => goToPage(pageIndex - 1)}
              style={styles.topIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Go back to previous page"
            >
              <Feather
                name="arrow-left"
                size={19}
                color={activePalette.textPrimary}
              />
            </Pressable>
          ) : null}
          <Text
            style={[styles.logoWordmark, { color: activePalette.textPrimary }]}
          >
            sparrow<Text style={styles.logoDot}>.</Text>
          </Text>
        </View>

        {/* Replaced Try Demo with Stuck? WhatsApp us */}
        <Pressable
          onPress={handleWhatsAppHelp}
          style={styles.topWhatsAppBtn}
          accessibilityRole="button"
          accessibilityLabel="Stuck? WhatsApp us"
        >
          <Feather name="message-circle" size={13} color="#1F5D3A" />
          <Text style={styles.topWhatsAppText}>Stuck? WhatsApp us</Text>
        </Pressable>
      </View>

      {/* Unified 5-Page Horizontal Native Pager */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        scrollEnabled={Platform.OS !== 'web'}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        keyboardShouldPersistTaps="handled"
        style={styles.pager}
      >
        {/* PAGE 0: Before/After Visual Picture — Single Primary CTA */}
        <View style={getSlideStyle(0)}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.pink}
            mascotSource={MASCOT.wave}
            mascotSize={265}
            mascotAlign="right-edge"
            speech="I sort your bank alerts"
            title={'Bank alerts,\nmade simple.'}
            hideBottomBar
          >
            <View style={styles.beforeAfterRow}>
              {/* BEFORE: messy raw bank alert */}
              <View style={styles.beforeCard}>
                <View style={styles.beforeHeaderRow}>
                  <Feather name="mail" size={11} color="#8A7F86" />
                  <Text style={styles.beforeHeaderText}>Raw Alert</Text>
                </View>
                <Text style={styles.beforeBody} numberOfLines={3}>
                  Acct:**4417 DR NGN4,500.00 POS/CHKN REP LEKKI…
                </Text>
              </View>

              <View style={styles.arrowBubble}>
                <Feather name="arrow-right" size={15} color="#FFFFFF" />
              </View>

              {/* AFTER: clean Sparrow card with icon badge (NO EMOJIS) */}
              <View style={styles.afterCard}>
                <View style={styles.afterIconCircle}>
                  <Feather name="utensils" size={15} color="#D97706" />
                </View>
                <Text style={styles.afterTitle} numberOfLines={1}>
                  Chicken Republic
                </Text>
                <View style={styles.afterMetaRow}>
                  <Text style={styles.afterCategory}>Food</Text>
                  <Text style={styles.afterAmount}>-₦4,500</Text>
                </View>
              </View>
            </View>

            {/* Single primary CTA on Screen 0 (Show me first removed) */}
            <View style={styles.welcomeButtonsStack}>
              <Pressable
                style={styles.primaryDarkButton}
                onPress={() => goToPage(1)}
                accessibilityRole="button"
              >
                <Text style={styles.primaryDarkButtonText}>Get started</Text>
                <Feather name="arrow-right" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 1: Sign Up — Egg Hatching Mascot + Fluid Speech Bubble */}
        <View style={getSlideStyle(1)}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.buttercup}
            mascotSource={MASCOT.hatching}
            mascotSize={255}
            speech="No bank password. Ever."
            title={'Ready to hatch\nyour budget?'}
            hideBottomBar
          >
            <View style={styles.formStack}>
              <Pressable
                style={styles.checkboxRow}
                onPress={() => setIsAgeAndPrivacyChecked((prev) => !prev)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isAgeAndPrivacyChecked }}
              >
                <View
                  style={[
                    styles.checkboxBox,
                    isAgeAndPrivacyChecked && styles.checkboxBoxChecked,
                  ]}
                >
                  {isAgeAndPrivacyChecked ? (
                    <Feather name="check" size={14} color="#FFFFFF" />
                  ) : null}
                </View>
                <Text style={styles.checkboxText}>
                  I’m <Text style={styles.checkboxBold}>18+</Text> & accept the{' '}
                  <Text style={styles.checkboxBold}>NDPA Privacy Notice</Text>
                </Text>
              </Pressable>

              {!emailMode ? (
                <View style={styles.buttonsStack}>
                  <Pressable
                    style={[
                      styles.primaryDarkButton,
                      !isAgeAndPrivacyChecked && styles.buttonDisabled,
                    ]}
                    disabled={!isAgeAndPrivacyChecked}
                    onPress={() => goToPage(2)}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !isAgeAndPrivacyChecked }}
                  >
                    <View style={styles.googleBadge}>
                      <Text style={styles.googleG}>G</Text>
                    </View>
                    <Text style={styles.primaryDarkButtonText}>
                      Continue with Google
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.ghostButton,
                      {
                        backgroundColor: ONBOARDING_PALETTES.buttercup.buttonBg,
                        borderColor: ONBOARDING_PALETTES.buttercup.buttonEdge,
                      },
                      !isAgeAndPrivacyChecked && styles.buttonDisabled,
                    ]}
                    disabled={!isAgeAndPrivacyChecked}
                    onPress={() => setEmailMode(true)}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !isAgeAndPrivacyChecked }}
                  >
                    <Feather name="mail" size={17} color="#1E190E" />
                    <Text style={styles.ghostButtonText}>Use email</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.buttonsStack}>
                  <TextInput
                    style={styles.emailInput}
                    placeholder="you@example.com"
                    placeholderTextColor="#7A7058"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                  <View style={styles.emailActionsRow}>
                    <Pressable
                      style={styles.backToOptionsBtn}
                      onPress={() => setEmailMode(false)}
                    >
                      <Text style={styles.backToOptionsText}>Back</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.sendCodeBtn,
                        (!isAgeAndPrivacyChecked || !email.trim()) &&
                          styles.buttonDisabled,
                      ]}
                      disabled={!isAgeAndPrivacyChecked || !email.trim()}
                      onPress={() => goToPage(2)}
                    >
                      <Text style={styles.sendCodeText}>Continue</Text>
                      <Feather name="arrow-right" size={16} color="#FFFFFF" />
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 2: Pick Banks — Big Nigerian Bank Logos */}
        <View style={getSlideStyle(2)}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.sky}
            mascotSource={MASCOT.thoughtful}
            mascotSize={140}
            speech="Select your bank accounts"
            title="Pick your banks"
            subtitle="Scroll to view all 15 supported Nigerian banks."
            totalDots={2}
            activeDotIndex={1}
            nextLabel={
              selectedBankIds.length === 0
                ? 'Pick a bank'
                : `Next (${selectedBankIds.length})`
            }
            nextDisabled={selectedBankIds.length === 0}
            onNext={() => goToPage(3)}
          >
            <ScrollView
              style={styles.gridScroll}
              contentContainerStyle={styles.iconGrid}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
            >
              {NIGERIAN_BANKS.map((bank) => {
                const isSelected = selectedBankIds.includes(bank.id)
                return (
                  <Pressable
                    key={bank.id}
                    onPress={() => toggleBank(bank.id)}
                    style={[
                      styles.bankIconTile,
                      isSelected && styles.bankIconTileSelected,
                    ]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={bank.name}
                  >
                    <View style={styles.emblemWrapper}>
                      <BankBrandEmblem id={bank.id} />
                      {isSelected ? (
                        <View style={styles.cornerCheckBadge}>
                          <Feather name="check" size={10} color="#FFFFFF" />
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.tileLabel} numberOfLines={1}>
                      {bank.name}
                    </Text>
                  </Pressable>
                )
              })}
            </ScrollView>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 3: Connect Email Alerts — "Show me where to tap" is the MAIN HERO FOCUS */}
        <View style={getSlideStyle(3)}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.peach}
            mascotSource={MASCOT.standingFront}
            mascotSize={195}
            speech="Forward bank email alerts"
            title="Connect email alerts"
            hideBottomBar
          >
            <View style={styles.connectStack}>
              {/* MAIN HERO FOCUS: Visual Walkthrough Card */}
              <Pressable
                style={styles.heroWatchCard}
                onPress={() => setHowToVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Show me where to tap"
              >
                <View style={styles.heroWatchTopRow}>
                  <View style={styles.heroWatchPlayCircle}>
                    <Feather name="play" size={16} color="#FFFFFF" />
                  </View>
                  <View style={styles.heroWatchStepsPill}>
                    <Text style={styles.heroWatchStepsText}>
                      4 visual steps
                    </Text>
                  </View>
                </View>

                <Text style={styles.heroWatchTitle}>Show me where to tap</Text>
                <Text style={styles.heroWatchSub}>
                  Realistic step-by-step guide for phone browser and laptop. We
                  auto-confirm the Google code.
                </Text>

                <View style={styles.heroWatchBottomBar}>
                  <View style={styles.deviceIndicator}>
                    <Feather name="smartphone" size={13} color="#A8431F" />
                    <Text style={styles.deviceIndicatorText}>Phone</Text>
                  </View>
                  <View style={styles.deviceIndicatorDivider} />
                  <View style={styles.deviceIndicator}>
                    <Feather name="laptop" size={13} color="#A8431F" />
                    <Text style={styles.deviceIndicatorText}>Laptop</Text>
                  </View>
                  <View style={styles.openGuideActionRow}>
                    <Text style={styles.openGuideActionText}>Open guide</Text>
                    <Feather name="arrow-right" size={13} color="#A8431F" />
                  </View>
                </View>
              </Pressable>

              {/* Clean Primary Action: Copy address & Open Gmail */}
              <Pressable
                style={styles.primaryDarkButton}
                onPress={handleCopyAndOpenGmail}
                accessibilityRole="button"
              >
                <Feather
                  name={copiedKey === 'open-gmail' ? 'check' : 'copy'}
                  size={16}
                  color="#FFFFFF"
                />
                <Text style={styles.primaryDarkButtonText}>
                  {copiedKey === 'open-gmail'
                    ? 'Address copied! Opening Gmail…'
                    : 'Copy address & open Gmail'}
                </Text>
              </Pressable>

              {/* Secondary Demo Progression Action */}
              <Pressable
                style={[
                  styles.ghostButton,
                  {
                    backgroundColor: ONBOARDING_PALETTES.peach.buttonBg,
                    borderColor: ONBOARDING_PALETTES.peach.buttonEdge,
                  },
                ]}
                onPress={() => goToPage(4)}
                accessibilityRole="button"
              >
                <Text style={styles.ghostButtonText}>
                  I’ve connected it · Continue
                </Text>
                <Feather name="arrow-right" size={16} color="#211510" />
              </Pressable>
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 4: Live Listening -> Immediate Celebration (ZERO EMOJIS) */}
        <View style={getSlideStyle(4)}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={
              alertCaught
                ? ONBOARDING_PALETTES.mint
                : ONBOARDING_PALETTES.lavender
            }
            mascotSource={alertCaught ? MASCOT.celebrate : MASCOT.sleepy}
            mascotSize={245}
            speech={
              alertCaught
                ? 'GTBank connected successfully'
                : 'Waiting for your first alert'
            }
            title={
              alertCaught
                ? 'GTBank connected!'
                : 'Listening for alerts…'
            }
            hideBottomBar
          >
            {!alertCaught ? (
              <View style={styles.listeningStack}>
                <Pressable
                  style={styles.simulateAlertCard}
                  onPress={() => setAlertCaught(true)}
                  accessibilityRole="button"
                >
                  <View style={styles.pulseDotWrap}>
                    <Feather name="zap" size={16} color="#6E56B8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.simulateTitle}>
                      Tap to test a sample GTBank alert
                    </Text>
                    <Text style={styles.simulateSub}>
                      Or go straight to your dashboard now
                    </Text>
                  </View>
                  <Feather name="arrow-right" size={16} color="#171420" />
                </Pressable>

                <Pressable
                  style={styles.primaryDarkButton}
                  onPress={() => (markTourPendingAfterLogin(), router.replace('/(tabs)'))}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryDarkButtonText}>
                    Open my dashboard
                  </Text>
                  <Feather name="arrow-right" size={16} color="#FFFFFF" />
                </Pressable>
              </View>
            ) : (
              <View style={styles.listeningStack}>
                <View style={styles.caughtAlertCard}>
                  <View style={styles.afterIconCircle}>
                    <Feather name="utensils" size={15} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.caughtMerchant}>Chicken Republic</Text>
                    <Text style={styles.caughtSub}>
                      Food · GTBank alert sorted automatically
                    </Text>
                  </View>
                  <Text style={styles.caughtAmount}>-₦4,500</Text>
                </View>

                <Pressable
                  style={styles.primaryDarkButton}
                  onPress={() => (markTourPendingAfterLogin(), router.replace('/(tabs)'))}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryDarkButtonText}>
                    Go to Dashboard
                  </Text>
                  <Feather name="arrow-right" size={16} color="#FFFFFF" />
                </Pressable>
              </View>
            )}
          </OnboardingPosterLayout>
        </View>
      </ScrollView>

      {/* Realistic Interactive Gmail Guide Modal */}
      <GmailSetupGuideModal
        visible={howToVisible}
        onClose={() => setHowToVisible(false)}
        onFinish={() => {
          setHowToVisible(false)
          goToPage(4)
        }}
        sparrowAddress={SPARROW_FORWARD_ADDRESS}
        bankFilterQuery={senderFilterQuery}
        copiedKey={copiedKey}
        onCopy={handleCopy}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    overflow: 'hidden',
  },
  pager: {
    flex: 1,
  },
  statusProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 4,
    zIndex: 10,
  },
  statusTrack: {
    flex: 1,
    height: 4.5,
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
    zIndex: 10,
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
  topWhatsAppBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(31, 93, 58, 0.22)',
  },
  topWhatsAppText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#1F5D3A',
  },
  // Shared buttons
  primaryDarkButton: {
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1E190E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryDarkButtonText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15.5,
    color: '#FFFFFF',
  },
  ghostButton: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ghostButtonText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#1E190E',
  },
  buttonDisabled: {
    opacity: 0.36,
  },
  // Page 0: Before / After
  beforeAfterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  beforeCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.46)',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(26, 19, 23, 0.25)',
    minHeight: 88,
  },
  beforeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  beforeHeaderText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: '#8A7F86',
  },
  beforeBody: {
    fontFamily: 'Courier',
    fontSize: 10.5,
    lineHeight: 14,
    color: '#6B5F66',
  },
  arrowBubble: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C83E8B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  afterCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    minHeight: 88,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  afterIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  afterTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#1A1317',
  },
  afterMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  afterCategory: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: '#6E7872',
  },
  afterAmount: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    color: '#1A1317',
  },
  welcomeButtonsStack: {
    gap: 8,
    marginTop: 12,
  },
  // Page 1: Sign Up
  formStack: {
    gap: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.58)',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(223, 183, 83, 0.65)',
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#7A6836',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#1E190E',
    borderColor: '#1E190E',
  },
  checkboxText: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 13.5,
    lineHeight: 18,
    color: '#3A3220',
  },
  checkboxBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#1E190E',
  },
  buttonsStack: {
    gap: 8,
  },
  googleBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    fontFamily: fontFamilies.sansExtraBold,
    fontSize: 13,
    color: '#1E190E',
  },
  emailInput: {
    height: 46,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    color: '#1E190E',
    borderWidth: 1,
    borderColor: '#DFB753',
  },
  emailActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  backToOptionsBtn: {
    height: 46,
    paddingHorizontal: 18,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToOptionsText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 14,
    color: '#1E190E',
  },
  sendCodeBtn: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#1E190E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendCodeText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  // Page 2: Bank grid
  gridScroll: {
    maxHeight: 275,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    paddingBottom: 8,
  },
  bankIconTile: {
    width: '31.2%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.64)',
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: 'rgba(130, 182, 222, 0.45)',
    gap: 4,
  },
  bankIconTileSelected: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: '#121C24',
  },
  emblemWrapper: {
    position: 'relative',
  },
  cornerCheckBadge: {
    position: 'absolute',
    top: -4,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#121C24',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: '#121C24',
  },
  // Page 3: Connect
  connectStack: {
    gap: 11,
  },
  heroWatchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(227, 142, 110, 0.7)',
    gap: 8,
    shadowColor: '#211510',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  heroWatchTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroWatchPlayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#A8431F',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  heroWatchStepsPill: {
    backgroundColor: 'rgba(168, 67, 31, 0.12)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroWatchStepsText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: '#A8431F',
  },
  heroWatchTitle: {
    fontFamily: fontFamilies.serifBold,
    fontSize: 17,
    color: '#211510',
  },
  heroWatchSub: {
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#5E5149',
  },
  heroWatchBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF5EE',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 8,
    marginTop: 2,
  },
  deviceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deviceIndicatorDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#E2D9CC',
  },
  deviceIndicatorText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: '#6E6258',
  },
  openGuideActionRow: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  openGuideActionText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    color: '#A8431F',
  },
  // Page 4: Listening / Caught
  listeningStack: {
    gap: 10,
  },
  simulateAlertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: 'rgba(176, 160, 222, 0.6)',
  },
  pulseDotWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(196, 183, 232, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  simulateTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    color: '#171420',
  },
  simulateSub: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    color: '#38334A',
    marginTop: 1,
  },
  caughtAlertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#8BCBAA',
  },
  caughtMerchant: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14.5,
    color: '#142019',
  },
  caughtSub: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: '#2E4538',
    marginTop: 1,
  },
  caughtAmount: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#142019',
  },
})
