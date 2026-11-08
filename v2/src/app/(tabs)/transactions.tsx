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
  TextInput,
} from 'react-native'
import {
  ArrowLeftRight,
  ListFilter,
  Plus,
  AlertTriangle,
  X,
} from 'lucide-react-native'
import { colors, fontFamilies } from '../../theme/tokens'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTourTarget } from '../../components/tour/AppTour'

type TxBadge =
  | 'Verified'
  | 'Needs category'
  | 'Recurring'
  | 'Disputed'
  | 'Cash'

interface TransactionItem {
  id: string
  initials: string
  narration: string
  meta: string
  amount: string
  isCredit?: boolean
  badge: TxBadge
}

/**
 * PRD §7.9 Recurring & Ajo / Thrift detection card
 */
const RECURRING_ITEMS = [
  {
    id: 'rec-1',
    dateBadge: '25 NOV',
    title: 'Office Ajo / Thrift · monthly',
    amount: '₦20,000',
  },
  {
    id: 'rec-2',
    dateBadge: '28 NOV',
    title: 'VAS/IKEDC Prepaid · monthly',
    amount: '₦15,000',
  },
]

const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: 'tx-1',
    initials: 'CR',
    narration: 'POS/CHICKEN REPUBLIC',
    meta: 'EATING OUT & SNACKS · GTBANK · TODAY',
    amount: '-₦4,500',
    badge: 'Verified',
  },
  {
    id: 'tx-2',
    initials: 'SL',
    narration: 'NIP/SALARY-NOV',
    meta: 'SALARY & INCOME · GTBANK · TODAY',
    amount: '+₦250,000',
    isCredit: true,
    badge: 'Verified',
  },
  {
    id: 'tx-3',
    initials: 'AO',
    narration: 'NIP/ADEBAYO OLUWASEUN',
    meta: 'TAP TO CATEGORISE · ACCESS · YESTERDAY',
    amount: '-₦12,500',
    badge: 'Needs category',
  },
  {
    id: 'tx-4',
    initials: 'IK',
    narration: 'VAS/IKEDC-PREPAID',
    meta: 'ELECTRICITY & FUEL · GTBANK · YESTERDAY',
    amount: '-₦15,000',
    badge: 'Recurring',
  },
  {
    id: 'tx-5',
    initials: 'ZN',
    narration: 'POS/ZENITH-VI TERMINAL',
    meta: 'UNUSUAL AMOUNT · ZENITH · 3 NOV',
    amount: '-₦55,000',
    badge: 'Disputed',
  },
  {
    id: 'tx-6',
    initials: 'MT',
    narration: 'AIRTIME/MTN VTU',
    meta: 'AIRTIME & INTERNET · ACCESS · 2 NOV',
    amount: '-₦2,000',
    badge: 'Verified',
  },
  {
    id: 'tx-7',
    initials: 'SD',
    narration: 'CBN ELECTRONIC MONEY LEVY',
    meta: 'STAMP DUTY & CHARGES · GTBANK · 1 NOV',
    amount: '-₦50',
    badge: 'Verified',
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

function getBadgeStyle(badge: TxBadge) {
  switch (badge) {
    case 'Verified':
    case 'Recurring':
      return {
        bg: colors.brandSecondaryTint,
        text: colors.brandSecondaryText,
        dot: colors.brandSecondary,
      }
    case 'Needs category':
    case 'Cash':
      return {
        bg: colors.brandPrimaryTint,
        text: colors.brandPrimaryText,
        dot: colors.brandPrimary,
      }
    case 'Disputed':
      return {
        bg: '#FDECEC',
        text: colors.destructive,
        dot: colors.destructive,
      }
  }
}

export default function TransactionsScreen() {
  const txListTarget = useTourTarget('tx-list')
  const [transactions, setTransactions] =
    useState<TransactionItem[]>(INITIAL_TRANSACTIONS)
  const [filterUncategorised, setFilterUncategorised] = useState(false)
  const [alertDismissed, setAlertDismissed] = useState(false)
  const [categoriseId, setCategoriseId] = useState<string | null>(null)

  // Manual cash modal (PRD §7.8)
  const [cashModalVisible, setCashModalVisible] = useState(false)
  const [cashAmount, setCashAmount] = useState('')
  const [cashNote, setCashNote] = useState('')
  const [cashCategory, setCashCategory] = useState('Transport & Fuel')

  const visibleTransactions = filterUncategorised
    ? transactions.filter((t) => t.badge === 'Needs category')
    : transactions

  const handleAssignCategory = (category: string) => {
    if (!categoriseId) return
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === categoriseId
          ? {
              ...tx,
              meta: `${category.toUpperCase()} · ACCESS · YESTERDAY`,
              badge: 'Verified',
            }
          : tx
      )
    )
    setCategoriseId(null)
  }

  const handleSaveCash = () => {
    const numeric = parseInt(cashAmount.replace(/[^0-9]/g, ''), 10)
    if (!numeric || numeric <= 0) return
    const newTx: TransactionItem = {
      id: `cash-${Date.now()}`,
      initials: 'CA',
      narration: cashNote.trim()
        ? `CASH · ${cashNote.trim().toUpperCase()}`
        : 'CASH EXPENSE',
      meta: `${cashCategory.toUpperCase()} · MANUAL CASH · TODAY`,
      amount: `-₦${numeric.toLocaleString()}`,
      badge: 'Cash',
    }
    setTransactions((prev) => [newTx, ...prev])
    setCashAmount('')
    setCashNote('')
    setCashModalVisible(false)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FBF8F1" />

      {/* Ambient background decoration */}
      <View style={styles.ambientBlobAmber} pointerEvents="none" />
      <View style={styles.ambientBlobGreen} pointerEvents="none" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Screen Header + Log Cash Button */}
        <View style={styles.topHeaderRow}>
          <View>
            <Text style={styles.screenTitle}>Transactions</Text>
            <Text style={styles.screenSubtitle}>
              Auto-parsed bank alerts & manual cash
            </Text>
          </View>

          <Pressable
            style={styles.logCashBtn}
            onPress={() => setCashModalVisible(true)}
          >
            <Plus size={16} color={colors.onBrandPrimary} strokeWidth={2.4} />
            <Text style={styles.logCashBtnText}>Log cash</Text>
          </Pressable>
        </View>

        {/* Top Card: PRD §7.9 Recurring & Ajo / Thrift (Video Scheduled layout) */}
        <View style={styles.scheduledCard}>
          <Text style={styles.microLabel}>UPCOMING RECURRING & AJO</Text>

          {/* Item 1 */}
          <View style={styles.scheduledRow}>
            <View style={styles.datePill}>
              <Text style={styles.datePillText}>
                {RECURRING_ITEMS[0].dateBadge}
              </Text>
            </View>
            <View style={styles.scheduledInfo}>
              <Text style={styles.scheduledTitle}>
                {RECURRING_ITEMS[0].title}
              </Text>
              <Text style={styles.scheduledAmount}>
                {RECURRING_ITEMS[0].amount}
              </Text>
            </View>
          </View>

          <View style={styles.scheduledDivider} />

          {/* Item 2 */}
          <View style={styles.scheduledRow}>
            <View style={styles.datePill}>
              <Text style={styles.datePillText}>
                {RECURRING_ITEMS[1].dateBadge}
              </Text>
            </View>
            <View style={styles.scheduledInfo}>
              <Text style={styles.scheduledTitle}>
                {RECURRING_ITEMS[1].title}
              </Text>
              <Text style={styles.scheduledAmount}>
                {RECURRING_ITEMS[1].amount}
              </Text>
            </View>
          </View>

          {/* Bottom-right recurring summary */}
          <Text style={styles.scheduledTotalLine}>
            <Text style={styles.scheduledTotalBold}>₦35,000 </Text>
            expected recurring
          </Text>
        </View>

        {/* Main Card: Recent transactions */}
        <View {...txListTarget} style={styles.recentCard}>
          {/* Header Row */}
          <View style={styles.recentHeaderRow}>
            <View style={styles.recentHeaderLeft}>
              <View style={styles.iconSquareForest}>
                <ArrowLeftRight
                  size={17}
                  color={colors.brandSecondary}
                  strokeWidth={2}
                />
              </View>
              <Text style={styles.cardTitle}>{'All\ntransactions'}</Text>
            </View>

            <View style={styles.recentHeaderRight}>
              <Pressable
                style={[
                  styles.filtersBtn,
                  filterUncategorised && styles.filtersBtnActive,
                ]}
                onPress={() => setFilterUncategorised((v) => !v)}
              >
                <ListFilter size={14} color={colors.primaryText} />
                <Text style={styles.filtersBtnText}>
                  {filterUncategorised ? 'Needs category' : 'Filters'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* PRD §7.11 "Something look wrong?" Check Banner */}
          {!alertDismissed ? (
            <View style={styles.checkBanner}>
              <AlertTriangle
                size={16}
                color={colors.brandPrimaryText}
                strokeWidth={2}
              />
              <Text style={styles.checkBannerText}>
                <Text style={styles.checkBannerHighlight}>
                  Something look wrong?{' '}
                </Text>
                POS/ZENITH ₦55,000 is 3.4× above your usual POS spend.
              </Text>
              <Pressable
                style={styles.recogniseBtn}
                onPress={() => setAlertDismissed(true)}
              >
                <Text style={styles.recogniseBtnText}>Recognise</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Transactions List */}
          <View style={styles.txList}>
            {visibleTransactions.map((tx, idx) => {
              const badgeStyle = getBadgeStyle(tx.badge)
              return (
                <View key={tx.id}>
                  <Pressable
                    style={styles.txRow}
                    onPress={() => {
                      if (tx.badge === 'Needs category') {
                        setCategoriseId(tx.id)
                      }
                    }}
                  >
                    {/* Circular Monogram Avatar */}
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarInitials}>{tx.initials}</Text>
                    </View>

                    {/* Narration + Uppercase Metadata */}
                    <View style={styles.txCenter}>
                      <Text style={styles.txName} numberOfLines={1}>
                        {tx.narration}
                      </Text>
                      <Text style={styles.txMeta} numberOfLines={1}>
                        {tx.meta}
                      </Text>
                    </View>

                    {/* Amount + Status Pill */}
                    <View style={styles.txRight}>
                      <Text
                        style={[
                          styles.txAmount,
                          tx.isCredit && styles.txAmountPositive,
                        ]}
                      >
                        {tx.amount}
                      </Text>

                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: badgeStyle.bg },
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            { backgroundColor: badgeStyle.dot },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            { color: badgeStyle.text },
                          ]}
                        >
                          {tx.badge}
                        </Text>
                      </View>
                    </View>
                  </Pressable>

                  {idx < visibleTransactions.length - 1 ? (
                    <View style={styles.txDivider} />
                  ) : null}
                </View>
              )
            })}
          </View>
        </View>
      </ScrollView>

      {/* Quick One-Tap Category Picker Modal */}
      <Modal
        visible={!!categoriseId}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setCategoriseId(null)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setCategoriseId(null)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign category</Text>
              <Pressable onPress={() => setCategoriseId(null)}>
                <X size={20} color={colors.secondaryText} />
              </Pressable>
            </View>
            <Text style={styles.modalSubtitle}>
              Sparrow will remember this category for future alerts from this
              recipient.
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

      {/* Manual Cash Entry Sheet (PRD §7.8) */}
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
              placeholder="e.g. Keke to Yaba, Gala & La Casera"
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
    top: -50,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(245, 166, 35, 0.08)',
  },
  ambientBlobGreen: {
    position: 'absolute',
    top: 250,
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
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  screenTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.primaryText,
  },
  screenSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.secondaryText,
    marginTop: 2,
  },
  logCashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: 13,
    height: 38,
    borderRadius: 999,
  },
  logCashBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: colors.onBrandPrimary,
  },
  scheduledCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  microLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    color: colors.secondaryText,
    marginBottom: 10,
  },
  scheduledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  datePill: {
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  datePillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.brandSecondaryText,
    letterSpacing: 0.3,
  },
  scheduledInfo: {
    flex: 1,
  },
  scheduledTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15,
    color: colors.primaryText,
  },
  scheduledAmount: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 14.5,
    color: colors.primaryText,
    marginTop: 2,
  },
  scheduledDivider: {
    height: 1,
    backgroundColor: '#F0ECE1',
    marginVertical: 12,
  },
  scheduledTotalLine: {
    alignSelf: 'flex-end',
    marginTop: 6,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.secondaryText,
  },
  scheduledTotalBold: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  recentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  recentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recentHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconSquareForest: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.brandSecondaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 18,
    lineHeight: 22,
    color: colors.primaryText,
  },
  recentHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  filtersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#F7F3E9',
  },
  filtersBtnActive: {
    backgroundColor: colors.brandPrimaryTint,
    borderColor: colors.brandPrimary,
  },
  filtersBtnText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12.5,
    color: colors.primaryText,
  },
  checkBanner: {
    marginTop: 14,
    backgroundColor: colors.brandPrimaryTint,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
  },
  checkBannerText: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    lineHeight: 17,
    color: colors.primaryText,
  },
  checkBannerHighlight: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.brandPrimaryText,
  },
  recogniseBtn: {
    backgroundColor: colors.cardBackground,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  recogniseBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.primaryText,
  },
  txList: {
    marginTop: 12,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 11,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brandSecondaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    color: colors.brandSecondaryText,
  },
  txCenter: {
    flex: 1,
  },
  txName: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.primaryText,
  },
  txMeta: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10.5,
    letterSpacing: 0.3,
    color: colors.secondaryText,
    marginTop: 3,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 5,
  },
  txAmount: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.primaryText,
  },
  txAmountPositive: {
    color: colors.positive,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusDot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: colors.onBrandPrimary,
  },
})
