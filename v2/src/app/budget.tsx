import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import {
  Archive,
  Calendar as CalendarIcon,
  Check,
  Cloud,
  Copy,
  FileDown,
  History,
  Layers,
  LogOut,
  MoreHorizontal,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react-native'
import FocusBackdrop from '../components/FocusBackdrop'
import { MASCOT } from '../constants/mascot'
import { categoryColours, colors, fontFamilies } from '../theme/tokens'
import MoneyText from '../budget/MoneyText'
import {
  EMPTY_BUDGET_STATE,
  loadBudgetState,
  saveBudgetState,
} from '../budget/storage'
import {
  CloudAuthError,
  CloudUser,
  checkCloudSession,
  fetchCloudState,
  pushCloudState,
  signInCloud,
  signOutCloud,
  signUpCloud,
} from '../budget/cloudSync'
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
import AuthGateCard from '../budget/components/AuthGateCard'
import {
  BudgetSkeletonLoader,
  BudgetSplashView,
} from '../budget/components/BudgetLoadingViews'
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

type SyncStatus = 'synced' | 'saving' | 'error'

export default function StandaloneBudgetScreen() {
  const insets = useSafeAreaInsets()
  const sheetBottomPadding = Math.max(insets.bottom, 16) + 12
  const [authLoading, setAuthLoading] = useState(true)
  const [cloudConfigured, setCloudConfigured] = useState(true)
  const [authUser, setAuthUser] = useState<CloudUser | null>(null)

  const [budgetState, setBudgetState] = useState<BudgetState>(EMPTY_BUDGET_STATE)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced')
  const [syncErrorMsg, setSyncErrorMsg] = useState<string | null>(null)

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
  const [headerMenuVisible, setHeaderMenuVisible] = useState(false)
  const [filterMenuVisible, setFilterMenuVisible] = useState(false)

  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null)
  const snackbarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Cloud sync refs (serialized writes + no initial-load overwrite)
  const authUserRef = useRef<CloudUser | null>(null)
  const hydratedUserIdRef = useRef<string | null>(null)
  const cloudRevisionRef = useRef<number>(0)
  const skipNextSaveRef = useRef<boolean>(false)
  const pendingStateRef = useRef<BudgetState | null>(null)
  const isFlushingRef = useRef<boolean>(false)
  const latestStateRef = useRef<BudgetState>(EMPTY_BUDGET_STATE)

  latestStateRef.current = budgetState

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'Sparrow Budget'
      const manifestEl = document.querySelector('link[rel="manifest"]')
      if (manifestEl) {
        manifestEl.setAttribute('href', '/budget-manifest.json')
      }
      const appTitleMeta = document.querySelector(
        'meta[name="apple-mobile-web-app-title"]'
      )
      if (appTitleMeta) {
        appTitleMeta.setAttribute('content', 'Sparrow Budget')
      }
      const themeColorMeta = document.querySelector('meta[name="theme-color"]')
      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', '#FBF8F1')
      }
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

  const flushCloudQueue = async () => {
    if (isFlushingRef.current) return
    isFlushingRef.current = true
    setSyncStatus('saving')
    setSyncErrorMsg(null)

    try {
      while (pendingStateRef.current) {
        const snapshot = pendingStateRef.current
        pendingStateRef.current = null
        const res = await pushCloudState(snapshot)
        cloudRevisionRef.current = res.revision
      }
      setSyncStatus('synced')
    } catch (err) {
      if (err instanceof CloudAuthError && err.status === 401) {
        hydratedUserIdRef.current = null
        authUserRef.current = null
        pendingStateRef.current = null
        setAuthUser(null)
        setHasLoaded(false)
        setAuthLoading(false)
        showSnackbar({
          message: 'Session expired. Please sign in again to sync.',
        })
        return
      }
      setSyncStatus('error')
      setSyncErrorMsg(
        err instanceof Error && err.message ? err.message : 'Cloud sync failed'
      )
    } finally {
      isFlushingRef.current = false
      if (pendingStateRef.current && authUserRef.current) {
        flushCloudQueue()
      }
    }
  }

  const hydrateUserFromCloud = async (user: CloudUser) => {
    const remote = await fetchCloudState()
    cloudRevisionRef.current = remote.revision
    skipNextSaveRef.current = true
    hydratedUserIdRef.current = user.id
    authUserRef.current = user
    setAuthUser(user)
    setBudgetState(remote.state)
    setHasLoaded(true)
    setSyncStatus('synced')
    setSyncErrorMsg(null)
    saveBudgetState(remote.state)
  }

  // Check cloud session on launch
  useEffect(() => {
    let active = true
    checkCloudSession()
      .then(async (session) => {
        if (!active) return
        setCloudConfigured(session.configured)
        if (!session.authenticated || !session.user) {
          authUserRef.current = null
          hydratedUserIdRef.current = null
          setAuthUser(null)
          setHasLoaded(false)
          setAuthLoading(false)
          return
        }
        try {
          await hydrateUserFromCloud(session.user)
        } catch (err) {
          if (!active) return
          if (err instanceof CloudAuthError && err.status === 401) {
            authUserRef.current = null
            hydratedUserIdRef.current = null
            setAuthUser(null)
            setHasLoaded(false)
          } else {
            setSyncStatus('error')
            setSyncErrorMsg('Unable to load cloud budgets. Tap Retry sync.')
          }
        } finally {
          if (active) setAuthLoading(false)
        }
      })
      .catch(() => {
        if (!active) return
        setAuthLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Persist user changes to Neon Postgres via serialized queue
  useEffect(() => {
    if (!hasLoaded || !authUser || hydratedUserIdRef.current !== authUser.id) {
      return
    }
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false
      return
    }
    saveBudgetState(budgetState)
    pendingStateRef.current = budgetState
    flushCloudQueue()
  }, [budgetState, hasLoaded, authUser])

  const pullLatestFromCloud = async (showFeedback = false) => {
    if (!authUserRef.current || hydratedUserIdRef.current !== authUserRef.current.id) {
      return
    }
    if (isFlushingRef.current || pendingStateRef.current) {
      if (syncStatus === 'error') {
        flushCloudQueue()
      }
      return
    }
    try {
      const remote = await fetchCloudState()
      if (isFlushingRef.current || pendingStateRef.current) return
      if (remote.revision !== cloudRevisionRef.current) {
        cloudRevisionRef.current = remote.revision
        skipNextSaveRef.current = true
        setBudgetState(remote.state)
        saveBudgetState(remote.state)
      }
      setSyncStatus('synced')
      setSyncErrorMsg(null)
      if (showFeedback) {
        showSnackbar({ message: 'Synced latest budgets across devices' })
      }
    } catch (err) {
      if (err instanceof CloudAuthError && err.status === 401) {
        hydratedUserIdRef.current = null
        authUserRef.current = null
        setAuthUser(null)
        setHasLoaded(false)
        return
      }
      if (showFeedback) {
        setSyncStatus('error')
        setSyncErrorMsg('Unable to refresh from cloud')
      }
    }
  }

  // Auto-refresh when returning to the app on another device or tab
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof document === 'undefined') {
      return
    }
    if (!authUser) return

    const onFocus = () => {
      pullLatestFromCloud(false)
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        pullLatestFromCloud(false)
      }
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [authUser])

  const handleAuthSignIn = async (email: string, password: string) => {
    const { user } = await signInCloud(email, password)
    setCloudConfigured(true)
    await hydrateUserFromCloud(user)
    showSnackbar({ message: `Signed in as ${user.email}` })
  }

  const handleAuthSignUp = async (email: string, password: string) => {
    const existingLocal = await loadBudgetState()
    const hasLocal =
      existingLocal.lists.length > 0 || existingLocal.history.length > 0
    const { user } = await signUpCloud(
      email,
      password,
      hasLocal ? existingLocal : undefined
    )
    setCloudConfigured(true)
    await hydrateUserFromCloud(user)
    showSnackbar({
      message: hasLocal
        ? 'Account created and local lists synced to cloud'
        : `Welcome! Syncing enabled for ${user.email}`,
    })
  }

  const handleSignOut = async () => {
    pendingStateRef.current = null
    hydratedUserIdRef.current = null
    authUserRef.current = null
    cloudRevisionRef.current = 0
    await signOutCloud()
    setAuthUser(null)
    setHasLoaded(false)
    setSelectedListId(null)
    setBudgetState(EMPTY_BUDGET_STATE)
  }

  const handleManualSync = () => {
    if (syncStatus === 'error') {
      pendingStateRef.current = latestStateRef.current
      flushCloudQueue()
      return
    }
    pullLatestFromCloud(true)
  }

  // Debounce search by 200ms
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
    accentColor: AccentToken,
    budgetCeilingKobo = 0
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
                {
                  id: createId('sub'),
                  name,
                  accentColor,
                  budgetCeilingKobo: Math.max(0, Math.round(budgetCeilingKobo || 0)),
                  collapsed: false,
                },
              ],
            }
          : l
      ),
    }))
  }

  const handleUpdateSubList = (
    listId: string,
    subListId: string,
    updates: {
      name: string
      accentColor: AccentToken
      budgetCeilingKobo: number
    }
  ) => {
    setBudgetState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId
          ? {
              ...l,
              updatedAt: new Date().toISOString(),
              subLists: l.subLists.map((s) =>
                s.id === subListId
                  ? {
                      ...s,
                      name: updates.name,
                      accentColor: updates.accentColor,
                      budgetCeilingKobo: Math.max(
                        0,
                        Math.round(updates.budgetCeilingKobo || 0)
                      ),
                    }
                  : s
              ),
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
      : aggregateStats.percent >= 85
      ? colors.brandPrimary
      : colors.brandSecondary

  const historyCount = archivedLists.length + budgetState.history.length

  if (authLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#174D36' }}>
        <StatusBar style="light" />
        <BudgetSplashView />
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Ambient background decoration matching built app */}
      <View style={styles.ambientBlobAmber} pointerEvents="none" />
      <View style={styles.ambientBlobGreen} pointerEvents="none" />

      {!authUser ? (
        <AuthGateCard
          configured={cloudConfigured}
          onSignIn={handleAuthSignIn}
          onSignUp={handleAuthSignUp}
        />
      ) : selectedList ? (
        <View style={{ flex: 1 }}>
          {syncStatus === 'error' ? (
            <Pressable
              onPress={handleManualSync}
              style={styles.detailErrorStrip}
              accessibilityRole="button"
            >
              <Text style={styles.detailErrorText} numberOfLines={1}>
                {syncErrorMsg || 'Cloud save paused'} · Tap to retry
              </Text>
            </Pressable>
          ) : null}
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
          onUpdateSubList={handleUpdateSubList}
          onToggleSubListCollapse={handleToggleSubListCollapse}
          onDeleteSubList={handleDeleteSubList}
        />
        </View>
      ) : (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Screen Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.screenTitle}>Budgets</Text>
              <Text style={styles.screenSubtitle} numberOfLines={1}>
                {syncStatus === 'saving'
                  ? 'Saving to cloud...'
                  : syncStatus === 'error'
                  ? 'Sync paused'
                  : 'Personal planner'}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => {
                  setEditingList(null)
                  setListEditorVisible(true)
                }}
                style={({ pressed }) => [
                  styles.primaryAddBtn,
                  pressed && { backgroundColor: '#17472C' },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Create new budget list"
              >
                <Plus size={15} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.primaryAddBtnText}>New list</Text>
              </Pressable>

              <Pressable
                onPress={() => setHeaderMenuVisible(true)}
                style={styles.exportCircleBtn}
                accessibilityRole="button"
                accessibilityLabel="Open menu"
              >
                <MoreHorizontal size={18} color={colors.primaryText} />
              </Pressable>
            </View>
          </View>

          {syncStatus === 'error' ? (
            <Pressable
              onPress={handleManualSync}
              style={styles.detailErrorStrip}
              accessibilityRole="button"
              accessibilityLabel="Retry cloud sync"
            >
              <Text style={styles.detailErrorText} numberOfLines={1}>
                {syncErrorMsg || 'Cloud save paused'} · Tap to retry
              </Text>
            </Pressable>
          ) : null}

          {/* Warm Sand View Switcher matching budgets.tsx */}
          <View style={styles.segmentContainer}>
            <Pressable
              onPress={() => setActiveTab('lists')}
              style={[
                styles.segmentTab,
                activeTab === 'lists' && styles.segmentTabActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'lists' }}
            >
              <Layers
                size={14}
                color={
                  activeTab === 'lists' ? '#142019' : colors.secondaryText
                }
              />
              <Text
                style={[
                  styles.segmentTabText,
                  activeTab === 'lists' && styles.segmentTabTextActive,
                ]}
              >
                Lists ({activeLists.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('calendar')}
              style={[
                styles.segmentTab,
                activeTab === 'calendar' && styles.segmentTabActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'calendar' }}
            >
              <CalendarIcon
                size={14}
                color={
                  activeTab === 'calendar' ? '#142019' : colors.secondaryText
                }
              />
              <Text
                style={[
                  styles.segmentTabText,
                  activeTab === 'calendar' && styles.segmentTabTextActive,
                ]}
              >
                Calendar
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('history')}
              style={[
                styles.segmentTab,
                activeTab === 'history' && styles.segmentTabActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'history' }}
            >
              <History
                size={14}
                color={
                  activeTab === 'history' ? '#142019' : colors.secondaryText
                }
              />
              <Text
                style={[
                  styles.segmentTabText,
                  activeTab === 'history' && styles.segmentTabTextActive,
                ]}
              >
                History ({historyCount})
              </Text>
            </Pressable>
          </View>

          {/* TAB 1: PLANNED BUDGET LISTS */}
          {activeTab === 'lists' && !hasLoaded ? (
            <BudgetSkeletonLoader />
          ) : activeTab === 'lists' && hasLoaded ? (
            activeLists.length === 0 ? (
              <View style={styles.emptyStateCard}>
                <Image
                  source={MASCOT.sleepy}
                  style={styles.emptyMascot}
                  resizeMode="contain"
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                />
                <Text style={styles.emptyTitle}>Start your first budget</Text>
                <Text style={styles.emptySubtitle}>
                  Create lists with item checklists, prices, ceilings, sub-lists,
                  and split sharing. Everything syncs across your devices.
                </Text>

                <Pressable
                  onPress={() => {
                    setEditingList(null)
                    setListEditorVisible(true)
                  }}
                  style={({ pressed }) => [
                    styles.emptyPrimaryBtn,
                    pressed && { backgroundColor: '#17472C' },
                  ]}
                  accessibilityRole="button"
                >
                  <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
                  <Text style={styles.emptyPrimaryBtnText}>
                    Create a budget list
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleLoadSamples}
                  style={styles.emptySecondaryLink}
                  accessibilityRole="button"
                >
                  <Text style={styles.emptySecondaryText}>
                    Load example lists
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.listsTabContent}>
                {/* Total Budget Overview Card */}
                <View style={styles.overviewCard}>
                  <View style={styles.overviewTopRow}>
                    <View style={styles.overviewStatCol}>
                      <Text style={styles.statLabel}>TOTAL BUDGETED</Text>
                      <MoneyText
                        kobo={aggregateStats.totalBudgetedKobo}
                        fontSize={18}
                        lineHeight={24}
                        family="serif"
                      />
                    </View>

                    <View style={styles.overviewStatColRight}>
                      <Text style={styles.statLabel}>ALLOCATED</Text>
                      <MoneyText
                        kobo={aggregateStats.totalPlannedKobo}
                        fontSize={18}
                        lineHeight={24}
                        family="serif"
                        color={
                          aggregateStats.totalBudgetedKobo > 0 &&
                          aggregateStats.totalPlannedKobo >
                            aggregateStats.totalBudgetedKobo
                            ? colors.destructive
                            : colors.primaryText
                        }
                      />
                    </View>
                  </View>

                  {aggregateStats.totalBudgetedKobo > 0 ? (() => {
                    const allocatedPct = Math.round(
                      (aggregateStats.totalPlannedKobo /
                        aggregateStats.totalBudgetedKobo) *
                        100
                    )
                    const overAllocated =
                      aggregateStats.totalPlannedKobo >
                      aggregateStats.totalBudgetedKobo
                    const barFillColor =
                      overAllocated || allocatedPct >= 100
                        ? colors.destructive
                        : allocatedPct >= 85
                        ? colors.brandPrimary
                        : colors.brandSecondary
                    return (
                      <View style={styles.progressBarTrack}>
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.min(allocatedPct, 100)}%`,
                              backgroundColor: barFillColor,
                            },
                          ]}
                        />
                      </View>
                    )
                  })() : null}

                  <View style={styles.overviewFooter}>
                    {aggregateStats.totalBudgetedKobo > 0 ? (
                      <View
                        style={[
                          styles.remainingPill,
                          aggregateStats.isOverBudget && styles.overBudgetPill,
                        ]}
                      >
                        {aggregateStats.isOverBudget ? (
                          <Text style={styles.overBudgetPillText}>
                            Over spent by{' '}
                            <MoneyText
                              kobo={Math.abs(aggregateStats.remainingKobo)}
                              fontSize={10}
                              color={colors.destructive}
                              showSign={false}
                            />
                          </Text>
                        ) : (
                          <Text style={styles.remainingPillText}>
                            <MoneyText
                              kobo={aggregateStats.totalSpentKobo}
                              fontSize={10}
                              color={colors.brandSecondaryText}
                            />{' '}
                            spent ·{' '}
                            <MoneyText
                              kobo={aggregateStats.remainingKobo}
                              fontSize={10}
                              color={colors.brandSecondaryText}
                            />{' '}
                            left
                          </Text>
                        )}
                      </View>
                    ) : (
                      <View style={styles.remainingPill}>
                        <Text style={styles.remainingPillText}>
                          Spent:{' '}
                          <MoneyText
                            kobo={aggregateStats.totalSpentKobo}
                            fontSize={10}
                            color={colors.brandSecondaryText}
                          />
                        </Text>
                      </View>
                    )}

                    <Text style={styles.cycleMetaText}>
                      {activeLists.length}{' '}
                      {activeLists.length === 1 ? 'list' : 'lists'} ·{' '}
                      {aggregateStats.checkedItems}/{aggregateStats.totalItems}{' '}
                      checked
                    </Text>
                  </View>
                </View>

                {/* Search bar + single filter icon */}
                <View style={styles.searchContainer}>
                  <Search size={16} color={colors.secondaryText} />
                  <TextInput
                    value={searchInput}
                    onChangeText={setSearchInput}
                    placeholder="Search lists or items..."
                    placeholderTextColor={colors.secondaryText}
                    style={styles.searchInput}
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
                  <Pressable
                    onPress={() => setFilterMenuVisible(true)}
                    style={[
                      styles.filterIconBtn,
                      periodFilter !== 'all' && styles.filterIconBtnActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Filter by period"
                  >
                    <SlidersHorizontal
                      size={16}
                      color={
                        periodFilter !== 'all'
                          ? colors.brandSecondaryText
                          : colors.secondaryText
                      }
                    />
                    {periodFilter !== 'all' ? (
                      <View style={styles.filterActiveDot} />
                    ) : null}
                  </Pressable>
                </View>

                {/* List Cards */}
                {filteredLists.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyTitle}>No matching budget lists</Text>
                    <Text style={styles.emptySubtitle}>
                      Try clearing your search or switching period filter.
                    </Text>
                  </View>
                ) : (
                  filteredLists.map((list) => {
                    const t = getListTotals(list)
                    const dueSoon = isDueSoon(list.dueDate)
                    const accentHex = categoryColours[list.accentColor]
                    const allocatedPct =
                      t.effectiveCeilingKobo > 0
                        ? Math.round((t.plannedKobo / t.effectiveCeilingKobo) * 100)
                        : 0
                    const overAllocated =
                      t.effectiveCeilingKobo > 0 &&
                      t.plannedKobo > t.effectiveCeilingKobo
                    const barColor =
                      overAllocated || allocatedPct >= 100
                        ? colors.destructive
                        : accentHex

                    return (
                      <Pressable
                        key={list.id}
                        onPress={() => setSelectedListId(list.id)}
                        style={styles.listCard}
                        accessibilityRole="button"
                        accessibilityLabel={`Open ${list.name}`}
                      >
                        <View style={styles.listCardHeader}>
                          <View style={styles.listHeaderLeft}>
                            <View
                              style={[
                                styles.listDotIndicator,
                                { backgroundColor: accentHex },
                              ]}
                            />
                            <View style={{ flex: 1 }}>
                              <View style={styles.listTitleRow}>
                                <Text
                                  style={styles.listNameText}
                                  numberOfLines={1}
                                >
                                  {list.name}
                                </Text>
                                {list.isPinned ? (
                                  <View style={styles.pinnedBadge}>
                                    <Pin
                                      size={10}
                                      color="#FF9500"
                                      fill="#FF9500"
                                    />
                                  </View>
                                ) : null}
                              </View>

                              <View style={styles.listMetaRow}>
                                <Text
                                  style={styles.listSubText}
                                  numberOfLines={1}
                                >
                                  {t.effectiveCeilingKobo > 0 ? (
                                    <>
                                      <Text
                                        style={{
                                          fontFamily: fontFamilies.sansSemiBold,
                                          color: overAllocated
                                            ? colors.destructive
                                            : colors.primaryText,
                                        }}
                                      >
                                        <MoneyText
                                          kobo={t.plannedKobo}
                                          fontSize={10.5}
                                          weight="600"
                                          color={
                                            overAllocated
                                              ? colors.destructive
                                              : colors.primaryText
                                          }
                                        />{' '}
                                        allocated
                                      </Text>{' '}
                                      of{' '}
                                      <MoneyText
                                        kobo={t.effectiveCeilingKobo}
                                        fontSize={10.5}
                                        weight="400"
                                        color={colors.secondaryText}
                                      />
                                    </>
                                  ) : (
                                    <>
                                      Allocated:{' '}
                                      <MoneyText
                                        kobo={t.plannedKobo}
                                        fontSize={10.5}
                                        weight="600"
                                        color={colors.primaryText}
                                      />{' '}
                                      · Open list
                                    </>
                                  )}
                                </Text>
                              </View>

                              <View style={styles.listMetaRow}>
                                <Text
                                  style={styles.listSubMeta}
                                  numberOfLines={1}
                                >
                                  {getPeriodLabel(list.period)} · {t.totalCount}{' '}
                                  {t.totalCount === 1 ? 'item' : 'items'}
                                  {t.effectiveCeilingKobo > 0
                                    ? t.isOverBudget
                                      ? ` · Over spent`
                                      : ''
                                    : ''}
                                  {list.dueDate
                                    ? ` · Due ${formatShortDate(list.dueDate)}`
                                    : ''}
                                </Text>
                                {t.effectiveCeilingKobo > 0 && !t.isOverBudget ? (
                                  <Text style={styles.listSubMeta}>
                                    ·{' '}
                                    <MoneyText
                                      kobo={t.remainingKobo}
                                      fontSize={10}
                                      weight="400"
                                      color={colors.secondaryText}
                                    />{' '}
                                    left
                                  </Text>
                                ) : null}
                                {dueSoon ? <View style={styles.amberDot} /> : null}
                              </View>
                            </View>
                          </View>

                          <View style={styles.listHeaderRight}>
                            {t.effectiveCeilingKobo > 0 ? (
                              <View
                                style={[
                                  styles.listProgressPill,
                                  overAllocated && {
                                    backgroundColor: 'rgba(179, 38, 30, 0.12)',
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.listProgressText,
                                    overAllocated && {
                                      color: colors.destructive,
                                    },
                                  ]}
                                >
                                  {allocatedPct}%
                                </Text>
                              </View>
                            ) : null}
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
                                size={17}
                                color={colors.secondaryText}
                              />
                            </Pressable>
                          </View>
                        </View>

                        {t.effectiveCeilingKobo > 0 ? (
                          <View style={styles.listProgressTrack}>
                            <View
                              style={[
                                styles.listProgressFill,
                                {
                                  width: `${Math.min(allocatedPct, 100)}%`,
                                  backgroundColor: barColor,
                                },
                              ]}
                            />
                          </View>
                        ) : null}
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
              style={[styles.actionSheet, { paddingBottom: sheetBottomPadding }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.dragHandle} />
              <Text style={styles.sheetTitle} numberOfLines={1}>
                {cardMenuTarget.name}
              </Text>

              <Pressable
                onPress={() => {
                  const target = cardMenuTarget
                  setCardMenuTarget(null)
                  setEditingList(target)
                  setListEditorVisible(true)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Pencil size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>Edit list details</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  setSplitListId(id)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Users size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>Split calculator</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handleDuplicateList(id)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Copy size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>Duplicate list</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handlePinToggle(id)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Pin size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>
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
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <FileDown size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>Export CSV</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  const id = cardMenuTarget.id
                  setCardMenuTarget(null)
                  handleArchiveList(id)
                }}
                style={styles.sheetRow}
                accessibilityRole="button"
              >
                <Archive size={18} color={colors.primaryText} />
                <Text style={styles.sheetRowText}>Archive list</Text>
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

      {/* Header Overflow Menu Sheet */}
      <Modal
        visible={headerMenuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setHeaderMenuVisible(false)}
      >
        <View style={styles.actionBackdrop}>
          <FocusBackdrop
            onPress={() => setHeaderMenuVisible(false)}
            accessibilityLabel="Close menu"
          />
          <Pressable
            style={[styles.actionSheet, { paddingBottom: sheetBottomPadding }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.dragHandle} />
            <Text style={styles.sheetTitle}>Planner Menu</Text>
            {authUser ? (
              <Text style={styles.menuAccountText} numberOfLines={1}>
                Signed in as {authUser.email}
              </Text>
            ) : null}

            <Pressable
              onPress={() => {
                setHeaderMenuVisible(false)
                handleManualSync()
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <RefreshCw size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>
                {syncStatus === 'saving' ? 'Syncing...' : 'Sync now'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setHeaderMenuVisible(false)
                setExportDefaultIds(undefined)
                setExportVisible(true)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <FileDown size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Export lists (CSV)</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setHeaderMenuVisible(false)
                handleLoadSamples()
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <Layers size={18} color={colors.primaryText} />
              <Text style={styles.sheetRowText}>Load example lists</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setHeaderMenuVisible(false)
                handleSignOut()
              }}
              style={[styles.sheetRow, { borderBottomWidth: 0 }]}
              accessibilityRole="button"
            >
              <LogOut size={18} color={colors.destructive} />
              <Text style={[styles.sheetRowText, { color: colors.destructive }]}>
                Sign out
              </Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>

      {/* Period Filter Sheet */}
      <Modal
        visible={filterMenuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setFilterMenuVisible(false)}
      >
        <View style={styles.actionBackdrop}>
          <FocusBackdrop
            onPress={() => setFilterMenuVisible(false)}
            accessibilityLabel="Close filter menu"
          />
          <Pressable
            style={[styles.actionSheet, { paddingBottom: sheetBottomPadding }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.dragHandle} />
            <Text style={styles.sheetTitle}>Filter by cycle</Text>

            <Pressable
              onPress={() => {
                setPeriodFilter('all')
                setFilterMenuVisible(false)
              }}
              style={styles.sheetRow}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.sheetRowText,
                  { flex: 1 },
                  periodFilter === 'all' && { color: colors.brandSecondaryText },
                ]}
              >
                All periods
              </Text>
              {periodFilter === 'all' ? (
                <Check size={17} color={colors.brandSecondaryText} />
              ) : null}
            </Pressable>

            {PERIOD_OPTIONS.map((opt, idx) => {
              const selected = periodFilter === opt.value
              const hasDueSoon = dueSoonPeriods.has(opt.value)
              const isLast = idx === PERIOD_OPTIONS.length - 1
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    setPeriodFilter(opt.value)
                    setFilterMenuVisible(false)
                  }}
                  style={[styles.sheetRow, isLast && { borderBottomWidth: 0 }]}
                  accessibilityRole="button"
                >
                  <View style={styles.filterOptionLeft}>
                    <Text
                      style={[
                        styles.sheetRowText,
                        selected && { color: colors.brandSecondaryText },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {hasDueSoon ? <View style={styles.amberDot} /> : null}
                  </View>
                  {selected ? (
                    <Check size={17} color={colors.brandSecondaryText} />
                  ) : null}
                </Pressable>
              )
            })}
          </Pressable>
        </View>
      </Modal>

      {/* 5-Second Undo Snackbar */}
      {snackbar ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.snackbarWrap,
            { bottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.snackbarCard}>
            <Text style={styles.snackbarText} numberOfLines={2}>
              {snackbar.message}
            </Text>
            {snackbar.undoLabel && snackbar.onUndo ? (
              <Pressable
                onPress={snackbar.onUndo}
                style={styles.snackbarUndoBtn}
                accessibilityRole="button"
              >
                <Text style={styles.snackbarUndoText}>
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
  container: {
    flex: 1,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  loadingText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12,
    color: colors.secondaryText,
  },
  detailErrorStrip: {
    backgroundColor: 'rgba(179, 38, 30, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  detailErrorText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    color: colors.destructive,
  },
  syncBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingLeft: 12,
    paddingRight: 6,
    minHeight: 40,
    gap: 8,
  },
  syncStatusPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 36,
  },
  syncStatusText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10.5,
    color: colors.brandSecondaryText,
    flex: 1,
  },
  syncActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  syncIconBtn: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 92,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  screenTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryText,
    letterSpacing: -0.3,
  },
  screenSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exportCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brandSecondary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    minHeight: 40,
    borderRadius: 999,
  },
  primaryAddBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },

  /* View Switcher (matching budgets.tsx) */
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F0E4',
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 9,
  },
  segmentTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentTabText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10.5,
    color: colors.secondaryText,
  },
  segmentTabTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#142019',
  },

  /* Empty State */
  emptyStateCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 10,
    marginTop: 4,
  },
  emptyMascot: {
    width: 140,
    height: 140,
  },
  emptyTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15.5,
    lineHeight: 21,
    color: colors.primaryText,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    lineHeight: 18,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  emptyPrimaryBtn: {
    width: '100%',
    minHeight: 48,
    marginTop: 4,
    backgroundColor: colors.brandSecondary,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  emptyPrimaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  emptySecondaryLink: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  emptySecondaryText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.brandSecondaryText,
  },

  listsTabContent: {
    gap: 12,
  },

  /* Overview Card (matching budgets.tsx) */
  overviewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 12,
  },
  overviewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  overviewStatCol: {
    gap: 3,
  },
  overviewStatColRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  statLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.secondaryText,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#EBE5D8',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  overviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  remainingPill: {
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  remainingPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.brandSecondaryText,
  },
  overBudgetPill: {
    backgroundColor: 'rgba(179, 38, 30, 0.12)',
  },
  overBudgetPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.destructive,
  },
  cycleMetaText: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: colors.secondaryText,
  },

  /* Search bar */
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 14,
    paddingHorizontal: 12,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#EAE6DC',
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
  filterIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterIconBtnActive: {
    backgroundColor: colors.brandSecondaryTint,
  },
  filterActiveDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brandPrimary,
  },
  menuAccountText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: colors.secondaryText,
    marginBottom: 6,
  },
  filterOptionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  /* Period Filter Chips */
  periodChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  periodChip: {
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  periodChipActive: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  periodChipText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: colors.secondaryText,
  },
  periodChipTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#FFFFFF',
  },
  amberDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brandPrimary,
  },

  emptyCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 6,
  },

  /* List Cards (matching budgets.tsx) */
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 10,
  },
  listCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  listDotIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listNameText: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.primaryText,
    flexShrink: 1,
  },
  pinnedBadge: {
    backgroundColor: '#FFF4E5',
    padding: 3,
    borderRadius: 999,
  },
  listMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listSubText: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    color: colors.secondaryText,
    marginTop: 2,
    flexShrink: 1,
  },
  listSubMeta: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 1,
    flexShrink: 1,
  },
  listHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  listProgressPill: {
    backgroundColor: '#F5F0E4',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  listProgressText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    color: colors.primaryText,
  },
  cardMoreBtn: {
    width: 34,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listProgressTrack: {
    height: 6,
    backgroundColor: '#EBE5D8',
    borderRadius: 999,
    overflow: 'hidden',
  },
  listProgressFill: {
    height: '100%',
    borderRadius: 999,
  },

  /* Bottom Sheet */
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

  /* Undo Snackbar */
  snackbarWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    zIndex: 100,
  },
  snackbarCard: {
    backgroundColor: colors.primaryText,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  snackbarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11.5,
    color: '#FBF8F1',
    flex: 1,
  },
  snackbarUndoBtn: {
    minHeight: 34,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  snackbarUndoText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    color: colors.brandPrimary,
  },
})
