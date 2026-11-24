import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Image,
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
import { StatusBar } from 'expo-status-bar'
import {
  Archive,
  Calendar as CalendarIcon,
  Copy,
  FileDown,
  History,
  Layers,
  MoreHorizontal,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react-native'
import FocusBackdrop from '../components/FocusBackdrop'
import { SparrowWordmark } from '../components/SparrowWordmark'
import { MASCOT } from '../constants/mascot'
import { useTheme } from '../theme/tokens'
import MoneyText from '../budget/MoneyText'
import {
  EMPTY_BUDGET_STATE,
  loadBudgetState,
  saveBudgetState,
} from '../budget/storage'
import {
  AccentToken,
  ArchivedSnapshot,
  BudgetItem,
  BudgetList,
  BudgetPeriod,
  BudgetState,
  PERIOD_OPTIONS,
  advanceDateByPeriod,
  createId,
  createSampleBudgetLists,
  formatShortDate,
  getListTotals,
  getPeriodLabel,
  isDueSoon,
} from '../budget/types'
import CalendarView from '../budget/components/CalendarView'
import ExportSheet from '../budget/components/ExportSheet'
import HistoryView from '../budget/components/HistoryView'
import ItemEditorModal from '../budget/components/ItemEditorModal'
import ListDetailView from '../budget/components/ListDetailView'
import ListEditorModal from '../budget/components/ListEditorModal'
import SplitCalculatorSheet from '../budget/components/SplitCalculatorSheet'

type MainTab = 'lists' | 'calendar' | 'history'
type PeriodFilter = 'all' | BudgetPeriod

interface SnackbarState {
  message: string
  undoLabel?: string
  onUndo?: () => void
}

export default function StandaloneBudgetScreen() {
  const { mode, colors, categoryColors, fontFamilies, radii } = useTheme()

  const [budgetState, setBudgetState] = useState<BudgetState>(EMPTY_BUDGET_STATE)
  const [hasLoaded, setHasLoaded] = useState(false)

  const [activeTab, setActiveTab] = useState<MainTab>('lists')
  const [selectedListId, setSelectedListId] = useState<string | null>(null)
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all')

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Modal & sheet visibility state
  const [listEditorVisible, setListEditorVisible] = useState(false)
  const [editingList, setEditingList] = useState<BudgetList | null>(null)

  const [itemEditorVisible, setItemEditorVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null)
  const [itemSubListDefault, setItemSubListDefault] = useState<string | null>(null)

  const [splitListId, setSplitListId] = useState<string | null>(null)
  const [exportVisible, setExportVisible] = useState(false)
  const [exportDefaultIds, setExportDefaultIds] = useState<string[] | undefined>(
    undefined
  )

  const [cardMenuTarget, setCardMenuTarget] = useState<BudgetList | null>(null)

  // Undo / notification snackbar
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null)
  const snackbarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'Sparrow Budget'
    }
  }, [])

  // Load persisted data once before enabling auto-save
  useEffect(() => {
    let active = true
    loadBudgetState().then((loaded) => {
      if (!active) return
      setBudgetState(loaded)
      setHasLoaded(true)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!hasLoaded) return
    saveBudgetState(budgetState)
  }, [budgetState, hasLoaded])

  // Debounce search by 200ms per DESIGN.md §6.2
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase())
    }, 200)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    return () => {
      if (snackbarTimerRef.current) clearTimeout(snackbarTimerRef.current)
    }
  }, [])

  const showSnackbar = (next: SnackbarState) => {
    if (snackbarTimerRef.current) {
      clearTimeout(snackbarTimerRef.current)
    }
    setSnackbar(next)
    snackbarTimerRef.current = setTimeout(() => {
      setSnackbar(null)
    }, 5000)
  }

  const activeLists = useMemo(
    () => budgetState.lists.filter((l) => !l.isArchived),
    [budgetState.lists]
  )

  const archivedLists = useMemo(
    () => budgetState.lists.filter((l) => l.isArchived),
    [budgetState.lists]
  )

  const selectedList = useMemo(
    () =>
      selectedListId
        ? budgetState.lists.find((l) => l.id === selectedListId) || null
        : null,
    [budgetState.lists, selectedListId]
  )

  const splitList = useMemo(
    () =>
      splitListId
        ? budgetState.lists.find((l) => l.id === splitListId) || null
        : null,
    [budgetState.lists, splitListId]
  )

  // Periods that have at least one active list due within 3 days
  const dueSoonPeriods = useMemo(() => {
    const set = new Set<BudgetPeriod>()
    for (const l of activeLists) {
      if (isDueSoon(l.dueDate)) {
        set.add(l.period)
      }
    }
    return set
  }, [activeLists])

  const filteredLists = useMemo(() => {
    let result = activeLists
    if (periodFilter !== 'all') {
      result = result.filter((l) => l.period === periodFilter)
    }
    if (debouncedSearch) {
      result = result.filter(
        (l) =>
          l.name.toLowerCase().includes(debouncedSearch) ||
          l.subLists.some((s) => s.name.toLowerCase().includes(debouncedSearch)) ||
          l.items.some((i) => i.name.toLowerCase().includes(debouncedSearch))
      )
    }
    return [...result].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return b.updatedAt.localeCompare(a.updatedAt)
    })
  }, [activeLists, periodFilter, debouncedSearch])

  const aggregateStats = useMemo(() => {
    let totalBudgetedKobo = 0
    let totalSpentKobo = 0
    let totalPlannedKobo = 0
    let checkedItems = 0
    let totalItems = 0

    for (const list of activeLists) {
      const t = getListTotals(list)
      totalBudgetedKobo += t.effectiveCeilingKobo
      totalSpentKobo += t.spentKobo
      totalPlannedKobo += t.plannedKobo
      checkedItems += t.checkedCount
      totalItems += t.totalCount
    }

    const remainingKobo = totalBudgetedKobo - totalSpentKobo
    const percent =
      totalBudgetedKobo > 0
        ? Math.round((totalSpentKobo / totalBudgetedKobo) * 100)
        : 0
    const isOverBudget =
      totalBudgetedKobo > 0 && totalSpentKobo > totalBudgetedKobo

    return {
      totalBudgetedKobo,
      totalSpentKobo,
      totalPlannedKobo,
      remainingKobo,
      percent,
      isOverBudget,
      checkedItems,
      totalItems,
    }
  }, [activeLists])

  // CRUD Handlers
  const handleSaveList = (payload: {
    name: string
    accentColor: AccentToken
    budgetCeilingKobo: number
    rolloverAmountKobo: number
    period: BudgetPeriod
    dueDate: string | null
  }) => {
    const nowIso = new Date().toISOString()

    if (editingList) {
      setBudgetState((prev) => ({
        ...prev,
        lists: prev.lists.map((l) =>
          l.id === editingList.id
            ? {
                ...l,
                name: payload.name,
                accentColor: payload.accentColor,
                budgetCeilingKobo: payload.budgetCeilingKobo,
                rolloverAmountKobo: payload.rolloverAmountKobo,
                period: payload.period,
                dueDate: payload.dueDate,
                updatedAt: nowIso,
              }
            : l
        ),
      }))
      showSnackbar({ message: `Updated "${payload.name}"` })
    } else {
      const created: BudgetList = {
        id: createId('list'),
        name: payload.name,
        accentColor: payload.accentColor,
        budgetCeilingKobo: payload.budgetCeilingKobo,
        rolloverAmountKobo: payload.rolloverAmountKobo,
        period: payload.period,
        dueDate: payload.dueDate,
        isPinned: false,
        isArchived: false,
        archivedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
        subLists: [],
        items: [],
      }
      setBudgetState((prev) => ({
        ...prev,
        lists: [created, ...prev.lists],
      }))
      setSelectedListId(created.id)
      showSnackbar({ message: `Created "${created.name}"` })
    }

    setEditingList(null)
    setListEditorVisible(false)
  }

  const handleToggleItem = (listId: string, itemId: string) => {
    const nowIso = new Date().toISOString()
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => {
        if (l.id !== listId) return l
        return {
          ...l,
          updatedAt: nowIso,
          items: l.items.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  checked: !item.checked,
                  checkedAt: !item.checked ? nowIso : null,
                }
              : item
          ),
        }
      }),
    }))
  }

  const handleSaveItem = (payload: {
    name: string
    quantity: number
    unitPriceKobo: number
    subListId: string | null
  }) => {
    if (!selectedListId) return
    const nowIso = new Date().toISOString()

    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => {
        if (l.id !== selectedListId) return l
        if (editingItem) {
          return {
            ...l,
            updatedAt: nowIso,
            items: l.items.map((item) =>
              item.id === editingItem.id
                ? {
                    ...item,
                    name: payload.name,
                    quantity: payload.quantity,
                    unitPriceKobo: payload.unitPriceKobo,
                    subListId: payload.subListId,
                  }
                : item
            ),
          }
        }
        const created: BudgetItem = {
          id: createId('item'),
          name: payload.name,
          quantity: payload.quantity,
          unitPriceKobo: payload.unitPriceKobo,
          checked: false,
          subListId: payload.subListId,
          createdAt: nowIso,
          checkedAt: null,
        }
        return {
          ...l,
          updatedAt: nowIso,
          items: [created, ...l.items],
        }
      }),
    }))

    setEditingItem(null)
    setItemSubListDefault(null)
    setItemEditorVisible(false)
  }

  const handleDeleteItem = (listId: string, itemId: string) => {
    const targetList = budgetState.lists.find((l) => l.id === listId)
    if (!targetList) return
    const itemIndex = targetList.items.findIndex((i) => i.id === itemId)
    if (itemIndex === -1) return
    const removedItem = targetList.items[itemIndex]

    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: new Date().toISOString(),
              items: l.items.filter((i) => i.id !== itemId),
            }
          : l
      ),
    }))

    showSnackbar({
      message: `Deleted "${removedItem.name}"`,
      undoLabel: 'Undo',
      onUndo: () => {
        setBudgetState((prev) => ({
          ...prev,
          lists: prev.lists.map((l) => {
            if (l.id !== listId) return l
            if (l.items.some((i) => i.id === removedItem.id)) return l
            const nextItems = [...l.items]
            const safeIdx = Math.min(itemIndex, nextItems.length)
            nextItems.splice(safeIdx, 0, removedItem)
            return { ...l, items: nextItems, updatedAt: new Date().toISOString() }
          }),
        }))
        setSnackbar(null)
      },
    })
  }

  const handleReorderUnchecked = (
    listId: string,
    itemId: string,
    direction: 'up' | 'down',
    scopeSubListId: string | null
  ) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => {
        if (l.id !== listId) return l
        const subIds = new Set(l.subLists.map((s) => s.id))
        const matchingIndices: number[] = []
        l.items.forEach((item, idx) => {
          if (item.checked) return
          const effectiveSub =
            item.subListId && subIds.has(item.subListId) ? item.subListId : null
          if (effectiveSub === scopeSubListId) {
            matchingIndices.push(idx)
          }
        })

        const currentArrayIdx = l.items.findIndex((i) => i.id === itemId)
        const pos = matchingIndices.indexOf(currentArrayIdx)
        if (pos === -1) return l

        const swapPos = direction === 'up' ? pos - 1 : pos + 1
        if (swapPos < 0 || swapPos >= matchingIndices.length) return l

        const targetArrayIdx = matchingIndices[swapPos]
        const nextItems = [...l.items]
        const temp = nextItems[currentArrayIdx]
        nextItems[currentArrayIdx] = nextItems[targetArrayIdx]
        nextItems[targetArrayIdx] = temp

        return {
          ...l,
          updatedAt: new Date().toISOString(),
          items: nextItems,
        }
      }),
    }))
  }

  const handleDuplicateList = (listId: string) => {
    const source = budgetState.lists.find((l) => l.id === listId)
    if (!source) return
    const nowIso = new Date().toISOString()

    const subIdMap = new Map<string, string>()
    const clonedSubs = source.subLists.map((s) => {
      const nextSubId = createId('sub')
      subIdMap.set(s.id, nextSubId)
      return { ...s, id: nextSubId }
    })

    const clonedItems = source.items.map((item) => ({
      ...item,
      id: createId('item'),
      checked: false,
      checkedAt: null,
      subListId: item.subListId ? subIdMap.get(item.subListId) || null : null,
      createdAt: nowIso,
    }))

    const copy: BudgetList = {
      ...source,
      id: createId('list'),
      name: `${source.name} (Copy)`,
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      rolloverAmountKobo: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
      subLists: clonedSubs,
      items: clonedItems,
    }

    setBudgetState((prev) => ({
      ...prev,
      lists: [copy, ...prev.lists],
    }))
    showSnackbar({ message: `Duplicated "${source.name}"` })
  }

  const handlePinToggle = (listId: string) => {
    const target = budgetState.lists.find((l) => l.id === listId)
    if (!target) return
    const nextPinned = !target.isPinned
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId ? { ...l, isPinned: nextPinned } : l
      ),
    }))
    showSnackbar({
      message: nextPinned
        ? `Pinned "${target.name}" to top`
        : `Unpinned "${target.name}"`,
    })
  }

  const handleArchiveList = (listId: string) => {
    const target = budgetState.lists.find((l) => l.id === listId)
    if (!target) return
    const nowIso = new Date().toISOString()

    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? { ...l, isArchived: true, archivedAt: nowIso, isPinned: false }
          : l
      ),
    }))
    if (selectedListId === listId) {
      setSelectedListId(null)
    }

    showSnackbar({
      message: `Archived "${target.name}"`,
      undoLabel: 'Undo',
      onUndo: () => {
        setBudgetState((prev) => ({
          ...prev,
          lists: prev.lists.map((l) =>
            l.id === listId
              ? { ...l, isArchived: false, archivedAt: null }
              : l
          ),
        }))
        setSnackbar(null)
      },
    })
  }

  const handleDeleteList = (listId: string) => {
    const idx = budgetState.lists.findIndex((l) => l.id === listId)
    if (idx === -1) return
    const removedList = budgetState.lists[idx]

    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.filter((l) => l.id !== listId),
    }))
    if (selectedListId === listId) {
      setSelectedListId(null)
    }

    showSnackbar({
      message: `Deleted "${removedList.name}"`,
      undoLabel: 'Undo',
      onUndo: () => {
        setBudgetState((prev) => {
          if (prev.lists.some((l) => l.id === removedList.id)) return prev
          const next = [...prev.lists]
          next.splice(Math.min(idx, next.length), 0, removedList)
          return { ...prev, lists: next }
        })
        setSnackbar(null)
      },
    })
  }

  const handleStartNewPeriod = (listId: string) => {
    const target = budgetState.lists.find((l) => l.id === listId)
    if (!target) return
    const nowIso = new Date().toISOString()
    const totals = getListTotals(target)

    const snapshot: ArchivedSnapshot = {
      id: createId('snap'),
      sourceListId: target.id,
      listName: target.name,
      accentColor: target.accentColor,
      period: target.period,
      periodLabel: `${getPeriodLabel(target.period)} cycle · Ended ${formatShortDate(nowIso)}`,
      archivedAt: nowIso,
      budgetCeilingKobo: totals.effectiveCeilingKobo,
      totalSpentKobo: totals.spentKobo,
      totalPlannedKobo: totals.plannedKobo,
      items: target.items.map((item) => ({ ...item })),
      subLists: target.subLists.map((sub) => ({ ...sub })),
    }

    const nextRolloverKobo =
      totals.effectiveCeilingKobo > 0 && totals.remainingKobo > 0
        ? totals.remainingKobo
        : 0
    const nextDueDate = advanceDateByPeriod(target.dueDate, target.period)

    setBudgetState((prev) => ({
      ...prev,
      history: [snapshot, ...prev.history],
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              rolloverAmountKobo: nextRolloverKobo,
              dueDate: nextDueDate,
              updatedAt: nowIso,
              items: l.items.map((i) => ({
                ...i,
                checked: false,
                checkedAt: null,
              })),
            }
          : l
      ),
    }))

    showSnackbar({
      message:
        nextRolloverKobo > 0
          ? `Started new cycle for "${target.name}" with leftover balance rolled over`
          : `Started new cycle for "${target.name}" and saved cycle snapshot`,
    })
  }

  const handleAddSubList = (
    listId: string,
    name: string,
    accentColor: AccentToken
  ) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: new Date().toISOString(),
              subLists: [
                ...l.subLists,
                { id: createId('sub'), name, accentColor, collapsed: false },
              ],
            }
          : l
      ),
    }))
  }

  const handleToggleSubListCollapse = (listId: string, subListId: string) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              subLists: l.subLists.map((s) =>
                s.id === subListId ? { ...s, collapsed: !s.collapsed } : s
              ),
            }
          : l
      ),
    }))
  }

  const handleDeleteSubList = (listId: string, subListId: string) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: new Date().toISOString(),
              subLists: l.subLists.filter((s) => s.id !== subListId),
              items: l.items.map((i) =>
                i.subListId === subListId ? { ...i, subListId: null } : i
              ),
            }
          : l
      ),
    }))
    showSnackbar({ message: 'Removed sub-list section (items kept at top level)' })
  }

  const handleRestoreArchivedList = (listId: string) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              isArchived: false,
              archivedAt: null,
              updatedAt: new Date().toISOString(),
            }
          : l
      ),
    }))
    setActiveTab('lists')
    showSnackbar({ message: 'List restored to active budgets' })
  }

  const handleRestoreSnapshotAsNewList = (snapshotId: string) => {
    const snap = budgetState.history.find((h) => h.id === snapshotId)
    if (!snap) return
    const nowIso = new Date().toISOString()

    const subMap = new Map<string, string>()
    const nextSubs = snap.subLists.map((s) => {
      const id = createId('sub')
      subMap.set(s.id, id)
      return { ...s, id, collapsed: false }
    })

    const restoredList: BudgetList = {
      id: createId('list'),
      name: `${snap.listName} (Restored)`,
      accentColor: snap.accentColor,
      budgetCeilingKobo: snap.budgetCeilingKobo,
      rolloverAmountKobo: 0,
      period: snap.period,
      dueDate: null,
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      subLists: nextSubs,
      items: snap.items.map((i) => ({
        ...i,
        id: createId('item'),
        checked: false,
        checkedAt: null,
        subListId: i.subListId ? subMap.get(i.subListId) || null : null,
        createdAt: nowIso,
      })),
    }

    setBudgetState((prev) => ({
      ...prev,
      lists: [restoredList, ...prev.lists],
    }))
    setActiveTab('lists')
    setSelectedListId(restoredList.id)
    showSnackbar({ message: `Restored "${snap.listName}" as a new list` })
  }

  const handleDeleteArchivedListPermanently = (listId: string) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.filter((l) => l.id !== listId),
    }))
    showSnackbar({ message: 'Archived list deleted permanently' })
  }

  const handleDeleteSnapshotPermanently = (snapshotId: string) => {
    setBudgetState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== snapshotId),
    }))
    showSnackbar({ message: 'Cycle snapshot deleted' })
  }

  const handleLoadSamples = () => {
    const samples = createSampleBudgetLists()
    setBudgetState((prev) => ({
      ...prev,
      lists: [...samples, ...prev.lists],
    }))
    showSnackbar({ message: 'Loaded 2 example budget lists' })
  }

  const overviewProgressColor =
    aggregateStats.isOverBudget || aggregateStats.percent >= 100
      ? colors.destructive
      : aggregateStats.percent >= 80
      ? colors.brandPrimary
      : colors.brandSecondary

  const historyCount = archivedLists.length + budgetState.history.length

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

      {selectedList ? (
        <ListDetailView
          list={selectedList}
          onBack={() => setSelectedListId(null)}
          onToggleItem={handleToggleItem}
          onAddItem={(subListId) => {
            setEditingItem(null)
            setItemSubListDefault(subListId || null)
            setItemEditorVisible(true)
          }}
          onEditItem={(item) => {
            setEditingItem(item)
            setItemSubListDefault(item.subListId || null)
            setItemEditorVisible(true)
          }}
          onDeleteItem={handleDeleteItem}
          onReorderUnchecked={handleReorderUnchecked}
          onEditList={(list) => {
            setEditingList(list)
            setListEditorVisible(true)
          }}
          onDuplicateList={handleDuplicateList}
          onPinToggle={handlePinToggle}
          onArchiveList={handleArchiveList}
          onDeleteList={handleDeleteList}
          onStartNewPeriod={handleStartNewPeriod}
          onOpenSplit={(listId) => setSplitListId(listId)}
          onOpenExport={(listId) => {
            setExportDefaultIds([listId])
            setExportVisible(true)
          }}
          onAddSubList={handleAddSubList}
          onToggleSubListCollapse={handleToggleSubListCollapse}
          onDeleteSubList={handleDeleteSubList}
        />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Standalone Header */}
          <View style={styles.headerRow}>
            <View style={{ gap: 2 }}>
              <SparrowWordmark
                variant={mode === 'dark' ? 'light' : 'dark'}
                size="sm"
              />
              <Text
                style={[
                  styles.screenTitle,
                  { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                ]}
              >
                Budgets
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => {
                  setExportDefaultIds(undefined)
                  setExportVisible(true)
                }}
                style={[
                  styles.iconPillBtn,
                  {
                    backgroundColor: colors.cardBackground,
                    borderColor: colors.separator,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Export budget lists as CSV"
              >
                <FileDown size={19} color={colors.primaryText} />
              </Pressable>

              <Pressable
                onPress={() => {
                  setEditingList(null)
                  setListEditorVisible(true)
                }}
                style={({ pressed }) => [
                  styles.primaryHeaderBtn,
                  {
                    backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                    borderRadius: radii.radius12,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Create new budget list"
              >
                <Plus size={17} color={colors.onBrandPrimary} strokeWidth={2.5} />
                <Text
                  style={[
                    styles.primaryHeaderBtnText,
                    { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
                  ]}
                >
                  New list
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Top Segmented Switcher: Lists | Calendar | History */}
          <View
            style={[
              styles.segmentContainer,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <Pressable
              onPress={() => setActiveTab('lists')}
              style={[
                styles.segmentTab,
                activeTab === 'lists' && { backgroundColor: colors.brandSecondary },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'lists' }}
            >
              <Layers
                size={15}
                color={
                  activeTab === 'lists'
                    ? colors.onBrandSecondary
                    : colors.secondaryText
                }
              />
              <Text
                style={[
                  styles.segmentTabText,
                  {
                    fontFamily: fontFamilies.sansSemiBold,
                    color:
                      activeTab === 'lists'
                        ? colors.onBrandSecondary
                        : colors.secondaryText,
                  },
                ]}
              >
                Lists ({activeLists.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('calendar')}
              style={[
                styles.segmentTab,
                activeTab === 'calendar' && {
                  backgroundColor: colors.brandSecondary,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'calendar' }}
            >
              <CalendarIcon
                size={15}
                color={
                  activeTab === 'calendar'
                    ? colors.onBrandSecondary
                    : colors.secondaryText
                }
              />
              <Text
                style={[
                  styles.segmentTabText,
                  {
                    fontFamily: fontFamilies.sansSemiBold,
                    color:
                      activeTab === 'calendar'
                        ? colors.onBrandSecondary
                        : colors.secondaryText,
                  },
                ]}
              >
                Calendar
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('history')}
              style={[
                styles.segmentTab,
                activeTab === 'history' && {
                  backgroundColor: colors.brandSecondary,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'history' }}
            >
              <History
                size={15}
                color={
                  activeTab === 'history'
                    ? colors.onBrandSecondary
                    : colors.secondaryText
                }
              />
              <Text
                style={[
                  styles.segmentTabText,
                  {
                    fontFamily: fontFamilies.sansSemiBold,
                    color:
                      activeTab === 'history'
                        ? colors.onBrandSecondary
                        : colors.secondaryText,
                  },
                ]}
              >
                History ({historyCount})
              </Text>
            </Pressable>
          </View>

          {/* TAB 1: BUDGET LISTS */}
          {activeTab === 'lists' && hasLoaded ? (
            activeLists.length === 0 ? (
              <View
                style={[
                  styles.emptyStateCard,
                  {
                    backgroundColor: colors.cardBackground,
                    borderColor: colors.separator,
                    borderRadius: radii.radius16,
                  },
                ]}
              >
                <Image
                  source={MASCOT.sleepy}
                  style={styles.emptyMascot}
                  resizeMode="contain"
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                />
                <Text
                  style={[
                    styles.emptyTitle,
                    { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                  ]}
                >
                  Start your first budget
                </Text>
                <Text
                  style={[
                    styles.emptyBody,
                    { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                  ]}
                >
                  Create custom lists with item checklists, prices, ceilings,
                  sub-lists, and split sharing. Your lists save automatically on
                  this phone browser.
                </Text>

                <Pressable
                  onPress={() => {
                    setEditingList(null)
                    setListEditorVisible(true)
                  }}
                  style={({ pressed }) => [
                    styles.emptyPrimaryBtn,
                    {
                      backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                      borderRadius: radii.radius12,
                    },
                  ]}
                  accessibilityRole="button"
                >
                  <Plus size={18} color={colors.onBrandPrimary} strokeWidth={2.5} />
                  <Text
                    style={[
                      styles.emptyPrimaryBtnText,
                      { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
                    ]}
                  >
                    Create a budget list
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleLoadSamples}
                  style={styles.emptySecondaryLink}
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.emptySecondaryText,
                      {
                        fontFamily: fontFamilies.sansSemiBold,
                        color: colors.brandPrimaryText,
                      },
                    ]}
                  >
                    Load example lists
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.listsTabContent}>
                {/* Aggregate Overview Card */}
                <View
                  style={[
                    styles.overviewCard,
                    {
                      backgroundColor: colors.cardBackground,
                      borderColor: colors.separator,
                      borderRadius: radii.radius12,
                    },
                  ]}
                >
                  <View style={styles.overviewTopRow}>
                    <View style={styles.overviewStat}>
                      <Text
                        style={[
                          styles.microLabel,
                          { fontFamily: fontFamilies.sansSemiBold, color: colors.secondaryText },
                        ]}
                      >
                        TOTAL BUDGETED
                      </Text>
                      <MoneyText
                        kobo={aggregateStats.totalBudgetedKobo}
                        fontSize={22}
                        lineHeight={28}
                        family="serif"
                      />
                    </View>

                    <View style={[styles.overviewStat, { alignItems: 'flex-end' }]}>
                      <Text
                        style={[
                          styles.microLabel,
                          { fontFamily: fontFamilies.sansSemiBold, color: colors.secondaryText },
                        ]}
                      >
                        SPENT (CHECKED)
                      </Text>
                      <MoneyText
                        kobo={aggregateStats.totalSpentKobo}
                        fontSize={22}
                        lineHeight={28}
                        family="serif"
                      />
                    </View>
                  </View>

                  {aggregateStats.totalBudgetedKobo > 0 ? (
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
                              width: `${Math.min(aggregateStats.percent, 100)}%`,
                              backgroundColor: overviewProgressColor,
                            },
                          ]}
                        />
                      </View>
                      <Text
                        style={[
                          styles.percentText,
                          {
                            fontFamily: fontFamilies.sansSemiBold,
                            color: aggregateStats.isOverBudget
                              ? colors.destructive
                              : colors.primaryText,
                          },
                        ]}
                      >
                        {aggregateStats.percent}%
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.overviewFooter}>
                    {aggregateStats.totalBudgetedKobo > 0 ? (
                      <View
                        style={[
                          styles.statusPill,
                          {
                            backgroundColor: aggregateStats.isOverBudget
                              ? 'rgba(179, 38, 30, 0.12)'
                              : colors.brandSecondaryTint,
                          },
                        ]}
                      >
                        {aggregateStats.isOverBudget ? (
                          <Text
                            style={[
                              styles.statusPillText,
                              {
                                fontFamily: fontFamilies.sansSemiBold,
                                color: colors.destructive,
                              },
                            ]}
                          >
                            Over by{' '}
                            <MoneyText
                              kobo={Math.abs(aggregateStats.remainingKobo)}
                              fontSize={12}
                              color={colors.destructive}
                              showSign={false}
                            />
                          </Text>
                        ) : (
                          <Text
                            style={[
                              styles.statusPillText,
                              {
                                fontFamily: fontFamilies.sansSemiBold,
                                color: colors.positive,
                              },
                            ]}
                          >
                            <MoneyText
                              kobo={aggregateStats.remainingKobo}
                              fontSize={12}
                              color={colors.positive}
                            />{' '}
                            left
                          </Text>
                        )}
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: colors.brandSecondaryTint },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusPillText,
                            {
                              fontFamily: fontFamilies.sansSemiBold,
                              color: colors.brandSecondaryText,
                            },
                          ]}
                        >
                          Planned:{' '}
                          <MoneyText
                            kobo={aggregateStats.totalPlannedKobo}
                            fontSize={12}
                            color={colors.brandSecondaryText}
                          />
                        </Text>
                      </View>
                    )}

                    <Text
                      style={[
                        styles.footerMeta,
                        { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                      ]}
                    >
                      {activeLists.length}{' '}
                      {activeLists.length === 1 ? 'list' : 'lists'} ·{' '}
                      {aggregateStats.checkedItems}/{aggregateStats.totalItems}{' '}
                      checked
                    </Text>
                  </View>
                </View>

                {/* Debounced Search Bar */}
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
                    value={searchInput}
                    onChangeText={setSearchInput}
                    placeholder="Search lists, sub-lists, or items..."
                    placeholderTextColor={colors.secondaryText}
                    style={[
                      styles.searchInput,
                      { fontFamily: fontFamilies.sans, color: colors.primaryText },
                    ]}
                    accessibilityLabel="Search budget lists and items"
                  />
                  {searchInput.length > 0 ? (
                    <Pressable
                      onPress={() => setSearchInput('')}
                      style={styles.clearSearchBtn}
                      accessibilityRole="button"
                      accessibilityLabel="Clear search"
                    >
                      <X size={16} color={colors.secondaryText} />
                    </Pressable>
                  ) : null}
                </View>

                {/* Period Filter Chip Bar (DESIGN.md §6.2) */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.periodChipsRow}
                >
                  <Pressable
                    onPress={() => setPeriodFilter('all')}
                    style={[
                      styles.periodChip,
                      {
                        backgroundColor:
                          periodFilter === 'all'
                            ? colors.brandSecondary
                            : colors.cardBackground,
                        borderColor:
                          periodFilter === 'all'
                            ? colors.brandSecondary
                            : colors.separator,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: periodFilter === 'all' }}
                  >
                    <Text
                      style={[
                        styles.periodChipText,
                        {
                          fontFamily: fontFamilies.sansMedium,
                          color:
                            periodFilter === 'all'
                              ? colors.onBrandSecondary
                              : colors.secondaryText,
                        },
                      ]}
                    >
                      All
                    </Text>
                  </Pressable>

                  {PERIOD_OPTIONS.map((opt) => {
                    const selected = periodFilter === opt.value
                    const hasDueSoon = dueSoonPeriods.has(opt.value)
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setPeriodFilter(opt.value)}
                        style={[
                          styles.periodChip,
                          {
                            backgroundColor: selected
                              ? colors.brandSecondary
                              : colors.cardBackground,
                            borderColor: selected
                              ? colors.brandSecondary
                              : colors.separator,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                      >
                        <Text
                          style={[
                            styles.periodChipText,
                            {
                              fontFamily: fontFamilies.sansMedium,
                              color: selected
                                ? colors.onBrandSecondary
                                : colors.secondaryText,
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                        {hasDueSoon ? (
                          <View
                            style={[
                              styles.amberDot,
                              { backgroundColor: colors.brandPrimary },
                            ]}
                          />
                        ) : null}
                      </Pressable>
                    )
                  })}
                </ScrollView>

                {/* List Cards */}
                {filteredLists.length === 0 ? (
                  <View
                    style={[
                      styles.noMatchCard,
                      {
                        backgroundColor: colors.cardBackground,
                        borderColor: colors.separator,
                        borderRadius: radii.radius12,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.noMatchTitle,
                        { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                      ]}
                    >
                      No matching budget lists
                    </Text>
                    <Text
                      style={[
                        styles.noMatchSub,
                        { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                      ]}
                    >
                      Try clearing your search or switching period filter.
                    </Text>
                  </View>
                ) : (
                  filteredLists.map((list) => {
                    const t = getListTotals(list)
                    const dueSoon = isDueSoon(list.dueDate)
                    const accentHex = categoryColors[list.accentColor]
                    const barColor =
                      t.isOverBudget || t.percent >= 100
                        ? colors.destructive
                        : t.percent >= 80
                        ? colors.brandPrimary
                        : colors.brandSecondary

                    return (
                      <Pressable
                        key={list.id}
                        onPress={() => setSelectedListId(list.id)}
                        style={[
                          styles.listCard,
                          {
                            backgroundColor: colors.cardBackground,
                            borderColor: colors.separator,
                            borderRadius: radii.radius12,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Open ${list.name}`}
                      >
                        <View style={styles.listCardTop}>
                          <View
                            style={[
                              styles.verticalAccent,
                              { backgroundColor: accentHex },
                            ]}
                          />

                          <View style={styles.listCardCenter}>
                            <View style={styles.listTitleRow}>
                              <Text
                                style={[
                                  styles.listCardTitle,
                                  {
                                    fontFamily: fontFamilies.serifSemiBold,
                                    color: colors.primaryText,
                                  },
                                ]}
                                numberOfLines={1}
                              >
                                {list.name}
                              </Text>
                              {list.isPinned ? (
                                <Pin
                                  size={14}
                                  color={colors.brandPrimaryText}
                                  fill={colors.brandPrimary}
                                />
                              ) : null}
                            </View>

                            <View style={styles.listMetaRow}>
                              <Text
                                style={[
                                  styles.listCardCaption,
                                  {
                                    fontFamily: fontFamilies.sans,
                                    color: colors.secondaryText,
                                  },
                                ]}
                                numberOfLines={1}
                              >
                                {getPeriodLabel(list.period)} · {t.totalCount}{' '}
                                {t.totalCount === 1 ? 'item' : 'items'}
                                {list.dueDate
                                  ? ` · Due ${formatShortDate(list.dueDate)}`
                                  : ''}
                              </Text>
                              {dueSoon ? (
                                <View
                                  style={[
                                    styles.amberDot,
                                    { backgroundColor: colors.brandPrimary },
                                  ]}
                                />
                              ) : null}
                            </View>
                          </View>

                          <View style={styles.listCardRight}>
                            <MoneyText kobo={t.spentKobo} fontSize={15} />
                            {t.effectiveCeilingKobo > 0 ? (
                              <Text
                                style={[
                                  styles.ofCeilingText,
                                  {
                                    fontFamily: fontFamilies.sans,
                                    color: colors.secondaryText,
                                  },
                                ]}
                              >
                                of{' '}
                                <MoneyText
                                  kobo={t.effectiveCeilingKobo}
                                  fontSize={12}
                                  weight="400"
                                  color={colors.secondaryText}
                                />
                              </Text>
                            ) : null}
                          </View>

                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation()
                              setCardMenuTarget(list)
                            }}
                            style={styles.cardMoreBtn}
                            accessibilityRole="button"
                            accessibilityLabel={`Actions for ${list.name}`}
                          >
                            <MoreHorizontal
                              size={18}
                              color={colors.secondaryText}
                            />
                          </Pressable>
                        </View>

                        {t.effectiveCeilingKobo > 0 ? (
                          <View style={styles.cardProgressWrap}>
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
                                      width: `${Math.min(t.percent, 100)}%`,
                                      backgroundColor: barColor,
                                    },
                                  ]}
                                />
                              </View>
                              <Text
                                style={[
                                  styles.percentText,
                                  {
                                    fontFamily: fontFamilies.sansSemiBold,
                                    color: t.isOverBudget
                                      ? colors.destructive
                                      : colors.primaryText,
                                  },
                                ]}
                              >
                                {t.percent}%
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.remainingCardLine,
                                {
                                  fontFamily: fontFamilies.sansMedium,
                                  color: t.isOverBudget
                                    ? colors.destructive
                                    : colors.positive,
                                },
                              ]}
                            >
                              {t.isOverBudget ? (
                                <>
                                  Over budget by{' '}
                                  <MoneyText
                                    kobo={Math.abs(t.remainingKobo)}
                                    fontSize={12.5}
                                    color={colors.destructive}
                                    showSign={false}
                                  />
                                </>
                              ) : (
                                <>
                                  <MoneyText
                                    kobo={t.remainingKobo}
                                    fontSize={12.5}
                                    color={colors.positive}
                                  />{' '}
                                  remaining
                                </>
                              )}
                            </Text>
                          </View>
                        ) : (
                          <Text
                            style={[
                              styles.openListCaption,
                              {
                                fontFamily: fontFamilies.sans,
                                color: colors.secondaryText,
                              },
                            ]}
                          >
                            Planned total:{' '}
                            <MoneyText
                              kobo={t.plannedKobo}
                              fontSize={13}
                              color={colors.primaryText}
                            />{' '}
                            · No ceiling set
                          </Text>
                        )}
                      </Pressable>
                    )
                  })
                )}
              </View>
            )
          ) : null}

          {/* TAB 2: CALENDAR */}
          {activeTab === 'calendar' && hasLoaded ? (
            <CalendarView
              lists={budgetState.lists}
              onOpenList={(id) => setSelectedListId(id)}
            />
          ) : null}

          {/* TAB 3: HISTORY & ARCHIVE */}
          {activeTab === 'history' && hasLoaded ? (
            <HistoryView
              archivedLists={archivedLists}
              snapshots={budgetState.history}
              onRestoreArchivedList={handleRestoreArchivedList}
              onRestoreSnapshotAsNewList={handleRestoreSnapshotAsNewList}
              onDeleteArchivedListPermanently={
                handleDeleteArchivedListPermanently
              }
              onDeleteSnapshotPermanently={handleDeleteSnapshotPermanently}
            />
          ) : null}
        </ScrollView>
      )}

      {/* List Card Quick Actions Sheet */}
      <Modal
        visible={Boolean(cardMenuTarget)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setCardMenuTarget(null)}
      >
        {cardMenuTarget ? (
          <View style={styles.actionBackdrop}>
            <FocusBackdrop
              onPress={() => setCardMenuTarget(null)}
              accessibilityLabel="Close list actions"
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
                {cardMenuTarget.name}
              </Text>

              <Pressable
                onPress={() => {
                  const target = cardMenuTarget
                  setCardMenuTarget(null)
                  setEditingList(target)
                  setListEditorVisible(true)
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
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  setSplitListId(id)
                }}
                style={[styles.sheetRow, { borderBottomColor: colors.separator }]}
                accessibilityRole="button"
              >
                <Users size={18} color={colors.primaryText} />
                <Text
                  style={[
                    styles.sheetRowText,
                    { fontFamily: fontFamilies.sansMedium, color: colors.primaryText },
                  ]}
                >
                  Split calculator
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handleDuplicateList(id)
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
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handlePinToggle(id)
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
                  {cardMenuTarget.isPinned ? 'Unpin from top' : 'Pin to top'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  setExportDefaultIds([id])
                  setExportVisible(true)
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
                  Export CSV
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handleArchiveList(id)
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
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handleDeleteList(id)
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
        ) : null}
      </Modal>

      {/* Modals & Sheets */}
      <ListEditorModal
        visible={listEditorVisible}
        initialList={editingList}
        onClose={() => {
          setListEditorVisible(false)
          setEditingList(null)
        }}
        onSave={handleSaveList}
      />

      <ItemEditorModal
        visible={itemEditorVisible}
        initialItem={editingItem}
        subLists={selectedList?.subLists || []}
        defaultSubListId={itemSubListDefault}
        onClose={() => {
          setItemEditorVisible(false)
          setEditingItem(null)
          setItemSubListDefault(null)
        }}
        onSave={handleSaveItem}
      />

      <SplitCalculatorSheet
        visible={Boolean(splitList)}
        list={splitList}
        onClose={() => setSplitListId(null)}
        onCopied={(msg) => showSnackbar({ message: msg })}
      />

      <ExportSheet
        visible={exportVisible}
        lists={budgetState.lists}
        defaultSelectedIds={exportDefaultIds}
        onClose={() => setExportVisible(false)}
        onDone={(msg) => showSnackbar({ message: msg })}
      />

      {/* 5-Second Undo Snackbar (DESIGN.md §6.1) */}
      {snackbar ? (
        <View
          pointerEvents="box-none"
          style={styles.snackbarWrap}
        >
          <View
            style={[
              styles.snackbarCard,
              {
                backgroundColor: colors.primaryText,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <Text
              style={[
                styles.snackbarText,
                { fontFamily: fontFamilies.sansMedium, color: colors.background },
              ]}
              numberOfLines={2}
            >
              {snackbar.message}
            </Text>
            {snackbar.undoLabel && snackbar.onUndo ? (
              <Pressable
                onPress={snackbar.onUndo}
                style={styles.snackbarUndoBtn}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.snackbarUndoText,
                    { fontFamily: fontFamilies.sansSemiBold, color: colors.brandPrimary },
                  ]}
                >
                  {snackbar.undoLabel}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 92,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  screenTitle: {
    fontSize: 26,
    lineHeight: 32,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconPillBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryHeaderBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  primaryHeaderBtnText: {
    fontSize: 14,
  },
  segmentContainer: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  segmentTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentTabText: {
    fontSize: 13,
  },
  emptyStateCard: {
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  emptyMascot: {
    width: 140,
    height: 140,
  },
  emptyTitle: {
    fontSize: 22,
    lineHeight: 28,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  emptyPrimaryBtn: {
    width: '100%',
    minHeight: 48,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyPrimaryBtnText: {
    fontSize: 15,
  },
  emptySecondaryLink: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  emptySecondaryText: {
    fontSize: 14,
  },
  listsTabContent: {
    gap: 12,
  },
  overviewCard: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  overviewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  overviewStat: {
    gap: 2,
  },
  microLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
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
  percentText: {
    fontSize: 13,
    minWidth: 36,
    textAlign: 'right',
  },
  overviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusPillText: {
    fontSize: 12.5,
  },
  footerMeta: {
    fontSize: 12.5,
  },
  searchBox: {
    minHeight: 48,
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
  periodChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  periodChip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  periodChipText: {
    fontSize: 13,
  },
  amberDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  noMatchCard: {
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  noMatchTitle: {
    fontSize: 17,
  },
  noMatchSub: {
    fontSize: 14,
    textAlign: 'center',
  },
  listCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  listCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  verticalAccent: {
    width: 8,
    height: 36,
    borderRadius: 4,
  },
  listCardCenter: {
    flex: 1,
    gap: 2,
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listCardTitle: {
    fontSize: 18,
    lineHeight: 24,
    flexShrink: 1,
  },
  listMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listCardCaption: {
    fontSize: 13,
    lineHeight: 18,
    flexShrink: 1,
  },
  listCardRight: {
    alignItems: 'flex-end',
    gap: 1,
  },
  ofCeilingText: {
    fontSize: 12,
    lineHeight: 16,
  },
  cardMoreBtn: {
    width: 36,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardProgressWrap: {
    gap: 6,
  },
  remainingCardLine: {
    fontSize: 12.5,
  },
  openListCaption: {
    fontSize: 13,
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
  snackbarWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    zIndex: 100,
  },
  snackbarCard: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  snackbarText: {
    fontSize: 13.5,
    flex: 1,
  },
  snackbarUndoBtn: {
    minHeight: 36,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  snackbarUndoText: {
    fontSize: 14,
  },
})
