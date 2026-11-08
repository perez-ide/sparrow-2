/**
 * Screen 3.3 — Budgets Tab
 * Combining v1 Sparrow Budget core features (Lists, checklist items, envelope budgeting)
 * with v2 Dashboard rhythm (cream surfaces, Lora serif typography, spoon-fed clarity, zero emojis).
 */
import React, { useState, useMemo, useRef, useEffect } from 'react'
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
  Animated,
  PanResponder,
} from 'react-native'
import {
  Plus,
  X,
  Search,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  ShoppingBag,
  Zap,
  Heart,
  Car,
  Tag,
  Calendar,
  AlertCircle,
  Sparkles,
  Trash2,
  Pin,
} from 'lucide-react-native'
import { colors, categoryColours, fontFamilies } from '../../theme/tokens'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTourTarget } from '../../components/tour/AppTour'

interface BudgetItem {
  id: string
  name: string
  amountKobo: number
  checked: boolean
}

interface BudgetList {
  id: string
  name: string
  colour: string
  ceilingKobo: number
  categoryToken: string
  isPinned?: boolean
  items: BudgetItem[]
}

interface CategoryLimit {
  id: string
  name: string
  categoryToken: keyof typeof categoryColours
  spentKobo: number
  allocatedKobo: number
}

const INITIAL_CATEGORY_LIMITS: CategoryLimit[] = [
  {
    id: 'b-1',
    name: 'Food & Groceries',
    categoryToken: 'catGreen',
    spentKobo: 4520000, // ₦45,200
    allocatedKobo: 8000000, // ₦80,000
  },
  {
    id: 'b-2',
    name: 'Eating Out & Snacks',
    categoryToken: 'catOchre',
    spentKobo: 2840000, // ₦28,400
    allocatedKobo: 3500000, // ₦35,000
  },
  {
    id: 'b-3',
    name: 'Electricity & Fuel',
    categoryToken: 'catTeal',
    spentKobo: 3200000, // ₦32,000
    allocatedKobo: 5000000, // ₦50,000
  },
  {
    id: 'b-4',
    name: 'Airtime & Internet',
    categoryToken: 'catSlate',
    spentKobo: 1440000, // ₦14,400
    allocatedKobo: 2000000, // ₦20,000
  },
  {
    id: 'b-5',
    name: 'Family & Black Tax',
    categoryToken: 'catClay',
    spentKobo: 1250000, // ₦12,500
    allocatedKobo: 1500000, // ₦15,000
  },
]

const INITIAL_BUDGET_LISTS: BudgetList[] = [
  {
    id: 'list-1',
    name: 'Market & Foodstuff List',
    colour: categoryColours.catGreen,
    ceilingKobo: 6500000, // ₦65,000
    categoryToken: 'catGreen',
    items: [
      { id: 'item-1-1', name: '50kg Mama Gold Rice', amountKobo: 3500000, checked: true },
      { id: 'item-1-2', name: '5L Kings Cooking Oil', amountKobo: 1450000, checked: true },
      { id: 'item-1-3', name: 'Tomatoes & Pepper Basket', amountKobo: 850000, checked: false },
      { id: 'item-1-4', name: 'Carton of Indomie Noodles', amountKobo: 700000, checked: false },
    ],
  },
  {
    id: 'list-2',
    name: 'Monthly Utility Bills',
    colour: categoryColours.catTeal,
    ceilingKobo: 3000000, // ₦30,000
    categoryToken: 'catTeal',
    items: [
      { id: 'item-2-1', name: 'IKEDC Prepaid Electricity Token', amountKobo: 1500000, checked: true },
      { id: 'item-2-2', name: 'FiberOne Home Unlimited Wifi', amountKobo: 1150000, checked: true },
      { id: 'item-2-3', name: 'Estate Security & Waste Levy', amountKobo: 350000, checked: false },
    ],
  },
  {
    id: 'list-3',
    name: 'Family Upkeep & Black Tax',
    colour: categoryColours.catClay,
    ceilingKobo: 2500000, // ₦25,000
    categoryToken: 'catClay',
    items: [
      { id: 'item-3-1', name: 'Mum monthly upkeep allowance', amountKobo: 1500000, checked: true },
      { id: 'item-3-2', name: 'Junior university pocket money', amountKobo: 1000000, checked: false },
    ],
  },
  {
    id: 'list-4',
    name: 'Detty December & Holiday Travel',
    colour: categoryColours.catOchre,
    ceilingKobo: 8000000, // ₦80,000
    categoryToken: 'catOchre',
    items: [
      { id: 'item-4-1', name: 'Interstate travel bus booking', amountKobo: 2200000, checked: true },
      { id: 'item-4-2', name: 'Concert & festival ticket', amountKobo: 3500000, checked: false },
      { id: 'item-4-3', name: 'Friends hangout & drinks reserve', amountKobo: 2300000, checked: false },
    ],
  },
]

function SwipeableBudgetListCard({
  list,
  isExpanded,
  onToggleExpand,
  onToggleItem,
  onAddItem,
  onPin,
  onDelete,
}: {
  list: BudgetList
  isExpanded: boolean
  onToggleExpand: () => void
  onToggleItem: (itemId: string) => void
  onAddItem: () => void
  onPin: () => void
  onDelete: () => void
}) {
  const OPEN_OFFSET = 76
  const panX = useRef(new Animated.Value(0)).current
  const restOffset = useRef(0)

  const snapTo = (toValue: number) => {
    restOffset.current = toValue
    Animated.spring(panX, {
      toValue,
      useNativeDriver: true,
      friction: 9,
      tension: 60,
    }).start()
  }

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, g) => {
          const raw = restOffset.current + g.dx
          // Rubber-band resistance past OPEN_OFFSET
          const limit = OPEN_OFFSET
          let next = raw
          if (raw > limit) {
            next = limit + (raw - limit) * 0.25
          } else if (raw < -limit) {
            next = -limit + (raw + limit) * 0.25
          }
          panX.setValue(next)
        },
        onPanResponderRelease: (_, g) => {
          const final = restOffset.current + g.dx
          if (final > OPEN_OFFSET / 2 || g.vx > 0.5) {
            snapTo(restOffset.current < 0 ? 0 : OPEN_OFFSET)
          } else if (final < -OPEN_OFFSET / 2 || g.vx < -0.5) {
            snapTo(restOffset.current > 0 ? 0 : -OPEN_OFFSET)
          } else {
            snapTo(0)
          }
        },
        onPanResponderTerminate: () => snapTo(0),
      }),
    [panX]
  )

  const closeSwipe = () => snapTo(0)

  // Fade in only the action being revealed
  const pinOpacity = panX.interpolate({
    inputRange: [0, 20, OPEN_OFFSET],
    outputRange: [0, 0.5, 1],
    extrapolate: 'clamp',
  })
  const deleteOpacity = panX.interpolate({
    inputRange: [-OPEN_OFFSET, -20, 0],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp',
  })

  const listSpentKobo = list.items
    .filter((i) => i.checked)
    .reduce((sum, i) => sum + i.amountKobo, 0)
  const listCeilingKobo = list.ceilingKobo
  const listProgress =
    listCeilingKobo > 0 ? Math.round((listSpentKobo / listCeilingKobo) * 100) : 0
  const listRemainingKobo = Math.max(listCeilingKobo - listSpentKobo, 0)

  const handleCardHeaderPress = () => {
    if (restOffset.current !== 0) {
      closeSwipe()
      return
    }
    onToggleExpand()
  }

  return (
    <View style={styles.swipeRowWrapper}>
      {/* Revealed on swipe right: Pin to top (Apple Orange #FF9500) */}
      <Animated.View
        style={[
          styles.leftActionContainer,
          { opacity: pinOpacity },
        ]}
      >
        <Pressable
          style={styles.actionPressable}
          onPress={() => {
            closeSwipe()
            onPin()
          }}
          accessibilityRole="button"
          accessibilityLabel={list.isPinned ? 'Unpin list' : 'Pin to top'}
        >
          <Pin
            size={22}
            color="#FFFFFF"
            strokeWidth={2.4}
            fill={list.isPinned ? '#FFFFFF' : 'none'}
          />
        </Pressable>
      </Animated.View>

      {/* Revealed on swipe left: Delete (Apple Red #FF3B30) */}
      <Animated.View
        style={[
          styles.rightActionContainer,
          { opacity: deleteOpacity },
        ]}
      >
        <Pressable
          style={styles.actionPressable}
          onPress={() => {
            closeSwipe()
            onDelete()
          }}
          accessibilityRole="button"
          accessibilityLabel="Delete list"
        >
          <Trash2 size={22} color="#FFFFFF" strokeWidth={2.3} />
        </Pressable>
      </Animated.View>

      {/* Foreground List Card */}
      <Animated.View
        style={[
          styles.listCard,
          {
            transform: [{ translateX: panX }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Header Row */}
        <Pressable
          style={styles.listCardHeader}
          onPress={handleCardHeaderPress}
          accessibilityRole="button"
        >
          <View style={styles.listHeaderLeft}>
            <View
              style={[
                styles.listDotIndicator,
                { backgroundColor: list.colour },
              ]}
            />
            <View style={{ flex: 1 }}>
              <View style={styles.listTitleRow}>
                <Text style={styles.listNameText}>{list.name}</Text>
                {list.isPinned && (
                  <View style={styles.pinnedBadge}>
                    <Pin size={10} color="#FF9500" fill="#FF9500" />
                  </View>
                )}
              </View>
              <Text style={styles.listSubText}>
                ₦{(listSpentKobo / 100).toLocaleString()} of ₦
                {(listCeilingKobo / 100).toLocaleString()} ·{' '}
                {listRemainingKobo > 0
                  ? `₦${(listRemainingKobo / 100).toLocaleString()} left`
                  : 'Limit reached'}
              </Text>
            </View>
          </View>

          <View style={styles.listHeaderRight}>
            <View style={styles.listProgressPill}>
              <Text style={styles.listProgressText}>{listProgress}%</Text>
            </View>
            {isExpanded ? (
              <ChevronUp size={16} color={colors.secondaryText} />
            ) : (
              <ChevronDown size={16} color={colors.secondaryText} />
            )}
          </View>
        </Pressable>

        {/* Progress track */}
        <View style={styles.listProgressTrack}>
          <View
            style={[
              styles.listProgressFill,
              {
                width: `${Math.min(listProgress, 100)}%`,
                backgroundColor: list.colour,
              },
            ]}
          />
        </View>

        {/* Expanded Items Checklist */}
        {isExpanded && (
          <View style={styles.listItemsContainer}>
            <View style={styles.itemsDivider} />

            {list.items.map((item) => (
              <Pressable
                key={item.id}
                style={styles.itemRow}
                onPress={() => onToggleItem(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.checked }}
              >
                <View
                  style={[
                    styles.checkboxSquare,
                    item.checked && styles.checkboxSquareChecked,
                  ]}
                >
                  {item.checked && (
                    <Check size={11} color="#FFFFFF" strokeWidth={2.6} />
                  )}
                </View>

                <Text
                  style={[
                    styles.itemNameText,
                    item.checked && styles.itemNameChecked,
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>

                <Text
                  style={[
                    styles.itemAmountText,
                    item.checked && styles.itemAmountChecked,
                  ]}
                >
                  ₦{(item.amountKobo / 100).toLocaleString()}
                </Text>
              </Pressable>
            ))}

            {/* Add Item Row */}
            <Pressable
              style={styles.addItemBtn}
              onPress={onAddItem}
              accessibilityRole="button"
            >
              <Plus size={14} color="#1F5D3A" strokeWidth={2.4} />
              <Text style={styles.addItemBtnText}>Add item to this list</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>
    </View>
  )
}

export default function BudgetsScreen() {
  const budgetListsTarget = useTourTarget('budget-lists')
  const [activeTab, setActiveTab] = useState<'lists' | 'categories'>('lists')
  const [search, setSearch] = useState('')
  const [budgetLists, setBudgetLists] = useState<BudgetList[]>(INITIAL_BUDGET_LISTS)
  const [categories, setCategories] = useState<CategoryLimit[]>(INITIAL_CATEGORY_LIMITS)
  const [expandedListIds, setExpandedListIds] = useState<Record<string, boolean>>({
    'list-1': true, // Keep first list open by default
  })

  // Modals
  const [newListModalVisible, setNewListModalVisible] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [newListCeiling, setNewListCeiling] = useState('')

  const [newCatModalVisible, setNewCatModalVisible] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatLimit, setNewCatLimit] = useState('')

  const [newItemModalVisible, setNewItemModalVisible] = useState(false)
  const [targetListId, setTargetListId] = useState<string | null>(null)
  const [newItemName, setNewItemName] = useState('')
  const [newItemAmount, setNewItemAmount] = useState('')

  // Overview calculations (from v1 DashboardCard)
  const totalBudgetedKobo = useMemo(() => {
    return categories.reduce((sum, c) => sum + c.allocatedKobo, 0)
  }, [categories])

  const totalSpentKobo = useMemo(() => {
    return categories.reduce((sum, c) => sum + c.spentKobo, 0)
  }, [categories])

  const remainingKobo = Math.max(totalBudgetedKobo - totalSpentKobo, 0)
  const overallPercent = totalBudgetedKobo > 0
    ? Math.round((totalSpentKobo / totalBudgetedKobo) * 100)
    : 0

  const toggleListExpanded = (listId: string) => {
    setExpandedListIds((prev) => ({
      ...prev,
      [listId]: !prev[listId],
    }))
  }

  const toggleItemChecked = (listId: string, itemId: string) => {
    setBudgetLists((prevLists) =>
      prevLists.map((list) => {
        if (list.id !== listId) return list
        return {
          ...list,
          items: list.items.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          ),
        }
      })
    )
  }

  const handleCreateNewList = () => {
    const ceilingNaira = parseInt(newListCeiling.replace(/[^0-9]/g, ''), 10)
    if (!newListName.trim() || !ceilingNaira) return

    const newList: BudgetList = {
      id: `list-${Date.now()}`,
      name: newListName.trim(),
      colour: categoryColours.catTeal,
      ceilingKobo: ceilingNaira * 100,
      categoryToken: 'catTeal',
      items: [],
    }

    setBudgetLists((prev) => [newList, ...prev])
    setExpandedListIds((prev) => ({ ...prev, [newList.id]: true }))
    setNewListName('')
    setNewListCeiling('')
    setNewListModalVisible(false)
  }

  const handleAddItemToList = () => {
    if (!targetListId) return
    const amountNaira = parseInt(newItemAmount.replace(/[^0-9]/g, ''), 10)
    if (!newItemName.trim() || !amountNaira) return

    const newItem: BudgetItem = {
      id: `item-${Date.now()}`,
      name: newItemName.trim(),
      amountKobo: amountNaira * 100,
      checked: false,
    }

    setBudgetLists((prevLists) =>
      prevLists.map((list) => {
        if (list.id !== targetListId) return list
        return {
          ...list,
          items: [...list.items, newItem],
        }
      })
    )

    setNewItemName('')
    setNewItemAmount('')
    setTargetListId(null)
    setNewItemModalVisible(false)
  }

  const handleAddCategory = () => {
    const limitNaira = parseInt(newCatLimit.replace(/[^0-9]/g, ''), 10)
    if (!newCatName.trim() || !limitNaira) return
    setCategories((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        name: newCatName.trim(),
        categoryToken: 'catGreen',
        spentKobo: 0,
        allocatedKobo: limitNaira * 100,
      },
    ])
    setNewCatName('')
    setNewCatLimit('')
    setNewCatModalVisible(false)
  }

  const handleTogglePin = (listId: string) => {
    setBudgetLists((prevLists) =>
      prevLists.map((list) =>
        list.id === listId ? { ...list, isPinned: !list.isPinned } : list
      )
    )
  }

  const handleDeleteList = (listId: string) => {
    setBudgetLists((prevLists) =>
      prevLists.filter((list) => list.id !== listId)
    )
  }

  // Filtered lists by search and sorted with pinned items first
  const filteredLists = useMemo(() => {
    let lists = budgetLists
    if (search.trim()) {
      const q = search.toLowerCase()
      lists = lists.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.items.some((i) => i.name.toLowerCase().includes(q))
      )
    }
    return [...lists].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return 0
    })
  }, [budgetLists, search])

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories
    const q = search.toLowerCase()
    return categories.filter((c) => c.name.toLowerCase().includes(q))
  }, [categories, search])

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FBF8F1" />

      {/* Ambient background decoration */}
      <View style={styles.ambientBlobAmber} pointerEvents="none" />
      <View style={styles.ambientBlobGreen} pointerEvents="none" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.screenTitle}>Budgets</Text>
            <Text style={styles.screenSubtitle}>
              Nov 2026 · Planning & envelope tracker
            </Text>
          </View>

          <Pressable
            style={styles.primaryAddBtn}
            onPress={() => {
              if (activeTab === 'lists') {
                setNewListModalVisible(true)
              } else {
                setNewCatModalVisible(true)
              }
            }}
            accessibilityRole="button"
          >
            <Plus size={15} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.primaryAddBtnText}>
              {activeTab === 'lists' ? 'New list' : 'Add limit'}
            </Text>
          </Pressable>
        </View>

        {/* Total Budget Overview Card (v1 DashboardCard feature) */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewTopRow}>
            <View style={styles.overviewStatCol}>
              <Text style={styles.statLabel}>MONTHLY BUDGET</Text>
              <Text style={styles.statValue}>
                ₦{(totalBudgetedKobo / 100).toLocaleString()}
              </Text>
            </View>

            <View style={styles.overviewStatColRight}>
              <Text style={styles.statLabel}>SPENT SO FAR</Text>
              <Text style={styles.statValue}>
                ₦{(totalSpentKobo / 100).toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.min(overallPercent, 100)}%`,
                  backgroundColor:
                    overallPercent >= 85
                      ? colors.brandPrimary
                      : colors.brandSecondary,
                },
              ]}
            />
          </View>

          {/* Overview Footer */}
          <View style={styles.overviewFooter}>
            <View style={styles.remainingPill}>
              <Text style={styles.remainingPillText}>
                ₦{(remainingKobo / 100).toLocaleString()} remaining
              </Text>
            </View>
            <Text style={styles.cycleMetaText}>
              {budgetLists.length} active lists · 12 days left
            </Text>
          </View>
        </View>

        {/* Search bar */}
        <View style={styles.searchContainer}>
          <Search size={16} color={colors.secondaryText} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search lists, shopping items or limits..."
            placeholderTextColor={colors.secondaryText}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <X size={16} color={colors.secondaryText} />
            </Pressable>
          )}
        </View>

        {/* View Switcher: Planned Lists vs Category Limits */}
        <View style={styles.segmentContainer}>
          <Pressable
            style={[
              styles.segmentTab,
              activeTab === 'lists' && styles.segmentTabActive,
            ]}
            onPress={() => setActiveTab('lists')}
          >
            <Layers
              size={14}
              color={activeTab === 'lists' ? '#142019' : colors.secondaryText}
            />
            <Text
              style={[
                styles.segmentTabText,
                activeTab === 'lists' && styles.segmentTabTextActive,
              ]}
            >
              Planned Lists ({budgetLists.length})
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.segmentTab,
              activeTab === 'categories' && styles.segmentTabActive,
            ]}
            onPress={() => setActiveTab('categories')}
          >
            <Tag
              size={14}
              color={
                activeTab === 'categories' ? '#142019' : colors.secondaryText
              }
            />
            <Text
              style={[
                styles.segmentTabText,
                activeTab === 'categories' && styles.segmentTabTextActive,
              ]}
            >
              Category Limits ({categories.length})
            </Text>
          </Pressable>
        </View>

        {/* TAB 1: PLANNED BUDGET LISTS (v1 Core Feature with Apple-Style Swipe) */}
        {activeTab === 'lists' && (
          <View style={styles.listsContainer}>
            <View style={styles.swipeHintRow}>
              <Sparkles size={12} color={colors.secondaryText} />
              <Text style={styles.swipeHintText}>
                Swipe right to pin to top · Swipe left to delete
              </Text>
            </View>

            {filteredLists.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No budget lists found</Text>
                <Text style={styles.emptySubtitle}>
                  Create a new shopping list or sinking fund to stay on budget.
                </Text>
              </View>
            ) : (
              filteredLists.map((list, idx) => (
                <View
                  key={list.id}
                  {...(idx === 0 ? budgetListsTarget : {})}
                >
                <SwipeableBudgetListCard
                  list={list}
                  isExpanded={!!expandedListIds[list.id]}
                  onToggleExpand={() => toggleListExpanded(list.id)}
                  onToggleItem={(itemId) => toggleItemChecked(list.id, itemId)}
                  onAddItem={() => {
                    setTargetListId(list.id)
                    setNewItemModalVisible(true)
                  }}
                  onPin={() => handleTogglePin(list.id)}
                  onDelete={() => handleDeleteList(list.id)}
                />
                </View>
              ))
            )}
          </View>
        )}

        {/* TAB 2: MONTHLY CATEGORY LIMITS */}
        {activeTab === 'categories' && (
          <View style={styles.categoriesContainer}>
            {filteredCategories.map((item) => {
              const percent = Math.round(
                (item.spentKobo / Math.max(item.allocatedKobo, 1)) * 100
              )
              const catColor = categoryColours[item.categoryToken]

              return (
                <View key={item.id} style={styles.budgetCard}>
                  {/* 8px vertical accent bar */}
                  <View
                    style={[styles.accentBar, { backgroundColor: catColor }]}
                  />

                  <View style={styles.cardMain}>
                    <View style={styles.cardHeader}>
                      <Text style={styles.categoryName}>{item.name}</Text>
                      <View
                        style={[
                          styles.categoryPercentPill,
                          percent >= 85 && styles.categoryPercentPillHigh,
                        ]}
                      >
                        <Text
                          style={[
                            styles.percentLabel,
                            percent >= 85 && styles.percentLabelHigh,
                          ]}
                        >
                          {percent}%
                        </Text>
                      </View>
                    </View>

                    {/* Progress bar */}
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            backgroundColor:
                              percent >= 85
                                ? colors.brandPrimary
                                : colors.brandSecondary,
                            width: `${Math.min(percent, 100)}%`,
                          },
                        ]}
                      />
                    </View>

                    <View style={styles.amountsRow}>
                      <Text style={styles.spentLabel}>
                        Spent: ₦{(item.spentKobo / 100).toLocaleString()}
                      </Text>
                      <Text style={styles.limitLabel}>
                        of ₦{(item.allocatedKobo / 100).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                </View>
              )
            })}
          </View>
        )}
      </ScrollView>

      {/* Modal 1: Create New List */}
      <Modal
        visible={newListModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNewListModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setNewListModalVisible(false)} />
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create budget list</Text>
              <Pressable
                style={styles.modalCloseCircle}
                onPress={() => setNewListModalVisible(false)}
              >
                <X size={16} color={colors.primaryText} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>LIST NAME</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Weekly Market, Detty Dec, Car Repairs"
              placeholderTextColor={colors.secondaryText}
              value={newListName}
              onChangeText={setNewListName}
            />

            <Text style={styles.modalLabel}>BUDGET CEILING (₦)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 50000"
              placeholderTextColor={colors.secondaryText}
              keyboardType="numeric"
              value={newListCeiling}
              onChangeText={setNewListCeiling}
            />

            <Pressable
              style={styles.modalPrimaryBtn}
              onPress={handleCreateNewList}
            >
              <Text style={styles.modalPrimaryBtnText}>Create list</Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>

      {/* Modal 2: Add Item to List */}
      <Modal
        visible={newItemModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNewItemModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setNewItemModalVisible(false)} />
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add item to list</Text>
              <Pressable
                style={styles.modalCloseCircle}
                onPress={() => setNewItemModalVisible(false)}
              >
                <X size={16} color={colors.primaryText} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>ITEM NAME</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Basket of Tomatoes, Petrol 20L"
              placeholderTextColor={colors.secondaryText}
              value={newItemName}
              onChangeText={setNewItemName}
            />

            <Text style={styles.modalLabel}>ESTIMATED COST (₦)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 8500"
              placeholderTextColor={colors.secondaryText}
              keyboardType="numeric"
              value={newItemAmount}
              onChangeText={setNewItemAmount}
            />

            <Pressable
              style={styles.modalPrimaryBtn}
              onPress={handleAddItemToList}
            >
              <Text style={styles.modalPrimaryBtnText}>Save item</Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>

      {/* Modal 3: Add Category Limit */}
      <Modal
        visible={newCatModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNewCatModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <FocusBackdrop onPress={() => setNewCatModalVisible(false)} />
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New category limit</Text>
              <Pressable
                style={styles.modalCloseCircle}
                onPress={() => setNewCatModalVisible(false)}
              >
                <X size={16} color={colors.primaryText} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>CATEGORY NAME</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Ajo / Thrift, Healthcare"
              placeholderTextColor={colors.secondaryText}
              value={newCatName}
              onChangeText={setNewCatName}
            />

            <Text style={styles.modalLabel}>MONTHLY LIMIT (₦)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 25000"
              placeholderTextColor={colors.secondaryText}
              keyboardType="numeric"
              value={newCatLimit}
              onChangeText={setNewCatLimit}
            />

            <Pressable
              style={styles.modalPrimaryBtn}
              onPress={handleAddCategory}
            >
              <Text style={styles.modalPrimaryBtnText}>Save limit</Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>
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
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 96,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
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
  primaryAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brandSecondary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  primaryAddBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },

  /* Overview Card (v1 DashboardCard) */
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
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors.secondaryText,
  },
  statValue: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryText,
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
  },
  remainingPill: {
    backgroundColor: colors.brandSecondaryTint,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  remainingPillText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.brandSecondaryText,
  },
  cycleMetaText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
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
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.primaryText,
    padding: 0,
  },

  /* View Switcher */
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
    gap: 6,
    paddingVertical: 7,
    borderRadius: 9,
  },
  segmentTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentTabText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12,
    color: colors.secondaryText,
  },
  segmentTabTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#142019',
  },

  /* Lists Container */
  listsContainer: {
    gap: 12,
  },
  swipeHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 2,
    marginBottom: 2,
  },
  swipeHintText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11.5,
    color: '#847966',
  },
  swipeRowWrapper: {
    position: 'relative',
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  leftActionContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 76,
    backgroundColor: '#FF9500', // Apple Orange (pin)
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  rightActionContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 76,
    backgroundColor: '#FF3B30', // Apple Red (delete)
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
  },
  actionPressable: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pinnedBadge: {
    backgroundColor: '#FFF4E5',
    padding: 3,
    borderRadius: 999,
  },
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
    marginRight: 10,
  },
  listDotIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  listNameText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: colors.primaryText,
  },
  listSubText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
  },
  listHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listProgressPill: {
    backgroundColor: '#F5F0E4',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  listProgressText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.primaryText,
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
  listItemsContainer: {
    gap: 8,
    marginTop: 4,
  },
  itemsDivider: {
    height: 1,
    backgroundColor: '#F0ECE1',
    marginVertical: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
  },
  checkboxSquare: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#C6BEAF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSquareChecked: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  itemNameText: {
    flex: 1,
    fontFamily: fontFamilies.sans,
    fontSize: 13.5,
    color: colors.primaryText,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: colors.secondaryText,
  },
  itemAmountText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    color: colors.primaryText,
  },
  itemAmountChecked: {
    textDecorationLine: 'line-through',
    color: colors.secondaryText,
  },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    marginTop: 4,
  },
  addItemBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: colors.brandSecondaryText,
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
  emptyTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 16,
    color: colors.primaryText,
  },
  emptySubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.secondaryText,
    textAlign: 'center',
  },

  /* Categories Container */
  categoriesContainer: {
    gap: 10,
  },
  budgetCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EAE6DC',
  },
  accentBar: {
    width: 7,
  },
  cardMain: {
    flex: 1,
    padding: 15,
    gap: 9,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: colors.primaryText,
  },
  categoryPercentPill: {
    backgroundColor: '#F5F0E4',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  categoryPercentPillHigh: {
    backgroundColor: colors.brandPrimaryTint,
  },
  percentLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.primaryText,
  },
  percentLabelHigh: {
    color: colors.brandPrimaryText,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#EBE5D8',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spentLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.secondaryText,
  },
  limitLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12,
    color: colors.primaryText,
  },

  /* Modals */
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 19,
    color: colors.primaryText,
  },
  modalCloseCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F5F1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors.secondaryText,
  },
  modalInput: {
    backgroundColor: '#FAF7EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    color: colors.primaryText,
  },
  modalPrimaryBtn: {
    backgroundColor: colors.brandSecondary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  modalPrimaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
})
