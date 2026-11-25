import React, { useMemo, useState } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileDown,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { categoryColours, colors, fontFamilies } from '../../theme/tokens'
import MoneyText from '../MoneyText'
import {
  ACCENT_OPTIONS,
  AccentToken,
  BudgetItem,
  BudgetList,
  BudgetSubList,
  formatKoboInput,
  formatShortDate,
  getItemTotalKobo,
  getListTotals,
  getPeriodLabel,
  getSubListTotals,
  isDueSoon,
  parseNairaToKobo,
} from '../types'

interface ListDetailViewProps {
  list: BudgetList
  onBack: () => void
  onToggleItem: (listId: string, itemId: string) => void
  onAddItem: (subListId?: string | null) => void
  onEditItem: (item: BudgetItem) => void
  onDeleteItem: (listId: string, itemId: string) => void
  onReorderUnchecked: (
    listId: string,
    itemId: string,
    direction: 'up' | 'down',
    scopeSubListId: string | null
  ) => void
  onEditList: (list: BudgetList) => void
  onDuplicateList: (listId: string) => void
  onPinToggle: (listId: string) => void
  onArchiveList: (listId: string) => void
  onDeleteList: (listId: string) => void
  onStartNewPeriod: (listId: string) => void
  onOpenSplit: (listId: string) => void
  onOpenExport: (listId: string) => void
  onAddSubList: (
    listId: string,
    name: string,
    accentColor: AccentToken,
    budgetCeilingKobo?: number
  ) => void
  onUpdateSubList: (
    listId: string,
    subListId: string,
    updates: {
      name: string
      accentColor: AccentToken
      budgetCeilingKobo: number
    }
  ) => void
  onToggleSubListCollapse: (listId: string, subListId: string) => void
  onDeleteSubList: (listId: string, subListId: string) => void
}

export function ListDetailView({
  list,
  onBack,
  onToggleItem,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onReorderUnchecked,
  onEditList,
  onDuplicateList,
  onPinToggle,
  onArchiveList,
  onDeleteList,
  onStartNewPeriod,
  onOpenSplit,
  onOpenExport,
  onAddSubList,
  onUpdateSubList,
  onToggleSubListCollapse,
  onDeleteSubList,
}: ListDetailViewProps) {
  const insets = useSafeAreaInsets()
  const sheetBottomPadding = Math.max(insets.bottom, 16) + 12
  const [search, setSearch] = useState('')
  const [reorderMode, setReorderMode] = useState(false)
  const [completedOpen, setCompletedOpen] = useState(false)
  const [actionsVisible, setActionsVisible] = useState(false)
  const [subListMenuTarget, setSubListMenuTarget] = useState<BudgetSubList | null>(null)
  const [subListModalVisible, setSubListModalVisible] = useState(false)
  const [editingSubList, setEditingSubList] = useState<BudgetSubList | null>(null)
  const [subListName, setSubListName] = useState('')
  const [subListCeiling, setSubListCeiling] = useState('')
  const [subListColor, setSubListColor] = useState<AccentToken>(list.accentColor)
  const [subListError, setSubListError] = useState<string | null>(null)

  const totals = useMemo(() => getListTotals(list), [list])
  const dueSoon = isDueSoon(list.dueDate)
  const q = search.trim().toLowerCase()

  const subListNameMap = useMemo(() => {
    const map = new Map<string, string>()
    list.subLists.forEach((s) => map.set(s.id, s.name))
    return map
  }, [list.subLists])

  const filteredItems = useMemo(() => {
    if (!q) return list.items
    return list.items.filter((item) => item.name.toLowerCase().includes(q))
  }, [list.items, q])

  const uncheckedTopLevel = useMemo(
    () =>
      filteredItems.filter(
        (item) =>
          !item.checked &&
          (!item.subListId || !subListNameMap.has(item.subListId))
      ),
    [filteredItems, subListNameMap]
  )

  const checkedItems = useMemo(
    () => filteredItems.filter((item) => item.checked),
    [filteredItems]
  )

  const hasAnyUnchecked = useMemo(
    () => list.items.some((item) => !item.checked),
    [list.items]
  )

  const progressColor =
    totals.isOverBudget || totals.percent >= 100
      ? colors.destructive
      : totals.percent >= 85
      ? colors.brandPrimary
      : colors.brandSecondary

  const openSubListEditor = (sub?: BudgetSubList) => {
    if (sub) {
      setEditingSubList(sub)
      setSubListName(sub.name)
      setSubListCeiling(formatKoboInput(sub.budgetCeilingKobo || 0))
      setSubListColor(sub.accentColor)
    } else {
      setEditingSubList(null)
      setSubListName('')
      setSubListCeiling('')
      setSubListColor(list.accentColor)
    }
    setSubListError(null)
    setSubListModalVisible(true)
  }

  const handleSaveSubList = () => {
    const trimmed = subListName.trim()
    if (!trimmed) {
      setSubListError('Enter a sub-list name.')
      return
    }
    let ceilingKobo = 0
    if (subListCeiling.trim().length > 0) {
      const parsed = parseNairaToKobo(subListCeiling)
      if (parsed === null || parsed < 0) {
        setSubListError('Enter a valid budget ceiling amount.')
        return
      }
      ceilingKobo = parsed
    }

    if (editingSubList) {
      onUpdateSubList(list.id, editingSubList.id, {
        name: trimmed,
        accentColor: subListColor,
        budgetCeilingKobo: ceilingKobo,
      })
    } else {
      onAddSubList(list.id, trimmed, subListColor, ceilingKobo)
    }
    setEditingSubList(null)
    setSubListName('')
    setSubListCeiling('')
    setSubListError(null)
    setSubListModalVisible(false)
  }

  const renderItemRow = (
    item: BudgetItem,
    scopeSubListId: string | null,
    index: number,
    totalInGroup: number
  ) => {
    const lineKobo = getItemTotalKobo(item)
    const subTag =
      item.checked && item.subListId ? subListNameMap.get(item.subListId) : null

    return (
      <View key={item.id} style={styles.itemRow}>
        <Pressable
          onPress={() => onToggleItem(list.id, item.id)}
          style={styles.checkboxHitTarget}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.checked }}
          accessibilityLabel={`Mark ${item.name} as ${
            item.checked ? 'unchecked' : 'checked'
          }`}
        >
          <View
            style={[
              styles.checkboxSquare,
              item.checked && styles.checkboxSquareChecked,
            ]}
          >
            {item.checked ? (
              <Check size={12} color="#FFFFFF" strokeWidth={2.6} />
            ) : null}
          </View>
        </Pressable>

        <Pressable
          onPress={() => onEditItem(item)}
          style={styles.itemBodyPressable}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.name}`}
        >
          <Text
            style={[
              styles.itemName,
              item.checked && styles.itemNameChecked,
            ]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
          {item.quantity > 1 || subTag ? (
            <View style={styles.itemMetaRow}>
              {item.quantity > 1 ? (
                <Text style={styles.itemMetaText}>
                  {item.quantity} {'\u00D7'}{' '}
                  <MoneyText
                    kobo={item.unitPriceKobo}
                    fontSize={10.5}
                    weight="400"
                    color={colors.secondaryText}
                  />
                </Text>
              ) : null}
              {subTag ? <Text style={styles.itemMetaText}>{subTag}</Text> : null}
            </View>
          ) : null}
        </Pressable>

        <View style={styles.itemRightGroup}>
          <Pressable
            onPress={() => onEditItem(item)}
            accessibilityRole="button"
            style={styles.priceTapArea}
          >
            <MoneyText
              kobo={lineKobo}
              fontSize={12}
              weight="500"
              color={item.checked ? colors.secondaryText : colors.primaryText}
              strikethrough={item.checked}
            />
          </Pressable>

          {reorderMode && !item.checked ? (
            <View style={styles.reorderBtns}>
              <Pressable
                onPress={() =>
                  onReorderUnchecked(list.id, item.id, 'up', scopeSubListId)
                }
                disabled={index === 0}
                style={[styles.iconActionBtn, { opacity: index === 0 ? 0.3 : 1 }]}
                accessibilityRole="button"
                accessibilityLabel={`Move ${item.name} up`}
              >
                <ArrowUp size={15} color={colors.primaryText} />
              </Pressable>
              <Pressable
                onPress={() =>
                  onReorderUnchecked(list.id, item.id, 'down', scopeSubListId)
                }
                disabled={index >= totalInGroup - 1}
                style={[
                  styles.iconActionBtn,
                  { opacity: index >= totalInGroup - 1 ? 0.3 : 1 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Move ${item.name} down`}
              >
                <ArrowDown size={15} color={colors.primaryText} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => onDeleteItem(list.id, item.id)}
              style={styles.iconActionBtn}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.name}`}
            >
              <Trash2 size={15} color={colors.secondaryText} />
            </Pressable>
          )}
        </View>
      </View>
    )
  }

  return (
    <View style={styles.safeArea}>
      {/* Subtle ambient decoration matching budgets.tsx */}
      <View style={styles.ambientBlobAmber} pointerEvents="none" />
      <View style={styles.ambientBlobGreen} pointerEvents="none" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={onBack}
          style={styles.topIconBtn}
          accessibilityRole="button"
          accessibilityLabel="Back to all budgets"
        >
          <ArrowLeft size={21} color={colors.primaryText} />
        </Pressable>

        <View style={styles.titleCol}>
          <View style={styles.titleWithDot}>
            <View
              style={[
                styles.accentDot,
                { backgroundColor: categoryColours[list.accentColor] },
              ]}
            />
            <Text style={styles.topTitle} numberOfLines={1}>
              {list.name}
            </Text>
          </View>
          <View style={styles.subtitleRow}>
            <Text style={styles.topSubtitle} numberOfLines={1}>
              {getPeriodLabel(list.period)}
              {list.dueDate ? ` · Due ${formatShortDate(list.dueDate)}` : ''}
            </Text>
            {dueSoon ? <View style={styles.dueSoonDot} /> : null}
          </View>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => onOpenSplit(list.id)}
            style={styles.topIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Open split calculator"
          >
            <Calculator size={18} color={colors.primaryText} />
          </Pressable>
          <Pressable
            onPress={() => setActionsVisible(true)}
            style={styles.topIconBtn}
            accessibilityRole="button"
            accessibilityLabel="List actions"
          >
            <MoreHorizontal size={21} color={colors.primaryText} />
          </Pressable>
        </View>
      </View>

      {/* Main Scroll */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search Within List */}
        <View style={styles.searchBox}>
          <Search size={16} color={colors.secondaryText} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search items in this list..."
            placeholderTextColor={colors.secondaryText}
            style={styles.searchInput}
            accessibilityLabel="Search items in list"
          />
          {search.length > 0 ? (
            <Pressable
              onPress={() => setSearch('')}
              style={styles.clearSearchBtn}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <X size={16} color={colors.secondaryText} />
            </Pressable>
          ) : null}
        </View>

        {/* Compact Section Label (+ Done pill only when reordering) */}
        <View style={styles.toolbarStrip}>
          <Text style={styles.sectionLabel}>Planned items</Text>

          {reorderMode ? (
            <Pressable
              onPress={() => setReorderMode(false)}
              style={[styles.toolPill, styles.toolPillActive]}
              accessibilityRole="button"
              accessibilityLabel="Done reordering"
            >
              <Check size={14} color="#FFFFFF" />
              <Text style={[styles.toolPillText, { color: '#FFFFFF' }]}>
                Done
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Empty State */}
        {list.items.length === 0 && list.subLists.length === 0 ? (
          <View style={styles.emptyListBox}>
            <Text style={styles.emptyTitle}>No items in this list yet</Text>
            <Text style={styles.emptyCaption}>
              Tap "+ Add item" below to plan costs, or add a sub-list to group
              items into sections.
            </Text>
          </View>
        ) : null}

        {/* Top-Level Unchecked Items */}
        {uncheckedTopLevel.length > 0 ? (
          <View style={styles.groupCard}>
            {uncheckedTopLevel.map((item, idx) =>
              renderItemRow(item, null, idx, uncheckedTopLevel.length)
            )}
          </View>
        ) : null}

        {/* Sub-Lists */}
        {list.subLists.map((sub) => {
          const allSubItems = filteredItems.filter((i) => i.subListId === sub.id)
          const uncheckedSubItems = allSubItems.filter((i) => !i.checked)
          const subTotals = getSubListTotals(sub, list.items)
          const subAccentHex = categoryColours[sub.accentColor]
          const subAllocatedPct =
            subTotals.ceilingKobo > 0
              ? Math.round((subTotals.plannedKobo / subTotals.ceilingKobo) * 100)
              : 0
          const subOverAllocated =
            subTotals.ceilingKobo > 0 &&
            subTotals.plannedKobo > subTotals.ceilingKobo
          const subBarColor =
            subOverAllocated || subAllocatedPct >= 100
              ? colors.destructive
              : subAccentHex

          if (q && allSubItems.length === 0 && !sub.name.toLowerCase().includes(q)) {
            return null
          }

          return (
            <View key={sub.id} style={styles.subListCard}>
              <View style={styles.subListHeader}>
                <Pressable
                  onPress={() => onToggleSubListCollapse(list.id, sub.id)}
                  style={styles.subListHeaderPress}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: !sub.collapsed }}
                >
                  {sub.collapsed ? (
                    <ChevronDown size={18} color={colors.secondaryText} />
                  ) : (
                    <ChevronUp size={18} color={colors.secondaryText} />
                  )}
                  <View
                    style={[
                      styles.subDot,
                      { backgroundColor: subAccentHex },
                    ]}
                  />
                  <Text style={styles.subListTitle} numberOfLines={1}>
                    {sub.name}
                  </Text>
                  <View style={styles.countChip}>
                    <Text style={styles.countChipText}>
                      {subTotals.totalCount}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.subRightActions}>
                  <MoneyText
                    kobo={subTotals.plannedKobo}
                    fontSize={12}
                    color={
                      subOverAllocated
                        ? colors.destructive
                        : colors.primaryText
                    }
                  />
                  <Pressable
                    onPress={() => onAddItem(sub.id)}
                    style={styles.subMiniBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Add item to ${sub.name}`}
                  >
                    <Plus size={15} color={colors.brandSecondaryText} />
                  </Pressable>
                  <Pressable
                    onPress={() => setSubListMenuTarget(sub)}
                    style={styles.subMiniBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Actions for ${sub.name} sub-list`}
                  >
                    <MoreHorizontal size={16} color={colors.secondaryText} />
                  </Pressable>
                </View>
              </View>

              {subTotals.ceilingKobo > 0 ? (
                <View style={styles.subCeilingBlock}>
                  <View style={styles.subCeilingMetaRow}>
                    <Text style={styles.subCeilingMetaText} numberOfLines={1}>
                      <Text style={styles.subAllocatedLabel}>
                        <MoneyText
                          kobo={subTotals.plannedKobo}
                          fontSize={10.5}
                          weight="600"
                          color={
                            subOverAllocated
                              ? colors.destructive
                              : colors.primaryText
                          }
                        />{' '}
                        allocated
                      </Text>{' '}
                      of{' '}
                      <MoneyText
                        kobo={subTotals.ceilingKobo}
                        fontSize={10}
                        weight="500"
                        color={colors.secondaryText}
                      />{' '}
                      ·{' '}
                      {subTotals.isOverBudget ? (
                        <Text style={{ color: colors.destructive }}>
                          Over by{' '}
                          <MoneyText
                            kobo={Math.abs(subTotals.remainingKobo)}
                            fontSize={10}
                            weight="500"
                            color={colors.destructive}
                            showSign={false}
                          />
                        </Text>
                      ) : (
                        <>
                          <MoneyText
                            kobo={subTotals.remainingKobo}
                            fontSize={10}
                            weight="400"
                            color={colors.secondaryText}
                          />{' '}
                          left
                        </>
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.subCeilingPctText,
                        subOverAllocated && { color: colors.destructive },
                      ]}
                    >
                      {subAllocatedPct}%
                    </Text>
                  </View>
                  <View style={styles.subProgressTrack}>
                    <View
                      style={[
                        styles.subProgressFill,
                        {
                          width: `${Math.min(subAllocatedPct, 100)}%`,
                          backgroundColor: subBarColor,
                        },
                      ]}
                    />
                  </View>
                </View>
              ) : null}

              {!sub.collapsed ? (
                <View style={styles.subBody}>
                  {uncheckedSubItems.length === 0 ? (
                    <Pressable
                      onPress={() => onAddItem(sub.id)}
                      style={styles.emptySubPrompt}
                      accessibilityRole="button"
                    >
                      <Text style={styles.emptySubText}>
                        + Add item to {sub.name}
                      </Text>
                    </Pressable>
                  ) : (
                    uncheckedSubItems.map((item, idx) =>
                      renderItemRow(item, sub.id, idx, uncheckedSubItems.length)
                    )
                  )}
                </View>
              ) : null}
            </View>
          )
        })}

        {/* Collapsible Completed Section */}
        {checkedItems.length > 0 ? (
          <View style={styles.completedCard}>
            <Pressable
              onPress={() => setCompletedOpen((prev) => !prev)}
              style={styles.completedHeader}
              accessibilityRole="button"
              accessibilityState={{ expanded: completedOpen }}
            >
              <Text style={styles.completedTitle}>
                Completed ({checkedItems.length})
              </Text>
              <View style={styles.completedHeaderRight}>
                <MoneyText
                  kobo={checkedItems.reduce(
                    (acc, item) => acc + getItemTotalKobo(item),
                    0
                  )}
                  fontSize={11.5}
                  color={colors.secondaryText}
                />
                {completedOpen ? (
                  <ChevronUp size={17} color={colors.secondaryText} />
                ) : (
                  <ChevronDown size={17} color={colors.secondaryText} />
                )}
              </View>
            </Pressable>

            {completedOpen ? (
              <View>
                {checkedItems.map((item, idx) =>
                  renderItemRow(item, null, idx, checkedItems.length)
                )}
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {/* Sticky Bottom Footer */}
      <View style={styles.stickyFooter}>
        <View style={styles.footerStatsRow}>
          <View style={styles.footerStatCol}>
            <Text style={styles.footerStatLabel}>ALLOCATED</Text>
            <MoneyText
              kobo={totals.plannedKobo}
              fontSize={14}
              color={
                totals.effectiveCeilingKobo > 0 &&
                totals.plannedKobo > totals.effectiveCeilingKobo
                  ? colors.destructive
                  : colors.primaryText
              }
            />
          </View>

          <View style={styles.footerStatCol}>
            <Text style={styles.footerStatLabel}>BUDGET</Text>
            {totals.effectiveCeilingKobo > 0 ? (
              <MoneyText kobo={totals.effectiveCeilingKobo} fontSize={12.5} />
            ) : (
              <Text style={styles.openCeilingText}>Open</Text>
            )}
          </View>

          <View style={[styles.footerStatCol, { alignItems: 'flex-end' }]}>
            <Text style={styles.footerStatLabel}>
              {totals.effectiveCeilingKobo > 0 ? 'SPENT' : 'CHECKED'}
            </Text>
            <MoneyText
              kobo={totals.spentKobo}
              fontSize={12}
              weight="500"
              color={colors.secondaryText}
            />
          </View>
        </View>

        {totals.effectiveCeilingKobo > 0 ? (() => {
          const allocatedPct = Math.round(
            (totals.plannedKobo / totals.effectiveCeilingKobo) * 100
          )
          const overAllocated = totals.plannedKobo > totals.effectiveCeilingKobo
          const allocatedBarColor =
            overAllocated || allocatedPct >= 100
              ? colors.destructive
              : allocatedPct >= 85
              ? colors.brandPrimary
              : colors.brandSecondary
          return (
            <>
              <View style={styles.progressRow}>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(allocatedPct, 100)}%`,
                        backgroundColor: allocatedBarColor,
                      },
                    ]}
                  />
                </View>
                <View style={styles.percentPill}>
                  <Text
                    style={[
                      styles.percentLabel,
                      overAllocated && { color: colors.destructive },
                    ]}
                  >
                    {allocatedPct}%
                  </Text>
                </View>
              </View>
              <Text style={styles.rolloverNote} numberOfLines={1}>
                {overAllocated ? (
                  <Text style={{ color: colors.destructive }}>
                    Over-allocated by{' '}
                    <MoneyText
                      kobo={totals.plannedKobo - totals.effectiveCeilingKobo}
                      fontSize={10}
                      weight="500"
                      color={colors.destructive}
                      showSign={false}
                    />
                  </Text>
                ) : (
                  <>
                    <MoneyText
                      kobo={totals.effectiveCeilingKobo - totals.plannedKobo}
                      fontSize={10}
                      weight="500"
                      color={colors.secondaryText}
                    />{' '}
                    unallocated
                  </>
                )}
                {' · '}
                {totals.isOverBudget ? (
                  <Text style={{ color: colors.destructive }}>
                    Over spent by{' '}
                    <MoneyText
                      kobo={Math.abs(totals.remainingKobo)}
                      fontSize={10}
                      weight="500"
                      color={colors.destructive}
                      showSign={false}
                    />
                  </Text>
                ) : (
                  <>
                    <MoneyText
                      kobo={totals.remainingKobo}
                      fontSize={10}
                      weight="400"
                      color={colors.secondaryText}
                    />{' '}
                    left to spend
                  </>
                )}
              </Text>
            </>
          )
        })() : null}

        {list.rolloverAmountKobo > 0 ? (
          <Text style={styles.rolloverNote}>
            Includes{' '}
            <MoneyText
              kobo={list.rolloverAmountKobo}
              fontSize={10.5}
              weight="500"
              color={colors.secondaryText}
            />{' '}
            rollover from previous cycle
          </Text>
        ) : null}

        <Pressable
          onPress={() => onAddItem(null)}
          style={({ pressed }) => [
            styles.primaryAddBtn,
            pressed && { backgroundColor: '#17472C' },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add item to list"
        >
          <Plus size={17} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.primaryAddText}>Add item</Text>
        </Pressable>
      </View>

      {/* Bottom Action Sheet */}
      <Modal
        visible={actionsVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setActionsVisible(false)}
      >
        <View style={styles.actionBackdrop}>
          <FocusBackdrop
            onPress={() => setActionsVisible(false)}
            accessibilityLabel="Close actions menu"
          />
          <Pressable
            style={[styles.actionSheet, { paddingBottom: sheetBottomPadding }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.dragHandle} />
            <Text style={styles.sheetTitle} numberOfLines={1}>
              {list.name}
            </Text>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onEditList(list)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <Pencil size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Edit list details</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                openSubListEditor()
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <FolderPlus size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Add sub-list section</Text>
            </Pressable>

            {hasAnyUnchecked ? (
              <Pressable
                onPress={() => {
                  setActionsVisible(false)
                  setReorderMode((prev) => !prev)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <ArrowUpDown size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>
                  {reorderMode ? 'Finish reordering items' : 'Reorder items'}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onDuplicateList(list.id)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <Copy size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Duplicate list</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onStartNewPeriod(list.id)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <RotateCcw size={18} color={colors.brandSecondaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { color: colors.brandSecondaryText },
                ]}
              >
                Start new cycle (archive & rollover)
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onOpenExport(list.id)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <FileDown size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Export this list (CSV)</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onPinToggle(list.id)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <Pin size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>
                {list.isPinned ? 'Unpin from top' : 'Pin to top'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onArchiveList(list.id)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <Archive size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Archive list</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onDeleteList(list.id)
              }}
              style={[styles.sheetRow, { borderBottomWidth: 0 }]}
              accessibilityRole="button"
            >
              <Trash2 size={18} color={colors.destructive} />
              <Text
                style={[
                  styles.sheetRowText,
                  {
                    fontFamily: fontFamilies.sansSemiBold,
                    color: colors.destructive,
                  },
                ]}
              >
                Delete list
              </Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>

      {/* Sub-List Actions Sheet */}
      <Modal
        visible={Boolean(subListMenuTarget)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSubListMenuTarget(null)}
      >
        <View style={styles.actionBackdrop}>
          <FocusBackdrop
            onPress={() => setSubListMenuTarget(null)}
            accessibilityLabel="Close sub-list menu"
          />
          {subListMenuTarget ? (
            <Pressable
              style={[styles.actionSheet, { paddingBottom: sheetBottomPadding }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.dragHandle} />
              <Text style={styles.sheetTitle} numberOfLines={1}>
                {subListMenuTarget.name}
              </Text>

              <Pressable
                onPress={() => {
                  const subId = subListMenuTarget.id
                  setSubListMenuTarget(null)
                  onAddItem(subId)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Plus size={18} color={colors.brandSecondaryText} />
                <Text
                  style={[
                    styles.sheetRowText,
                    { color: colors.brandSecondaryText },
                  ]}
                >
                  Add item to section
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const sub = subListMenuTarget
                  setSubListMenuTarget(null)
                  openSubListEditor(sub)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Pencil size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>Edit section & ceiling</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const subId = subListMenuTarget.id
                  setSubListMenuTarget(null)
                  onDeleteSubList(list.id, subId)
                }}
                style={[styles.sheetRow, { borderBottomWidth: 0 }]}
                accessibilityRole="button"
              >
                <Trash2 size={18} color={colors.destructive} />
                <Text style={[styles.sheetRowText, { color: colors.destructive }]}>
                  Delete sub-list
                </Text>
              </Pressable>
            </Pressable>
          ) : null}
        </View>
      </Modal>

      {/* Add / Edit Sub-List Modal */}
      <Modal
        visible={subListModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSubListModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.centerBackdrop}
        >
          <FocusBackdrop
            onPress={() => setSubListModalVisible(false)}
            accessibilityLabel="Close sub-list modal"
          />
          <Pressable
            style={styles.subModalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.subModalHeader}>
              <Text style={styles.sheetTitle}>
                {editingSubList ? 'Edit sub-list' : 'Add sub-list'}
              </Text>
              <Pressable
                onPress={() => setSubListModalVisible(false)}
                style={styles.closeCircle}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X size={16} color={colors.primaryText} />
              </Pressable>
            </View>

            <View style={styles.subField}>
              <Text style={styles.subFieldLabel}>SUB-LIST NAME</Text>
              <TextInput
                value={subListName}
                onChangeText={(t) => {
                  setSubListName(t)
                  if (subListError) setSubListError(null)
                }}
                placeholder="e.g. Fresh Produce, Toiletries"
                placeholderTextColor={colors.secondaryText}
                style={[styles.subInput, subListError && styles.inputError]}
                accessibilityLabel="Sub-list name"
              />
            </View>

            <View style={styles.subField}>
              <Text style={styles.subFieldLabel}>BUDGET CEILING (₦) · OPTIONAL</Text>
              <TextInput
                value={subListCeiling}
                onChangeText={(t) => {
                  setSubListCeiling(t)
                  if (subListError) setSubListError(null)
                }}
                placeholder="e.g. 25000"
                placeholderTextColor={colors.secondaryText}
                keyboardType="decimal-pad"
                style={styles.subInput}
                accessibilityLabel="Sub-list budget ceiling"
              />
              {subListError ? (
                <Text style={styles.errorText}>{subListError}</Text>
              ) : null}
            </View>

            <View style={styles.subField}>
              <Text style={styles.subFieldLabel}>SECTION COLOUR</Text>
              <View style={styles.swatchRow}>
                {ACCENT_OPTIONS.map((opt) => {
                  const selected = subListColor === opt.token
                  return (
                    <Pressable
                      key={opt.token}
                      onPress={() => setSubListColor(opt.token)}
                      style={[
                        styles.swatchBtn,
                        {
                          backgroundColor: categoryColours[opt.token],
                          borderWidth: selected ? 3 : 0,
                          borderColor: '#142019',
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`${opt.label} colour`}
                    >
                      {selected ? (
                        <Check size={16} color="#FFFFFF" strokeWidth={2.8} />
                      ) : null}
                    </Pressable>
                  )
                })}
              </View>
            </View>

            <Pressable
              onPress={handleSaveSubList}
              style={({ pressed }) => [
                styles.primaryAddBtn,
                pressed && { backgroundColor: '#17472C' },
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryAddText}>
                {editingSubList ? 'Save changes' : 'Create sub-list'}
              </Text>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  safeArea: {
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
    top: 240,
    left: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(31, 93, 58, 0.05)',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBF8F1',
    borderBottomWidth: 1,
    borderBottomColor: '#EAE6DC',
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4,
  },
  topIconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  titleWithDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  topTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15.5,
    lineHeight: 21,
    color: colors.primaryText,
    flex: 1,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.secondaryText,
  },
  dueSoonDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brandPrimary,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },
  searchBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 12,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.primaryText,
    paddingVertical: 8,
  },
  clearSearchBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  sectionLabel: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.primaryText,
  },
  toolbarBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolPill: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolPillActive: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  toolPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.brandSecondaryText,
  },
  emptyListBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    padding: 20,
    gap: 6,
  },
  emptyTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.primaryText,
  },
  emptyCaption: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    lineHeight: 18,
    color: colors.secondaryText,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    overflow: 'hidden',
  },
  itemRow: {
    minHeight: 54,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECE1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkboxHitTarget: {
    width: 38,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSquare: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#C6BEAF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSquareChecked: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  itemBodyPressable: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  itemName: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.primaryText,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: colors.secondaryText,
  },
  itemMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  itemMetaText: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.secondaryText,
  },
  itemRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceTapArea: {
    paddingVertical: 6,
    paddingLeft: 4,
  },
  reorderBtns: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconActionBtn: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subListCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    overflow: 'hidden',
  },
  subListHeader: {
    minHeight: 48,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subListHeaderPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 38,
  },
  subDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  subListTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 13,
    color: colors.primaryText,
    flexShrink: 1,
  },
  countChip: {
    backgroundColor: '#F5F0E4',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  countChipText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.primaryText,
  },
  subRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  subMiniBtn: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subCeilingBlock: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    gap: 5,
  },
  subCeilingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subCeilingMetaText: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: colors.secondaryText,
    flexShrink: 1,
  },
  subAllocatedLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    color: colors.primaryText,
  },
  subCeilingPctText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.secondaryText,
  },
  subProgressTrack: {
    height: 5,
    backgroundColor: '#EBE5D8',
    borderRadius: 999,
    overflow: 'hidden',
  },
  subProgressFill: {
    height: '100%',
    borderRadius: 999,
  },
  subBody: {
    paddingLeft: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0ECE1',
  },
  emptySubPrompt: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  emptySubText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.brandSecondaryText,
  },
  completedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    overflow: 'hidden',
  },
  completedHeader: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  completedTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.secondaryText,
  },
  completedHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stickyFooter: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAE6DC',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 10,
  },
  footerStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  footerStatCol: {
    gap: 2,
  },
  footerStatLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.secondaryText,
  },
  openCeilingText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.secondaryText,
  },
  remainingOverText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: colors.destructive,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    borderRadius: 999,
    backgroundColor: '#EBE5D8',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  percentPill: {
    backgroundColor: '#F5F0E4',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  percentLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.primaryText,
  },
  rolloverNote: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.secondaryText,
  },
  primaryAddBtn: {
    backgroundColor: colors.brandSecondary,
    borderRadius: 12,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryAddText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  actionBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  actionSheet: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DC',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E6E4DA',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15.5,
    lineHeight: 21,
    color: colors.primaryText,
    marginBottom: 8,
  },
  sheetRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECE1',
  },
  sheetRowText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12.5,
    color: colors.primaryText,
  },
  centerBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  subModalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    padding: 20,
    gap: 12,
  },
  subModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subField: {
    gap: 6,
  },
  subFieldLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors.secondaryText,
  },
  subInput: {
    minHeight: 46,
    backgroundColor: '#FAF7EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.primaryText,
  },
  inputError: {
    borderColor: colors.destructive,
  },
  errorText: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    color: colors.destructive,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 2,
  },
  swatchBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default ListDetailView
