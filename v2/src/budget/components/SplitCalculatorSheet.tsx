import React, { useMemo, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Copy, Minus, Plus, Users, X } from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { colors, fontFamilies } from '../../theme/tokens'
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
        <FocusBackdrop
          onPress={onClose}
          accessibilityLabel="Close split calculator"
        />

        <Pressable style={styles.sheetCard} onPress={(e) => e.stopPropagation()}>
          <View style={styles.headerRow}>
            <View style={styles.titlePair}>
              <Users size={18} color={colors.brandSecondaryText} />
              <Text style={styles.title}>Split calculator</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={16} color={colors.primaryText} />
            </Pressable>
          </View>

          {/* List Total Preamble */}
          <View style={styles.preambleBox}>
            <Text style={styles.preambleCaption}>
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

          {/* Mode Toggle — warm sand switcher matching budgets.tsx */}
          <View style={styles.segmentRow}>
            <Pressable
              onPress={() => setMode('all')}
              style={[
                styles.segmentBtn,
                mode === 'all' && styles.segmentBtnActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'all' }}
            >
              <Text
                style={[
                  styles.segmentText,
                  mode === 'all' && styles.segmentTextActive,
                ]}
              >
                All items ({list.items.length})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('checked')}
              style={[
                styles.segmentBtn,
                mode === 'checked' && styles.segmentBtnActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'checked' }}
            >
              <Text
                style={[
                  styles.segmentText,
                  mode === 'checked' && styles.segmentTextActive,
                ]}
              >
                Checked only ({list.items.filter((i) => i.checked).length})
              </Text>
            </Pressable>
          </View>

          {/* People Count Stepper (2 to 10) */}
          <View style={styles.sectionGap}>
            <View style={styles.stepperHeader}>
              <Text style={styles.label}>SPLIT BETWEEN PEOPLE (2–10)</Text>
              <View style={styles.stepperControls}>
                <Pressable
                  onPress={() => stepPeople(-1)}
                  disabled={peopleCount <= 2}
                  style={[
                    styles.stepCircle,
                    peopleCount <= 2 && { opacity: 0.4 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Fewer people"
                >
                  <Minus size={15} color={colors.primaryText} />
                </Pressable>
                <Text style={styles.peopleValue}>{peopleCount}</Text>
                <Pressable
                  onPress={() => stepPeople(1)}
                  disabled={peopleCount >= 10}
                  style={[
                    styles.stepCircle,
                    peopleCount >= 10 && { opacity: 0.4 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="More people"
                >
                  <Plus size={15} color={colors.primaryText} />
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
                      selected && styles.presetBtnSelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        selected && styles.presetTextSelected,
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
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Each person pays</Text>
            <MoneyText
              kobo={perPersonKobo}
              fontSize={24}
              lineHeight={30}
              family="serif"
              weight="600"
              color={colors.brandSecondaryText}
            />
            {remainderKobo > 0 ? (
              <Text style={styles.remainderText}>
                {formatNairaString(remainderKobo)} remainder to the host
              </Text>
            ) : (
              <Text style={styles.remainderText}>
                Even split with zero remainder
              </Text>
            )}
          </View>

          <Pressable
            onPress={handleCopySummary}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: '#17472C' },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Copy split summary"
          >
            <Copy size={17} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Copy split summary</Text>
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
    padding: 20,
  },
  sheetCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EAE6DC',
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
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 19,
    lineHeight: 24,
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
  preambleBox: {
    backgroundColor: '#FAF7EF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 4,
  },
  preambleCaption: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12.5,
    lineHeight: 17,
    color: colors.secondaryText,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: '#F5F0E4',
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 12.5,
    color: colors.secondaryText,
  },
  segmentTextActive: {
    fontFamily: fontFamilies.sansSemiBold,
    color: '#142019',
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
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: colors.secondaryText,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FAF7EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  peopleValue: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 20,
    minWidth: 26,
    textAlign: 'center',
    color: colors.primaryText,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FAF7EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetBtnSelected: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  presetText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13.5,
    color: colors.primaryText,
  },
  presetTextSelected: {
    color: '#FFFFFF',
  },
  resultCard: {
    backgroundColor: colors.brandSecondaryTint,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  resultLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    color: colors.brandSecondaryText,
  },
  remainderText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12.5,
    marginTop: 2,
    color: colors.brandSecondaryText,
  },
  primaryBtn: {
    backgroundColor: colors.brandSecondary,
    borderRadius: 12,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14.5,
    color: '#FFFFFF',
  },
})

export default SplitCalculatorSheet
