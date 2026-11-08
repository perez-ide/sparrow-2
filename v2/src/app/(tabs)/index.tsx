import React, { useState, useMemo } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  Image,
  StatusBar,
  Modal,
  TextInput,
  useWindowDimensions,
} from 'react-native'
import { useRouter } from 'expo-router'
import {
  Landmark,
  Calendar,
  ChevronDown,
  Eye,
  EyeOff,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  Wallet,
  Check,
  X,
} from 'lucide-react-native'
import { MASCOT } from '../../constants/mascot'
import { colors, fontFamilies } from '../../theme/tokens'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTourTarget } from '../../components/tour/AppTour'
import { BankLogo } from '../../components/BankLogo'

type DaySquareState = 'ok' | 'over' | 'left'

const BUDGET_CYCLE_GRID: DaySquareState[][] = [
  ['ok', 'ok', 'ok', 'ok', 'over', 'ok'],
  ['ok', 'ok', 'ok', 'over', 'ok', 'ok'],
  ['ok', 'ok', 'ok', 'ok', 'over', 'ok'],
  ['left', 'left', 'left', 'left', 'left', 'left'],
  ['left', 'left', 'left', 'left', 'left', 'left'],
]

interface BankScopeOption {
  id: 'all' | 'gtbank' | 'access'
  label: string
  incomeMultiplier: number
  expenseMultiplier: number
}

const BANK_OPTIONS: BankScopeOption[] = [
  {
    id: 'all',
    label: 'Combined (2 banks)',
    incomeMultiplier: 1,
    expenseMultiplier: 1,
  },
  {
    id: 'gtbank',
    label: 'GTBank · 4417',
    incomeMultiplier: 0.88,
    expenseMultiplier: 0.68,
  },
  {
    id: 'access',
    label: 'Access Bank · 0921',
    incomeMultiplier: 0.12,
    expenseMultiplier: 0.32,
  },
]

interface MonthOption {
  id: string
  short: string
  full: string
  baseIncome: number
  baseSpent: number
  daysLeft: number
  paceLabel: string
}

const MONTH_OPTIONS: MonthOption[] = [
  {
    id: 'jan',
    short: 'Jan',
    full: 'January',
    baseIncome: 235000,
    baseSpent: 128000,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'feb',
    short: 'Feb',
    full: 'February',
    baseIncome: 235000,
    baseSpent: 119500,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'mar',
    short: 'Mar',
    full: 'March',
    baseIncome: 240000,
    baseSpent: 141000,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'apr',
    short: 'Apr',
    full: 'April',
    baseIncome: 240000,
    baseSpent: 132000,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'may',
    short: 'May',
    full: 'May',
    baseIncome: 245000,
    baseSpent: 136400,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'jun',
    short: 'Jun',
    full: 'June',
    baseIncome: 245000,
    baseSpent: 129800,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'jul',
    short: 'Jul',
    full: 'July',
    baseIncome: 245000,
    baseSpent: 144200,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'aug',
    short: 'Aug',
    full: 'August',
    baseIncome: 250000,
    baseSpent: 138000,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'sep',
    short: 'Sep',
    full: 'September',
    baseIncome: 240000,
    baseSpent: 139000,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'oct',
    short: 'Oct',
    full: 'October',
    baseIncome: 220000,
    baseSpent: 134200,
    daysLeft: 0,
    paceLabel: 'Closed · Under budget',
  },
  {
    id: 'nov',
    short: 'Nov',
    full: 'November',
    baseIncome: 250000,
    baseSpent: 120000,
    daysLeft: 12,
    paceLabel: 'On pace · 12d left',
  },
  {
    id: 'dec',
    short: 'Dec',
    full: 'December',
    baseIncome: 280000,
    baseSpent: 96000,
    daysLeft: 30,
    paceLabel: 'On pace · 30d left',
  },
]

const YEAR_OPTIONS: number[] = [2026, 2025, 2024, 2023]

interface DashTransaction {
  id: string
  dayGroup: 'TODAY' | 'YESTERDAY'
  bankId: 'gtbank' | 'access' | 'cash'
  initials: string
  title: string
  rawNarration: string
  category: string
  bankAndTime: string
  amountFormatted: string
  isCredit?: boolean
  needsCategory?: boolean
}

const INITIAL_DASH_TRANSACTIONS: DashTransaction[] = [
  {
    id: 'd-5',
    dayGroup: 'TODAY',
    bankId: 'access',
    initials: 'AO',
    title: 'Adebayo Oluwaseun',
    rawNarration: 'NIP/ADEBAYO OLUWASEUN',
    category: 'Uncategorised transfer',
    bankAndTime: 'Access · 2:14 PM',
    amountFormatted: '-₦12,500',
    needsCategory: true,
  },
  {
    id: 'd-1',
    dayGroup: 'TODAY',
    bankId: 'gtbank',
    initials: 'CR',
    title: 'Chicken Republic',
    rawNarration: 'POS/CHICKEN REPUBLIC',
    category: 'Eating Out',
    bankAndTime: 'GTBank · 1:05 PM',
    amountFormatted: '-₦4,500',
  },
  {
    id: 'd-2',
    dayGroup: 'TODAY',
    bankId: 'gtbank',
    initials: 'SL',
    title: 'November Salary',
    rawNarration: 'NIP/SALARY-NOV',
    category: 'Salary & Income',
    bankAndTime: 'GTBank · 9:02 AM',
    amountFormatted: '+₦250,000',
    isCredit: true,
  },
  {
    id: 'd-3',
    dayGroup: 'YESTERDAY',
    bankId: 'access',
    initials: 'MT',
    title: 'MTN Airtime & Data',
    rawNarration: 'AIRTIME/MTN VTU',
    category: 'Airtime & Internet',
    bankAndTime: 'Access · Yesterday',
    amountFormatted: '-₦2,000',
  },
  {
    id: 'd-4',
    dayGroup: 'YESTERDAY',
    bankId: 'gtbank',
    initials: 'IK',
    title: 'IKEDC Electricity',
    rawNarration: 'VAS/IKEDC-PREPAID',
    category: 'Power & Data',
    bankAndTime: 'GTBank · Yesterday',
    amountFormatted: '-₦15,000',
  },
]

const QUICK_CATEGORIES = [
  'Food & Groceries',
  'Eating Out & Snacks',
  'Transport & Fuel',
  'Airtime & Internet',
  'Family & Black Tax',
  'Ajo / Thrift',
]

export default function DashboardScreen() {
  const router = useRouter()
  const [balanceHidden, setBalanceHidden] = useState(false)
  const [selectedBankIdx, setSelectedBankIdx] = useState(0)
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(10) // Nov
  const [selectedYear, setSelectedYear] = useState(2026)
  const [openDropdown, setOpenDropdown] = useState<'bank' | 'month' | null>(
    null
  )
  const [showCycleInfo, setShowCycleInfo] = useState(false)
  const [filterAnchor, setFilterAnchor] = useState<{
    x: number
    y: number
    width: number
    height: number
  } | null>(null)
  const { height: windowHeight } = useWindowDimensions()

  // App tour spotlight targets
  const heroTarget = useTourTarget('home-hero')
  const logCashTarget = useTourTarget('home-log-cash')
  const filtersTarget = useTourTarget('home-filters')

  /** Opens a filter menu in a focus layer anchored to the filter pills. */
  const toggleFilterMenu = (which: 'bank' | 'month') => {
    if (openDropdown === which) {
      setOpenDropdown(null)
      return
    }
    if (openDropdown) {
      setOpenDropdown(which)
      return
    }
    filtersTarget.ref.current?.measureInWindow((x, y, width, height) => {
      setFilterAnchor({ x, y, width, height })
      setOpenDropdown(which)
    })
  }

  // Budget state (PRD §7.5 & §7.7)
  const [monthlyBudget, setMonthlyBudget] = useState(200000)
  const [extraCashSpent, setExtraCashSpent] = useState(0)
  const [txList, setTxList] = useState<DashTransaction[]>(
    INITIAL_DASH_TRANSACTIONS
  )

  // Modals for PRD flows
  const [cashModalVisible, setCashModalVisible] = useState(false)
  const [cashAmount, setCashAmount] = useState('')
  const [cashNote, setCashNote] = useState('')
  const [cashCategory, setCashCategory] = useState('Transport & Fuel')

  const [budgetModalVisible, setBudgetModalVisible] = useState(false)
  const [budgetInput, setBudgetInput] = useState('200000')

  const [checkSheetVisible, setCheckSheetVisible] = useState(false)
  const [noticeResolved, setNoticeResolved] = useState(false)

  const [categoriseTargetId, setCategoriseTargetId] = useState<string | null>(
    null
  )

  const activeBank = BANK_OPTIONS[selectedBankIdx]
  const activeMonth = useMemo(() => {
    const m = MONTH_OPTIONS[selectedMonthIdx] || MONTH_OPTIONS[10]
    const yearFactor =
      selectedYear === 2026 ? 1 : selectedYear === 2025 ? 0.92 : 0.85
    return {
      ...m,
      label: `${m.short} ${selectedYear}`,
      baseIncome: Math.round(m.baseIncome * yearFactor),
      baseSpent: Math.round(m.baseSpent * yearFactor),
      paceLabel:
        selectedYear === 2026 && m.id === 'nov'
          ? m.paceLabel
          : 'Closed · Under budget',
    }
  }, [selectedMonthIdx, selectedYear])

  const currentIncome = Math.round(
    activeMonth.baseIncome * activeBank.incomeMultiplier
  )
  const spentSoFar =
    Math.round(activeMonth.baseSpent * activeBank.expenseMultiplier) +
    extraCashSpent
  const moneyLeft = Math.max(monthlyBudget - spentSoFar, 0)
  const daysLeft = Math.max(activeMonth.daysLeft, 1)
  const dailySafeSpend = Math.round(moneyLeft / daysLeft / 100) * 100

  const filteredTxList = useMemo(() => {
    if (activeBank.id === 'all') return txList
    return txList.filter(
      (tx) => tx.bankId === activeBank.id || tx.bankId === 'cash'
    )
  }, [txList, activeBank.id])

  const topThreeTransactions = useMemo(
    () => filteredTxList.slice(0, 3),
    [filteredTxList]
  )

  const uncategorisedTx = useMemo(
    () => txList.find((t) => t.needsCategory),
    [txList]
  )

  const handleSaveCash = () => {
    const numeric = parseInt(cashAmount.replace(/[^0-9]/g, ''), 10)
    if (!numeric || numeric <= 0) return
    const cleanTitle = cashNote.trim() ? cashNote.trim() : 'Cash Spend'
    const newTx: DashTransaction = {
      id: `cash-${Date.now()}`,
      dayGroup: 'TODAY',
      bankId: 'cash',
      initials: 'CA',
      title: cleanTitle,
      rawNarration: `CASH · ${cleanTitle.toUpperCase()}`,
      category: cashCategory,
      bankAndTime: 'Cash · Just now',
      amountFormatted: `-₦${numeric.toLocaleString()}`,
    }
    setTxList((prev) => [newTx, ...prev])
    setExtraCashSpent((prev) => prev + numeric)
    setCashAmount('')
    setCashNote('')
    setCashModalVisible(false)
  }

  const handleSaveBudget = () => {
    const numeric = parseInt(budgetInput.replace(/[^0-9]/g, ''), 10)
    if (numeric && numeric >= 1000) {
      setMonthlyBudget(numeric)
    }
    setBudgetModalVisible(false)
  }

  const handleAssignCategory = (categoryName: string) => {
    if (!categoriseTargetId) return
    setTxList((prev) =>
      prev.map((tx) =>
        tx.id === categoriseTargetId
          ? { ...tx, category: categoryName, needsCategory: false }
          : tx
      )
    )
    setCategoriseTargetId(null)
  }

  const renderFilterPills = () => (
          <View style={styles.filtersRow}>
            <Pressable
              style={[
                styles.filterDropdown,
                openDropdown === 'bank' && styles.filterDropdownOpen,
              ]}
              onPress={() => toggleFilterMenu('bank')}
            >
              {activeBank.id !== 'all' ? (
                <BankLogo bankId={activeBank.id} size={16} borderRadius={4} />
              ) : (
                <Landmark
                  size={15}
                  color={colors.brandSecondary}
                  strokeWidth={1.9}
                />
              )}
              <Text style={styles.filterDropdownText} numberOfLines={1}>
                {activeBank.label}
              </Text>
              <ChevronDown size={15} color={colors.secondaryText} />
            </Pressable>

            <Pressable
              style={[
                styles.filterDropdown,
                openDropdown === 'month' && styles.filterDropdownOpen,
              ]}
              onPress={() => toggleFilterMenu('month')}
            >
              <Calendar
                size={15}
                color={colors.brandSecondary}
                strokeWidth={1.9}
              />
              <Text style={styles.filterDropdownText}>{activeMonth.label}</Text>
              <ChevronDown size={15} color={colors.secondaryText} />
            </Pressable>
          </View>
  )

  const menuOpensUpward =
    !!filterAnchor && filterAnchor.y > windowHeight * 0.55

  const renderFilterMenu = () => (
    <>
          {/* Bank Floating Overlay Menu */}
          {openDropdown === 'bank' ? (
            <View
              style={[
                styles.dropdownOverlayCard,
                menuOpensUpward && styles.dropdownOverlayCardUp,
              ]}
            >
              {BANK_OPTIONS.map((opt, idx) => {
                const selected = idx === selectedBankIdx
                return (
                  <Pressable
                    key={opt.id}
                    style={[
                      styles.dropdownMenuItem,
                      selected && styles.dropdownMenuItemActive,
                    ]}
                    onPress={() => {
                      setSelectedBankIdx(idx)
                      setOpenDropdown(null)
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      {opt.id !== 'all' ? (
                        <BankLogo bankId={opt.id} size={18} borderRadius={4} />
                      ) : (
                        <Landmark size={16} color={colors.brandSecondary} strokeWidth={1.8} />
                      )}
                      <Text
                        style={[
                          styles.dropdownMenuItemText,
                          selected && styles.dropdownMenuItemTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </View>
                    {selected ? (
                      <Check size={15} color={colors.brandSecondary} />
                    ) : null}
                  </Pressable>
                )
              })}
            </View>
          ) : null}

          {/* Timeline Floating Overlay Menu — Separate Scrollable Month & Year Columns */}
          {openDropdown === 'month' ? (
            <View
              style={[
                styles.dropdownOverlayCard,
                menuOpensUpward && styles.dropdownOverlayCardUp,
              ]}
            >
              <View style={styles.timelineColumnsHeader}>
                <Text style={styles.timelineColumnTitle}>MONTH</Text>
                <Text style={styles.timelineColumnTitle}>YEAR</Text>
              </View>

              <View style={styles.timelineDualScrollRow}>
                {/* Left Column: Independent Month Scroller */}
                <ScrollView
                  style={styles.timelineScrollColumn}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={false}
                >
                  {MONTH_OPTIONS.map((m, idx) => {
                    const selected = idx === selectedMonthIdx
                    return (
                      <Pressable
                        key={m.id}
                        style={[
                          styles.timelinePickerItem,
                          selected && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => setSelectedMonthIdx(idx)}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            selected && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {m.full}
                        </Text>
                        {selected ? (
                          <Check size={14} color={colors.brandSecondary} />
                        ) : null}
                      </Pressable>
                    )
                  })}
                </ScrollView>

                <View style={styles.timelineVerticalDivider} />

                {/* Right Column: Independent Year Scroller */}
                <ScrollView
                  style={styles.timelineScrollColumnYear}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={false}
                >
                  {YEAR_OPTIONS.map((yr) => {
                    const selected = yr === selectedYear
                    return (
                      <Pressable
                        key={yr}
                        style={[
                          styles.timelinePickerItem,
                          selected && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => setSelectedYear(yr)}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            selected && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {yr}
                        </Text>
                        {selected ? (
                          <Check size={14} color={colors.brandSecondary} />
                        ) : null}
                      </Pressable>
                    )
                  })}
                </ScrollView>
              </View>

              <View style={styles.timelineOverlayFooter}>
                <Text style={styles.timelineSelectedSummary}>
                  Selected: {activeMonth.label}
                </Text>
                <Pressable
                  style={styles.timelineDoneBtn}
                  onPress={() => setOpenDropdown(null)}
                >
                  <Text style={styles.timelineDoneBtnText}>Done</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
    </>
  )

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Filter menus: rest of the screen dims + blurs so focus stays on the menu */}
      <Modal
        visible={openDropdown !== null && filterAnchor !== null}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setOpenDropdown(null)}
      >
        <View style={StyleSheet.absoluteFill}>
          <FocusBackdrop onPress={() => setOpenDropdown(null)} />
          {filterAnchor ? (
            <View
              style={[
                styles.filtersAnchor,
                {
                  position: 'absolute',
                  left: filterAnchor.x,
                  top: filterAnchor.y,
                  width: filterAnchor.width,
                },
              ]}
            >
              {renderFilterPills()}
              {renderFilterMenu()}
            </View>
          ) : null}
        </View>
      </Modal>

      {/* Soft onboarding-style pastel ambient backdrop blobs */}
      <View pointerEvents="none" style={styles.ambientBlobTopRight} />
      <View pointerEvents="none" style={styles.ambientBlobBottomLeft} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. TITLE + MASCOT RESTING DIRECTLY ON TOP OF THE HEADER CARD */}
        <View style={styles.heroStageWrapper}>
          <View style={styles.titleAndMascotRow}>
            <Text style={styles.wordmarkTitle}>
              sparrow<Text style={styles.wordmarkDot}>.</Text>
            </Text>

            <Image
              source={MASCOT.curious}
              style={styles.perchedMascotOnCard}
              resizeMode="contain"
              accessibilityLabel="Curious chick resting on top of the header card reading it"
            />
          </View>

          {/* 2. MINIMALISED HEADER CARD ("Money left to spend") */}
          <View {...heroTarget} style={styles.heroCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderLeft}>
                <View style={styles.iconSquareForest}>
                  <Wallet size={14} color="#4A7A5E" strokeWidth={1.9} />
                </View>
                <Text style={styles.cardTitle}>Money left to spend</Text>
              </View>

              <Pressable
                style={styles.budgetLimitPill}
                onPress={() => {
                  setBudgetInput(String(monthlyBudget))
                  setBudgetModalVisible(true)
                }}
              >
                <Text style={styles.budgetLimitPillText}>
                  ₦{Math.round(monthlyBudget / 1000)}k budget · Edit
                </Text>
              </Pressable>
            </View>

            {/* Hero Amount + 30-Day Budget Cycle Square Array */}
            <View style={styles.balanceBodyRow}>
              <View style={styles.balanceLeftCol}>
                <View style={styles.balanceAmountRow}>
                  {!balanceHidden ? (
                    <Text style={styles.nairaHeroSymbol}>₦</Text>
                  ) : null}
                  <Text style={styles.heroAmount}>
                    {balanceHidden ? '₦••••••' : moneyLeft.toLocaleString()}
                  </Text>
                  <Pressable
                    onPress={() => setBalanceHidden((v) => !v)}
                    style={styles.eyeBtn}
                    hitSlop={8}
                  >
                    {balanceHidden ? (
                      <EyeOff size={16} color="#858E88" />
                    ) : (
                      <Eye size={16} color="#858E88" />
                    )}
                  </Pressable>
                </View>

                {/* Single Spoon-Fed Plain-English Verdict */}
                <Text style={styles.spoonFedSafeSpendText}>
                  You can safely spend{' '}
                  <Text style={styles.spoonFedSafeSpendHighlight}>
                    ₦{dailySafeSpend.toLocaleString()} today
                  </Text>
                </Text>
              </View>

              {/* 30-Day Monthly Budget Cycle Array (6x5 = 30 days) */}
              <Pressable
                style={styles.cycleGridContainer}
                onPress={() => setShowCycleInfo((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel="30-day budget cycle grid"
              >
                <View style={styles.matrixWrap}>
                  {BUDGET_CYCLE_GRID.map((row, rIdx) => (
                    <View key={rIdx} style={styles.matrixRow}>
                      {row.map((state, cIdx) => (
                        <View
                          key={cIdx}
                          style={[
                            styles.matrixCell,
                            state === 'ok' && styles.matrixCellOk,
                            state === 'over' && styles.matrixCellOver,
                            state === 'left' && styles.matrixCellLeft,
                          ]}
                        />
                      ))}
                    </View>
                  ))}
                </View>
                <Text style={styles.cycleCaption}>{ daysLeft } days left</Text>
              </Pressable>
            </View>

            {showCycleInfo ? (
              <View style={styles.cycleLegendBox}>
                <Text style={styles.cycleLegendTitle}>
                  30-Day Budget Cycle ({activeMonth.label})
                </Text>
                <View style={styles.cycleLegendRow}>
                  <View style={styles.cycleLegendItem}>
                    <View
                      style={[
                        styles.legendDot,
                        { backgroundColor: '#8BCBAA' },
                      ]}
                    />
                    <Text style={styles.cycleLegendText}>15d within pace</Text>
                  </View>
                  <View style={styles.cycleLegendItem}>
                    <View
                      style={[
                        styles.legendDot,
                        { backgroundColor: '#ECC96E' },
                      ]}
                    />
                    <Text style={styles.cycleLegendText}>3d over pace</Text>
                  </View>
                  <View style={styles.cycleLegendItem}>
                    <View
                      style={[
                        styles.legendDot,
                        { backgroundColor: '#EAE6DC' },
                      ]}
                    />
                    <Text style={styles.cycleLegendText}>12d remaining</Text>
                  </View>
                </View>
              </View>
            ) : null}

            {/* Single Clean Primary CTA */}
            <Pressable
              {...logCashTarget}
              style={styles.singlePrimaryCta}
              onPress={() => setCashModalVisible(true)}
            >
              <Plus size={15} color="#1E190E" strokeWidth={2.3} />
              <Text style={styles.singlePrimaryCtaText}>Log cash spend</Text>
            </Pressable>
          </View>
        </View>

        {/* 3. TOGGLE FOR BANK AND TIMELINE (menus open in a focus layer) */}
        <View {...filtersTarget} style={styles.filtersAnchor}>
          {renderFilterPills()}
        </View>

        {/* 4. UNIFIED CONVERSATIONAL MASCOT STRIP (Directly under Bank & Timeline toggles)
            Surfaces the single highest-priority spoon-fed item:
            1) Unusual transaction to check -> 2) Uncategorised transfer -> 3) Bank charges insight */}
        <Pressable
          style={styles.sparrowSaysStrip}
          onPress={() => {
            if (!noticeResolved) {
              setCheckSheetVisible(true)
            } else if (uncategorisedTx) {
              setCategoriseTargetId(uncategorisedTx.id)
            } else {
              router.push('/(tabs)/insights')
            }
          }}
        >
          <Image
            source={MASCOT.standingAngle}
            style={styles.sparrowSaysMascot}
            resizeMode="contain"
          />

          <View style={styles.sparrowSaysBody}>
            {!noticeResolved ? (
              <Text style={styles.sparrowSaysText}>
                <Text style={styles.sparrowSaysBold}>
                  1 transaction to check:
                </Text>{' '}
                ₦55,000 at Zenith POS looks 3× higher than usual.
              </Text>
            ) : uncategorisedTx ? (
              <Text style={styles.sparrowSaysText}>
                You sent <Text style={styles.sparrowSaysBold}>₦12,500</Text> to
                Adebayo — tap to tag what it was for.
              </Text>
            ) : (
              <Text style={styles.sparrowSaysText}>
                Banks took <Text style={styles.sparrowSaysBold}>₦970</Text> in
                charges & stamp duty in {activeMonth.short}.
              </Text>
            )}
          </View>

          <View style={styles.sparrowSaysPill}>
            <Text style={styles.sparrowSaysPillText}>
              {!noticeResolved
                ? 'Review'
                : uncategorisedTx
                  ? 'Tag'
                  : 'See why'}
            </Text>
          </View>
        </Pressable>

        {/* 5. MINIMALISED INCOME & EXPENSES SPLIT CARDS (3 items max per card, spoon-fed takeaway) */}
        <View style={styles.splitCardsRow}>
          {/* Left Card: Income */}
          <Pressable
            style={styles.halfCard}
            onPress={() => router.push('/(tabs)/insights')}
          >
            <View style={styles.halfCardHeader}>
              <View style={styles.iconSquarePositive}>
                <ArrowDownLeft size={14} color="#3E7B58" strokeWidth={2} />
              </View>
              <Text style={styles.cardTitle}>Income</Text>
            </View>

            <View style={styles.halfAmountRow}>
              <Text style={styles.nairaSectionSymbol}>₦</Text>
              <Text style={styles.sectionAmount}>
                {currentIncome.toLocaleString()}
              </Text>
            </View>

            {/* Single plain-English spoon-fed takeaway */}
            <View style={styles.halfCardFooter}>
              <Text style={styles.spoonFedCardTakeaway}>
                Salary + 1 other inflow{' '}
                <Text style={styles.spoonFedPositiveHighlight}>(+₦30k)</Text>
              </Text>
            </View>
          </Pressable>

          {/* Right Card: Expenses */}
          <Pressable
            style={styles.halfCard}
            onPress={() => router.push('/(tabs)/budgets')}
          >
            <View style={styles.halfCardHeader}>
              <View style={styles.iconSquareAmber}>
                <ArrowUpRight size={14} color="#966238" strokeWidth={2} />
              </View>
              <Text style={styles.cardTitle}>Expenses</Text>
            </View>

            <View style={styles.halfAmountRow}>
              <Text style={styles.nairaSectionSymbol}>₦</Text>
              <Text style={styles.sectionAmount}>
                {spentSoFar.toLocaleString()}
              </Text>
            </View>

            {/* Thin 3-Segment Pastel Bar + Single Plain-English Verdict */}
            <View style={styles.halfCardFooter}>
              <View style={styles.segmentedBarRow}>
                <View
                  style={[
                    styles.segmentBar,
                    { flex: 38, backgroundColor: '#8BCBAA' },
                  ]}
                />
                <View
                  style={[
                    styles.segmentBar,
                    { flex: 28, backgroundColor: '#ECC96E' },
                  ]}
                />
                <View
                  style={[
                    styles.segmentBar,
                    { flex: 34, backgroundColor: '#9DC9EA' },
                  ]}
                />
              </View>
              <Text style={styles.spoonFedCardTakeaway}>
                Mostly spent on{' '}
                <Text style={styles.spoonFedNeutralHighlight}>Food (38%)</Text>
              </Text>
            </View>
          </Pressable>
        </View>

        {/* 6. HUMANISED & TRIMMED RECENT TRANSACTIONS (Top 3 only, clean names, no redundant badges) */}
        <View style={styles.recentSectionCard}>
          <View style={styles.recentSectionHeader}>
            <Text style={styles.cardTitle}>Recent transactions</Text>
            <Pressable
              style={styles.viewAllBtn}
              onPress={() => router.push('/(tabs)/transactions')}
            >
              <Text style={styles.viewAllText}>See all</Text>
              <ChevronRight size={14} color="#4A7A5E" />
            </Pressable>
          </View>

          {topThreeTransactions.map((tx, idx) => (
            <View key={tx.id}>
              <Pressable
                style={styles.txRow}
                onPress={() => {
                  if (tx.needsCategory) {
                    setCategoriseTargetId(tx.id)
                  } else {
                    router.push('/(tabs)/transactions')
                  }
                }}
              >
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarInitials}>{tx.initials}</Text>
                </View>

                <View style={styles.txCenter}>
                  <Text style={styles.txTitle} numberOfLines={1}>
                    {tx.title}
                  </Text>
                  <Text style={styles.txSub} numberOfLines={1}>
                    {tx.needsCategory ? 'Tap to categorise' : tx.category} ·{' '}
                    {tx.bankAndTime}
                  </Text>
                </View>

                <View style={styles.txRight}>
                  <Text
                    style={[
                      styles.txAmount,
                      tx.isCredit && styles.txAmountCredit,
                    ]}
                  >
                    {tx.amountFormatted}
                  </Text>
                  {tx.needsCategory ? (
                    <View style={styles.needsTagPill}>
                      <Text style={styles.needsTagPillText}>Tag</Text>
                    </View>
                  ) : null}
                </View>
              </Pressable>
              {idx < topThreeTransactions.length - 1 ? (
                <View style={styles.txDivider} />
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Manual Cash Entry Sheet */}
      <Modal
        visible={cashModalVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setCashModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setCashModalVisible(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log cash spend</Text>
              <Pressable onPress={() => setCashModalVisible(false)}>
                <X size={20} color={colors.secondaryText} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>AMOUNT (₦)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 1500"
              placeholderTextColor={colors.secondaryText}
              keyboardType="numeric"
              value={cashAmount}
              onChangeText={setCashAmount}
            />

            <Text style={styles.modalLabel}>CATEGORY</Text>
            <View style={styles.chipWrap}>
              {QUICK_CATEGORIES.map((cat) => {
                const selected = cashCategory === cat
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCashCategory(cat)}
                    style={[
                      styles.categoryChip,
                      selected && styles.categoryChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        selected && styles.categoryChipTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            <Text style={styles.modalLabel}>NOTE (OPTIONAL)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Keke to Lekki, Suya"
              placeholderTextColor={colors.secondaryText}
              value={cashNote}
              onChangeText={setCashNote}
            />

            <Pressable style={styles.modalPrimaryBtn} onPress={handleSaveCash}>
              <Text style={styles.modalPrimaryBtnText}>Save cash entry</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Edit Monthly Budget Sheet */}
      <Modal
        visible={budgetModalVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setBudgetModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setBudgetModalVisible(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Monthly spending budget</Text>
              <Pressable onPress={() => setBudgetModalVisible(false)}>
                <X size={20} color={colors.secondaryText} />
              </Pressable>
            </View>
            <Text style={styles.modalSubtitle}>
              How much do you want to spend in {activeMonth.label} across all
              categories?
            </Text>

            <Text style={styles.modalLabel}>MONTHLY LIMIT (₦)</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              value={budgetInput}
              onChangeText={setBudgetInput}
            />

            <Pressable style={styles.modalPrimaryBtn} onPress={handleSaveBudget}>
              <Text style={styles.modalPrimaryBtnText}>Update budget</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* "Something look wrong?" Check Sheet */}
      <Modal
        visible={checkSheetVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setCheckSheetVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setCheckSheetVisible(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Something look wrong?</Text>
              <Pressable onPress={() => setCheckSheetVisible(false)}>
                <X size={20} color={colors.secondaryText} />
              </Pressable>
            </View>
            <Text style={styles.modalSubtitle}>
              This debit of <Text style={styles.insightBold}>₦55,000</Text> at{' '}
              <Text style={styles.insightBold}>POS/ZENITH-VI</Text> is 3.4×
              larger than your usual POS spend.
            </Text>

            <Pressable
              style={styles.modalPrimaryBtn}
              onPress={() => {
                setNoticeResolved(true)
                setCheckSheetVisible(false)
              }}
            >
              <Check size={16} color={colors.onBrandPrimary} />
              <Text style={styles.modalPrimaryBtnText}>
                Yes, I recognise this
              </Text>
            </Pressable>

            <Pressable
              style={styles.modalSecondaryBtn}
              onPress={() => {
                setNoticeResolved(true)
                setCheckSheetVisible(false)
              }}
            >
              <Text style={styles.modalSecondaryBtnText}>
                Copy details for my bank & mark Disputed
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Quick One-Tap Category Picker Sheet */}
      <Modal
        visible={!!categoriseTargetId}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setCategoriseTargetId(null)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setCategoriseTargetId(null)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Categorise transfer</Text>
              <Pressable onPress={() => setCategoriseTargetId(null)}>
                <X size={20} color={colors.secondaryText} />
              </Pressable>
            </View>
            <Text style={styles.modalSubtitle}>
              Assign a category to{' '}
              <Text style={styles.insightBold}>Adebayo Oluwaseun</Text> (-₦12,500).
              Sparrow will remember this for next time.
            </Text>

            <View style={styles.chipWrap}>
              {QUICK_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => handleAssignCategory(cat)}
                  style={styles.categoryChip}
                >
                  <Text style={styles.categoryChipText}>{cat}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  ambientBlobTopRight: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(247, 223, 156, 0.24)',
    top: -90,
    right: -110,
  },
  ambientBlobBottomLeft: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(203, 234, 217, 0.26)',
    bottom: 80,
    left: -140,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 96,
    gap: 12,
  },
  heroStageWrapper: {
    marginTop: 2,
  },
  titleAndMascotRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingLeft: 4,
    paddingRight: 16,
    zIndex: 10,
  },
  wordmarkTitle: {
    fontFamily: fontFamilies.sansExtraBold,
    fontWeight: '800',
    fontSize: 28,
    letterSpacing: -0.9,
    color: colors.primaryText,
    paddingBottom: 10,
  },
  wordmarkDot: {
    color: colors.brandPrimary,
    fontFamily: fontFamilies.sansExtraBold,
    fontWeight: '800',
  },
  perchedMascotOnCard: {
    width: 108,
    height: 79,
    marginBottom: -2,
  },
  heroCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    zIndex: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  iconSquareForest: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EBF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    lineHeight: 17,
    color: '#7A847E',
  },
  budgetLimitPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F6F4EC',
    borderWidth: 1,
    borderColor: '#E8E3D5',
  },
  budgetLimitPillText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: '#68726C',
  },
  balanceBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  balanceLeftCol: {
    flex: 1,
    paddingRight: 8,
  },
  balanceAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  nairaHeroSymbol: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 22,
    color: colors.primaryText,
    marginRight: 2,
  },
  heroAmount: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 36,
    lineHeight: 44,
    color: colors.primaryText,
    letterSpacing: -0.6,
  },
  eyeBtn: {
    marginLeft: 8,
    alignSelf: 'center',
  },
  spoonFedSafeSpendText: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    color: '#6E7872',
    marginTop: 6,
  },
  spoonFedSafeSpendHighlight: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#2E6244',
  },
  cycleGridContainer: {
    alignItems: 'flex-end',
  },
  matrixWrap: {
    gap: 3.5,
  },
  matrixRow: {
    flexDirection: 'row',
    gap: 3.5,
  },
  matrixCell: {
    width: 10,
    height: 10,
    borderRadius: 2.5,
  },
  matrixCellOk: {
    backgroundColor: '#8BCBAA',
  },
  matrixCellOver: {
    backgroundColor: '#ECC96E',
  },
  matrixCellLeft: {
    backgroundColor: '#EDEAE0',
  },
  cycleCaption: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    color: '#858E88',
    marginTop: 5,
  },
  cycleLegendBox: {
    marginTop: 12,
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.separator,
  },
  cycleLegendTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.primaryText,
    marginBottom: 6,
  },
  cycleLegendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cycleLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cycleLegendText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    color: colors.secondaryText,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  singlePrimaryCta: {
    marginTop: 14,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F7DF9C',
    borderWidth: 1,
    borderColor: '#E2BE5E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  singlePrimaryCtaText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: '#1E190E',
  },
  filtersAnchor: {
    position: 'relative',
    zIndex: 60,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 10,
  },
  filterDropdown: {
    flex: 1,
    height: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterDropdownOpen: {
    borderColor: '#B8DEC8',
    backgroundColor: '#EFF8F3',
  },
  filterDropdownText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    color: colors.primaryText,
  },
  dropdownOverlayCard: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: colors.cardBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E2D8',
    overflow: 'hidden',
    shadowColor: '#18221C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
  },
  dropdownOverlayCardUp: {
    top: undefined,
    bottom: 48,
  },
  dropdownMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF8F3',
  },
  dropdownMenuItemText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13.5,
    color: colors.primaryText,
  },
  dropdownMenuItemTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#2E6948',
  },
  timelineColumnsHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
    backgroundColor: colors.background,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  timelineColumnTitle: {
    flex: 1,
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors.secondaryText,
  },
  timelineDualScrollRow: {
    flexDirection: 'row',
    height: 196,
  },
  timelineScrollColumn: {
    flex: 1.35,
  },
  timelineScrollColumnYear: {
    flex: 1,
  },
  timelineVerticalDivider: {
    width: 1,
    backgroundColor: colors.separator,
  },
  timelinePickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
  },
  timelineOverlayFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: colors.separator,
    backgroundColor: colors.background,
  },
  timelineSelectedSummary: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12.5,
    color: colors.secondaryText,
  },
  timelineDoneBtn: {
    backgroundColor: '#A6DBC0',
    borderWidth: 1,
    borderColor: '#8BCBAA',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  timelineDoneBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#142019',
  },
  sparrowSaysStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF3DF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDE0BC',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  sparrowSaysMascot: {
    width: 34,
    height: 34,
  },
  sparrowSaysBody: {
    flex: 1,
  },
  sparrowSaysText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#4F4429',
  },
  sparrowSaysBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#2A2312',
  },
  sparrowSaysPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5D3A3',
  },
  sparrowSaysPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: '#4F4429',
  },
  splitCardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    justifyContent: 'space-between',
  },
  halfCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  iconSquarePositive: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EBF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSquareAmber: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#FBECE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  halfAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  nairaSectionSymbol: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: colors.primaryText,
    marginRight: 2,
  },
  sectionAmount: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.primaryText,
    letterSpacing: -0.4,
  },
  halfCardFooter: {
    marginTop: 10,
    gap: 6,
  },
  segmentedBarRow: {
    flexDirection: 'row',
    height: 6,
    gap: 3,
  },
  segmentBar: {
    height: '100%',
    borderRadius: 3,
  },
  spoonFedCardTakeaway: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 16,
    color: '#737D77',
  },
  spoonFedPositiveHighlight: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#3B6E52',
  },
  spoonFedNeutralHighlight: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#3F4943',
  },
  insightBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  recentSectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  recentSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewAllText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12.5,
    color: '#4A7A5E',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 11,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EBF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    color: '#3B6E52',
  },
  txCenter: {
    flex: 1,
  },
  txTitle: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 14.5,
    lineHeight: 19,
    color: colors.primaryText,
  },
  txSub: {
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#7A847E',
    marginTop: 1,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  txAmount: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14.5,
    lineHeight: 19,
    color: colors.primaryText,
  },
  txAmountCredit: {
    color: '#3B6E52',
  },
  needsTagPill: {
    backgroundColor: '#FAF1D6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E6D29A',
  },
  needsTagPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    color: '#785B1A',
  },
  txDivider: {
    height: 1,
    backgroundColor: colors.separator,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.cardBackground,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryText,
  },
  modalSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.secondaryText,
  },
  modalLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.secondaryText,
    marginTop: 4,
  },
  modalInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 14,
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    color: colors.primaryText,
    backgroundColor: colors.background,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.separator,
    backgroundColor: colors.background,
  },
  categoryChipSelected: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  categoryChipText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    color: colors.primaryText,
  },
  categoryChipTextSelected: {
    color: '#FFFFFF',
  },
  modalPrimaryBtn: {
    marginTop: 6,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.brandPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  modalPrimaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: colors.onBrandPrimary,
  },
  modalSecondaryBtn: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: colors.destructive,
  },
})
