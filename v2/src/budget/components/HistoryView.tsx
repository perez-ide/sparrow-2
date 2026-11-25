import React, { useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import {
  Archive,
  Calendar,
  Check,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { categoryColours, colors, fontFamilies } from '../../theme/tokens'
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
  const [inspecting, setInspecting] = useState<InspectTarget>(null)

  const isEmpty = archivedLists.length === 0 && snapshots.length === 0

  if (isEmpty) {
    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconCircle}>
          <Archive size={22} color={categoryColours.catSlate} />
        </View>
        <Text style={styles.emptyTitle}>No archived budgets yet</Text>
        <Text style={styles.emptySubtitle}>
          Archived lists and completed cycle snapshots appear here so you can
          review past spending or restore any list.
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {archivedLists.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>
            Archived lists ({archivedLists.length})
          </Text>
          {archivedLists.map((list) => {
            const totals = getListTotals(list)
            return (
              <Pressable
                key={list.id}
                onPress={() => setInspecting({ kind: 'archived', list })}
                style={styles.historyRow}
                accessibilityRole="button"
              >
                <View style={styles.iconCircle}>
                  <Archive size={18} color={categoryColours.catSlate} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {list.name}
                  </Text>
                  <Text style={styles.rowCaption}>
                    {getPeriodLabel(list.period)} ·{' '}
                    {list.archivedAt
                      ? `Ended ${formatShortDate(list.archivedAt)}`
                      : 'Archived'}
                  </Text>
                </View>
                <MoneyText kobo={totals.spentKobo} fontSize={12.5} />
              </Pressable>
            )
          })}
        </View>
      ) : null}

      {snapshots.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>
            Past cycles ({snapshots.length})
          </Text>
          {snapshots.map((snap) => (
            <Pressable
              key={snap.id}
              onPress={() => setInspecting({ kind: 'snapshot', snapshot: snap })}
              style={styles.historyRow}
              accessibilityRole="button"
            >
              <View style={styles.iconCircle}>
                <Calendar size={18} color={categoryColours.catSlate} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {snap.listName}
                </Text>
                <Text style={styles.rowCaption}>
                  {snap.periodLabel} · {snap.items.length} items
                </Text>
              </View>
              <MoneyText kobo={snap.totalSpentKobo} fontSize={12.5} />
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
              style={styles.modalCard}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle} numberOfLines={2}>
                  {inspecting.kind === 'archived'
                    ? inspecting.list.name
                    : inspecting.snapshot.listName}
                </Text>
                <Pressable
                  onPress={() => setInspecting(null)}
                  style={styles.closeBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <X size={16} color={colors.primaryText} />
                </Pressable>
              </View>

              <View style={styles.archivedBanner}>
                <Text style={styles.bannerText}>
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
                  <RotateCcw size={14} color={colors.brandSecondaryText} />
                  <Text style={styles.restoreLinkText}>
                    {inspecting.kind === 'archived'
                      ? 'Restore'
                      : 'Restore copy'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.summaryRow}>
                <View>
                  <Text style={styles.summaryLabel}>TOTAL SPENT</Text>
                  <MoneyText
                    kobo={
                      inspecting.kind === 'archived'
                        ? getListTotals(inspecting.list).spentKobo
                        : inspecting.snapshot.totalSpentKobo
                    }
                    fontSize={16.5}
                    family="serif"
                  />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.summaryLabel}>BUDGET CEILING</Text>
                  <MoneyText
                    kobo={
                      inspecting.kind === 'archived'
                        ? getListTotals(inspecting.list).effectiveCeilingKobo
                        : inspecting.snapshot.budgetCeilingKobo
                    }
                    fontSize={13}
                    color={colors.secondaryText}
                  />
                </View>
              </View>

              <ScrollView
                style={styles.itemsScroll}
                contentContainerStyle={styles.itemsList}
                showsVerticalScrollIndicator={false}
              >
                {(inspecting.kind === 'archived'
                  ? inspecting.list.items
                  : inspecting.snapshot.items
                ).length === 0 ? (
                  <Text style={styles.rowCaption}>
                    No items recorded in this list.
                  </Text>
                ) : (
                  (inspecting.kind === 'archived'
                    ? inspecting.list.items
                    : inspecting.snapshot.items
                  ).map((item) => (
                    <View key={item.id} style={styles.snapshotItemRow}>
                      <View
                        style={[
                          styles.miniCheck,
                          item.checked && styles.miniCheckChecked,
                        ]}
                      >
                        {item.checked ? (
                          <Check size={11} color="#FFFFFF" strokeWidth={2.6} />
                        ) : null}
                      </View>
                      <Text
                        style={[
                          styles.snapshotItemName,
                          item.checked && { color: colors.secondaryText },
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                        {item.quantity > 1 ? ` (x${item.quantity})` : ''}
                      </Text>
                      <MoneyText
                        kobo={getItemTotalKobo(item)}
                        fontSize={11.5}
                        color={
                          item.checked ? colors.secondaryText : colors.primaryText
                        }
                      />
                    </View>
                  ))
                )}
              </ScrollView>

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
                <Trash2 size={15} color={colors.destructive} />
                <Text style={styles.deleteBtnText}>Delete permanently</Text>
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
    gap: 16,
  },
  emptyCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(75, 94, 107, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.primaryText,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 17,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  section: {
    gap: 10,
  },
  sectionHeading: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.primaryText,
  },
  historyRow: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    minHeight: 64,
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
    backgroundColor: 'rgba(75, 94, 107, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.primaryText,
  },
  rowCaption: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.secondaryText,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '84%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15.5,
    lineHeight: 21,
    color: colors.primaryText,
    flex: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  archivedBanner: {
    backgroundColor: '#FAF7EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bannerText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.secondaryText,
    flex: 1,
  },
  restoreLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: 6,
  },
  restoreLinkText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.brandSecondaryText,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  summaryLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.secondaryText,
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
    borderBottomColor: '#F0ECE1',
    gap: 10,
  },
  miniCheck: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#C6BEAF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniCheckChecked: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  snapshotItemName: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    color: colors.primaryText,
  },
  deleteBtn: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.destructive,
  },
})

export default HistoryView
