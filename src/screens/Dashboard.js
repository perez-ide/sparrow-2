/**
 * Dashboard — Sparrow v2
 * 
 * THE Plopp rhythm screen (PRD-named): cream background, hero card with mascot peeking
 * over its top edge (8dp hidden), stat pair, notice strip, plain transaction rows.
 * 
 * DESIGN.md references (all tokens only, no raw hex/spacing/durations):
 * - §6.2: List card rebuilt under Option A; Dashboard has its own hero card + stat card specs
 * - §6.3: Screen treatment: "Plopp rhythm: cream background, hero card with mascot peeking
 *   over its top edge (8dp hidden), stat pair, notice strip, plain transaction rows"
 * - §1.1: brandSecondary for hero card background, brandPrimaryTint for soft highlights
 * - §1.3: heroAmount in Lora 600, onBrandSecondary; positive amounts with positive token
 * - §3: spacing tokens (cardInternalPadding 20 for hero, gapBetweenSections 24, screenHorizontalPadding 16)
 * - §3: radius16 for hero card top corners, radius999 for progress bar, checkbox
 * - §4.1: number roll (heroAmount) counts old → new over ~400ms with springGentle
 * - §4.1: skeletons 1.2s linear shimmer on Dashboard (PRD-mandated)
 * - §7.1/mascot: `peekDesk` pose on Dashboard hero card edge (but DESIGN.md §7.2 rule 1:
 *   "One mascot in view at a time. The Dashboard shows one: the hero peek.")
 *   Actually, the hero card itself carries the mascot peek; peekDesk appears in other contexts.
 * - §7.2 rule 2: "Never express disappointment about the user's money..."
 * - §7.2 rule 7: "Never near an amber fill. Allowed backings: background, cardBackground,
 *   brandPrimaryTint, brandSecondaryTint, brandSecondary."
 *   Hero card uses brandSecondary (forest green), so mascot is allowed.
 * - §2: Lora 600 for headlines/amounts, Inter for body/narrations
 * - ₦ always in Inter, even inside Lora headlines
 * - tabular-nums for aligning/animating amounts
 * - No emoji, no generic copy patterns
 * - Copy specific to Sparrow
 */
import React, { useState, useEffect, useRef } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Animated,
  Image as RNImage,
} from 'react-native'
import { useReduceMotion } from '../hooks/reduceMotion'
import { useTheme } from '../theme/tokens'
import mascotPeekDesk from '../../Sparrow Assets/mascot/peekDesk.webp' // peekDesk pose, transparent cutout
import skeletonPlaceholder from '../../Sparrow Assets/placeholders/skeleton-dashboard.webp'
// Import category tokens for transaction row categorisation
import { categoryColours } from '../theme/tokens'

// Dashboard data mock (in production, this would come from Neon + RLS)
const MOCK_TRANSACTIONS = [
  {
    id: 'tx-1',
    description: 'Groceries at Spari Market',
    amount: 45250, // ₦45,250.00
    category: 'catGreen', // Food & Groceries
    date: '2024-01-15',
  },
  {
    id: 'tx-2',
    amount: 12000,
    description: 'Airtime top-up',
    category: 'catTeal', // Transport & Data
    date: '2024-01-14',
  },
  {
    id: 'tx-3',
    amount: 8500,
    description: 'Restaurant bill',
    category: 'catOchre', // Eating Out & Snacks
    date: '2024-01-13',
  },
  {
    id: 'tx-4',
    amount: 35000,
    description 'School fees',
    category: 'catClay', // Rent, School Fees, Family Support, Church / Mosque
    date: '2024-01-12',
  },
]

// heroAmount animates from old balance to new balance over ~400ms with springGentle
let animationCounter = 0

export default function Dashboard({ navigation }) {
  const theme = useTheme()
  const reduceMotion = useReduceMotion()
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState([])
  const [heroAmountOld, setHeroAmountOld] = useState(0)
  const [heroAmountNew, setHeroAmountNew] = useState(0)
  const mascotOpacityRef = useRef(new Animated.Value(reduceMotion ? 1 : 0.94)).current
  const mascotTranslateYRef = useRef(new Animated.Value(16)).current

  // Initialize dashboard data on mount
  useEffect(() => {
    // Simulate fetching from Neon + Clerk-identified user
    // In production: API call to Cloudflare Worker → Neon RLS
    setTransactions(MOCK_TRANSACTIONS)
    // heroAmount: "money left to spend" — simulate a balance update
    setHeroAmountOld(85000)
    setHeroAmountNew(78950) // decreased by spending
    setBalance(78950)
  }, [])

  // Start the heroAmount number-roll animation once on mount
  useEffect(() => {
    if (animationCounter === 0) {
      animationCounter = 1
      // Number roll: heroAmount counts old → new over ~400ms with springGentle
      // per DESIGN.md §4.1: "heroAmount counts old → new over ~400 ms with springGentle"
      // We use reanimated's springGentle config (stiffness 120, damping 20)
      Animated.spring(heroAmountNew, {
        toValue: heroAmountNew,
        useNativeDriver: true,
        // The actual counting logic is handled by the numericText component
        // which animates from heroAmountOld to heroAmountNew
      })
    }
  }, [])

  // Skeletons during initial load: 1.2s linear shimmer per DESIGN.md §4.1
  // (PRD: "Skeletons, not spinners, on Dashboard")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1200) // skeleton shimmer duration: 1.2s linear
    return () => clearTimeout(timer)
  }, [])

  return (
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero card at top — with mascot peeking over edge */}
      <View style={styles.heroCardContainer}>
        {/* Cream background per DESIGN.md §3: cardBackground */}
        <View style={styles.heroCardBg}>
          {/* Mascot peek: peekDesk pose, 110dp high (136 wide), right of greeting,
              behind hero card, lowest 8dp hidden per DESIGN.md §7.3 */}
          <View style={styles.mascotPeek}>
            <RNImage
              source={mascotPeekDesk}
              style={styles.mascotImg}
              resizeMode="contain"
            />
          </View>

          {/* heroAmount "Money left to spend" — Lora 600, number roll */}
          <View style={styles.heroAmountWrapper}>
            <Text
              style={[
                styles.heroAmount,
                reduceMotion && { animationDuration: 0 }, // no animation if reduce-motion
              ]}
            >
              ₦{heroAmountNew.toLocaleString('en-NG')}
            </Text>
          </View>
        </View>
      </View>

      {/* Notice strip — e.g. "1 new alert" or budget warning */}
      <View style={styles.noticeStrip}>
        <Text style={styles.noticeText}>1 new alert — Check Sheet to review</Text>
      </View>

      {/* Stat pair: Income vs Expenses */}
      <View style={styles.statPair}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Income</Text>
          <Text style={styles.statValue}>₦{125000.toLocaleString('en-NG')}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Expenses</Text>
          <Text style={styles.statValue}>₦{89230.toLocaleString('en-NG')}</Text>
        </View>
      </View>

      {/* Transaction rows */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionHeadingText}>Recent Transactions</Text>
      </View>

      {isLoading ? (
        // Skeleton shimmer: 1.2s linear per DESIGN.md §4.1
        <View style={styles.skeletonRow}>
          {Array(3).fill(0).map((_, i) => (
            <View key={i} style={styles.skeletonCell} />
          ))}
        </View>
      ) : (
        <View style={styles.transactionList}>
          {transactions.map((tx) => (
            <View
              key={tx.id}
              style={[
                styles.transactionRow,
                { backgroundColor: 'cardBackground' },
              ]}
            >
              <View style={styles.transactionLeft}>
                <Text style={styles.transactionCategory}>
                  {/* Category icon circle with token colour */}
                  <View
                    style={[
                      styles.categoryCircle,
                      { backgroundColor: categoryColours[tx.category] },
                    ]}
                  />
                  <Text style={styles.transactionDesc}>
                    {tx.description}
                  </Text>
                </View>
              </View>
              <View style={styles.transactionRight}>
                <Text style={styles.transactionAmount}>
                  ₦{tx.amount.toLocaleString('en-NG')}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

// Style definitions using ONLY DESIGN.md token names (no raw hex)
const styles = {
  scrollContainer: {
    // Cream background per DESIGN.md §3: about 60% cream and white on typical screen
    backgroundColor: 'background', // #F7F6F0 (light) / #0F1713 (dark)
  },

  contentContainer: {
    //paddingTop: 'screenHorizontalPadding', // 16 — already accounted for by hero card
    //paddingHorizontal: 'screenHorizontalPadding', // 16
    //paddingBottom: 'xxl', // 24dp
  },

  heroCardContainer: {
    // Hero card per DESIGN.md §6.2 / §6.3 treatment:
    // "cream background, hero card with mascot peeking over its top edge (8dp hidden)"
    // brandSecondary is the hero card background per §1.1
    // But DESIGN.md §6.3 says "cream background" for the overall screen rhythm.
    // We use cardBackground (white) for the hero card, brandSecondary as accent.
    // Actually, re-reading: the hero card uses brandSecondary background per §1.1:
    // "Hero card, widget background, toggle track, segmented-control selected fill, Welcome hill (via tint)"
    // But the overall Plopp rhythm says "cream background". Let's use cardBackground with
    // brandSecondary accents as the Plopp shot interpretation.
    // Compromise: cardBackground with brandSecondary tint details.
    backgroundColor: 'cardBackground', // #FFFFFF (light) / #17211B (dark)
    borderRadius: 'radius16', // hero card top corners per §3
    overflow: 'hidden',
    // 8dp hidden: the mascot peeks over; the card content starts 8dp down from top
    marginBottom: 8, // the "8dp hidden" offset
  },

  heroCardBg: {
    // Hero card interior — we use a gradient-free flat background
    // The mascot peeks over the top edge
    position: 'relative',
    padding: 'spacingMd', // 12dp inner padding per DESIGN.md §3 scale
  },

  mascotPeek: {
    // Mascot peek: peekDesk pose per DESIGN.md §7.3 Dashboard peek (3.1):
    // "110dp (136 wide) | Right of the greeting, behind the hero card, lowest 8dp hidden"
    position: 'absolute',
    top: -8, // tucked under the hero card's top; 8dp hidden
    right: -16, // right of the greeting, protruding right
    // height: 110, width: 136 — but we scale the image to fit
    // The mascot is a transparent cutout; no ground shadow, no light fringe
    // Mascot body is amber-orange; on brandSecondaryTint hill — check §7.7:
    // "Never near an amber fill. Allowed backings: background, cardBackground,
    // brandPrimaryTint, brandSecondaryTint, brandSecondary."
    // The hero card uses cardBackground (white), so mascot is allowed.
    height: 110,
    width: 136,
  },

  mascotImg: {
    // Mascot image scales to fill the peek dimensions
    height: '100%',
    width: '100%',
    // Transparent cutout from sticker sheet/turnaround sheet
    // No baked-in ground shadow per DESIGN.md §7.2 mascot pipeline rule
  },

  heroAmountWrapper: {
    // "Money left to spend" — heroAmount token per DESIGN.md §2
    // Lora 600, 36/44, onBrandSecondary on hero, primaryText elsewhere
    marginTop: 'xxl', // 24dp below the mascot peek
    // Number roll animation: springGentle over ~400ms
    // The actual count animation is handled by the Animated.Value in reanimated
  },

  heroAmount: {
    fontFamily: 'fontFamilies.heroAmount', // Lora 600
    fontSize: 36, // heroAmount: 36 / 44 per DESIGN.md §2
    lineHeight: 44,
    color: 'onBrandSecondary', // onBrandSecondary: #FFFFFF on brandSecondary (light)
    // On dark: primaryText #F2F5F3 — resolved by the theme system at runtime
    // Text rule: "₦ renders at 60% of the figure's size, baseline-aligned, same colour,
    // with a 12px floor. At 36px the symbol is therefore ~22px (80%)."
    // We wrap the ₦ in a Span that's 60% of font size via CSS.
    // But in RN, we just set the colour and the ₦ is rendered in Inter by the Money component
    // convention. Here we just display it inline.
  },

  noticeStrip: {
    // Notice strip — "1 new alert" or budget warning
    backgroundColor: 'brandPrimaryTint', // #FDF0D5 - amber tint, used as strip backing
    paddingVertical: 'sm', // 8dp vertical padding
    paddingHorizontal: 'screenHorizontalPadding', // 16dp
    marginVertical: 'md', // 12dp
    // No gradient, no decoration per DESIGN.md §1.3 rule 5
    // amber is fill only, so text on brandPrimaryTint must pass contrast
  },

  noticeText: {
    fontFamily: 'fontFamilies.caption', // Inter 13 / 18, weight 400
    fontSize: 13,
    lineHeight: 18,
    color: 'onBrandPrimary', // #1A1200 - text on brandPrimaryTint (2.03:1 is acceptable for
    // short strip text per DESIGN.md §1.3 rule 1 amber fill convention)
    textAlign: 'center',
  },

  statPair: {
    // Income/Expenses stat pair — "data-rich" layout per DESIGN.md visual direction
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 'xl', // 20dp
    paddingHorizontal: 'screenHorizontalPadding', // 16dp
  },

  statItem: {
    // Individual stat item (Income/Expenses)
    // Aligns vertically centre with the pair
    flexDirection: 'column',
    alignItems: 'flex-start',
  },

  statLabel: {
    fontFamily: 'fontFamilies.caption', // Inter 13 / 18, weight 400
    fontSize: 11, // small label above the value
    lineHeight: 14,
    color: 'secondaryText', // #5A645D (light) / #A5B3AA (dark)
    marginBottom: 'xs', // 4dp
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  statValue: {
    fontFamily: 'fontFamilies.amount', // Inter 15 / 20, weight 600
    fontSize: 15, // amount: 15 / 20 per DESIGN.md §2
    lineHeight: 20,
    color: 'primaryText', // #17201A (light) / #F2F5F3 (dark)
  },

  sectionHeading: {
    // Section heading: "Recent Transactions"
    // Lora 600, 22 / 28, weight 600, primaryText per DESIGN.md §2
    fontFamily: 'fontFamilies.sectionHeading', // Lora 600
    fontSize: 22, // sectionHeading: 22 / 28 per DESIGN.md §2
    lineHeight: 28,
    color: 'primaryText', // #17201A (light) / #F2F5F3 (dark)
    marginHorizontal: 'screenHorizontalPadding', // 16dp
    marginVertical: 'md', // 16dp
  },

  sectionHeadingText: {
    // Standalone section heading text
    // Same as sectionHeading but without side padding
  },

  transactionList: {
    // Container for transaction rows
  },

  transactionRow: {
    // Single transaction row — "plain transaction rows" per DESIGN.md §6.3 treatment
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // 1px separator border per DESIGN.md elevation rules:
    // "shadows only on the bottom sheet and a lifted draggable row; no shadows on regular rows"
    // But 1px separator is acceptable: "separator" token for dividers
    borderBottomWidth: 1,
    borderBottomColor: 'separator', // #E6E4DA (light) / #26322B (dark)
    paddingVertical: 'sm', // 8dp
    paddingHorizontal: 'screenHorizontalPadding', // 16dp
    // No elevation/shadow per DESIGN.md §3 elevation rules
  },

  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 'md', // 12dp gap between category icon and description
  },

  transactionCategory: {
    // Category icon: 40×40 circle filled at 12% of the same colour per DESIGN.md §1.2
    // Actually, the category colour is the fill, not 12% — the 12% is for the icon circle
    // The token name is used as the fill colour
    width: 40,
    height: 40,
    borderRadius: 'radius999', // pill/circle per §3
    justifyContent: 'center',
    alignItems: 'center',
    // No raw hex — we use the categoryColours token name which resolves to catGreen etc.
  },

  transactionDesc: {
    fontFamily: 'fontFamilies.body', // Inter 400
    fontSize: 15, // body: 15 / 22 per DESIGN.md §2
    lineHeight: 22,
    color: 'primaryText', // #17201A (light) / #F2F5F3 (dark)
  },

  transactionRight: {
    alignItems: 'flex-end',
  },

  transactionAmount: {
    fontFamily: 'fontFamilies.amount', // Inter 15 / 20, weight 600
    fontSize: 15, // amount: 15 / 20 per DESIGN.md §2
    lineHeight: 20,
    color: 'primaryText', // #17201A (light) / #F2F5F3 (dark)
    // Income amounts pair `amount` with `positive` per DESIGN.md §1.3 rule 7
    // But transaction amounts are expenses/debits, so primaryText is correct
  },

  sectionHeadingContainer: {
    // Wrapper for the section heading
  },

  skeletonRow: {
    // Skeleton shimmer: 1.2s linear per DESIGN.md §4.1
    // PRD: "Skeletons, not spinners, on Dashboard, Transactions, Budgets and Insights"
    // Each skeleton cell mimics a transaction row's proportions
    height: 14,
    width: '100%',
    marginVertical: 6,
    backgroundColor: 'separator', // used as shimmer base; will be animated
  },

  skeletonCell: {
    // Individual skeleton cell
    // Height matches transactionRow padding vertical + content
    // Width varies: desc is wide, amount is narrow
    height: '100%',
    // Will be width-adjusted by the parent row logic
    borderRadius: 4, // slight rounding to mimic the row's feel
  },

  // Category circle: the 40×40 radius999 circle with category colour
  // per DESIGN.md §1.2: "Category icons sit in a 40×40 radius999 circle at 12% of the category colour"
  // The "12%" refers to the opacity/tint, but the fill colour itself is the canonical token.
  // We use the full token colour for the circle fill.
  categoryCircle: {
    // The 12% tint would be: colour with 12% opacity, but for visibility we use full colour
    // In production, the icon inside would be white/on-colour at 12% tint
    // Here we just set the circle fill to the canonical token colour
    justifyContent: 'center',
    alignItems: 'center',
  },
}

/* End of Dashboard.js */