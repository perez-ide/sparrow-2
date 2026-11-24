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
import { useTheme } from '../../theme/tokens'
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
  const { colors, fontFamilies, radii } = useTheme()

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
              {initialItem ? 'Edit item' : 'Add item'}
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
            {/* Item Name */}
            <View style={styles.fieldGroup}>
              <Text
                style={[
                  styles.label,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                Item name
              </Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t)
                  if (nameError) setNameError(null)
                }}
                placeholder="e.g. Basket of Tomatoes, Petrol 20L"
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
                accessibilityLabel="Item name"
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

            {/* Quantity & Unit Price */}
            <View style={styles.splitRow}>
              <View style={styles.qtyCol}>
                <Text
                  style={[
                    styles.label,
                    { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                  ]}
                >
                  Qty
                </Text>
                <View
                  style={[
                    styles.stepperBox,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.borderStrong,
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => stepQty(-1)}
                    style={styles.stepperBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease quantity"
                  >
                    <Minus size={16} color={colors.primaryText} />
                  </Pressable>
                  <TextInput
                    value={qtyText}
                    onChangeText={(t) => setQtyText(t.replace(/[^0-9]/g, ''))}
                    onBlur={() => {
                      if (!qtyText || parseInt(qtyText, 10) < 1) setQtyText('1')
                    }}
                    keyboardType="number-pad"
                    inputMode="numeric"
                    style={[
                      styles.qtyInput,
                      {
                        fontFamily: fontFamilies.sansSemiBold,
                        color: colors.primaryText,
                      },
                    ]}
                    accessibilityLabel="Quantity"
                  />
                  <Pressable
                    onPress={() => stepQty(1)}
                    style={styles.stepperBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Increase quantity"
                  >
                    <Plus size={16} color={colors.primaryText} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.priceCol}>
                <Text
                  style={[
                    styles.label,
                    { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                  ]}
                >
                  Unit price ({'\u20A6'})
                </Text>
                <TextInput
                  value={priceText}
                  onChangeText={(t) => {
                    setPriceText(t)
                    if (priceError) setPriceError(null)
                  }}
                  placeholder="0"
                  placeholderTextColor={colors.secondaryText}
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  style={[
                    styles.input,
                    {
                      fontFamily: fontFamilies.sans,
                      color: colors.primaryText,
                      backgroundColor: colors.background,
                      borderColor: priceError ? colors.destructive : colors.borderStrong,
                    },
                  ]}
                  accessibilityLabel="Unit price in naira"
                />
              </View>
            </View>

            {priceError ? (
              <Text
                style={[
                  styles.errorText,
                  { fontFamily: fontFamilies.sans, color: colors.destructive },
                ]}
              >
                {priceError}
              </Text>
            ) : null}

            {/* Live Computed Line Total */}
            <View
              style={[
                styles.totalPreview,
                {
                  backgroundColor: colors.brandSecondaryTint,
                  borderRadius: radii.radius12,
                },
              ]}
            >
              <Text
                style={[
                  styles.totalLabel,
                  { fontFamily: fontFamilies.sansMedium, color: colors.brandSecondaryText },
                ]}
              >
                Line total ({parsedQty} {'\u00D7'} unit price)
              </Text>
              <MoneyText
                kobo={previewLineTotalKobo}
                fontSize={18}
                family="serif"
                weight="600"
                color={colors.brandSecondaryText}
              />
            </View>

            {/* Sub-List Group Selector */}
            {subLists.length > 0 ? (
              <View style={styles.fieldGroup}>
                <Text
                  style={[
                    styles.label,
                    { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                  ]}
                >
                  Sub-list section
                </Text>
                <View style={styles.chipsWrap}>
                  <Pressable
                    onPress={() => setSubListId(null)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          subListId === null ? colors.brandSecondary : colors.background,
                        borderColor:
                          subListId === null ? colors.brandSecondary : colors.separator,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: subListId === null }}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          fontFamily: fontFamilies.sansMedium,
                          color:
                            subListId === null ? colors.onBrandSecondary : colors.primaryText,
                        },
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
              {
                backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                borderRadius: radii.radius12,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={initialItem ? 'Save item' : 'Add item'}
          >
            <Text
              style={[
                styles.primaryBtnText,
                { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
              ]}
            >
              {initialItem ? 'Save item' : 'Add item'}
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
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperBtn: {
    width: 44,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    padding: 0,
    minWidth: 28,
  },
  errorText: {
    fontSize: 12,
    lineHeight: 16,
  },
  totalPreview: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 13,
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
  primaryBtn: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
  },
})

export default ItemEditorModal
