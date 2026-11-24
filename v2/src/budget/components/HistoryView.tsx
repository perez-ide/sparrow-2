import React, { useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Archive, Calendar, Check, RotateCcw, Trash2, X } from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTheme } from '../../theme/tokens'
import MoneyText from '../MoneyText'
import {
  ArchivedSnapshot,
  BudgetList,
  formatShortDate,
  getItemTotalKobo,
  getListTotals,
  getPeriodLabel,
} from '../types'

interface HistoryViewProps {
  archivedLists: BudgetList[]
  snapshots: ArchivedSnapshot[]
  onRestoreArchivedList: (listId: string) => void
  onRestoreSnapshotAsNewList: (snapshotId: string) => void
  onDeleteArchivedListPermanently: (listId: string) => void
  onDeleteSnapshotPermanently: (snapshotId: string) => void
}

type InspectTarget =
  | { kind: 'archived'; list: BudgetList }
  | { kind: 'snapshot'; snapshot: ArchivedSnapshot }
  | null

export function HistoryView({
  archivedLists,
  snapshots,
  onRestoreArchivedList,
  onRestoreSnapshotAsNewList,
  onDeleteArchivedListPermanently,
  onDeleteSnapshotPermanently,
}: HistoryViewProps) {
  const { colors, categoryColors, fontFamilies, radii } = useTheme()
  const [inspecting, setInspecting] = useState<InspectTarget>(null)

  const isEmpty = archivedLists.length === 0 && snapshots.length === 0

  if (isEmpty) {
    return (
      <View
        style={[
          styles.emptyCard,
          {
            backgroundColor: colors.cardBackground,
            borderColor: colors.separator,
            borderRadius: radii.radius12,
          },
        ]}
      >
        <View style={[styles.emptyIconCircle, { backgroundColor: 'rgba(75, 94, 107, 0.12)' }]}>
          <Archive size={24} color={categoryColors.catSlate} />
        </View>
        <Text
          style={[
            styles.emptyTitle,
            { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
          ]}
        >
          No archived budgets yet
        </Text>
        <Text
          style={[
            styles.emptySubtitle,
            { fontFamily: fontFamilies.sans, color: colors.secondaryText },
          ]}
        >
          Archived lists and completed cycle snapshots appear here so you can
          review past spending or restore any list.
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Archived Lists Section */}
      {archivedLists.length > 0 ? (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionHeading,
              { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
            ]}
          >
            Archived lists ({archivedLists.length})
          </Text>
          {archivedLists.map((list) => {
            const totals = getListTotals(list)
            return (
              <Pressable
                key={list.id}
                onPress={() => setInspecting({ kind: 'archived', list })}
                style={[
                  styles.historyRow,
                  {
                    backgroundColor: colors.cardBackground,
                    borderColor: colors.separator,
                    borderRadius: radii.radius12,
                  },
                ]}
                accessibilityRole="button"
              >
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: 'rgba(75, 94, 107, 0.12)' },
                  ]}
                >
                  <Archive size={20} color={categoryColors.catSlate} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[
                      styles.rowTitle,
                      { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                    ]}
                    numberOfLines={1}
                  >
                    {list.name}
                  </Text>
                  <Text
                    style={[
                      styles.rowCaption,
                      { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                    ]}
                  >
                    {getPeriodLabel(list.period)} ·{' '}
                    {list.archivedAt
                      ? `Ended ${formatShortDate(list.archivedAt)}`
                      : 'Archived'}
                  </Text>
                </View>
                <MoneyText kobo={totals.spentKobo} fontSize={15} />
              </Pressable>
            )
          })}
        </View>
      ) : null}

      {/* Past Period Snapshots */}
      {snapshots.length > 0 ? (
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionHeading,
              { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
            ]}
          >
            Past cycles ({snapshots.length})
          </Text>
          {snapshots.map((snap) => (
            <Pressable
              key={snap.id}
              onPress={() => setInspecting({ kind: 'snapshot', snapshot: snap })}
              style={[
                styles.historyRow,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.separator,
                  borderRadius: radii.radius12,
                },
              ]}
              accessibilityRole="button"
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: 'rgba(75, 94, 107, 0.12)' },
                ]}
              >
                <Calendar size={20} color={categoryColors.catSlate} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={[
                    styles.rowTitle,
                    { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                  ]}
                  numberOfLines={1}
                >
                  {snap.listName}
                </Text>
                <Text
                  style={[
                    styles.rowCaption,
                    { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                  ]}
                >
                  {snap.periodLabel} · {snap.items.length} items
                </Text>
              </View>
              <MoneyText kobo={snap.totalSpentKobo} fontSize={15} />
            </Pressable>
          ))}
        </View>
      ) : null}

      {/* Detail Modal */}
      <Modal
        visible={Boolean(inspecting)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setInspecting(null)}
      >
        {inspecting ? (
          <View style={styles.backdrop}>
            <FocusBackdrop
              onPress={() => setInspecting(null)}
              accessibilityLabel="Close history detail"
            />
            <Pressable
              style={[
                styles.modalCard,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.separator,
                  borderRadius: radii.radius16,
                },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <View style={styles.modalHeader}>
                <Text
                  style={[
                    styles.modalTitle,
                    { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                  ]}
                  numberOfLines={2}
                >
                  {inspecting.kind === 'archived'
                    ? inspecting.list.name
                    : inspecting.snapshot.listName}
                </Text>
                <Pressable
                  onPress={() => setInspecting(null)}
                  style={[styles.closeBtn, { backgroundColor: colors.background }]}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <X size={18} color={colors.primaryText} />
                </Pressable>
              </View>

              {/* Archived Banner Strip (DESIGN.md §6.2) */}
              <View
                style={[
                  styles.archivedBanner,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.separator,
                    borderRadius: radii.radius8,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.bannerText,
                    { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                  ]}
                >
                  {inspecting.kind === 'archived'
                    ? `This list ended ${
                        inspecting.list.archivedAt
                          ? formatShortDate(inspecting.list.archivedAt)
                          : 'recently'
                      } · Archived`
                    : `${inspecting.snapshot.periodLabel} · Ended ${formatShortDate(
                        inspecting.snapshot.archivedAt
                      )}`}
                </Text>
                <Pressable
                  onPress={() => {
                    if (inspecting.kind === 'archived') {
                      onRestoreArchivedList(inspecting.list.id)
                    } else {
                      onRestoreSnapshotAsNewList(inspecting.snapshot.id)
                    }
                    setInspecting(null)
                  }}
                  style={styles.restoreLinkBtn}
                  accessibilityRole="button"
                >
                  <RotateCcw size={14} color={colors.brandPrimaryText} />
                  <Text
                    style={[
                      styles.restoreLinkText,
                      {
                        fontFamily: fontFamilies.sansSemiBold,
                        color: colors.brandPrimaryText,
                      },
                    ]}
                  >
                    {inspecting.kind === 'archived' ? 'Restore' : 'Restore as copy'}
                  </Text>
                </Pressable>
              </View>

              {/* Summary Strip */}
              <View style={styles.summaryRow}>
                <View>
                  <Text
                    style={[
                      styles.summaryLabel,
                      { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                    ]}
                  >
                    Total spent
                  </Text>
                  <MoneyText
                    kobo={
                      inspecting.kind === 'archived'
                        ? getListTotals(inspecting.list).spentKobo
                        : inspecting.snapshot.totalSpentKobo
                    }
                    fontSize={20}
                    family="serif"
                  />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text
                    style={[
                      styles.summaryLabel,
                      { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                    ]}
                  >
                    Budget ceiling
                  </Text>
                  <MoneyText
                    kobo={
                      inspecting.kind === 'archived'
                        ? getListTotals(inspecting.list).effectiveCeilingKobo
                        : inspecting.snapshot.budgetCeilingKobo
                    }
                    fontSize={16}
                    color={colors.secondaryText}
                  />
                </View>
              </View>

              {/* Items Snapshot List */}
              <ScrollView
                style={styles.itemsScroll}
                contentContainerStyle={styles.itemsList}
                showsVerticalScrollIndicator={false}
              >
                {(inspecting.kind === 'archived'
                  ? inspecting.list.items
                  : inspecting.snapshot.items
                ).length === 0 ? (
                  <Text
                    style={[
                      styles.rowCaption,
                      { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                    ]}
                  >
                    No items recorded in this list.
                  </Text>
                ) : (
                  (inspecting.kind === 'archived'
                    ? inspecting.list.items
                    : inspecting.snapshot.items
                  ).map((item) => (
                    <View
                      key={item.id}
                      style={[
                        styles.snapshotItemRow,
                        { borderBottomColor: colors.separator },
                      ]}
                    >
                      <View
                        style={[
                          styles.miniCheck,
                          {
                            backgroundColor: item.checked
                              ? colors.brandSecondary
                              : 'transparent',
                            borderColor: item.checked
                              ? colors.brandSecondary
                              : colors.borderStrong,
                          },
                        ]}
                      >
                        {item.checked ? (
                          <Check size={11} color="#FFFFFF" strokeWidth={2.6} />
                        ) : null}
                      </View>
                      <Text
                        style={[
                          styles.snapshotItemName,
                          {
                            fontFamily: fontFamilies.sans,
                            color: item.checked
                              ? colors.secondaryText
                              : colors.primaryText,
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                        {item.quantity > 1 ? ` (x${item.quantity})` : ''}
                      </Text>
                      <MoneyText
                        kobo={getItemTotalKobo(item)}
                        fontSize={14}
                        color={
                          item.checked ? colors.secondaryText : colors.primaryText
                        }
                      />
                    </View>
                  ))
                )}
              </ScrollView>

              {/* Permanent Delete */}
              <Pressable
                onPress={() => {
                  if (inspecting.kind === 'archived') {
                    onDeleteArchivedListPermanently(inspecting.list.id)
                  } else {
                    onDeleteSnapshotPermanently(inspecting.snapshot.id)
                  }
                  setInspecting(null)
                }}
                style={styles.deleteBtn}
                accessibilityRole="button"
              >
                <Trash2 size={16} color={colors.destructive} />
                <Text
                  style={[
                    styles.deleteBtnText,
                    { fontFamily: fontFamilies.sansSemiBold, color: colors.destructive },
                  ]}
                >
                  Delete permanently
                </Text>
              </Pressable>
            </Pressable>
          </View>
        ) : null}
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  emptyCard: {
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  section: {
    gap: 10,
  },
  sectionHeading: {
    fontSize: 18,
    lineHeight: 24,
  },
  historyRow: {
    minHeight: 64,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  rowCaption: {
    fontSize: 13,
    lineHeight: 18,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 398,
    maxHeight: '84%',
    padding: 20,
    borderWidth: 1,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalTitle: {
    fontSize: 20,
    lineHeight: 26,
    flex: 1,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  archivedBanner: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bannerText: {
    fontSize: 13,
    flex: 1,
  },
  restoreLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 36,
    paddingHorizontal: 6,
  },
  restoreLinkText: {
    fontSize: 13,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  summaryLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  itemsScroll: {
    maxHeight: 240,
  },
  itemsList: {
    gap: 2,
  },
  snapshotItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  miniCheck: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  snapshotItemName: {
    flex: 1,
    fontSize: 14,
  },
  deleteBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteBtnText: {
    fontSize: 14,
  },
})

export default HistoryView
