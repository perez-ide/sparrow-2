import React, { useEffect, useState } from 'react'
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
import { Calendar, Check, X } from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTheme } from '../../theme/tokens'
import {
  ACCENT_OPTIONS,
  AccentToken,
  BudgetList,
  BudgetPeriod,
  PERIOD_OPTIONS,
  formatKoboInput,
  getTodayYmd,
  parseNairaToKobo,
  parseYmdLocal,
  toYmd,
} from '../types'

interface ListEditorModalProps {
  visible: boolean
  initialList?: BudgetList | null
  onClose: () => void
  onSave: (payload: {
    name: string
    accentColor: AccentToken
    budgetCeilingKobo: number
    rolloverAmountKobo: number
    period: BudgetPeriod
    dueDate: string | null
  }) => void
}

export function ListEditorModal({
  visible,
  initialList,
  onClose,
  onSave,
}: ListEditorModalProps) {
  const { colors, categoryColors, fontFamilies, radii } = useTheme()

  const [name, setName] = useState('')
  const [ceilingText, setCeilingText] = useState('')
  const [rolloverText, setRolloverText] = useState('')
  const [showRollover, setShowRollover] = useState(false)
  const [accentColor, setAccentColor] = useState<AccentToken>('catGreen')
  const [period, setPeriod] = useState<BudgetPeriod>('monthly')
  const [dueDateText, setDueDateText] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [ceilingError, setCeilingError] = useState<string | null>(null)
  const [rolloverError, setRolloverError] = useState<string | null>(null)
  const [dateError, setDateError] = useState<string | null>(null)

  useEffect(() => {
    if (!visible) return
    if (initialList) {
      setName(initialList.name)
      setCeilingText(formatKoboInput(initialList.budgetCeilingKobo))
      setRolloverText(formatKoboInput(initialList.rolloverAmountKobo))
      setShowRollover((initialList.rolloverAmountKobo || 0) > 0)
      setAccentColor(initialList.accentColor)
      setPeriod(initialList.period)
      setDueDateText(initialList.dueDate || '')
    } else {
      setName('')
      setCeilingText('')
      setRolloverText('')
      setShowRollover(false)
      setAccentColor('catGreen')
      setPeriod('monthly')
      setDueDateText('')
    }
    setNameError(null)
    setCeilingError(null)
    setRolloverError(null)
    setDateError(null)
  }, [visible, initialList])

  const applyQuickDate = (mode: 'today' | 'week' | 'monthEnd' | 'clear') => {
    setDateError(null)
    if (mode === 'clear') {
      setDueDateText('')
      return
    }
    const now = new Date()
    if (mode === 'today') {
      setDueDateText(getTodayYmd())
      return
    }
    if (mode === 'week') {
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7)
      setDueDateText(toYmd(next))
      return
    }
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    setDueDateText(toYmd(monthEnd))
  }

  const handleSubmit = () => {
    let valid = true
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Enter a name for this budget list.')
      valid = false
    } else {
      setNameError(null)
    }

    let budgetCeilingKobo = 0
    if (ceilingText.trim()) {
      const parsed = parseNairaToKobo(ceilingText)
      if (parsed === null) {
        setCeilingError('Enter a valid amount in naira (for example 50000).')
        valid = false
      } else {
        budgetCeilingKobo = parsed
        setCeilingError(null)
      }
    } else {
      setCeilingError(null)
    }

    let rolloverAmountKobo = 0
    if (rolloverText.trim()) {
      const parsedRoll = parseNairaToKobo(rolloverText)
      if (parsedRoll === null) {
        setRolloverError('Enter a valid rollover amount.')
        valid = false
      } else {
        rolloverAmountKobo = parsedRoll
        setRolloverError(null)
      }
    } else {
      setRolloverError(null)
    }

    let cleanDate: string | null = null
    if (dueDateText.trim()) {
      const trimmedDate = dueDateText.trim()
      if (!parseYmdLocal(trimmedDate)) {
        setDateError('Use YYYY-MM-DD format (for example 2026-11-30).')
        valid = false
      } else {
        cleanDate = trimmedDate
        setDateError(null)
      }
    } else {
      setDateError(null)
    }

    if (!valid) return

    onSave({
      name: trimmedName,
      accentColor,
      budgetCeilingKobo,
      rolloverAmountKobo,
      period,
      dueDate: cleanDate,
    })
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <FocusBackdrop onPress={onClose} accessibilityLabel="Close list editor" />

        <Pressable
          style={[
            styles.sheetCard,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.separator,
              borderRadius: radii.radius16,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.headerRow}>
            <Text
              style={[
                styles.title,
                { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
              ]}
            >
              {initialList ? 'Edit budget list' : 'Create budget list'}
            </Text>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.background }]}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={18} color={colors.primaryText} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formBody}
          >
            {/* List Name */}
            <View style={styles.fieldGroup}>
              <Text
                style={[
                  styles.label,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                List name
              </Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t)
                  if (nameError) setNameError(null)
                }}
                placeholder="e.g. Weekly Market Run, December Travel"
                placeholderTextColor={colors.secondaryText}
                style={[
                  styles.input,
                  {
                    fontFamily: fontFamilies.sans,
                    color: colors.primaryText,
                    backgroundColor: colors.background,
                    borderColor: nameError ? colors.destructive : colors.borderStrong,
                  },
                ]}
                accessibilityLabel="Budget list name"
              />
              {nameError ? (
                <Text
                  style={[
                    styles.errorText,
                    { fontFamily: fontFamilies.sans, color: colors.destructive },
                  ]}
                >
                  {nameError}
                </Text>
              ) : null}
            </View>

            {/* Budget Ceiling */}
            <View style={styles.fieldGroup}>
              <Text
                style={[
                  styles.label,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                Budget ceiling ({'\u20A6'}) — leave blank for open list
              </Text>
              <TextInput
                value={ceilingText}
                onChangeText={(t) => {
                  setCeilingText(t)
                  if (ceilingError) setCeilingError(null)
                }}
                placeholder="e.g. 50000"
                placeholderTextColor={colors.secondaryText}
                keyboardType="decimal-pad"
                inputMode="decimal"
                style={[
                  styles.input,
                  {
                    fontFamily: fontFamilies.sans,
                    color: colors.primaryText,
                    backgroundColor: colors.background,
                    borderColor: ceilingError ? colors.destructive : colors.borderStrong,
                  },
                ]}
                accessibilityLabel="Budget ceiling in naira"
              />
              {ceilingError ? (
                <Text
                  style={[
                    styles.errorText,
                    { fontFamily: fontFamilies.sans, color: colors.destructive },
                  ]}
                >
                  {ceilingError}
                </Text>
              ) : null}
            </View>

            {/* Accent Colour Picker */}
            <View style={styles.fieldGroup}>
              <Text
                style={[
                  styles.label,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                List colour
              </Text>
              <View style={styles.swatchRow}>
                {ACCENT_OPTIONS.map((opt) => {
                  const swatchHex = categoryColors[opt.token]
                  const selected = accentColor === opt.token
                  return (
                    <Pressable
                      key={opt.token}
                      onPress={() => setAccentColor(opt.token)}
                      style={[
                        styles.swatchBtn,
                        {
                          backgroundColor: swatchHex,
                          borderWidth: selected ? 3 : 0,
                          borderColor: colors.primaryText,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`${opt.label} colour`}
                      accessibilityState={{ selected }}
                    >
                      {selected ? (
                        <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
                      ) : null}
                    </Pressable>
                  )
                })}
              </View>
            </View>

            {/* Budget Period */}
            <View style={styles.fieldGroup}>
              <Text
                style={[
                  styles.label,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                Cycle period
              </Text>
              <View style={styles.chipsWrap}>
                {PERIOD_OPTIONS.map((opt) => {
                  const selected = period === opt.value
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setPeriod(opt.value)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selected
                            ? colors.brandSecondary
                            : colors.background,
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
                          styles.chipText,
                          {
                            fontFamily: fontFamilies.sansMedium,
                            color: selected
                              ? colors.onBrandSecondary
                              : colors.primaryText,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>

            {/* Due Date */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Calendar size={14} color={colors.secondaryText} />
                <Text
                  style={[
                    styles.label,
                    { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                  ]}
                >
                  Due date (optional, YYYY-MM-DD)
                </Text>
              </View>
              <TextInput
                value={dueDateText}
                onChangeText={(t) => {
                  setDueDateText(t)
                  if (dateError) setDateError(null)
                }}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.secondaryText}
                autoCapitalize="none"
                style={[
                  styles.input,
                  {
                    fontFamily: fontFamilies.sans,
                    color: colors.primaryText,
                    backgroundColor: colors.background,
                    borderColor: dateError ? colors.destructive : colors.borderStrong,
                  },
                ]}
                accessibilityLabel="Due date in YYYY-MM-DD format"
              />
              <View style={styles.chipsWrap}>
                <Pressable
                  onPress={() => applyQuickDate('today')}
                  style={[styles.smallChip, { borderColor: colors.separator }]}
                  accessibilityRole="button"
                >
                  <Text style={[styles.smallChipText, { fontFamily: fontFamilies.sansMedium, color: colors.primaryText }]}>
                    Today
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => applyQuickDate('week')}
                  style={[styles.smallChip, { borderColor: colors.separator }]}
                  accessibilityRole="button"
                >
                  <Text style={[styles.smallChipText, { fontFamily: fontFamilies.sansMedium, color: colors.primaryText }]}>
                    +7 days
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => applyQuickDate('monthEnd')}
                  style={[styles.smallChip, { borderColor: colors.separator }]}
                  accessibilityRole="button"
                >
                  <Text style={[styles.smallChipText, { fontFamily: fontFamilies.sansMedium, color: colors.primaryText }]}>
                    End of month
                  </Text>
                </Pressable>
                {dueDateText ? (
                  <Pressable
                    onPress={() => applyQuickDate('clear')}
                    style={[styles.smallChip, { borderColor: colors.separator }]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.smallChipText, { fontFamily: fontFamilies.sansMedium, color: colors.brandPrimaryText }]}>
                      Clear
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {dateError ? (
                <Text
                  style={[
                    styles.errorText,
                    { fontFamily: fontFamilies.sans, color: colors.destructive },
                  ]}
                >
                  {dateError}
                </Text>
              ) : null}
            </View>

            {/* Rollover Amount */}
            {!showRollover ? (
              <Pressable
                onPress={() => setShowRollover(true)}
                style={styles.textLinkRow}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.textLink,
                    { fontFamily: fontFamilies.sansSemiBold, color: colors.brandPrimaryText },
                  ]}
                >
                  + Add carried-over rollover balance
                </Text>
              </Pressable>
            ) : (
              <View style={styles.fieldGroup}>
                <Text
                  style={[
                    styles.label,
                    { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                  ]}
                >
                  Carried-over rollover ({'\u20A6'})
                </Text>
                <TextInput
                  value={rolloverText}
                  onChangeText={(t) => {
                    setRolloverText(t)
                    if (rolloverError) setRolloverError(null)
                  }}
                  placeholder="e.g. 5000"
                  placeholderTextColor={colors.secondaryText}
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  style={[
                    styles.input,
                    {
                      fontFamily: fontFamilies.sans,
                      color: colors.primaryText,
                      backgroundColor: colors.background,
                      borderColor: rolloverError ? colors.destructive : colors.borderStrong,
                    },
                  ]}
                  accessibilityLabel="Rollover balance in naira"
                />
                {rolloverError ? (
                  <Text
                    style={[
                      styles.errorText,
                      { fontFamily: fontFamilies.sans, color: colors.destructive },
                    ]}
                  >
                    {rolloverError}
                  </Text>
                ) : null}
              </View>
            )}
          </ScrollView>

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.primaryBtn,
              {
                backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                borderRadius: radii.radius12,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={initialList ? 'Save changes' : 'Create list'}
          >
            <Text
              style={[
                styles.primaryBtnText,
                { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
              ]}
            >
              {initialList ? 'Save changes' : 'Create list'}
            </Text>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheetCard: {
    width: '100%',
    maxWidth: 398,
    maxHeight: '88%',
    padding: 20,
    borderWidth: 1,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formBody: {
    gap: 16,
    paddingBottom: 6,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
  input: {
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  errorText: {
    fontSize: 12,
    lineHeight: 16,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 2,
  },
  swatchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 13,
  },
  smallChip: {
    minHeight: 36,
    paddingHorizontal: 11,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallChipText: {
    fontSize: 12,
  },
  textLinkRow: {
    minHeight: 44,
    justifyContent: 'center',
  },
  textLink: {
    fontSize: 14,
  },
  primaryBtn: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
  },
})

export default ListEditorModal
