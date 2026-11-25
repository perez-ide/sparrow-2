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
import { categoryColours, colors, fontFamilies } from '../../theme/tokens'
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

        <Pressable style={styles.sheetCard} onPress={(e) => e.stopPropagation()}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>
              {initialList ? 'Edit budget list' : 'Create budget list'}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={16} color={colors.primaryText} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formBody}
          >
            {/* List Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>LIST NAME</Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t)
                  if (nameError) setNameError(null)
                }}
                placeholder="e.g. Weekly Market Run, Detty Dec"
                placeholderTextColor={colors.secondaryText}
                style={[styles.input, nameError && styles.inputError]}
                accessibilityLabel="Budget list name"
              />
              {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
            </View>

            {/* Budget Ceiling */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                BUDGET CEILING ({'\u20A6'}) · OPTIONAL
              </Text>
              <TextInput
                value={ceilingText}
                onChangeText={(t) => {
                  setCeilingText(t)
                  if (ceilingError) setCeilingError(null)
                }}
                placeholder="e.g. 50000 (blank for open list)"
                placeholderTextColor={colors.secondaryText}
                keyboardType="decimal-pad"
                inputMode="decimal"
                style={[styles.input, ceilingError && styles.inputError]}
                accessibilityLabel="Budget ceiling in naira"
              />
              {ceilingError ? (
                <Text style={styles.errorText}>{ceilingError}</Text>
              ) : null}
            </View>

            {/* Accent Colour Picker */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>LIST COLOUR</Text>
              <View style={styles.swatchRow}>
                {ACCENT_OPTIONS.map((opt) => {
                  const swatchHex = categoryColours[opt.token]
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
                          borderColor: '#142019',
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
              <Text style={styles.label}>CYCLE PERIOD</Text>
              <View style={styles.chipsWrap}>
                {PERIOD_OPTIONS.map((opt) => {
                  const selected = period === opt.value
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setPeriod(opt.value)}
                      style={[
                        styles.chip,
                        selected && styles.chipSelected,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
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
                <Calendar size={13} color={colors.secondaryText} />
                <Text style={styles.label}>DUE DATE (OPTIONAL · YYYY-MM-DD)</Text>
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
                style={[styles.input, dateError && styles.inputError]}
                accessibilityLabel="Due date in YYYY-MM-DD format"
              />
              <View style={styles.chipsWrap}>
                <Pressable
                  onPress={() => applyQuickDate('today')}
                  style={styles.smallChip}
                  accessibilityRole="button"
                >
                  <Text style={styles.smallChipText}>Today</Text>
                </Pressable>
                <Pressable
                  onPress={() => applyQuickDate('week')}
                  style={styles.smallChip}
                  accessibilityRole="button"
                >
                  <Text style={styles.smallChipText}>+7 days</Text>
                </Pressable>
                <Pressable
                  onPress={() => applyQuickDate('monthEnd')}
                  style={styles.smallChip}
                  accessibilityRole="button"
                >
                  <Text style={styles.smallChipText}>End of month</Text>
                </Pressable>
                {dueDateText ? (
                  <Pressable
                    onPress={() => applyQuickDate('clear')}
                    style={styles.smallChip}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.smallChipText,
                        { color: colors.brandSecondaryText },
                      ]}
                    >
                      Clear
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}
            </View>

            {/* Rollover Amount */}
            {!showRollover ? (
              <Pressable
                onPress={() => setShowRollover(true)}
                style={styles.textLinkRow}
                accessibilityRole="button"
              >
                <Text style={styles.textLink}>
                  + Add carried-over rollover balance
                </Text>
              </Pressable>
            ) : (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  CARRIED-OVER ROLLOVER ({'\u20A6'})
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
                  style={[styles.input, rolloverError && styles.inputError]}
                  accessibilityLabel="Rollover balance in naira"
                />
                {rolloverError ? (
                  <Text style={styles.errorText}>{rolloverError}</Text>
                ) : null}
              </View>
            )}
          </ScrollView>

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: '#17472C' },
            ]}
            accessibilityRole="button"
            accessibilityLabel={initialList ? 'Save changes' : 'Create list'}
          >
            <Text style={styles.primaryBtnText}>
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
    padding: 20,
  },
  sheetCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '88%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  title: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 15.5,
    lineHeight: 21,
    color: colors.primaryText,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formBody: {
    gap: 14,
    paddingBottom: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  label: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors.secondaryText,
  },
  input: {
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
    lineHeight: 14,
    color: colors.destructive,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FAF7EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  chipText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: colors.primaryText,
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontFamily: fontFamilies.sansSemiBold,
  },
  smallChip: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallChipText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10.5,
    color: colors.primaryText,
  },
  textLinkRow: {
    minHeight: 40,
    justifyContent: 'center',
  },
  textLink: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.brandSecondaryText,
  },
  primaryBtn: {
    backgroundColor: colors.brandSecondary,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
})

export default ListEditorModal
