import React, { useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react-native'
import { useTheme } from '../../theme/tokens'
import MoneyText from '../MoneyText'
import {
  BudgetList,
  formatShortDate,
  getListTotals,
  getPeriodLabel,
  getTodayYmd,
  parseYmdLocal,
  toYmd,
} from '../types'

interface CalendarViewProps {
  lists: BudgetList[]
  onOpenList: (listId: string) => void
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarView({ lists, onOpenList }: CalendarViewProps) {
  const { colors, categoryColors, fontFamilies, radii } = useTheme()
  const todayYmd = getTodayYmd()
  const now = new Date()

  const [cursorYear, setCursorYear] = useState(now.getFullYear())
  const [cursorMonth, setCursorMonth] = useState(now.getMonth())
  const [selectedYmd, setSelectedYmd] = useState(todayYmd)

  const activeLists = useMemo(() => lists.filter((l) => !l.isArchived), [lists])

  // Map YYYY-MM-DD -> lists due on that day + lists with checked items on that day
  const dayMap = useMemo(() => {
    const map = new Map<
      string,
      { dueLists: BudgetList[]; activityLists: BudgetList[] }
    >()

    const ensure = (ymd: string) => {
      let entry = map.get(ymd)
      if (!entry) {
        entry = { dueLists: [], activityLists: [] }
        map.set(ymd, entry)
      }
      return entry
    }

    for (const list of activeLists) {
      if (list.dueDate && parseYmdLocal(list.dueDate)) {
        ensure(list.dueDate).dueLists.push(list)
      }
      for (const item of list.items) {
        if (item.checked && item.checkedAt) {
          const itemYmd = item.checkedAt.slice(0, 10)
          if (parseYmdLocal(itemYmd)) {
            const entry = ensure(itemYmd)
            if (!entry.activityLists.some((l) => l.id === list.id)) {
              entry.activityLists.push(list)
            }
          }
        }
      }
    }

    return map
  }, [activeLists])

  const monthTitle = useMemo(() => {
    const d = new Date(cursorYear, cursorMonth, 1)
    return d.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })
  }, [cursorYear, cursorMonth])

  const cells = useMemo(() => {
    const firstDay = new Date(cursorYear, cursorMonth, 1)
    const startWeekday = firstDay.getDay()
    const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate()

    const grid: Array<{ day: number | null; ymd: string | null }> = []
    for (let i = 0; i < startWeekday; i++) {
      grid.push({ day: null, ymd: null })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      grid.push({
        day: d,
        ymd: toYmd(new Date(cursorYear, cursorMonth, d)),
      })
    }
    while (grid.length % 7 !== 0) {
      grid.push({ day: null, ymd: null })
    }
    return grid
  }, [cursorYear, cursorMonth])

  const stepMonth = (delta: number) => {
    const next = new Date(cursorYear, cursorMonth + delta, 1)
    setCursorYear(next.getFullYear())
    setCursorMonth(next.getMonth())
  }

  const jumpToToday = () => {
    const t = new Date()
    setCursorYear(t.getFullYear())
    setCursorMonth(t.getMonth())
    setSelectedYmd(todayYmd)
  }

  const selectedEntry = dayMap.get(selectedYmd)
  const selectedCombined = useMemo(() => {
    if (!selectedEntry) return []
    const seen = new Set<string>()
    const result: { list: BudgetList; reason: 'due' | 'activity' }[] = []
    for (const l of selectedEntry.dueLists) {
      seen.add(l.id)
      result.push({ list: l, reason: 'due' })
    }
    for (const l of selectedEntry.activityLists) {
      if (!seen.has(l.id)) {
        result.push({ list: l, reason: 'activity' })
      }
    }
    return result
  }, [selectedEntry])

  const upcomingDue = useMemo(() => {
    return activeLists
      .filter((l) => Boolean(l.dueDate))
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
      .slice(0, 5)
  }, [activeLists])

  const selectedLabel = useMemo(() => {
    const d = parseYmdLocal(selectedYmd)
    if (!d) return selectedYmd
    return d.toLocaleDateString('en-NG', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
  }, [selectedYmd])

  return (
    <View style={styles.container}>
      {/* Month Calendar Card */}
      <View
        style={[
          styles.calendarCard,
          {
            backgroundColor: colors.cardBackground,
            borderColor: colors.separator,
            borderRadius: radii.radius12,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.monthHeader}>
          <Pressable
            onPress={() => stepMonth(-1)}
            style={styles.navBtn}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
          >
            <ChevronLeft size={20} color={colors.primaryText} />
          </Pressable>

          <Pressable
            onPress={jumpToToday}
            style={styles.monthTitleBtn}
            accessibilityRole="button"
            accessibilityLabel={`${monthTitle}. Tap to jump to today.`}
          >
            <Text
              style={[
                styles.monthTitle,
                { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
              ]}
            >
              {monthTitle}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => stepMonth(1)}
            style={styles.navBtn}
            accessibilityRole="button"
            accessibilityLabel="Next month"
          >
            <ChevronRight size={20} color={colors.primaryText} />
          </Pressable>
        </View>

        {/* Weekday Row */}
        <View style={styles.weekRow}>
          {WEEKDAYS.map((wd) => (
            <View key={wd} style={styles.weekCell}>
              <Text
                style={[
                  styles.weekText,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                {wd}
              </Text>
            </View>
          ))}
        </View>

        {/* Day Grid */}
        <View style={styles.gridWrap}>
          {cells.map((cell, index) => {
            if (!cell.day || !cell.ymd) {
              return <View key={`empty-${index}`} style={styles.daySlot} />
            }

            const entry = dayMap.get(cell.ymd)
            const isSelected = cell.ymd === selectedYmd
            const isToday = cell.ymd === todayYmd
            const hasDue = (entry?.dueLists.length || 0) > 0

            const dotLists: BudgetList[] = []
            if (entry) {
              for (const l of [...entry.dueLists, ...entry.activityLists]) {
                if (!dotLists.some((existing) => existing.id === l.id)) {
                  dotLists.push(l)
                }
              }
            }
            const visibleDots = dotLists.slice(0, 3)
            const extraCount = dotLists.length - visibleDots.length

            return (
              <Pressable
                key={cell.ymd}
                onPress={() => setSelectedYmd(cell.ymd!)}
                style={styles.daySlot}
                accessibilityRole="button"
                accessibilityLabel={`${cell.ymd}${hasDue ? ', due date' : ''}`}
                accessibilityState={{ selected: isSelected }}
              >
                <View
                  style={[
                    styles.dayCircle,
                    {
                      backgroundColor: isSelected
                        ? colors.brandPrimaryTint
                        : 'transparent',
                      borderWidth: hasDue && !isSelected ? 1 : isToday && !isSelected ? 1 : 0,
                      borderColor: hasDue
                        ? colors.borderStrong
                        : colors.brandSecondaryText,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      {
                        fontFamily:
                          isSelected || isToday
                            ? fontFamilies.sansSemiBold
                            : fontFamilies.sans,
                        color: isSelected
                          ? colors.brandPrimaryText
                          : isToday
                          ? colors.brandSecondaryText
                          : colors.primaryText,
                      },
                    ]}
                  >
                    {cell.day}
                  </Text>
                </View>

                <View style={styles.dotsRow}>
                  {visibleDots.map((l) => (
                    <View
                      key={l.id}
                      style={[
                        styles.dot,
                        { backgroundColor: categoryColors[l.accentColor] },
                      ]}
                    />
                  ))}
                  {extraCount > 0 ? (
                    <Text
                      style={[
                        styles.extraDots,
                        { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                      ]}
                    >
                      +{extraCount}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Selected Date Events */}
      <View style={styles.sectionBlock}>
        <Text
          style={[
            styles.sectionHeading,
            { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
          ]}
        >
          {selectedLabel}
        </Text>

        {selectedCombined.length === 0 ? (
          <View
            style={[
              styles.emptyDayCard,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.separator,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <CalendarIcon size={18} color={colors.secondaryText} />
            <Text
              style={[
                styles.emptyDayText,
                { fontFamily: fontFamilies.sans, color: colors.secondaryText },
              ]}
            >
              No budgets due or checked items on this date.
            </Text>
          </View>
        ) : (
          selectedCombined.map(({ list, reason }) => {
            const totals = getListTotals(list)
            return (
              <Pressable
                key={list.id}
                onPress={() => onOpenList(list.id)}
                style={[
                  styles.eventCard,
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
                    styles.accentBar,
                    { backgroundColor: categoryColors[list.accentColor] },
                  ]}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[
                      styles.eventTitle,
                      { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                    ]}
                    numberOfLines={1}
                  >
                    {list.name}
                  </Text>
                  <Text
                    style={[
                      styles.eventCaption,
                      { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                    ]}
                  >
                    {reason === 'due' ? 'Due date' : 'Items checked'} ·{' '}
                    {getPeriodLabel(list.period)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <MoneyText kobo={totals.spentKobo} fontSize={15} />
                  {totals.effectiveCeilingKobo > 0 ? (
                    <MoneyText
                      kobo={totals.effectiveCeilingKobo}
                      fontSize={12}
                      weight="400"
                      color={colors.secondaryText}
                    />
                  ) : null}
                </View>
              </Pressable>
            )
          })
        )}
      </View>

      {/* Upcoming Due Dates */}
      {upcomingDue.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text
            style={[
              styles.sectionHeading,
              { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
            ]}
          >
            Upcoming due dates
          </Text>
          {upcomingDue.map((list) => {
            const totals = getListTotals(list)
            return (
              <Pressable
                key={list.id}
                onPress={() => onOpenList(list.id)}
                style={[
                  styles.eventCard,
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
                    styles.accentBar,
                    { backgroundColor: categoryColors[list.accentColor] },
                  ]}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[
                      styles.eventTitle,
                      { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                    ]}
                    numberOfLines={1}
                  >
                    {list.name}
                  </Text>
                  <Text
                    style={[
                      styles.eventCaption,
                      { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                    ]}
                  >
                    Due {list.dueDate ? formatShortDate(list.dueDate) : ''} ·{' '}
                    {getPeriodLabel(list.period)}
                  </Text>
                </View>
                <MoneyText
                  kobo={totals.spentKobo}
                  fontSize={15}
                  color={colors.primaryText}
                />
              </Pressable>
            )
          })}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  calendarCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleBtn: {
    minHeight: 44,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 20,
    lineHeight: 26,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekCell: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekText: {
    fontSize: 12,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  daySlot: {
    width: '14.285%',
    minHeight: 48,
    alignItems: 'center',
    paddingVertical: 2,
    gap: 2,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    fontSize: 14,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 8,
    gap: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  extraDots: {
    fontSize: 9,
    lineHeight: 10,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeading: {
    fontSize: 18,
    lineHeight: 24,
  },
  emptyDayCard: {
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emptyDayText: {
    fontSize: 14,
    flex: 1,
  },
  eventCard: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accentBar: {
    width: 6,
    height: 36,
    borderRadius: 3,
  },
  eventTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  eventCaption: {
    fontSize: 13,
    lineHeight: 18,
  },
})

export default CalendarView
