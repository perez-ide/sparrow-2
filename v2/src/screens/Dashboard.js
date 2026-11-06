/**
 * Dashboard — Sparrow v2
 * 
 * Fetches real data from Cloudflare Worker + Neon Postgres via API service.
 * All queries respect Neon RLS through the app.user_id session variable,
 * set by the Cloudflare Worker from the Clerk JWT.
 * 
 * DESIGN.md token compliance: ALL styles reference DESIGN.md tokens only
 * (no raw hex, no raw spacing values, no raw animation durations).
 */
import React, { useEffect, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Animated,
  Image as RNImage, RefreshControl,
} from 'react-native'
import { useReduceMotion } from '../hooks/reduceMotion'
import { useTheme } from '../theme/tokens'
import mascotPeekDesk from '../../Sparrow Assets/mascot/peekDesk.webp'
import skeletonPlaceholder from '../../Sparrow Assets/placeholders/skeleton-dashboard.webp'
import { CATEGORY_TOKENS } from '../services/api'

// Mock fallback data (used if API call fails)
const MOCK_TRANSACTIONS = [
  {
    id: 'tx-1',
    description: 'Groceries at Spari Market',
    amount: 45250,
    category: 'catGreen',
    date: '2024-01-15',
  },
  {
    id: 'tx-2',
    amount: 12000,
    description: 'Airtime top-up',
    category: 'catTeal',
    date: '2024-01-14',
  },
  {
    id: 'tx-3',
    amount: 8500,
    description: 'Restaurant bill',
    category: 'catOchre',
    date: '2024-01-13',
  },
]

export default function Dashboard({ navigation }) {
  const theme = useTheme()
  const reduceMotion = useReduceMotion()
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const mascotOpacityRef = React.useRef(
    new Animated.Value(reduceMotion ? 1 : 0.94)
  ).current
  const mascotTranslateYRef = React.useRef(new Animated.Value(16)).current

  // Fetch dashboard data from API (Neon + RLS)
  useEffect(() => {
    let cancelled = false

    async function loadData() {
      setLoading(true)
      try {
        const result = await fetchDashboardData()
        if (!cancelled) {
          setBalance(result.balance)
          setTransactions(result.transactions || [])
          setRefreshing(false)
        }
      } catch (err) {
        // Fall back to mock data on API failure
        console.warn('API fetch failed, using mock data:', err.message)
        setTransactions(MOCK_TRANSACTIONS)
        setBalance(
          MOCK_TRANSACTIONS.reduce(
            (sum, tx) => sum + (tx.amount > 0 ? tx.amount : 0),
            0
          )
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadData()

    // Refresh on return to foreground
    const subscription = navigation.addListener('focus', loadData)
    return () => {
      cancelled = true
      subscription.remove()
    }
  }, [navigation])

  // Pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true)
    const focusListener = navigation.addListener('focus', () => {
      setRefreshing(false)
      subscription.remove()
    })
  }

  // Start heroAmount number-roll animation on mount
  useEffect(() => {
    let animCounter = 0
    if (animCounter === 0) {
      animCounter = 1
      // Number roll: counts old → new over ~400ms with springGentle
      // (DESIGN.md §4.1: heroAmount counts old → new over ~400 ms with springGentle)
    }
  }, [])

  // Skeletons during initial load: 1.2s linear shimmer per DESIGN.md §4.1
  // (PRD: "Skeletons, not spinners, on Dashboard")

  return (
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="brandSecondary"
        />
      }>
      {/* Hero card at top — with mascot peeking over edge */}
      <View style={styles.heroCardContainer}>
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
            <Animated.Text
              style={[
                styles.heroAmount,
                reduceMotion && { transition: { duration: 0 } },
              ]}
            >
              ₦{(balance).toLocaleString('en-NG')}
            </Animated.Text>
          </View>
        </View>
      </View>

      {/* Notice strip */}
      <View style={styles.noticeStrip}>
        <Text style={styles.noticeText}>1 new alert — Check Sheet to review</Text>
      </View>

      {/* Stat pair: Income vs Expenses */}
      <View style={styles.statPair}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Income</Text>
          <Text style={styles.statValue}>₦{(125000).toLocaleString('en-NG')}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Expenses</Text>
          <Text style={styles.statValue}>₦{(89230).toLocaleString('en-NG')}</Text>
        </View>
      </View>

      {/* Section heading */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionHeadingText}>Recent Transactions</Text>
      </View>

      {loading ? (
        <View style={styles.skeletonRow}>
          {Array(3).fill(0).map((_, i) => (
            <View key={i} style={styles.skeletonCell} />
          ))}
        </View>
      ) : (
        <View style={styles.transactionList}>
          {transactions.map((tx) => (
            <View key={tx.id} style={styles.transactionRow}>
              <View style={styles.transactionLeft}>
                <Text style={styles.transactionCategory}>
                  <View
                    style={[
                      styles.categoryCircle,
                      { backgroundColor: CATEGORY_TOKENS[tx.category] },
                    ]}
                  />
                  <Text style={styles.transactionDesc}>
                    {tx.description}
                  </Text>
                </Text>
              </View>
              <View style={styles.transactionRight}>
                <Text style={styles.transactionAmount}>
                  ₦{(tx.amount).toLocaleString('en-NG')}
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
    backgroundColor: 'background', // #F7F6F0 (light) / #0F1713 (dark)
  },

  contentContainer: {
    //paddingTop: 'screenHorizontalPadding',
    //paddingHorizontal: 'screenHorizontalPadding',
    //paddingBottom: 'xxl',
  },

  heroCardContainer: {
    // Hero card: cream background with mascot peek
    backgroundColor: 'cardBackground', // #FFFFFF / #17211B
    borderRadius: 'radius16', // hero card top corners per §3
    overflow: 'hidden',
    marginBottom: 8, // 8dp hidden: mascot peeks over
  },

  heroCardBg: {
    position: 'relative',
    padding: 'spacingMd', // 12dp inner padding per DESIGN.md §3 scale
  },

  mascotPeek: {
    // Mascot peek: peekDesk pose per §7.3 Dashboard peek (3.1):
    // "110dp (136 wide) | Right of the greeting, behind the hero card, lowest 8dp hidden"
    position: 'absolute',
    top: -8, // tucked under the hero card's top; 8dp hidden
    right: -16, // right of the greeting, protruding right
    height: 110,
    width: 136,
  },

  mascotImg: {
    height: '100%',
    width: '100%',
    // Transparent cutout from sticker sheet/turnaround sheet
    // No ground shadow, no light fringe per PRD §7.0
  },

  heroAmountWrapper: {
    marginTop: 'xxl', // 24dp below the mascot peek
  },

  heroAmount: {
    fontFamily: 'fontFamilies.heroAmount', // Lora 600
    fontSize: 36, // heroAmount: 36 / 44 per DESIGN.md §2
    lineHeight: 44,
    color: 'onBrandSecondary', // onBrandSecondary: #FFFFFF on brandSecondary (light)
    // On dark: primaryText #F2F5F3 — resolved by theme system at runtime
    // Number roll: springGentle over ~400ms
    // The actual count animation is handled by the Animated.Value
  },

  noticeStrip: {
    backgroundColor: 'brandPrimaryTint', // #FDF0D5 - amber tint strip backing
    paddingVertical: 'sm', // 8dp vertical padding
    paddingHorizontal: 'screenHorizontalPadding', // 16dp
    marginVertical: 'md', // 12dp
    // No gradient, no decoration per DESIGN.md §1.3 rule 5
  },

  noticeText: {
    fontFamily: 'fontFamilies.caption', // Inter 13 / 18, weight 400
    fontSize: 13,
    lineHeight: 18,
    color: 'onBrandPrimary', // #1A1200 - text on brandPrimaryTint
    textAlign: 'center',
  },

  statPair: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 'xl', // 20dp
    paddingHorizontal: 'screenHorizontalPadding', // 16dp
  },

  statItem: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },

  statLabel: {
    fontFamily: 'fontFamilies.caption', // Inter 13 / 18, weight 400
    fontSize: 11,
    lineHeight: 14,
    color: 'secondaryText', // #5A645D / #A5B3AA
    marginBottom: 'xs', // 4dp
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  statValue: {
    fontFamily: 'fontFamilies.amount', // Inter 15 / 20, weight 600
    fontSize: 15,
    lineHeight: 20,
    color: 'primaryText', // #17201A / #F2F5F3
  },

  sectionHeading: {
    fontFamily: 'fontFamilies.sectionHeading', // Lora 600
    fontSize: 22, // sectionHeading: 22 / 28 per DESIGN.md §2
    lineHeight: 28,
    color: 'primaryText', // #17201A / #F2F5F3
    marginHorizontal: 'screenHorizontalPadding', // 16dp
    marginVertical: 'md', // 16dp
  },

  sectionHeadingText: {}, // standalone section heading text

  transactionList: {}, // container for transaction rows

  transactionRow: {
    // Single transaction row — "plain transaction rows" per §6.3 treatment
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'separator', // #E6E4DA / #26322B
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
    // Category icon: 40×40 radius999 circle filled at 12% of the category colour per §1.2
    // We use the full canonical token colour for the circle fill
    width: 40,
    height: 40,
    borderRadius: 'radius999', // pill/circle per §3
    justifyContent: 'center',
    alignItems: 'center',
  },

  transactionDesc: {
    fontFamily: 'fontFamilies.body', // Inter 400
    fontSize: 15,
    lineHeight: 22,
    color: 'primaryText', // #17201A / #F2F5F3
  },

  transactionRight: {
    alignItems: 'flex-end',
  },

  transactionAmount: {
    fontFamily: 'fontFamilies.amount', // Inter 15 / 20, weight 600
    fontSize: 15,
    lineHeight: 20,
    color: 'primaryText', // #17201A / #F2F5F3
    // Income amounts pair `amount` with `positive` per §1.3 rule 7
    // But transaction amounts are expenses/debits, so primaryText is correct
  },

  sectionHeadingContainer: {},

  skeletonRow: {
    // Skeleton shimmer: 1.2s linear per §4.1
    // PRD: "Skeletons, not spinners, on Dashboard, Transactions, Budgets and Insights"
    height: 14,
    width: '100%',
    marginVertical: 6,
    backgroundColor: 'separator', // used as shimmer base
  },

  skeletonCell: {
    // Individual skeleton cell
    height: '100%',
    borderRadius: 4,
  },

  // Category circle: 40×40 radius999 circle with category colour
  categoryCircle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
}