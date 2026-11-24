import React, { useMemo, useState } from 'react'
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Copy, Minus, Plus, Users, X } from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTheme } from '../../theme/tokens'
import MoneyText from '../MoneyText'
import { copyTextToClipboard } from '../storage'
import { BudgetList, formatNairaString, getItemTotalKobo } from '../types'

interface SplitCalculatorSheetProps {
  visible: boolean
  list: BudgetList | null
  onClose: () => void
  onCopied: (message: string) => void
}

const PRESET_COUNTS = [2, 3, 4, 5, 6]

export function SplitCalculatorSheet({
  visible,
  list,
  onClose,
  onCopied,
}: SplitCalculatorSheetProps) {
  const { colors, fontFamilies, radii } = useTheme()
  const [peopleCount, setPeopleCount] = useState(2)
  const [mode, setMode] = useState<'all' | 'checked'>('all')

  const { relevantItems, totalKobo } = useMemo(() => {
    if (!list) return { relevantItems: [], totalKobo: 0 }
    const filtered =
      mode === 'checked' ? list.items.filter((i) => i.checked) : list.items
    const sum = filtered.reduce((acc, item) => acc + getItemTotalKobo(item), 0)
    return { relevantItems: filtered, totalKobo: sum }
  }, [list, mode])

  if (!list) return null

  const perPersonKobo = Math.floor(totalKobo / peopleCount)
  const remainderKobo = totalKobo % peopleCount

  const stepPeople = (delta: number) => {
    setPeopleCount((prev) => Math.min(10, Math.max(2, prev + delta)))
  }

  const handleCopySummary = async () => {
    const modeText = mode === 'checked' ? 'Checked items only' : 'All items'
    const lines = [
      `Sparrow Budget Split — ${list.name}`,
      `Scope: ${modeText} (${relevantItems.length} items)`,
      `Total: ${formatNairaString(totalKobo)}`,
      `Split ${peopleCount} ways: ${formatNairaString(perPersonKobo)} per person`,
    ]
    if (remainderKobo > 0) {
      lines.push(`Remainder: ${formatNairaString(remainderKobo)} to the host`)
    }
    const ok = await copyTextToClipboard(lines.join('\n'))
    onCopied(
      ok
        ? 'Split summary copied to clipboard'
        : 'Unable to copy automatically on this browser'
    )
    onClose()
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <FocusBackdrop onPress={onClose} accessibilityLabel="Close split calculator" />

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
            <View style={styles.titlePair}>
              <Users size={20} color={colors.brandSecondaryText} />
              <Text
                style={[
                  styles.title,
                  { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                ]}
              >
                Split calculator
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.background }]}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={18} color={colors.primaryText} />
            </Pressable>
          </View>

          {/* List Total Preamble */}
          <View
            style={[
              styles.preambleBox,
              {
                backgroundColor: colors.background,
                borderColor: colors.separator,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <Text
              style={[
                styles.preambleCaption,
                { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
              ]}
            >
              {list.name} · {relevantItems.length}{' '}
              {relevantItems.length === 1 ? 'item' : 'items'}
            </Text>
            <MoneyText
              kobo={totalKobo}
              fontSize={26}
              lineHeight={32}
              family="serif"
              weight="600"
              color={colors.primaryText}
            />
          </View>

          {/* Mode Toggle */}
          <View
            style={[
              styles.segmentRow,
              { backgroundColor: colors.background, borderColor: colors.separator },
            ]}
          >
            <Pressable
              onPress={() => setMode('all')}
              style={[
                styles.segmentBtn,
                mode === 'all' && { backgroundColor: colors.brandSecondary },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'all' }}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    fontFamily: fontFamilies.sansSemiBold,
                    color: mode === 'all' ? colors.onBrandSecondary : colors.secondaryText,
                  },
                ]}
              >
                All items ({list.items.length})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('checked')}
              style={[
                styles.segmentBtn,
                mode === 'checked' && { backgroundColor: colors.brandSecondary },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'checked' }}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    fontFamily: fontFamilies.sansSemiBold,
                    color:
                      mode === 'checked' ? colors.onBrandSecondary : colors.secondaryText,
                  },
                ]}
              >
                Checked only ({list.items.filter((i) => i.checked).length})
              </Text>
            </Pressable>
          </View>

          {/* People Count Stepper (2 to 10) */}
          <View style={styles.sectionGap}>
            <View style={styles.stepperHeader}>
              <Text
                style={[
                  styles.label,
                  { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
                ]}
              >
                Split between people (2–10)
              </Text>
              <View style={styles.stepperControls}>
                <Pressable
                  onPress={() => stepPeople(-1)}
                  disabled={peopleCount <= 2}
                  style={[
                    styles.stepCircle,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.borderStrong,
                      opacity: peopleCount <= 2 ? 0.4 : 1,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Fewer people"
                >
                  <Minus size={16} color={colors.primaryText} />
                </Pressable>
                <Text
                  style={[
                    styles.peopleValue,
                    { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                  ]}
                >
                  {peopleCount}
                </Text>
                <Pressable
                  onPress={() => stepPeople(1)}
                  disabled={peopleCount >= 10}
                  style={[
                    styles.stepCircle,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.borderStrong,
                      opacity: peopleCount >= 10 ? 0.4 : 1,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="More people"
                >
                  <Plus size={16} color={colors.primaryText} />
                </Pressable>
              </View>
            </View>

            <View style={styles.presetRow}>
              {PRESET_COUNTS.map((n) => {
                const selected = peopleCount === n
                return (
                  <Pressable
                    key={n}
                    onPress={() => setPeopleCount(n)}
                    style={[
                      styles.presetBtn,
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
                        styles.presetText,
                        {
                          fontFamily: fontFamilies.sansSemiBold,
                          color: selected ? colors.onBrandSecondary : colors.primaryText,
                        },
                      ]}
                    >
                      {n}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          {/* Result Card */}
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: colors.brandSecondaryTint,
                borderRadius: radii.radius12,
              },
            ]}
          >
            <Text
              style={[
                styles.resultLabel,
                { fontFamily: fontFamilies.sansMedium, color: colors.brandSecondaryText },
              ]}
            >
              Each person pays
            </Text>
            <MoneyText
              kobo={perPersonKobo}
              fontSize={24}
              lineHeight={30}
              family="serif"
              weight="600"
              color={colors.brandSecondaryText}
            />
            {remainderKobo > 0 ? (
              <Text
                style={[
                  styles.remainderText,
                  { fontFamily: fontFamilies.sans, color: colors.brandSecondaryText },
                ]}
              >
                {formatNairaString(remainderKobo)} remainder to the host
              </Text>
            ) : (
              <Text
                style={[
                  styles.remainderText,
                  { fontFamily: fontFamilies.sans, color: colors.brandSecondaryText },
                ]}
              >
                Even split with zero remainder
              </Text>
            )}
          </View>

          <Pressable
            onPress={handleCopySummary}
            style={({ pressed }) => [
              styles.primaryBtn,
              {
                backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                borderRadius: radii.radius12,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Copy split summary"
          >
            <Copy size={18} color={colors.onBrandPrimary} />
            <Text
              style={[
                styles.primaryBtnText,
                { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
              ]}
            >
              Copy split summary
            </Text>
          </Pressable>
        </Pressable>
      </View>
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
    padding: 20,
    borderWidth: 1,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titlePair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  preambleBox: {
    padding: 14,
    borderWidth: 1,
    gap: 4,
  },
  preambleCaption: {
    fontSize: 13,
    lineHeight: 18,
  },
  segmentRow: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 13,
  },
  sectionGap: {
    gap: 10,
  },
  stepperHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 13,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peopleValue: {
    fontSize: 20,
    minWidth: 28,
    textAlign: 'center',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: {
    fontSize: 14,
  },
  resultCard: {
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  resultLabel: {
    fontSize: 13,
  },
  remainderText: {
    fontSize: 13,
    marginTop: 2,
  },
  primaryBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 15,
  },
})

export default SplitCalculatorSheet
