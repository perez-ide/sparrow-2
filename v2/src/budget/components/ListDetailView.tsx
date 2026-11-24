import React, { useMemo, useState } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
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
import { useTheme } from '../../theme/tokens'
import MoneyText from '../MoneyText'
import {
  ACCENT_OPTIONS,
  AccentToken,
  BudgetItem,
  BudgetList,
  formatShortDate,
  getItemTotalKobo,
  getListTotals,
  getPeriodLabel,
  isDueSoon,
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
  onAddSubList: (listId: string, name: string, accentColor: AccentToken) => void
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
  onToggleSubListCollapse,
  onDeleteSubList,
}: ListDetailViewProps) {
  const { colors, categoryColors, fontFamilies, radii } = useTheme()

  const [search, setSearch] = useState('')
  const [reorderMode, setReorderMode] = useState(false)
  const [completedOpen, setCompletedOpen] = useState(false)
  const [actionsVisible, setActionsVisible] = useState(false)
  const [subListModalVisible, setSubListModalVisible] = useState(false)
  const [subListName, setSubListName] = useState('')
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
      : totals.percent >= 80
      ? colors.brandPrimary
      : colors.brandSecondary

  const handleCreateSubList = () => {
    const trimmed = subListName.trim()
    if (!trimmed) {
      setSubListError('Enter a sub-list name.')
      return
    }
    onAddSubList(list.id, trimmed, subListColor)
    setSubListName('')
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
      <View
        key={item.id}
        style={[
          styles.itemRow,
          {
            backgroundColor: colors.cardBackground,
            borderBottomColor: colors.separator,
          },
        ]}
      >
        {/* 24x24 Checkbox inside 44x44 touch target */}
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
              {
                borderColor: item.checked
                  ? colors.brandSecondary
                  : colors.borderStrong,
                backgroundColor: item.checked
                  ? colors.brandSecondary
                  : 'transparent',
                borderRadius: radii.radius8,
              },
            ]}
          >
            {item.checked ? (
              <Check size={15} color="#FFFFFF" strokeWidth={2.6} />
            ) : null}
          </View>
        </Pressable>

        {/* Item Name & Price Summary (tap to edit) */}
        <Pressable
          onPress={() => onEditItem(item)}
          style={styles.itemBodyPressable}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.name}`}
        >
          <Text
            style={[
              styles.itemName,
              {
                fontFamily: fontFamilies.sans,
                color: item.checked ? colors.secondaryText : colors.primaryText,
                textDecorationLine: item.checked ? 'line-through' : 'none',
              },
            ]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
          {item.quantity > 1 || subTag ? (
            <View style={styles.itemMetaRow}>
              {item.quantity > 1 ? (
                <Text
                  style={[
                    styles.itemMetaText,
                    { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                  ]}
                >
                  {item.quantity} {'\u00D7'}{' '}
                  <MoneyText
                    kobo={item.unitPriceKobo}
                    fontSize={12}
                    weight="400"
                    color={colors.secondaryText}
                  />
                </Text>
              ) : null}
              {subTag ? (
                <Text
                  style={[
                    styles.itemMetaText,
                    { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                  ]}
                >
                  {subTag}
                </Text>
              ) : null}
            </View>
          ) : null}
        </Pressable>

        {/* Line Total + Reorder / Delete Controls */}
        <View style={styles.itemRightGroup}>
          <Pressable
            onPress={() => onEditItem(item)}
            accessibilityRole="button"
            style={styles.priceTapArea}
          >
            <MoneyText
              kobo={lineKobo}
              fontSize={15}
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
                <ArrowUp size={16} color={colors.primaryText} />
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
                <ArrowDown size={16} color={colors.primaryText} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => onDeleteItem(list.id, item.id)}
              style={styles.iconActionBtn}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.name}`}
            >
              <Trash2 size={16} color={colors.secondaryText} />
            </Pressable>
          )}
        </View>
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Top Bar */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.separator,
          },
        ]}
      >
        <Pressable
          onPress={onBack}
          style={styles.topIconBtn}
          accessibilityRole="button"
          accessibilityLabel="Back to all budgets"
        >
          <ArrowLeft size={22} color={colors.primaryText} />
        </Pressable>

        <View style={styles.titleCol}>
          <View style={styles.titleWithDot}>
            <View
              style={[
                styles.accentSquare,
                { backgroundColor: categoryColors[list.accentColor] },
              ]}
            />
            <Text
              style={[
                styles.topTitle,
                { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
              ]}
              numberOfLines={1}
            >
              {list.name}
            </Text>
          </View>
          <View style={styles.subtitleRow}>
            <Text
              style={[
                styles.topSubtitle,
                { fontFamily: fontFamilies.sans, color: colors.secondaryText },
              ]}
              numberOfLines={1}
            >
              {getPeriodLabel(list.period)}
              {list.dueDate ? ` · Due ${formatShortDate(list.dueDate)}` : ''}
            </Text>
            {dueSoon ? (
              <View
                style={[styles.dueSoonDot, { backgroundColor: colors.brandPrimary }]}
              />
            ) : null}
          </View>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => onOpenSplit(list.id)}
            style={styles.topIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Open split calculator"
          >
            <Users size={20} color={colors.primaryText} />
          </Pressable>
          <Pressable
            onPress={() => setActionsVisible(true)}
            style={styles.topIconBtn}
            accessibilityRole="button"
            accessibilityLabel="List actions"
          >
            <MoreHorizontal size={22} color={colors.primaryText} />
          </Pressable>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search Within List */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.separator,
              borderRadius: radii.radius8,
            },
          ]}
        >
          <Search size={18} color={colors.secondaryText} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search items in this list..."
            placeholderTextColor={colors.secondaryText}
            style={[
              styles.searchInput,
              { fontFamily: fontFamilies.sans, color: colors.primaryText },
            ]}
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

        {/* Action Strip: Reorder & Add Sub-list */}
        <View style={styles.toolbarStrip}>
          <Text
            style={[
              styles.sectionLabel,
              { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
            ]}
          >
            Planned items
          </Text>

          <View style={styles.toolbarBtns}>
            <Pressable
              onPress={() => {
                setSubListColor(list.accentColor)
                setSubListModalVisible(true)
              }}
              style={[
                styles.toolPill,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.separator,
                },
              ]}
              accessibilityRole="button"
            >
              <FolderPlus size={14} color={colors.brandSecondaryText} />
              <Text
                style={[
                  styles.toolPillText,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.brandSecondaryText },
                ]}
              >
                Sub-list
              </Text>
            </Pressable>

            {hasAnyUnchecked ? (
              <Pressable
                onPress={() => setReorderMode((prev) => !prev)}
                style={[
                  styles.toolPill,
                  {
                    backgroundColor: reorderMode
                      ? colors.brandSecondary
                      : colors.cardBackground,
                    borderColor: reorderMode
                      ? colors.brandSecondary
                      : colors.separator,
                  },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: reorderMode }}
              >
                <ArrowUpDown
                  size={14}
                  color={reorderMode ? colors.onBrandSecondary : colors.primaryText}
                />
                <Text
                  style={[
                    styles.toolPillText,
                    {
                      fontFamily: fontFamilies.sansSemiBold,
                      color: reorderMode
                        ? colors.onBrandSecondary
                        : colors.primaryText,
                    },
                  ]}
                >
                  {reorderMode ? 'Done' : 'Reorder'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Unchecked Top-Level Items Card */}
        {list.items.length === 0 && list.subLists.length === 0 ? (
          <View
            style={[
              styles.emptyListBox,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <Text
              style={[
                styles.emptyTitle,
                { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
              ]}
            >
              No items in this list yet
            </Text>
            <Text
              style={[
                styles.emptyCaption,
                { fontFamily: fontFamilies.sans, color: colors.secondaryText },
              ]}
            >
              Tap "+ Add item" below to plan costs, or add a sub-list to group
              items into sections.
            </Text>
          </View>
        ) : null}

        {uncheckedTopLevel.length > 0 ? (
          <View
            style={[
              styles.groupCard,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderRadius: radii.radius12,
              },
            ]}
          >
            {uncheckedTopLevel.map((item, idx) =>
              renderItemRow(item, null, idx, uncheckedTopLevel.length)
            )}
          </View>
        ) : null}

        {/* Sub-Lists (2-level nesting per DESIGN.md §6.2) */}
        {list.subLists.map((sub) => {
          const allSubItems = filteredItems.filter((i) => i.subListId === sub.id)
          const uncheckedSubItems = allSubItems.filter((i) => !i.checked)
          const subTotalKobo = list.items
            .filter((i) => i.subListId === sub.id)
            .reduce((sum, i) => sum + getItemTotalKobo(i), 0)
          const subCount = list.items.filter((i) => i.subListId === sub.id).length

          if (q && allSubItems.length === 0 && !sub.name.toLowerCase().includes(q)) {
            return null
          }

          return (
            <View
              key={sub.id}
              style={[
                styles.subListCard,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.separator,
                  borderRadius: radii.radius12,
                },
              ]}
            >
              <View style={styles.subListHeader}>
                <Pressable
                  onPress={() => onToggleSubListCollapse(list.id, sub.id)}
                  style={styles.subListHeaderPress}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: !sub.collapsed }}
                >
                  {sub.collapsed ? (
                    <ChevronDown size={20} color={colors.secondaryText} />
                  ) : (
                    <ChevronUp size={20} color={colors.secondaryText} />
                  )}
                  <View
                    style={[
                      styles.subDot,
                      { backgroundColor: categoryColors[sub.accentColor] },
                    ]}
                  />
                  <Text
                    style={[
                      styles.subListTitle,
                      { fontFamily: fontFamilies.sansSemiBold, color: colors.primaryText },
                    ]}
                    numberOfLines={1}
                  >
                    {sub.name}
                  </Text>
                  <View
                    style={[
                      styles.countChip,
                      { backgroundColor: 'rgba(75, 94, 107, 0.12)' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.countChipText,
                        { fontFamily: fontFamilies.sansSemiBold, color: colors.primaryText },
                      ]}
                    >
                      {subCount}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.subRightActions}>
                  <MoneyText kobo={subTotalKobo} fontSize={14} />
                  <Pressable
                    onPress={() => onAddItem(sub.id)}
                    style={styles.subMiniBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Add item to ${sub.name}`}
                  >
                    <Plus size={16} color={colors.brandSecondaryText} />
                  </Pressable>
                  <Pressable
                    onPress={() => onDeleteSubList(list.id, sub.id)}
                    style={styles.subMiniBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${sub.name} sub-list`}
                  >
                    <Trash2 size={15} color={colors.secondaryText} />
                  </Pressable>
                </View>
              </View>

              {!sub.collapsed ? (
                <View style={styles.subBody}>
                  {uncheckedSubItems.length === 0 ? (
                    <Pressable
                      onPress={() => onAddItem(sub.id)}
                      style={styles.emptySubPrompt}
                      accessibilityRole="button"
                    >
                      <Text
                        style={[
                          styles.emptySubText,
                          { fontFamily: fontFamilies.sansMedium, color: colors.brandSecondaryText },
                        ]}
                      >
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
          <View
            style={[
              styles.completedCard,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <Pressable
              onPress={() => setCompletedOpen((prev) => !prev)}
              style={styles.completedHeader}
              accessibilityRole="button"
              accessibilityState={{ expanded: completedOpen }}
            >
              <Text
                style={[
                  styles.completedTitle,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.secondaryText },
                ]}
              >
                Completed ({checkedItems.length})
              </Text>
              <View style={styles.completedHeaderRight}>
                <MoneyText
                  kobo={checkedItems.reduce(
                    (acc, item) => acc + getItemTotalKobo(item),
                    0
                  )}
                  fontSize={14}
                  color={colors.secondaryText}
                />
                {completedOpen ? (
                  <ChevronUp size={18} color={colors.secondaryText} />
                ) : (
                  <ChevronDown size={18} color={colors.secondaryText} />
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

      {/* Sticky Footer: Spent / Budget / Remaining + Primary Add CTA */}
      <View
        style={[
          styles.stickyFooter,
          {
            backgroundColor: colors.cardBackground,
            borderTopColor: colors.separator,
          },
        ]}
      >
        <View style={styles.footerStatsRow}>
          <View style={styles.footerStatCol}>
            <Text
              style={[
                styles.footerStatLabel,
                { fontFamily: fontFamilies.sans, color: colors.secondaryText },
              ]}
            >
              Spent
            </Text>
            <MoneyText kobo={totals.spentKobo} fontSize={16} />
          </View>

          <View style={styles.footerStatCol}>
            <Text
              style={[
                styles.footerStatLabel,
                { fontFamily: fontFamilies.sans, color: colors.secondaryText },
              ]}
            >
              Budget
            </Text>
            {totals.effectiveCeilingKobo > 0 ? (
              <MoneyText kobo={totals.effectiveCeilingKobo} fontSize={16} />
            ) : (
              <Text
                style={[
                  styles.openCeilingText,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.secondaryText },
                ]}
              >
                Open
              </Text>
            )}
          </View>

          <View style={[styles.footerStatCol, { alignItems: 'flex-end' }]}>
            <Text
              style={[
                styles.footerStatLabel,
                { fontFamily: fontFamilies.sans, color: colors.secondaryText },
              ]}
            >
              {totals.effectiveCeilingKobo > 0 ? 'Remaining' : 'Planned total'}
            </Text>
            {totals.effectiveCeilingKobo > 0 ? (
              totals.isOverBudget ? (
                <Text
                  style={[
                    styles.remainingOverText,
                    { fontFamily: fontFamilies.sansSemiBold, color: colors.destructive },
                  ]}
                >
                  Over by{' '}
                  <MoneyText
                    kobo={Math.abs(totals.remainingKobo)}
                    fontSize={15}
                    color={colors.destructive}
                    showSign={false}
                  />
                </Text>
              ) : (
                <MoneyText
                  kobo={totals.remainingKobo}
                  fontSize={16}
                  color={colors.positive}
                />
              )
            ) : (
              <MoneyText kobo={totals.plannedKobo} fontSize={16} />
            )}
          </View>
        </View>

        {totals.effectiveCeilingKobo > 0 ? (
          <View style={styles.progressRow}>
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: colors.separator },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(totals.percent, 100)}%`,
                    backgroundColor: progressColor,
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.percentLabel,
                {
                  fontFamily: fontFamilies.sansSemiBold,
                  color: totals.isOverBudget
                    ? colors.destructive
                    : colors.primaryText,
                },
              ]}
            >
              {totals.percent}%
            </Text>
          </View>
        ) : null}

        {list.rolloverAmountKobo > 0 ? (
          <Text
            style={[
              styles.rolloverNote,
              { fontFamily: fontFamilies.sans, color: colors.secondaryText },
            ]}
          >
            Includes{' '}
            <MoneyText
              kobo={list.rolloverAmountKobo}
              fontSize={12}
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
            {
              backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
              borderRadius: radii.radius12,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add item to list"
        >
          <Plus size={18} color={colors.onBrandPrimary} strokeWidth={2.5} />
          <Text
            style={[
              styles.primaryAddText,
              { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
            ]}
          >
            Add item
          </Text>
        </Pressable>
      </View>

      {/* Bottom Action Sheet (More Options) */}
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
            style={[
              styles.actionSheet,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderTopLeftRadius: radii.radius16,
                borderTopRightRadius: radii.radius16,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View
              style={[styles.dragHandle, { backgroundColor: colors.separator }]}
            />
            <Text
              style={[
                styles.sheetTitle,
                { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
              ]}
              numberOfLines={1}
            >
              {list.name}
            </Text>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onEditList(list)
              }}
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <Pencil size={18} color={colors.primaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                ]}
              >
                Edit list details
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                setSubListColor(list.accentColor)
                setSubListModalVisible(true)
              }}
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <FolderPlus size={18} color={colors.primaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                ]}
              >
                Add sub-list section
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onDuplicateList(list.id)
              }}
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <Copy size={18} color={colors.primaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                ]}
              >
                Duplicate list
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onStartNewPeriod(list.id)
              }}
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <RotateCcw size={18} color={colors.brandSecondaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  {
                    fontFamily: fontFamilies.sansMedium,
                    color: colors.brandSecondaryText,
                  },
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
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <FileDown size={18} color={colors.primaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                ]}
              >
                Export this list (CSV)
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onPinToggle(list.id)
              }}
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <Pin size={18} color={colors.primaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                ]}
              >
                {list.isPinned ? 'Unpin from top' : 'Pin to top'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActionsVisible(false)
                onArchiveList(list.id)
              }}
              style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
              accessibilityRole="button"
            >
              <Archive size={18} color={colors.primaryText} />
              <Text
                style={[
                  styles.sheetRowText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                ]}
              >
                Archive list
              </Text>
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
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.destructive },
                ]}
              >
                Delete list
              </Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>

      {/* Add Sub-List Modal */}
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
            style={[
              styles.subModalCard,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderRadius: radii.radius16,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.subModalHeader}>
              <Text
                style={[
                  styles.sheetTitle,
                  { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                ]}
              >
                Add sub-list
              </Text>
              <Pressable
                onPress={() => setSubListModalVisible(false)}
                style={[styles.closeCircle, { backgroundColor: colors.background }]}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <X size={18} color={colors.primaryText} />
              </Pressable>
            </View>

            <View style={styles.subField}>
              <Text
                style={[
                  styles.subFieldLabel,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                Sub-list name
              </Text>
              <TextInput
                value={subListName}
                onChangeText={(t) => {
                  setSubListName(t)
                  if (subListError) setSubListError(null)
                }}
                placeholder="e.g. Fresh Produce, Toiletries"
                placeholderTextColor={colors.secondaryText}
                style={[
                  styles.subInput,
                  {
                    fontFamily: fontFamilies.sans,
                    color: colors.primaryText,
                    backgroundColor: colors.background,
                    borderColor: subListError
                      ? colors.destructive
                      : colors.borderStrong,
                  },
                ]}
                accessibilityLabel="Sub-list name"
              />
              {subListError ? (
                <Text
                  style={[
                    styles.errorText,
                    { fontFamily: fontFamilies.sans, color: colors.destructive },
                  ]}
                >
                  {subListError}
                </Text>
              ) : null}
            </View>

            <View style={styles.subField}>
              <Text
                style={[
                  styles.subFieldLabel,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                Section colour
              </Text>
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
                          backgroundColor: categoryColors[opt.token],
                          borderWidth: selected ? 3 : 0,
                          borderColor: colors.primaryText,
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
              onPress={handleCreateSubList}
              style={({ pressed }) => [
                styles.primaryAddBtn,
                {
                  backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                  borderRadius: radii.radius12,
                },
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.primaryAddText,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
                ]}
              >
                Create sub-list
              </Text>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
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
  accentSquare: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  topTitle: {
    fontSize: 19,
    lineHeight: 24,
    flex: 1,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topSubtitle: {
    fontSize: 12.5,
    lineHeight: 16,
  },
  dueSoonDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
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
    gap: 14,
  },
  searchBox: {
    minHeight: 46,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  clearSearchBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionLabel: {
    fontSize: 18,
    lineHeight: 24,
  },
  toolbarBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolPill: {
    minHeight: 36,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolPillText: {
    fontSize: 12.5,
  },
  emptyListBox: {
    borderWidth: 1,
    padding: 20,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 17,
    lineHeight: 22,
  },
  emptyCaption: {
    fontSize: 14,
    lineHeight: 20,
  },
  groupCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  itemRow: {
    minHeight: 56,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkboxHitTarget: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSquare: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBodyPressable: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  itemName: {
    fontSize: 15,
    lineHeight: 20,
  },
  itemMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  itemMetaText: {
    fontSize: 12,
    lineHeight: 16,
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
    borderWidth: 1,
    overflow: 'hidden',
  },
  subListHeader: {
    minHeight: 50,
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
    minHeight: 40,
  },
  subDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subListTitle: {
    fontSize: 15,
    flexShrink: 1,
  },
  countChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  countChipText: {
    fontSize: 12,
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
  subBody: {
    paddingLeft: 14,
  },
  emptySubPrompt: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  emptySubText: {
    fontSize: 13.5,
  },
  completedCard: {
    borderWidth: 1,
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
    fontSize: 14,
  },
  completedHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stickyFooter: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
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
    fontSize: 12,
    lineHeight: 16,
  },
  openCeilingText: {
    fontSize: 15,
    lineHeight: 20,
  },
  remainingOverText: {
    fontSize: 15,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  percentLabel: {
    fontSize: 13,
    minWidth: 36,
    textAlign: 'right',
  },
  rolloverNote: {
    fontSize: 12,
    lineHeight: 16,
  },
  primaryAddBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryAddText: {
    fontSize: 15,
  },
  actionBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  actionSheet: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 19,
    lineHeight: 24,
    marginBottom: 8,
  },
  sheetRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  sheetRowText: {
    fontSize: 15,
  },
  centerBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  subModalCard: {
    width: '100%',
    maxWidth: 398,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  subModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subField: {
    gap: 6,
  },
  subFieldLabel: {
    fontSize: 13,
  },
  subInput: {
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  errorText: {
    fontSize: 12,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 4,
  },
  swatchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default ListDetailView
