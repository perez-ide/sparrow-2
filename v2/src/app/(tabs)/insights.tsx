import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  StatusBar,
  Modal,
} from 'react-native'
import { useRouter } from 'expo-router'
import {
  TrendingUp,
  Wallet,
  ChevronRight,
  Receipt,
  AlertCircle,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  Calendar,
} from 'lucide-react-native'
import { colors, categoryColours, fontFamilies } from '../../theme/tokens'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTourTarget } from '../../components/tour/AppTour'

interface MonthBarData {
  month: string
  fullName: string
  topEmpty: number
  incomeHeight: number
  expenseHeight: number
  incomeValue: string
  expenseValue: string
  netValue: string
  netPct: string
  topExpenseCategory: string
  topExpenseAmount: string
  inflowCount: number
  outflowCount: number
}

const CASHFLOW_MONTHS: MonthBarData[] = [
  {
    month: 'Jan',
    fullName: 'January',
    topEmpty: 48,
    incomeHeight: 56,
    expenseHeight: 44,
    incomeValue: '₦210,000',
    expenseValue: '₦138,000',
    netValue: '+₦72,000',
    netPct: '34%',
    topExpenseCategory: 'Food & Groceries',
    topExpenseAmount: '₦48,000',
    inflowCount: 2,
    outflowCount: 18,
  },
  {
    month: 'Feb',
    fullName: 'February',
    topEmpty: 42,
    incomeHeight: 62,
    expenseHeight: 44,
    incomeValue: '₦220,000',
    expenseValue: '₦142,000',
    netValue: '+₦78,000',
    netPct: '35%',
    topExpenseCategory: 'Food & Groceries',
    topExpenseAmount: '₦51,000',
    inflowCount: 2,
    outflowCount: 16,
  },
  {
    month: 'Mar',
    fullName: 'March',
    topEmpty: 44,
    incomeHeight: 60,
    expenseHeight: 44,
    incomeValue: '₦215,000',
    expenseValue: '₦149,000',
    netValue: '+₦66,000',
    netPct: '31%',
    topExpenseCategory: 'Power & Fuel',
    topExpenseAmount: '₦38,000',
    inflowCount: 3,
    outflowCount: 21,
  },
  {
    month: 'Apr',
    fullName: 'April',
    topEmpty: 38,
    incomeHeight: 66,
    expenseHeight: 44,
    incomeValue: '₦225,000',
    expenseValue: '₦135,000',
    netValue: '+₦90,000',
    netPct: '40%',
    topExpenseCategory: 'Food & Groceries',
    topExpenseAmount: '₦46,000',
    inflowCount: 2,
    outflowCount: 19,
  },
  {
    month: 'May',
    fullName: 'May',
    topEmpty: 34,
    incomeHeight: 70,
    expenseHeight: 44,
    incomeValue: '₦230,000',
    expenseValue: '₦151,000',
    netValue: '+₦79,000',
    netPct: '34%',
    topExpenseCategory: 'Eating Out & Snacks',
    topExpenseAmount: '₦35,000',
    inflowCount: 2,
    outflowCount: 24,
  },
  {
    month: 'Jun',
    fullName: 'June',
    topEmpty: 36,
    incomeHeight: 68,
    expenseHeight: 44,
    incomeValue: '₦228,000',
    expenseValue: '₦144,000',
    netValue: '+₦84,000',
    netPct: '37%',
    topExpenseCategory: 'Food & Groceries',
    topExpenseAmount: '₦49,500',
    inflowCount: 2,
    outflowCount: 17,
  },
  {
    month: 'Jul',
    fullName: 'July',
    topEmpty: 30,
    incomeHeight: 74,
    expenseHeight: 44,
    incomeValue: '₦235,000',
    expenseValue: '₦140,000',
    netValue: '+₦95,000',
    netPct: '40%',
    topExpenseCategory: 'Transport & Fuel',
    topExpenseAmount: '₦36,000',
    inflowCount: 3,
    outflowCount: 20,
  },
  {
    month: 'Aug',
    fullName: 'August',
    topEmpty: 32,
    incomeHeight: 72,
    expenseHeight: 44,
    incomeValue: '₦232,000',
    expenseValue: '₦148,000',
    netValue: '+₦84,000',
    netPct: '36%',
    topExpenseCategory: 'Food & Groceries',
    topExpenseAmount: '₦52,000',
    inflowCount: 2,
    outflowCount: 22,
  },
  {
    month: 'Sep',
    fullName: 'September',
    topEmpty: 28,
    incomeHeight: 76,
    expenseHeight: 44,
    incomeValue: '₦240,000',
    expenseValue: '₦139,000',
    netValue: '+₦101,000',
    netPct: '42%',
    topExpenseCategory: 'Family & Upkeep',
    topExpenseAmount: '₦30,000',
    inflowCount: 2,
    outflowCount: 19,
  },
  {
    month: 'Oct',
    fullName: 'October',
    topEmpty: 24,
    incomeHeight: 80,
    expenseHeight: 44,
    incomeValue: '₦220,000',
    expenseValue: '₦134,200',
    netValue: '+₦85,800',
    netPct: '39%',
    topExpenseCategory: 'Eating Out & Snacks',
    topExpenseAmount: '₦21,500',
    inflowCount: 2,
    outflowCount: 18,
  },
  {
    month: 'Nov',
    fullName: 'November',
    topEmpty: 18,
    incomeHeight: 86,
    expenseHeight: 44,
    incomeValue: '₦250,000',
    expenseValue: '₦120,000',
    netValue: '+₦130,000',
    netPct: '52%',
    topExpenseCategory: 'Food & Groceries',
    topExpenseAmount: '₦45,200',
    inflowCount: 2,
    outflowCount: 15,
  },
  {
    month: 'Dec',
    fullName: 'December',
    topEmpty: 22,
    incomeHeight: 82,
    expenseHeight: 44,
    incomeValue: '₦245,000',
    expenseValue: '₦130,000',
    netValue: '+₦115,000',
    netPct: '47%',
    topExpenseCategory: 'Holiday & Detty Dec',
    topExpenseAmount: '₦55,000',
    inflowCount: 3,
    outflowCount: 26,
  },
]

/**
 * PRD §7.10 Rules-Based Nigerian Spending Insights (No "AI" branding)
 */
const NIGERIAN_INSIGHT_CARDS = [
  {
    id: 'ins-1',
    tag: 'BANK CHARGES & STAMP DUTY',
    title: '₦970 lost to bank charges & stamp duty',
    body: 'You paid ₦620 in NIP transfer & SMS alert fees plus ₦350 in CBN electronic money transfer levies across 7 transfers over ₦10,000.',
  },
  {
    id: 'ins-2',
    tag: 'CATEGORY PACE · EATING OUT',
    title: 'Eating Out is 32% higher than October',
    body: 'You’ve spent ₦28,400 across 6 POS alerts (Chicken Republic, Kilimanjaro, Bukka Hut) compared to ₦21,500 at this point last month.',
  },
  {
    id: 'ins-3',
    tag: 'BUDGET RUNWAY',
    title: '₦80,000 left with 12 days to go',
    body: 'Keeping daily spend under ₦6,667/day keeps your ₦200,000 November budget on track before your 25th payday.',
  },
]

export default function InsightsScreen() {
  const chartTarget = useTourTarget('insights-chart')
  const router = useRouter()
  const [period, setPeriod] = useState<'Year' | 'Quarter' | 'Month'>('Month')
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(10) // Nov default
  const [longPressedMonthIdx, setLongPressedMonthIdx] = useState<number | null>(
    null
  )

  const selectedMonth = CASHFLOW_MONTHS[selectedMonthIdx]
  const longPressedMonth =
    longPressedMonthIdx !== null ? CASHFLOW_MONTHS[longPressedMonthIdx] : null

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Ambient background decoration */}
      <View style={styles.ambientBlobAmber} pointerEvents="none" />
      <View style={styles.ambientBlobGreen} pointerEvents="none" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Title Header */}
        <View style={styles.screenHeader}>
          <Text style={styles.screenTitle}>Insights</Text>
          <Text style={styles.screenSubtitle}>
            Nov 2026 · Combined (GTBank & Access)
          </Text>
        </View>

        {/* Card 1: Cashflow (Video 12-month stacked capsule layout + DESIGN.md palette) */}
        <View {...chartTarget} style={styles.card}>
          {/* Top header */}
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.iconSquareForest}>
                <TrendingUp
                  size={17}
                  color={colors.brandSecondary}
                  strokeWidth={2}
                />
              </View>
              <Text style={styles.cardTitle}>Cashflow</Text>
            </View>

            <View style={styles.segmentedControl}>
              {(['Year', 'Quarter', 'Month'] as const).map((tab) => {
                const active = period === tab
                return (
                  <Pressable
                    key={tab}
                    onPress={() => setPeriod(tab)}
                    style={[
                      styles.segmentTab,
                      active && styles.segmentTabActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentTabText,
                        active && styles.segmentTabTextActive,
                      ]}
                    >
                      {tab}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          {/* Net Saved Amount + Legend */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryLeft}>
              <Text style={styles.nairaPrefix}>+₦</Text>
              <Text style={styles.summaryMajor}>130,000</Text>
              <View style={styles.greenBadge}>
                <Text style={styles.greenBadgeText}>↗ 18% net</Text>
              </View>
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendSquare,
                    { backgroundColor: colors.brandSecondary },
                  ]}
                />
                <Text style={styles.legendText}>Income</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendSquare,
                    { backgroundColor: colors.brandPrimary },
                  ]}
                />
                <Text style={styles.legendText}>Expenses</Text>
              </View>
            </View>
          </View>

          {/* 12-Month Vertical Stacked Capsule Chart */}
          <View style={styles.chartStage}>
            <View style={styles.dashedReferenceLine} />

            <View style={styles.barsContainer}>
              {CASHFLOW_MONTHS.map((item, idx) => {
                const isSelected = idx === selectedMonthIdx
                return (
                  <Pressable
                    key={item.month}
                    onPress={() => setSelectedMonthIdx(idx)}
                    onLongPress={() => setLongPressedMonthIdx(idx)}
                    delayLongPress={220}
                    style={styles.monthColumn}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.fullName} cashflow. Press and hold to view details.`}
                  >
                    <View style={styles.capsulesStack}>
                      {/* Top light background capsule */}
                      <View
                        style={[
                          styles.capsule,
                          styles.capsuleEmpty,
                          { height: item.topEmpty },
                        ]}
                      />

                      {/* Middle forest green Income capsule */}
                      <View
                        style={[
                          styles.capsule,
                          styles.capsuleIncome,
                          { height: item.incomeHeight },
                        ]}
                      >
                        {isSelected ? (
                          <View style={styles.selectedRingMarker} />
                        ) : null}
                      </View>

                      {/* Bottom amber Expenses capsule */}
                      <View
                        style={[
                          styles.capsule,
                          styles.capsuleExpense,
                          { height: item.expenseHeight },
                        ]}
                      />
                    </View>

                    <Text
                      style={[
                        styles.monthLabel,
                        isSelected && styles.monthLabelActive,
                      ]}
                    >
                      {item.month}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            {/* Spoon-fed tip under the chart */}
            <View style={styles.chartTipRow}>
              <Sparkles size={12} color={colors.secondaryText} />
              <Text style={styles.chartTipText}>
                Press and hold any month to view full interactive breakdown
              </Text>
            </View>
          </View>
        </View>

        {/* Card 2: Spending Breakdown (Video 3-Column Proportional Blocks + DESIGN.md category tokens) */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.iconSquareAmber}>
                <Wallet
                  size={17}
                  color={colors.brandPrimaryText}
                  strokeWidth={2}
                />
              </View>
              <Text style={styles.cardTitle}>Spending</Text>
            </View>

            <Pressable
              style={styles.budgetSettingsBtn}
              onPress={() => router.push('/(tabs)/budgets')}
            >
              <Text style={styles.budgetSettingsText}>Budget settings</Text>
              <ChevronRight size={14} color={colors.brandSecondaryText} />
            </Pressable>
          </View>

          {/* 60% of budget used + On pace this month */}
          <View style={styles.spendingSummaryRow}>
            <View style={styles.spendingLeftCol}>
              <View style={styles.pctRow}>
                <Text style={styles.pctMajor}>60</Text>
                <Text style={styles.pctSign}>%</Text>
              </View>

              <View style={styles.avgPill}>
                <Text style={styles.avgPillLabel}>
                  3-mo avg <Text style={styles.avgPillBold}>68%</Text>
                </Text>
              </View>
            </View>

            <View style={styles.spendingRightCol}>
              <Text style={styles.onTrackText}>
                <Text style={styles.onTrackBold}>On track this month. </Text>
                ₦80,000 left with 12 days to go (₦6,667/day).
              </Text>
            </View>
          </View>

          {/* 3 Proportional Category Block Columns using catGreen, catOchre, catTeal */}
          <View style={styles.blocksGridRow}>
            {/* Column 1: 81% Eating Out */}
            <View style={styles.blockColumn}>
              <View
                style={[
                  styles.topCapBar,
                  { backgroundColor: categoryColours.catOchre },
                ]}
              />
              <View style={[styles.emptyCategoryBlock, { flex: 0.19 }]} />
              <View
                style={[
                  styles.filledCategoryBlock,
                  { flex: 0.81, backgroundColor: categoryColours.catOchre },
                ]}
              >
                <Text style={styles.blockPct}>
                  81<Text style={styles.blockPctSymbol}>%</Text>
                </Text>
                <Text style={styles.blockCategoryName} numberOfLines={1}>
                  Eating Out
                </Text>
                <Text style={styles.blockCategoryAmount}>₦28,400</Text>
              </View>
            </View>

            {/* Column 2: 64% Power & Fuel */}
            <View style={styles.blockColumn}>
              <View
                style={[
                  styles.topCapBar,
                  { backgroundColor: categoryColours.catTeal },
                ]}
              />
              <View style={[styles.emptyCategoryBlock, { flex: 0.36 }]} />
              <View
                style={[
                  styles.filledCategoryBlock,
                  { flex: 0.64, backgroundColor: categoryColours.catTeal },
                ]}
              >
                <Text style={styles.blockPct}>
                  64<Text style={styles.blockPctSymbol}>%</Text>
                </Text>
                <Text style={styles.blockCategoryName} numberOfLines={1}>
                  Power & Fuel
                </Text>
                <Text style={styles.blockCategoryAmount}>₦32,000</Text>
              </View>
            </View>

            {/* Column 3: 57% Food & Groceries */}
            <View style={styles.blockColumn}>
              <View
                style={[
                  styles.topCapBar,
                  { backgroundColor: categoryColours.catGreen },
                ]}
              />
              <View style={[styles.emptyCategoryBlock, { flex: 0.43 }]} />
              <View
                style={[
                  styles.filledCategoryBlock,
                  { flex: 0.57, backgroundColor: categoryColours.catGreen },
                ]}
              >
                <Text style={styles.blockPct}>
                  57<Text style={styles.blockPctSymbol}>%</Text>
                </Text>
                <Text style={styles.blockCategoryName} numberOfLines={1}>
                  Groceries
                </Text>
                <Text style={styles.blockCategoryAmount}>₦45,200</Text>
              </View>
            </View>
          </View>
        </View>

        {/* PRD §7.10 Rules-Based Spending Insights Section */}
        <Text style={styles.sectionHeading}>Monthly observations</Text>

        {NIGERIAN_INSIGHT_CARDS.map((item) => (
          <View key={item.id} style={styles.insightRuleCard}>
            <View style={styles.insightRuleHeader}>
              <Receipt size={15} color={colors.brandPrimaryText} />
              <Text style={styles.microLabel}>{item.tag}</Text>
            </View>
            <Text style={styles.insightRuleTitle}>{item.title}</Text>
            <Text style={styles.insightRuleBody}>{item.body}</Text>
          </View>
        ))}

        {/* PRD §7.13 Native Ad Card at bottom of Insights scroll */}
        <View style={styles.nativeAdCard}>
          <View style={styles.nativeAdTopRow}>
            <Text style={styles.nativeAdBrand}>COWRYWISE · PARTNER</Text>
            <View style={styles.adPill}>
              <Text style={styles.adPillText}>Ad</Text>
            </View>
          </View>
          <Text style={styles.nativeAdTitle}>
            Put your spare Naira to work in SEC-regulated mutual funds
          </Text>
          <Text style={styles.nativeAdSub}>
            Start with ₦1,000 and track returns alongside your Sparrow budget.
          </Text>
        </View>
      </ScrollView>

      {/* Interactive Floating Cashflow Month Breakdown Modal */}
      <Modal
        visible={longPressedMonthIdx !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setLongPressedMonthIdx(null)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setLongPressedMonthIdx(null)} />
          {longPressedMonth !== null && (
            <Pressable
              style={styles.floatingInteractiveCard}
              onPress={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <View style={styles.modalHeaderRow}>
                <View style={styles.modalTitleBlock}>
                  <View style={styles.monthPill}>
                    <Calendar size={13} color={colors.brandSecondaryText} />
                    <Text style={styles.monthPillText}>
                      {longPressedMonth.fullName} 2026
                    </Text>
                  </View>
                  <Text style={styles.modalCardTitle}>Monthly Breakdown</Text>
                </View>
                <Pressable
                  style={styles.modalCloseBtn}
                  onPress={() => setLongPressedMonthIdx(null)}
                  accessibilityRole="button"
                >
                  <X size={16} color={colors.primaryText} />
                </Pressable>
              </View>

              {/* Net Cashflow Strip */}
              <View style={styles.netStrip}>
                <View>
                  <Text style={styles.netStripLabel}>NET CASHFLOW</Text>
                  <Text style={styles.netStripAmount}>
                    {longPressedMonth.netValue}
                  </Text>
                </View>
                <View style={styles.netSavedBadge}>
                  <Text style={styles.netSavedBadgeText}>
                    {longPressedMonth.netPct} saved
                  </Text>
                </View>
              </View>

              {/* Inflow vs Outflow Mini-Cards */}
              <View style={styles.inflowOutflowRow}>
                <View style={styles.inflowBox}>
                  <View style={styles.boxLabelRow}>
                    <ArrowDownLeft size={13} color="#1F5D3A" />
                    <Text style={styles.inflowBoxLabel}>Total Inflow</Text>
                  </View>
                  <Text style={styles.inflowBoxValue}>
                    {longPressedMonth.incomeValue}
                  </Text>
                  <Text style={styles.boxSubText}>
                    {longPressedMonth.inflowCount} deposits
                  </Text>
                </View>

                <View style={styles.outflowBox}>
                  <View style={styles.boxLabelRow}>
                    <ArrowUpRight size={13} color="#B35200" />
                    <Text style={styles.outflowBoxLabel}>Total Outflow</Text>
                  </View>
                  <Text style={styles.outflowBoxValue}>
                    {longPressedMonth.expenseValue}
                  </Text>
                  <Text style={styles.boxSubText}>
                    {longPressedMonth.outflowCount} debits
                  </Text>
                </View>
              </View>

              {/* Top Expense Highlight */}
              <View style={styles.topExpenseHighlight}>
                <Text style={styles.topExpenseLabel}>LARGEST EXPENSE CATEGORY</Text>
                <View style={styles.topExpenseRow}>
                  <Text style={styles.topExpenseCategory}>
                    {longPressedMonth.topExpenseCategory}
                  </Text>
                  <Text style={styles.topExpenseAmount}>
                    {longPressedMonth.topExpenseAmount}
                  </Text>
                </View>
              </View>

              {/* Action Button */}
              <Pressable
                style={styles.viewMonthTransactionsBtn}
                onPress={() => {
                  setLongPressedMonthIdx(null)
                  router.push('/(tabs)/transactions')
                }}
                accessibilityRole="button"
              >
                <Text style={styles.viewMonthTransactionsText}>
                  View {longPressedMonth.month} transactions
                </Text>
                <ChevronRight size={15} color="#FFFFFF" />
              </Pressable>
            </Pressable>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FBF8F1',
    position: 'relative',
  },
  ambientBlobAmber: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(245, 166, 35, 0.08)',
  },
  ambientBlobGreen: {
    position: 'absolute',
    top: 260,
    left: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(31, 93, 58, 0.05)',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 96,
    gap: 14,
  },
  screenHeader: {
    marginBottom: 4,
  },
  screenTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.primaryText,
    letterSpacing: -0.3,
  },
  screenSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.secondaryText,
    marginTop: 2,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  iconSquareForest: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.brandSecondaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSquareAmber: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.brandPrimaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.primaryText,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#F7F3E9',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  segmentTab: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
  },
  segmentTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentTabText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11.5,
    color: colors.secondaryText,
  },
  segmentTabTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    flexWrap: 'wrap',
    gap: 8,
  },
  summaryLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  nairaPrefix: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 16,
    color: colors.positive,
    marginRight: 1,
  },
  summaryMajor: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.primaryText,
    letterSpacing: -0.4,
    marginRight: 8,
  },
  greenBadge: {
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 999,
    alignSelf: 'center',
  },
  greenBadgeText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.positive,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendSquare: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.secondaryText,
  },
  chartStage: {
    marginTop: 18,
    position: 'relative',
  },
  dashedReferenceLine: {
    position: 'absolute',
    top: 46,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#EAE6DC',
    zIndex: 1,
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  monthColumn: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  capsulesStack: {
    gap: 3,
    alignItems: 'center',
  },
  capsule: {
    width: 12,
    borderRadius: 6,
  },
  capsuleEmpty: {
    backgroundColor: '#EBE5D8',
  },
  capsuleIncome: {
    backgroundColor: colors.brandSecondary,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  capsuleExpense: {
    backgroundColor: colors.brandPrimary,
  },
  selectedRingMarker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: colors.brandSecondary,
  },
  monthLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 8,
  },
  monthLabelActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  chartTipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 5,
    backgroundColor: '#FAF5EA',
    borderRadius: 8,
  },
  chartTipText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    color: '#6F6551',
  },
  budgetSettingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  budgetSettingsText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: colors.brandSecondaryText,
  },
  spendingSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  spendingLeftCol: {
    paddingRight: 14,
  },
  pctRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  pctMajor: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 30,
    color: colors.primaryText,
  },
  pctSign: {
    fontFamily: fontFamilies.serif,
    fontSize: 19,
    color: colors.secondaryText,
  },
  avgPill: {
    marginTop: 6,
    backgroundColor: '#F7F3E9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  avgPillLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    color: colors.secondaryText,
  },
  avgPillBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  spendingRightCol: {
    flex: 1,
  },
  onTrackText: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.secondaryText,
  },
  onTrackBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  blocksGridRow: {
    flexDirection: 'row',
    gap: 8,
    height: 174,
    marginTop: 18,
  },
  blockColumn: {
    flex: 1,
    gap: 5,
  },
  topCapBar: {
    height: 6,
    borderRadius: 3,
  },
  emptyCategoryBlock: {
    backgroundColor: '#F7F3E9',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  filledCategoryBlock: {
    borderRadius: 12,
    padding: 11,
    justifyContent: 'flex-end',
  },
  blockPct: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 19,
    color: '#FFFFFF',
  },
  blockPctSymbol: {
    fontFamily: fontFamilies.serif,
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
  },
  blockCategoryName: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12,
    color: '#FFFFFF',
    marginTop: 4,
  },
  blockCategoryAmount: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  sectionHeading: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryText,
    marginTop: 4,
  },
  insightRuleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 6,
  },
  insightRuleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  microLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    color: colors.brandPrimaryText,
    textTransform: 'uppercase',
  },
  insightRuleTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.primaryText,
  },
  insightRuleBody: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.secondaryText,
  },
  nativeAdCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  nativeAdTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nativeAdBrand: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors.secondaryText,
  },
  adPill: {
    backgroundColor: '#EBE7DC',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  adPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.secondaryText,
    textTransform: 'uppercase',
  },
  nativeAdTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.primaryText,
  },
  nativeAdSub: {
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    lineHeight: 17,
    color: colors.secondaryText,
    marginTop: 2,
  },

  /* Floating interactive cashflow modal */
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  floatingInteractiveCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 14,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  modalTitleBlock: {
    gap: 4,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  monthPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.brandSecondaryText,
  },
  modalCardTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.primaryText,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  netStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FBF8F1',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  netStripLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.secondaryText,
  },
  netStripAmount: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: '#1F5D3A',
    marginTop: 1,
  },
  netSavedBadge: {
    backgroundColor: '#E7F5ED',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  netSavedBadgeText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    color: '#1F5D3A',
  },
  inflowOutflowRow: {
    flexDirection: 'row',
    gap: 10,
  },
  inflowBox: {
    flex: 1,
    backgroundColor: '#F4FAF6',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D4EAD9',
  },
  outflowBox: {
    flex: 1,
    backgroundColor: '#FDF6ED',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F6DFBF',
  },
  boxLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inflowBoxLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11.5,
    color: '#1F5D3A',
  },
  outflowBoxLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11.5,
    color: '#B35200',
  },
  inflowBoxValue: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.primaryText,
    marginTop: 4,
  },
  outflowBoxValue: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.primaryText,
    marginTop: 4,
  },
  boxSubText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 2,
  },
  topExpenseHighlight: {
    backgroundColor: '#FBF8F1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  topExpenseLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.secondaryText,
    marginBottom: 3,
  },
  topExpenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topExpenseCategory: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    color: colors.primaryText,
  },
  topExpenseAmount: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 14,
    color: colors.primaryText,
  },
  viewMonthTransactionsBtn: {
    backgroundColor: colors.brandSecondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  viewMonthTransactionsText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
})
