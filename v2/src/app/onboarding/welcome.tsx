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
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import Svg, { Rect, Path, Circle, Polygon } from 'react-native-svg'
import { Feather } from '../../components/FeatherIcon'
import { MASCOT } from '../../constants/mascot'
import { colors, fontFamilies } from '../../theme/tokens'
import {
  OnboardingPosterLayout,
  ONBOARDING_PALETTES,
  OnboardingPalette,
  getThreeBarFills,
} from '../../components/OnboardingPosterLayout'
import { NIGERIAN_BANKS } from './banks'

const SPARROW_FORWARD_ADDRESS = 'tunde-4829@track.sparrow.ng'
const VERIFICATION_CODE = '847 291'

/**
 * Vector brand emblems for each Nigerian bank
 */
export function BankBrandEmblem({ id }: { id: string }) {
  switch (id) {
    case 'gtbank':
      return (
        <Svg width={42} height={42} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#DD4F05" />
          <Rect x="27" y="8" width="9" height="9" rx="1.5" fill="#FFFFFF" />
        </Svg>
      )
    case 'access':
      return (
        <Svg width={42} height={42} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#0F2C59" />
          <Path
            d="M22 9L33 20L29.5 23.5L22 16L14.5 23.5L11 20L22 9Z"
            fill="#F37021"
          />
          <Path
            d="M22 17L30 25L27 28L22 23L17 28L14 25L22 17Z"
            fill="#F5A623"
          />
          <Polygon points="22,25 26,29 22,33 18,29" fill="#8CC63F" />
        </Svg>
      )
    case 'zenith':
      return (
        <Svg width={42} height={42} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#E30613" />
          <Path
            d="M12 13H32L19 29H32V33H12L25 17H12V13Z"
            fill="#FFFFFF"
          />
        </Svg>
      )
    case 'firstbank':
      return (
        <Svg width={42} height={42} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#002F6C" />
          <Circle cx="22" cy="22" r="12" fill="#F2A900" />
          <Path
            d="M17 26V18C17 16.3 18.5 15 20.5 15H25C26.5 15 28 16.5 28 18.5C28 20 27 21 25.5 21.5L28 26H17Z"
            fill="#002F6C"
          />
        </Svg>
      )
    case 'uba':
      return (
        <Svg width={42} height={42} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#D61F26" />
          <Path
            d="M14 14V24C14 28.4 17.6 32 22 32C26.4 32 30 28.4 30 24V14H25.5V23.8C25.5 25.8 23.9 27.4 22 27.4C20.1 27.4 18.5 25.8 18.5 23.8V14H14Z"
            fill="#FFFFFF"
          />
          <Circle cx="22" cy="18" r="2.6" fill="#FFFFFF" />
        </Svg>
      )
    default:
      return (
        <Svg width={42} height={42} viewBox="0 0 44 44">
          <Rect x="2" y="2" width="40" height="40" rx="11" fill="#40196D" />
          <Path
            d="M15 13H19.5V21L27 13H32L23.5 21.8L32.5 31H27.2L19.5 23V31H15V13Z"
            fill="#48D38A"
          />
        </Svg>
      )
  }
}

const PAGE_PALETTES: OnboardingPalette[] = [
  ONBOARDING_PALETTES.pink, // 0: Welcome 1
  ONBOARDING_PALETTES.lavender, // 1: Welcome 2
  ONBOARDING_PALETTES.mint, // 2: Welcome 3
  ONBOARDING_PALETTES.buttercup, // 3: Sign Up ("Ready to hatch your budget?")
  ONBOARDING_PALETTES.sky, // 4: Select Banks
  ONBOARDING_PALETTES.peach, // 5: Forwarding Step 1
  ONBOARDING_PALETTES.lavender, // 6: Forwarding Step 2
  ONBOARDING_PALETTES.mint, // 7: Forwarding Step 3
  ONBOARDING_PALETTES.pink, // 8: Forwarding Step 4
]

export default function WelcomeOnboardingScreen({
  initialPageProp,
}: {
  initialPageProp?: number
}) {
  const router = useRouter()
  const params = useLocalSearchParams<{ page?: string; banks?: string }>()
  const { width: screenWidth } = useWindowDimensions()
  const scrollRef = useRef<ScrollView>(null)

  const startingPage = useMemo(() => {
    if (typeof initialPageProp === 'number') return initialPageProp
    if (params.page) {
      const parsed = parseInt(params.page, 10)
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 8) return parsed
    }
    return 0
  }, [initialPageProp, params.page])

  const [pageIndex, setPageIndex] = useState(startingPage)

  // Sign Up state (Page 3)
  const [isAgeAndPrivacyChecked, setIsAgeAndPrivacyChecked] = useState(false)
  const [emailMode, setEmailMode] = useState(false)
  const [email, setEmail] = useState('')

  // Select Banks state (Page 4)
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

  // Forwarding Setup copy feedback state (Pages 5..8)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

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
    if (selectedBanks.length === 1) {
      return selectedBanks[0].senderEmail
    }
    return selectedBanks.map((b) => b.senderEmail).join(' OR ')
  }, [selectedBanks])

  const banksSummaryLabel = useMemo(() => {
    if (selectedBanks.length === 1) return selectedBanks[0].name
    return `${selectedBanks.length} banks`
  }, [selectedBanks])

  const toggleBank = (id: string) => {
    setSelectedBankIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleCopy = (key: string) => {
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1600)
  }

  const goToPage = (targetIndex: number) => {
    if (targetIndex < 0) return
    if (targetIndex > 8) {
      router.push({
        pathname: '/onboarding/waiting',
        params: { banks: selectedBanks.map((b) => b.id).join(',') },
      })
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
    const offsetX = e.nativeEvent.contentOffset.x
    const nearest = Math.round(offsetX / screenWidth)
    if (nearest >= 0 && nearest <= 8 && nearest !== pageIndex) {
      setPageIndex(nearest)
    }
  }

  const activePalette = PAGE_PALETTES[pageIndex] || ONBOARDING_PALETTES.pink
  const macroFills = getThreeBarFills(pageIndex)

  const handleSkipPress = () => {
    if (pageIndex < 3) {
      goToPage(3)
    } else {
      router.replace('/(tabs)')
    }
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: activePalette.bg }]}
    >
      <StatusBar barStyle="dark-content" backgroundColor={activePalette.bg} />

      {/* 3-Bar Top Progress Header (First 3 screens | Next 2 screens | Last 4 screens) */}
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

      {/* Top Header with sequential Back button, sparrow. wordmark, and Skip */}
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
            style={[
              styles.logoWordmark,
              { color: activePalette.textPrimary },
            ]}
          >
            sparrow<Text style={styles.logoDot}>.</Text>
          </Text>
        </View>

        {pageIndex !== 3 ? (
          <Pressable
            onPress={handleSkipPress}
            style={styles.skipBtn}
            accessibilityRole="button"
          >
            <Text
              style={[styles.skipText, { color: activePalette.textPrimary }]}
            >
              Skip
            </Text>
          </Pressable>
        ) : (
          <View style={styles.topPlaceholder} />
        )}
      </View>

      {/* Unified Horizontal Native Pager across all 9 Onboarding Pages */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        keyboardShouldPersistTaps="handled"
        style={styles.pager}
      >
        {/* PAGE 0: Welcome 1 — Waving bird peeking from the right corner of the screen */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.pink}
            mascotSource={MASCOT.wave}
            mascotSize={330}
            mascotAlign="right-edge"
            floatingTags={[
              {
                label: 'GTBank · -₦4,500',
                icon: 'bell',
                top: 14,
                left: 14,
                rotate: '-5deg',
              },
              {
                label: 'Salary · +₦250,000',
                icon: 'trending-up',
                top: 64,
                left: 20,
                rotate: '4deg',
              },
              {
                label: 'Auto-sorted',
                icon: 'check-circle',
                bottom: 18,
                left: 18,
                rotate: '-3deg',
              },
            ]}
            eyebrow="AUTOMATIC TRACKING"
            title={'See where your\nmoney really goes.'}
            subtitle="Every GTBank, Access, Zenith, First Bank & UBA alert lands in one clean feed automatically."
            totalDots={3}
            activeDotIndex={0}
            nextLabel="Next"
            onNext={() => goToPage(1)}
          />
        </View>

        {/* PAGE 1: Welcome 2 — Zero Credentials (Full-body happy chick with feet hugging receipt) */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.lavender}
            mascotSource={MASCOT.stickerLove}
            mascotSize={300}
            floatingTags={[
              {
                label: 'No bank login',
                icon: 'lock',
                top: 14,
                left: 16,
                rotate: '-5deg',
              },
              {
                label: 'Read-only alerts',
                icon: 'eye-off',
                top: 20,
                right: 14,
                rotate: '5deg',
              },
              {
                label: 'NDPA Protected',
                icon: 'shield',
                bottom: 16,
                left: 20,
                rotate: '4deg',
              },
            ]}
            eyebrow="ZERO CREDENTIALS"
            title={'No bank password.\nNo PIN. Ever.'}
            subtitle="You simply forward your bank alert emails. Sparrow never asks for your bank login or BVN."
            totalDots={3}
            activeDotIndex={1}
            nextLabel="Next"
            onNext={() => goToPage(2)}
          />
        </View>

        {/* PAGE 2: Welcome 3 — Built for Nigeria */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.mint}
            mascotSource={MASCOT.music}
            mascotSize={305}
            floatingTags={[
              {
                label: '₦6,667 / day',
                icon: 'calendar',
                top: 14,
                left: 16,
                rotate: '-5deg',
              },
              {
                label: 'Stamp duty · ₦350',
                icon: 'file-text',
                top: 22,
                right: 14,
                rotate: '5deg',
              },
              {
                label: 'Safe to spend',
                icon: 'check',
                bottom: 18,
                right: 18,
                rotate: '-3deg',
              },
            ]}
            eyebrow="BUILT FOR NIGERIA"
            title={'Know what’s safe\nto spend today.'}
            subtitle="Track your daily budget pace, stamp duty & bank charges, Ajo contributions, and cash spend."
            totalDots={3}
            activeDotIndex={2}
            nextLabel="Get Started"
            onNext={() => goToPage(3)}
          />
        </View>

        {/* PAGE 3: Sign Up — "Ready to hatch your budget?" with Egg Hatching Asset */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.buttercup}
            mascotSource={MASCOT.hatching}
            mascotSize={265}
            floatingTags={[
              {
                label: '18+ · NDPA Compliant',
                icon: 'shield',
                top: 12,
                left: 14,
                rotate: '-4deg',
              },
              {
                label: 'Delete anytime',
                icon: 'trash-2',
                top: 18,
                right: 14,
                rotate: '4deg',
              },
            ]}
            eyebrow="CREATE ACCOUNT"
            title={'Ready to hatch\nyour budget?'}
            subtitle="No bank password needed. No PIN. No token. Ever."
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
                  I am <Text style={styles.checkboxBold}>18 or older</Text> and
                  agree to forward bank alert emails under the NDPA Privacy
                  Notice.
                </Text>
              </Pressable>

              {!emailMode ? (
                <View style={styles.buttonsStack}>
                  <Pressable
                    style={[
                      styles.googleButton,
                      !isAgeAndPrivacyChecked && styles.buttonDisabled,
                    ]}
                    disabled={!isAgeAndPrivacyChecked}
                    onPress={() => goToPage(4)}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !isAgeAndPrivacyChecked }}
                  >
                    <View style={styles.googleBadge}>
                      <Text style={styles.googleG}>G</Text>
                    </View>
                    <Text style={styles.googleButtonText}>
                      Continue with Google
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.emailButton,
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
                    <Text style={styles.emailButtonText}>
                      Continue with Email
                    </Text>
                    <Feather name="arrow-right" size={16} color="#1E190E" />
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
                      onPress={() => goToPage(4)}
                    >
                      <Text style={styles.sendCodeText}>Create Account</Text>
                      <Feather name="arrow-right" size={16} color="#FFFFFF" />
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 4: Select Banks — Multi-bank icon grid */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.sky}
            mascotSource={MASCOT.thoughtful}
            mascotSize={235}
            floatingTags={[
              {
                label: 'Tier 1 Nigerian Banks',
                icon: 'credit-card',
                top: 10,
                left: 14,
                rotate: '-4deg',
              },
              {
                label: 'Multi-bank ready',
                icon: 'layers',
                top: 16,
                right: 14,
                rotate: '4deg',
              },
            ]}
            eyebrow="SELECT YOUR BANKS"
            title={'Which banks do\nyou use?'}
            subtitle="Tap your bank icons below to connect transaction alerts."
            totalDots={2}
            activeDotIndex={1}
            nextLabel={
              selectedBankIds.length === 0
                ? 'Select a bank'
                : selectedBankIds.length === 1
                ? 'Next'
                : `Connect (${selectedBankIds.length})`
            }
            nextDisabled={selectedBankIds.length === 0}
            onNext={() => goToPage(5)}
          >
            <View style={styles.iconGrid}>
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
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 5: Forwarding Setup Step 1 of 4 — Visual Demo of Gmail Forwarding Tab + Copy Address */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.peach}
            mascotSource={MASCOT.standingFront}
            mascotSize={210}
            floatingTags={[
              {
                label: 'Gmail Desktop Site',
                icon: 'mail',
                top: 10,
                left: 14,
                rotate: '-4deg',
              },
              {
                label: 'One-time setup',
                icon: 'zap',
                top: 14,
                right: 14,
                rotate: '4deg',
              },
            ]}
            eyebrow="STEP 1 OF 4 · ADD FORWARDING ADDRESS"
            title={'Add your Sparrow\naddress in Gmail.'}
            subtitle="In Gmail Settings → Forwarding and POP/IMAP, tap Add a forwarding address and paste this."
            totalDots={4}
            activeDotIndex={0}
            nextLabel="Next"
            onNext={() => goToPage(6)}
          >
            <View style={styles.demoStack}>
              {/* Visual Gmail Window Demo (from sparrow-forwarding-setup.html) */}
              <View style={styles.gmailMockWin}>
                <View style={styles.gmailTabRow}>
                  <Text style={styles.gmailTabMuted}>General</Text>
                  <Text style={styles.gmailTabMuted}>Labels</Text>
                  <View style={styles.gmailTabHighlighted}>
                    <Text style={styles.gmailTabHighlightedText}>
                      Forwarding and POP/IMAP
                    </Text>
                  </View>
                </View>

                <View style={styles.gmailDialogBox}>
                  <View style={styles.gmailDialogTopRow}>
                    <Text style={styles.gmailDialogTitle}>
                      Add a forwarding address
                    </Text>
                    <View style={styles.pointerTagGreen}>
                      <Text style={styles.pointerTagText}>
                        Paste here, then Next
                      </Text>
                    </View>
                  </View>
                  <View style={styles.gmailSearchInputRow}>
                    <View style={styles.gmailInputHighlighted}>
                      <Text
                        style={styles.gmailInputText}
                        numberOfLines={1}
                      >
                        {SPARROW_FORWARD_ADDRESS}
                      </Text>
                    </View>
                    <View style={styles.gmailBtnHighlighted}>
                      <Text style={styles.gmailBtnHighlightedText}>Next</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* One-tap Copy Bar */}
              <Pressable
                style={styles.copyCard}
                onPress={() => handleCopy('inbox')}
                accessibilityRole="button"
              >
                <View style={styles.copyInfo}>
                  <Text style={styles.copyLabel}>YOUR SPARROW ADDRESS</Text>
                  <Text style={styles.copyValue} numberOfLines={1}>
                    {SPARROW_FORWARD_ADDRESS}
                  </Text>
                </View>
                <View style={styles.copyPill}>
                  <Feather
                    name={copiedKey === 'inbox' ? 'check' : 'copy'}
                    size={12}
                    color="#FFFFFF"
                  />
                  <Text style={styles.copyPillText}>
                    {copiedKey === 'inbox' ? 'Copied' : 'Copy'}
                  </Text>
                </View>
              </Pressable>
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 6: Forwarding Setup Step 2 of 4 — Visual Demo of Gmail Verify Code + Copy Code */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.lavender}
            mascotSource={MASCOT.stickerStar}
            mascotSize={210}
            floatingTags={[
              {
                label: 'Code caught live',
                icon: 'key',
                top: 10,
                left: 16,
                rotate: '-5deg',
              },
              {
                label: 'Auto-detected',
                icon: 'check-circle',
                top: 14,
                right: 14,
                rotate: '5deg',
              },
            ]}
            eyebrow="STEP 2 OF 4 · CONFIRMATION CODE"
            title={'Enter the code\nSparrow caught.'}
            subtitle="Sparrow received Gmail’s confirmation email automatically. Paste this 6-digit code in Gmail and tap Verify."
            totalDots={4}
            activeDotIndex={1}
            nextLabel="Next"
            onNext={() => goToPage(7)}
          >
            <View style={styles.demoStack}>
              {/* Visual Gmail Verify Demo (from sparrow-forwarding-setup.html) */}
              <View style={styles.gmailMockWin}>
                <View style={styles.gmailDialogTopRow}>
                  <Text style={styles.gmailDialogTitle}>
                    Forwarding confirmation
                  </Text>
                  <View style={styles.pointerTagGreen}>
                    <Text style={styles.pointerTagText}>
                      Type code, then Verify
                    </Text>
                  </View>
                </View>
                <Text style={styles.gmailSubText}>
                  A confirmation code was sent to verify permission:
                </Text>
                <View style={styles.gmailSearchInputRow}>
                  <View style={styles.gmailCodeBoxHighlighted}>
                    <Text style={styles.gmailCodeBoxText}>
                      {VERIFICATION_CODE}
                    </Text>
                  </View>
                  <View style={styles.gmailBtnHighlighted}>
                    <Text style={styles.gmailBtnHighlightedText}>Verify</Text>
                  </View>
                </View>
              </View>

              {/* One-tap Copy Code Bar */}
              <Pressable
                style={styles.copyCard}
                onPress={() => handleCopy('code')}
                accessibilityRole="button"
              >
                <View style={styles.copyInfo}>
                  <Text style={styles.copyLabel}>GMAIL CONFIRMATION CODE</Text>
                  <Text style={styles.codeDigits}>{VERIFICATION_CODE}</Text>
                </View>
                <View style={styles.copyPill}>
                  <Feather
                    name={copiedKey === 'code' ? 'check' : 'copy'}
                    size={12}
                    color="#FFFFFF"
                  />
                  <Text style={styles.copyPillText}>
                    {copiedKey === 'code' ? 'Copied' : 'Copy code'}
                  </Text>
                </View>
              </Pressable>
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 7: Forwarding Setup Step 3 of 4 — Studious Chick (No Angry Mascot!) + Visual Filter Demo */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.mint}
            mascotSource={MASCOT.peekDesk}
            mascotSize={210}
            floatingTags={[
              {
                label: 'Only bank alerts',
                icon: 'filter',
                top: 10,
                left: 14,
                rotate: '-4deg',
              },
              {
                label: 'Inbox stays private',
                icon: 'lock',
                top: 14,
                right: 14,
                rotate: '4deg',
              },
            ]}
            eyebrow="STEP 3 OF 4 · CREATE BANK FILTER"
            title={`Filter ${banksSummaryLabel}\nalerts only.`}
            subtitle='Open "Filters and Blocked Addresses" → "Create a new filter" and paste this in From.'
            totalDots={4}
            activeDotIndex={2}
            nextLabel="Next"
            onNext={() => goToPage(8)}
          >
            <View style={styles.demoStack}>
              {/* Visual Gmail Filter From Demo (from sparrow-forwarding-setup.html) */}
              <View style={styles.gmailMockWin}>
                <View style={styles.gmailTabRow}>
                  <Text style={styles.gmailTabMuted}>Labels</Text>
                  <View style={styles.gmailTabHighlighted}>
                    <Text style={styles.gmailTabHighlightedText}>
                      Filters and Blocked Addresses
                    </Text>
                  </View>
                </View>

                <View style={styles.gmailDialogBox}>
                  <View style={styles.gmailDialogTopRow}>
                    <Text style={styles.gmailDialogTitle}>
                      Create a new filter
                    </Text>
                    <View style={styles.pointerTagGreen}>
                      <Text style={styles.pointerTagText}>Paste in From</Text>
                    </View>
                  </View>
                  <View style={styles.gmailSearchInputRow}>
                    <Text style={styles.gmailFieldLabel}>From</Text>
                    <View style={styles.gmailInputHighlighted}>
                      <Text
                        style={styles.gmailInputText}
                        numberOfLines={1}
                      >
                        {senderFilterQuery}
                      </Text>
                    </View>
                    <View style={styles.gmailBtnHighlighted}>
                      <Text style={styles.gmailBtnHighlightedText}>
                        Create filter
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* One-tap Copy Filter Bar */}
              <Pressable
                style={styles.copyCard}
                onPress={() => handleCopy('filter')}
                accessibilityRole="button"
              >
                <View style={styles.copyInfo}>
                  <Text style={styles.copyLabel}>
                    FROM FIELD ({banksSummaryLabel.toUpperCase()})
                  </Text>
                  <Text style={styles.copyValue} numberOfLines={1}>
                    {senderFilterQuery}
                  </Text>
                </View>
                <View style={styles.copyPill}>
                  <Feather
                    name={copiedKey === 'filter' ? 'check' : 'copy'}
                    size={12}
                    color="#FFFFFF"
                  />
                  <Text style={styles.copyPillText}>
                    {copiedKey === 'filter' ? 'Copied' : 'Copy'}
                  </Text>
                </View>
              </Pressable>
            </View>
          </OnboardingPosterLayout>
        </View>

        {/* PAGE 8: Forwarding Setup Step 4 of 4 — Visual Demo of "Forward it to" Checklist */}
        <View style={{ width: screenWidth, flex: 1 }}>
          <OnboardingPosterLayout
            embeddedInPager
            palette={ONBOARDING_PALETTES.pink}
            mascotSource={MASCOT.stickerDance}
            mascotSize={215}
            floatingTags={[
              {
                label: 'Forward to Sparrow',
                icon: 'send',
                top: 10,
                left: 14,
                rotate: '-4deg',
              },
              {
                label: 'Almost done!',
                icon: 'award',
                top: 14,
                right: 16,
                rotate: '5deg',
              },
            ]}
            eyebrow="STEP 4 OF 4 · ACTIVATE FILTER"
            title={'Tick "Forward it"\n& create filter!'}
            subtitle="Tick Forward it to, choose your Sparrow address, and tap Create filter."
            totalDots={4}
            activeDotIndex={3}
            nextLabel="I’ve done this"
            onNext={() => goToPage(9)}
          >
            <View style={styles.demoStack}>
              {/* Visual Gmail Forward-To Checklist Demo (from sparrow-forwarding-setup.html) */}
              <View style={styles.gmailMockWin}>
                <View style={styles.gmailDialogTopRow}>
                  <Text style={styles.gmailDialogTitle}>
                    When a message matches:
                  </Text>
                  <View style={styles.pointerTagGreen}>
                    <Text style={styles.pointerTagText}>
                      Tick Forward it to
                    </Text>
                  </View>
                </View>

                <View style={styles.gmailCheckRowMuted}>
                  <View style={styles.gmailCheckBoxEmpty} />
                  <Text style={styles.gmailCheckTextMuted}>Skip the Inbox</Text>
                </View>

                <View style={styles.gmailCheckRowHighlighted}>
                  <View style={styles.gmailCheckBoxChecked}>
                    <Feather name="check" size={10} color="#FFFFFF" />
                  </View>
                  <Text style={styles.gmailCheckTextBold}>Forward it to</Text>
                  <View style={styles.gmailAddressSelectChip}>
                    <Text
                      style={styles.gmailAddressSelectText}
                      numberOfLines={1}
                    >
                      {SPARROW_FORWARD_ADDRESS}
                    </Text>
                  </View>
                </View>

                <View style={styles.gmailBottomActionRow}>
                  <View style={styles.gmailBtnHighlighted}>
                    <Text style={styles.gmailBtnHighlightedText}>
                      Create filter
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </OnboardingPosterLayout>
        </View>
      </ScrollView>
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
  // Sign Up styles
  formStack: {
    gap: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.58)',
    paddingHorizontal: 13,
    paddingVertical: 9,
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
    fontSize: 12.5,
    lineHeight: 17,
    color: '#3A3220',
  },
  checkboxBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#1E190E',
  },
  buttonsStack: {
    gap: 8,
  },
  googleButton: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#1E190E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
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
  googleButtonText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  emailButton: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emailButtonText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: '#1E190E',
  },
  buttonDisabled: {
    opacity: 0.36,
  },
  emailInput: {
    height: 44,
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
    height: 44,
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
    height: 44,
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
  // Bank grid styles
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  bankIconTile: {
    width: '31.2%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.56)',
    paddingVertical: 8,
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
  // Visual Demo Mockups (from sparrow-forwarding-setup.html)
  demoStack: {
    gap: 8,
  },
  gmailMockWin: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(24, 34, 28, 0.14)',
    gap: 6,
  },
  gmailTabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E1D6',
    paddingBottom: 5,
  },
  gmailTabMuted: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10.5,
    color: '#6E7872',
  },
  gmailTabHighlighted: {
    backgroundColor: '#FDF0D5',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  gmailTabHighlightedText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    color: '#18221C',
  },
  gmailDialogBox: {
    backgroundColor: '#F7F6F0',
    borderRadius: 9,
    padding: 8,
    gap: 6,
  },
  gmailDialogTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  gmailDialogTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#18221C',
  },
  pointerTagGreen: {
    backgroundColor: '#1F5D3A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pointerTagText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 9.5,
    color: '#FFFFFF',
  },
  gmailSubText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: '#4F5B54',
  },
  gmailSearchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gmailFieldLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: '#4F5B54',
  },
  gmailInputHighlighted: {
    flex: 1,
    backgroundColor: '#FDF0D5',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  gmailInputText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: '#18221C',
  },
  gmailCodeBoxHighlighted: {
    backgroundColor: '#FDF0D5',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  gmailCodeBoxText: {
    fontFamily: fontFamilies.serifBold,
    fontSize: 14,
    letterSpacing: 2,
    color: '#18221C',
  },
  gmailBtnHighlighted: {
    backgroundColor: '#FDF0D5',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  gmailBtnHighlightedText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: '#18221C',
  },
  gmailCheckRowMuted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  gmailCheckBoxEmpty: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#A8B0AA',
    backgroundColor: '#FFFFFF',
  },
  gmailCheckTextMuted: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: '#6E7872',
  },
  gmailCheckRowHighlighted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDF0D5',
    borderWidth: 1.5,
    borderColor: '#F5A623',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  gmailCheckBoxChecked: {
    width: 15,
    height: 15,
    borderRadius: 3.5,
    backgroundColor: '#1F5D3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gmailCheckTextBold: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: '#18221C',
  },
  gmailAddressSelectChip: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#D6D1C4',
  },
  gmailAddressSelectText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    color: '#18221C',
  },
  gmailBottomActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 2,
  },
  // Copy Card styles
  copyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    gap: 8,
  },
  copyInfo: {
    flex: 1,
  },
  copyLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    color: '#52525B',
    marginBottom: 1,
  },
  copyValue: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#18181B',
  },
  codeDigits: {
    fontFamily: fontFamilies.serifBold,
    fontSize: 18,
    letterSpacing: 2,
    color: '#18181B',
  },
  copyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#18181B',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
  },
  copyPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#FFFFFF',
  },
})
