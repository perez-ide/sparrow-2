import { Platform, Share } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { BudgetList, BudgetState, getItemTotalKobo, getPeriodLabel } from './types'

export const BUDGET_STORAGE_KEY = 'sparrow_budget_v1_state'

export const EMPTY_BUDGET_STATE: BudgetState = {
  version: 1,
  lists: [],
  history: [],
}

function normalizeState(raw: unknown): BudgetState {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_BUDGET_STATE }
  }
  const obj = raw as Record<string, unknown>
  const lists = Array.isArray(obj.lists) ? (obj.lists as BudgetList[]) : []
  const history = Array.isArray(obj.history)
    ? (obj.history as BudgetState['history'])
    : []

  return {
    version: 1,
    lists: lists.map((l) => ({
      ...l,
      rolloverAmountKobo: typeof l.rolloverAmountKobo === 'number' ? l.rolloverAmountKobo : 0,
      budgetCeilingKobo: typeof l.budgetCeilingKobo === 'number' ? l.budgetCeilingKobo : 0,
      isPinned: Boolean(l.isPinned),
      isArchived: Boolean(l.isArchived),
      subLists: Array.isArray(l.subLists) ? l.subLists : [],
      items: Array.isArray(l.items) ? l.items : [],
    })),
    history,
  }
}

export async function loadBudgetState(): Promise<BudgetState> {
  try {
    let rawJson: string | null = null
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      rawJson = window.localStorage.getItem(BUDGET_STORAGE_KEY)
    } else {
      rawJson = await AsyncStorage.getItem(BUDGET_STORAGE_KEY)
    }
    if (!rawJson) return { ...EMPTY_BUDGET_STATE }
    return normalizeState(JSON.parse(rawJson))
  } catch {
    return { ...EMPTY_BUDGET_STATE }
  }
}

export async function saveBudgetState(state: BudgetState): Promise<void> {
  try {
    const serialized = JSON.stringify(state)
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BUDGET_STORAGE_KEY, serialized)
    } else {
      await AsyncStorage.setItem(BUDGET_STORAGE_KEY, serialized)
    }
  } catch {
    // Storage quota or private-browsing error; keep in-memory state intact.
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function koboToDecimalString(kobo: number): string {
  return (Math.round(kobo || 0) / 100).toFixed(2)
}

export function getExportRowCount(lists: BudgetList[]): number {
  return lists.reduce((count, list) => {
    return count + (list.items.length > 0 ? list.items.length : 1)
  }, 0)
}

/**
 * Generates an RFC-4180 CSV export for the selected budget lists.
 */
export function buildBudgetCsv(lists: BudgetList[]): string {
  const header = [
    'List',
    'Sub-List',
    'Period',
    'Item',
    'Quantity',
    'Unit Price (NGN)',
    'Line Total (NGN)',
    'Status',
    'Budget Ceiling (NGN)',
    'Due Date',
  ]

  const rows: string[] = [header.map(escapeCsvCell).join(',')]

  for (const list of lists) {
    const subListMap = new Map(list.subLists.map((s) => [s.id, s.name]))
    const periodLabel = getPeriodLabel(list.period)
    const ceilingStr = koboToDecimalString(
      (list.budgetCeilingKobo || 0) + (list.rolloverAmountKobo || 0)
    )
    const dueStr = list.dueDate || ''

    if (list.items.length === 0) {
      rows.push(
        [
          list.name,
          '',
          periodLabel,
          '(No items yet)',
          0,
          '0.00',
          '0.00',
          list.isArchived ? 'Archived' : 'Open',
          ceilingStr,
          dueStr,
        ]
          .map(escapeCsvCell)
          .join(',')
      )
      continue
    }

    for (const item of list.items) {
      const subName = item.subListId ? subListMap.get(item.subListId) || '' : ''
      const lineKobo = getItemTotalKobo(item)
      rows.push(
        [
          list.name,
          subName,
          periodLabel,
          item.name,
          Math.max(1, Math.round(item.quantity || 1)),
          koboToDecimalString(item.unitPriceKobo),
          koboToDecimalString(lineKobo),
          item.checked ? 'Checked' : 'Unchecked',
          ceilingStr,
          dueStr,
        ]
          .map(escapeCsvCell)
          .join(',')
      )
    }
  }

  return rows.join('\r\n')
}

export async function downloadCsvFile(
  filename: string,
  csvContent: string
): Promise<boolean> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    try {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.setAttribute('download', filename)
      anchor.style.display = 'none'
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return true
    } catch {
      return false
    }
  }

  try {
    await Share.share({
      title: filename,
      message: csvContent,
    })
    return true
  } catch {
    return false
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && typeof document !== 'undefined') {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text)
        return true
      }
    } catch {
      // Fall through to execCommand fallback for mobile browsers without clipboard permission
    }

    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.top = '-9999px'
      textarea.style.left = '-9999px'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      textarea.setSelectionRange(0, text.length)
      const ok = document.execCommand('copy')
      document.body.removeChild(textarea)
      return ok
    } catch {
      return false
    }
  }

  try {
    await Share.share({ message: text })
    return true
  } catch {
    return false
  }
}
