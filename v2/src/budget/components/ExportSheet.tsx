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
import { categoryColours, colors, fontFamilies } from '../../theme/tokens'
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
  const [includeArchived, setIncludeArchived] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const availableLists = useMemo(() => {
    return includeArchived ? lists : lists.filter((l) => !l.isArchived)
  }, [lists, includeArchived])

  useEffect(() => {
    if (!visible) return
    const hasArchivedDefault =
      defaultSelectedIds?.some(
        (id) => lists.find((l) => l.id === id)?.isArchived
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
    if (
      selectedLists.length === availableLists.length &&
      availableLists.length > 0
    ) {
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
        ? `Exported ${selectedLists.length} ${
            selectedLists.length === 1 ? 'list' : 'lists'
          } (${rowCount} rows)`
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

        <Pressable style={styles.sheetCard} onPress={(e) => e.stopPropagation()}>
          <View style={styles.headerRow}>
            <View style={styles.titlePair}>
              <FileDown size={18} color={colors.brandSecondaryText} />
              <Text style={styles.title}>Export as CSV</Text>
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

          <View style={styles.controlsBar}>
            <Pressable
              onPress={toggleSelectAll}
              style={styles.selectAllBtn}
              accessibilityRole="button"
            >
              <Text style={styles.selectAllText}>
                {selectedLists.length === availableLists.length &&
                availableLists.length > 0
                  ? 'Clear selection'
                  : 'Select all'}
              </Text>
            </Pressable>

            <View style={styles.archiveToggle}>
              <Text style={styles.caption}>Include archived</Text>
              <Switch
                value={includeArchived}
                onValueChange={setIncludeArchived}
                trackColor={{
                  false: '#EBE5D8',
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
              <Text style={styles.emptyNote}>
                No lists available to export yet.
              </Text>
            ) : (
              availableLists.map((list) => {
                const checked = selectedIds.includes(list.id)
                const dotColor = categoryColours[list.accentColor]
                return (
                  <Pressable
                    key={list.id}
                    onPress={() => toggleId(list.id)}
                    style={styles.checkRow}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        checked && styles.checkboxChecked,
                      ]}
                    >
                      {checked ? (
                        <Check size={12} color="#FFFFFF" strokeWidth={2.6} />
                      ) : null}
                    </View>
                    <View style={[styles.dot, { backgroundColor: dotColor }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {list.name}
                      </Text>
                      <Text style={styles.caption}>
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

          <Text style={styles.previewCaption}>
            {selectedLists.length}{' '}
            {selectedLists.length === 1 ? 'list' : 'lists'} selected ·{' '}
            {rowCount} CSV {rowCount === 1 ? 'row' : 'rows'}
          </Text>

          <View style={styles.actionsCol}>
            <Pressable
              onPress={handleExportCsv}
              disabled={selectedLists.length === 0}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && { backgroundColor: '#17472C' },
                selectedLists.length === 0 && { opacity: 0.4 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Export as CSV"
            >
              <FileDown size={17} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Export as CSV</Text>
            </Pressable>

            <Pressable
              onPress={handleCopyCsv}
              disabled={selectedLists.length === 0}
              style={[
                styles.secondaryBtn,
                selectedLists.length === 0 && { opacity: 0.4 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Copy CSV text"
            >
              <Copy size={16} color={colors.primaryText} />
              <Text style={styles.secondaryBtnText}>Copy CSV text</Text>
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
    padding: 20,
  },
  sheetCard: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '86%',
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
  },
  titlePair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectAllBtn: {
    minHeight: 38,
    justifyContent: 'center',
  },
  selectAllText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    color: colors.brandSecondaryText,
  },
  archiveToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listScroll: {
    maxHeight: 230,
  },
  listContainer: {
    gap: 8,
  },
  checkRow: {
    minHeight: 50,
    backgroundColor: '#FAF7EF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#C6BEAF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  rowTitle: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.primaryText,
  },
  caption: {
    fontFamily: fontFamilies.sans,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.secondaryText,
  },
  emptyNote: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.secondaryText,
    textAlign: 'center',
    paddingVertical: 16,
  },
  previewCaption: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  actionsCol: {
    gap: 8,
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
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DC',
    backgroundColor: '#FAF7EF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11.5,
    color: colors.primaryText,
  },
})

export default ExportSheet
