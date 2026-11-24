import React, { useEffect, useMemo, useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native'
import { Check, Copy, FileDown, X } from 'lucide-react-native'
import FocusBackdrop from '../../components/FocusBackdrop'
import { useTheme } from '../../theme/tokens'
import {
  buildBudgetCsv,
  copyTextToClipboard,
  downloadCsvFile,
  getExportRowCount,
} from '../storage'
import { BudgetList, getTodayYmd } from '../types'

interface ExportSheetProps {
  visible: boolean
  lists: BudgetList[]
  defaultSelectedIds?: string[]
  onClose: () => void
  onDone: (message: string) => void
}

export function ExportSheet({
  visible,
  lists,
  defaultSelectedIds,
  onClose,
  onDone,
}: ExportSheetProps) {
  const { colors, categoryColors, fontFamilies, radii } = useTheme()
  const [includeArchived, setIncludeArchived] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const availableLists = useMemo(() => {
    return includeArchived ? lists : lists.filter((l) => !l.isArchived)
  }, [lists, includeArchived])

  useEffect(() => {
    if (!visible) return
    const hasArchivedDefault =
      defaultSelectedIds?.some((id) =>
        lists.find((l) => l.id === id)?.isArchived
      ) ?? false
    setIncludeArchived(hasArchivedDefault)

    if (defaultSelectedIds && defaultSelectedIds.length > 0) {
      setSelectedIds(defaultSelectedIds)
    } else {
      setSelectedIds(lists.filter((l) => !l.isArchived).map((l) => l.id))
    }
  }, [visible, lists, defaultSelectedIds])

  const selectedLists = useMemo(() => {
    const idSet = new Set(selectedIds)
    return availableLists.filter((l) => idSet.has(l.id))
  }, [availableLists, selectedIds])

  const rowCount = useMemo(
    () => getExportRowCount(selectedLists),
    [selectedLists]
  )

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedLists.length === availableLists.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(availableLists.map((l) => l.id))
    }
  }

  const handleExportCsv = async () => {
    if (selectedLists.length === 0) return
    const csv = buildBudgetCsv(selectedLists)
    const filename = `sparrow-budget-${getTodayYmd()}.csv`
    const ok = await downloadCsvFile(filename, csv)
    onDone(
      ok
        ? `Exported ${selectedLists.length} ${selectedLists.length === 1 ? 'list' : 'lists'} (${rowCount} rows)`
        : 'Export failed on this browser'
    )
    onClose()
  }

  const handleCopyCsv = async () => {
    if (selectedLists.length === 0) return
    const csv = buildBudgetCsv(selectedLists)
    const ok = await copyTextToClipboard(csv)
    onDone(ok ? 'CSV data copied to clipboard' : 'Unable to copy CSV')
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
        <FocusBackdrop onPress={onClose} accessibilityLabel="Close export sheet" />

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
              <FileDown size={20} color={colors.brandSecondaryText} />
              <Text
                style={[
                  styles.title,
                  { fontFamily: fontFamilies.serifSemiBold, color: colors.primaryText },
                ]}
              >
                Export as CSV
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

          <View style={styles.controlsBar}>
            <Pressable
              onPress={toggleSelectAll}
              style={styles.selectAllBtn}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.selectAllText,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.brandSecondaryText },
                ]}
              >
                {selectedLists.length === availableLists.length &&
                availableLists.length > 0
                  ? 'Clear selection'
                  : 'Select all'}
              </Text>
            </Pressable>

            <View style={styles.archiveToggle}>
              <Text
                style={[
                  styles.caption,
                  { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                ]}
              >
                Include archived
              </Text>
              <Switch
                value={includeArchived}
                onValueChange={setIncludeArchived}
                trackColor={{
                  false: colors.separator,
                  true: colors.brandSecondary,
                }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {availableLists.length === 0 ? (
              <Text
                style={[
                  styles.emptyNote,
                  { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                ]}
              >
                No lists available to export.
              </Text>
            ) : (
              availableLists.map((list) => {
                const checked = selectedIds.includes(list.id)
                const dotColor = categoryColors[list.accentColor]
                return (
                  <Pressable
                    key={list.id}
                    onPress={() => toggleId(list.id)}
                    style={[
                      styles.checkRow,
                      {
                        borderColor: colors.separator,
                        backgroundColor: colors.background,
                      },
                    ]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderColor: checked
                            ? colors.brandSecondary
                            : colors.borderStrong,
                          backgroundColor: checked
                            ? colors.brandSecondary
                            : 'transparent',
                        },
                      ]}
                    >
                      {checked ? (
                        <Check size={14} color="#FFFFFF" strokeWidth={2.6} />
                      ) : null}
                    </View>
                    <View style={[styles.dot, { backgroundColor: dotColor }]} />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.rowTitle,
                          { fontFamily: fontFamilies.sansSemiBold, color: colors.primaryText },
                        ]}
                        numberOfLines={1}
                      >
                        {list.name}
                      </Text>
                      <Text
                        style={[
                          styles.caption,
                          { fontFamily: fontFamilies.sans, color: colors.secondaryText },
                        ]}
                      >
                        {list.items.length}{' '}
                        {list.items.length === 1 ? 'item' : 'items'}
                        {list.isArchived ? ' · Archived' : ''}
                      </Text>
                    </View>
                  </Pressable>
                )
              })
            )}
          </ScrollView>

          <Text
            style={[
              styles.previewCaption,
              { fontFamily: fontFamilies.sansMedium, color: colors.secondaryText },
            ]}
          >
            {selectedLists.length} {selectedLists.length === 1 ? 'list' : 'lists'} selected ·{' '}
            {rowCount} CSV {rowCount === 1 ? 'row' : 'rows'}
          </Text>

          <View style={styles.actionsCol}>
            <Pressable
              onPress={handleExportCsv}
              disabled={selectedLists.length === 0}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: pressed ? '#DB9015' : colors.brandPrimary,
                  borderRadius: radii.radius12,
                  opacity: selectedLists.length === 0 ? 0.4 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Export as CSV"
            >
              <FileDown size={18} color={colors.onBrandPrimary} />
              <Text
                style={[
                  styles.primaryBtnText,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.onBrandPrimary },
                ]}
              >
                Export as CSV
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCopyCsv}
              disabled={selectedLists.length === 0}
              style={[
                styles.secondaryBtn,
                {
                  borderColor: colors.borderStrong,
                  borderRadius: radii.radius12,
                  opacity: selectedLists.length === 0 ? 0.4 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Copy CSV text"
            >
              <Copy size={16} color={colors.primaryText} />
              <Text
                style={[
                  styles.secondaryBtnText,
                  { fontFamily: fontFamilies.sansSemiBold, color: colors.primaryText },
                ]}
              >
                Copy CSV text
              </Text>
            </Pressable>
          </View>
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
    maxHeight: '86%',
    padding: 20,
    borderWidth: 1,
    gap: 12,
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
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectAllBtn: {
    minHeight: 40,
    justifyContent: 'center',
  },
  selectAllText: {
    fontSize: 13,
  },
  archiveToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listScroll: {
    maxHeight: 240,
  },
  listContainer: {
    gap: 8,
  },
  checkRow: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  rowTitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
  },
  emptyNote: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 16,
  },
  previewCaption: {
    fontSize: 13,
    textAlign: 'center',
  },
  actionsCol: {
    gap: 8,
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
  secondaryBtn: {
    minHeight: 46,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    fontSize: 14,
  },
})

export default ExportSheet
