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
import { Minus, Plus, X } from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { colors, fontFamilies } from '../../theme/tokens'
import MoneyText from '../MoneyText'
import {
  BudgetItem,
  BudgetSubList,
  formatKoboInput,
  parseNairaToKobo,
} from '../types'

interface ItemEditorModalProps {
  visible: boolean
  initialItem?: BudgetItem | null
  subLists: BudgetSubList[]
  defaultSubListId?: string | null
  onClose: () => void
  onSave: (payload: {
    name: string
    quantity: number
    unitPriceKobo: number
    subListId: string | null
  }) => void
}

export function ItemEditorModal({
  visible,
  initialItem,
  subLists,
  defaultSubListId = null,
  onClose,
  onSave,
}: ItemEditorModalProps) {
  const [name, setName] = useState('')
  const [qtyText, setQtyText] = useState('1')
  const [priceText, setPriceText] = useState('')
  const [subListId, setSubListId] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)
  const [priceError, setPriceError] = useState<string | null>(null)

  useEffect(() => {
    if (!visible) return
    if (initialItem) {
      setName(initialItem.name)
      setQtyText(String(Math.max(1, Math.round(initialItem.quantity || 1))))
      setPriceText(formatKoboInput(initialItem.unitPriceKobo))
      setSubListId(initialItem.subListId || null)
    } else {
      setName('')
      setQtyText('1')
      setPriceText('')
      setSubListId(defaultSubListId || null)
    }
    setNameError(null)
    setPriceError(null)
  }, [visible, initialItem, defaultSubListId])

  const parsedQty = Math.max(1, parseInt(qtyText.replace(/[^0-9]/g, ''), 10) || 1)
  const parsedUnitPriceKobo = priceText.trim() ? parseNairaToKobo(priceText) : 0
  const previewLineTotalKobo =
    parsedUnitPriceKobo !== null ? parsedQty * parsedUnitPriceKobo : 0

  const stepQty = (delta: number) => {
    const next = Math.max(1, parsedQty + delta)
    setQtyText(String(next))
  }

  const handleSubmit = () => {
    let valid = true
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Enter an item name.')
      valid = false
    } else {
      setNameError(null)
    }

    let unitPriceKobo = 0
    if (priceText.trim()) {
      const parsed = parseNairaToKobo(priceText)
      if (parsed === null) {
        setPriceError('Enter a valid price in naira (for example 8500).')
        valid = false
      } else {
        unitPriceKobo = parsed
        setPriceError(null)
      }
    } else {
      setPriceError(null)
    }

    if (!valid) return

    onSave({
      name: trimmedName,
      quantity: parsedQty,
      unitPriceKobo,
      subListId,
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
        <FocusBackdrop onPress={onClose} accessibilityLabel="Close item editor" />

        <Pressable style={styles.sheetCard} onPress={(e) => e.stopPropagation()}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>
              {initialItem ? 'Edit item' : 'Add item to list'}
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
            {/* Item Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>ITEM NAME</Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t)
                  if (nameError) setNameError(null)
                }}
                placeholder="e.g. Basket of Tomatoes, Petrol 20L"
                placeholderTextColor={colors.secondaryText}
                style={[styles.input, nameError && styles.inputError]}
                accessibilityLabel="Item name"
              />
              {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
            </View>

            {/* Quantity & Unit Price */}
            <View style={styles.splitRow}>
              <View style={styles.qtyCol}>
                <Text style={styles.label}>QTY</Text>
                <View style={styles.stepperBox}>
                  <Pressable
                    onPress={() => stepQty(-1)}
                    style={styles.stepperBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease quantity"
                  >
                    <Minus size={15} color={colors.primaryText} />
                  </Pressable>
                  <TextInput
                    value={qtyText}
                    onChangeText={(t) => setQtyText(t.replace(/[^0-9]/g, ''))}
                    onBlur={() => {
                      if (!qtyText || parseInt(qtyText, 10) < 1) setQtyText('1')
                    }}
                    keyboardType="number-pad"
                    inputMode="numeric"
                    style={styles.qtyInput}
                    accessibilityLabel="Quantity"
                  />
                  <Pressable
                    onPress={() => stepQty(1)}
                    style={styles.stepperBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Increase quantity"
                  >
                    <Plus size={15} color={colors.primaryText} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.priceCol}>
                <Text style={styles.label}>ESTIMATED COST ({'\u20A6'})</Text>
                <TextInput
                  value={priceText}
                  onChangeText={(t) => {
                    setPriceText(t)
                    if (priceError) setPriceError(null)
                  }}
                  placeholder="e.g. 8500"
                  placeholderTextColor={colors.secondaryText}
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  style={[styles.input, priceError && styles.inputError]}
                  accessibilityLabel="Unit price in naira"
                />
              </View>
            </View>

            {priceError ? <Text style={styles.errorText}>{priceError}</Text> : null}

            {/* Live Computed Line Total */}
            <View style={styles.totalPreview}>
              <Text style={styles.totalLabel}>
                Line total ({parsedQty} {'\u00D7'} unit price)
              </Text>
              <MoneyText
                kobo={previewLineTotalKobo}
                fontSize={14.5}
                family="serif"
                weight="600"
                color={colors.brandSecondaryText}
              />
            </View>

            {/* Sub-List Group Selector */}
            {subLists.length > 0 ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>SUB-LIST SECTION</Text>
                <View style={styles.chipsWrap}>
                  <Pressable
                    onPress={() => setSubListId(null)}
                    style={[
                      styles.chip,
                      subListId === null && styles.chipSelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: subListId === null }}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        subListId === null && styles.chipTextSelected,
                      ]}
                    >
                      Top level
                    </Text>
                  </Pressable>
                  {subLists.map((sub) => {
                    const selected = subListId === sub.id
                    return (
                      <Pressable
                        key={sub.id}
                        onPress={() => setSubListId(sub.id)}
                        style={[styles.chip, selected && styles.chipSelected]}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            selected && styles.chipTextSelected,
                          ]}
                        >
                          {sub.name}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              </View>
            ) : null}
          </ScrollView>

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: '#17472C' },
            ]}
            accessibilityRole="button"
            accessibilityLabel={initialItem ? 'Save item' : 'Save item'}
          >
            <Text style={styles.primaryBtnText}>
              {initialItem ? 'Save item' : 'Save item'}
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
  splitRow: {
    flexDirection: 'row',
    gap: 10,
  },
  qtyCol: {
    width: 132,
    gap: 6,
  },
  priceCol: {
    flex: 1,
    gap: 6,
  },
  stepperBox: {
    minHeight: 46,
    backgroundColor: '#FAF7EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperBtn: {
    width: 42,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyInput: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: colors.primaryText,
    padding: 0,
    minWidth: 28,
  },
  errorText: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.destructive,
  },
  totalPreview: {
    backgroundColor: colors.brandSecondaryTint,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: colors.brandSecondaryText,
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

export default ItemEditorModal
