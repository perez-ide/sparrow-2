export type AccentToken =
  | 'catGreen'
  | 'catOchre'
  | 'catTeal'
  | 'catSlate'
  | 'catClay'

export type BudgetPeriod = 'weekly' | 'fortnightly' | 'monthly' | 'custom'

export interface BudgetItem {
  id: string
  name: string
  quantity: number
  unitPriceKobo: number
  checked: boolean
  subListId?: string | null
  note?: string
  createdAt: string
  checkedAt?: string | null
}

export interface BudgetSubList {
  id: string
  name: string
  accentColor: AccentToken
  budgetCeilingKobo?: number
  collapsed?: boolean
}

export interface BudgetList {
  id: string
  name: string
  accentColor: AccentToken
  budgetCeilingKobo: number
  rolloverAmountKobo: number
  period: BudgetPeriod
  dueDate?: string | null
  isPinned: boolean
  isArchived: boolean
  archivedAt?: string | null
  createdAt: string
  updatedAt: string
  subLists: BudgetSubList[]
  items: BudgetItem[]
}

export interface ArchivedSnapshot {
  id: string
  sourceListId: string
  listName: string
  accentColor: AccentToken
  period: BudgetPeriod
  periodLabel: string
  archivedAt: string
  budgetCeilingKobo: number
  totalSpentKobo: number
  totalPlannedKobo: number
  items: BudgetItem[]
  subLists: BudgetSubList[]
}

export interface BudgetState {
  version: 1
  lists: BudgetList[]
  history: ArchivedSnapshot[]
}

export const ACCENT_OPTIONS: { token: AccentToken; label: string }[] = [
  { token: 'catGreen', label: 'Forest' },
  { token: 'catOchre', label: 'Ochre' },
  { token: 'catTeal', label: 'Teal' },
  { token: 'catSlate', label: 'Slate' },
  { token: 'catClay', label: 'Clay' },
]

export const PERIOD_OPTIONS: { value: BudgetPeriod; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'fortnightly', label: 'Fortnightly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'custom', label: 'Custom' },
]

export function getPeriodLabel(period: BudgetPeriod): string {
  switch (period) {
    case 'weekly':
      return 'Weekly'
    case 'fortnightly':
      return 'Fortnightly'
    case 'monthly':
      return 'Monthly'
    case 'custom':
      return 'Custom'
  }
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7)
  return `${prefix}-${Date.now()}-${rand}`
}

/**
 * Integer-kobo line total: quantity * unitPriceKobo.
 */
export function getItemTotalKobo(item: BudgetItem): number {
  const qty = Math.max(1, Math.round(item.quantity || 1))
  const unit = Math.max(0, Math.round(item.unitPriceKobo || 0))
  return qty * unit
}

export interface ListTotals {
  plannedKobo: number
  spentKobo: number
  effectiveCeilingKobo: number
  remainingKobo: number
  percent: number
  checkedCount: number
  totalCount: number
  isOverBudget: boolean
}

/**
 * Computes list totals in integer kobo:
 * - Checked items count toward spentKobo (Sparrow v1 behaviour).
 * - All items sum to plannedKobo.
 * - Effective ceiling includes carried-over rolloverAmountKobo.
 */
export function getListTotals(list: BudgetList): ListTotals {
  let plannedKobo = 0
  let spentKobo = 0
  let checkedCount = 0

  for (const item of list.items) {
    const lineTotal = getItemTotalKobo(item)
    plannedKobo += lineTotal
    if (item.checked) {
      spentKobo += lineTotal
      checkedCount += 1
    }
  }

  const baseCeiling = Math.max(0, Math.round(list.budgetCeilingKobo || 0))
  const rollover = Math.max(0, Math.round(list.rolloverAmountKobo || 0))
  const effectiveCeilingKobo = baseCeiling > 0 ? baseCeiling + rollover : 0
  const remainingKobo = effectiveCeilingKobo - spentKobo
  const percent =
    effectiveCeilingKobo > 0
      ? Math.round((spentKobo / effectiveCeilingKobo) * 100)
      : 0
  const isOverBudget =
    effectiveCeilingKobo > 0 && spentKobo > effectiveCeilingKobo

  return {
    plannedKobo,
    spentKobo,
    effectiveCeilingKobo,
    remainingKobo,
    percent,
    checkedCount,
    totalCount: list.items.length,
    isOverBudget,
  }
}

export interface SubListTotals {
  plannedKobo: number
  spentKobo: number
  ceilingKobo: number
  remainingKobo: number
  percent: number
  checkedCount: number
  totalCount: number
  isOverBudget: boolean
}

export function getSubListTotals(
  sub: BudgetSubList,
  items: BudgetItem[]
): SubListTotals {
  let plannedKobo = 0
  let spentKobo = 0
  let checkedCount = 0
  let totalCount = 0

  for (const item of items) {
    if (item.subListId !== sub.id) continue
    totalCount += 1
    const lineTotal = getItemTotalKobo(item)
    plannedKobo += lineTotal
    if (item.checked) {
      spentKobo += lineTotal
      checkedCount += 1
    }
  }

  const ceilingKobo = Math.max(0, Math.round(sub.budgetCeilingKobo || 0))
  const remainingKobo = ceilingKobo - spentKobo
  const percent =
    ceilingKobo > 0 ? Math.round((spentKobo / ceilingKobo) * 100) : 0
  const isOverBudget = ceilingKobo > 0 && spentKobo > ceilingKobo

  return {
    plannedKobo,
    spentKobo,
    ceilingKobo,
    remainingKobo,
    percent,
    checkedCount,
    totalCount,
    isOverBudget,
  }
}

/**
 * Parses a Naira input string (with optional commas, spaces, or leading NGN sign)
 * directly into integer kobo without floating-point arithmetic.
 */
export function parseNairaToKobo(input: string): number | null {
  const cleaned = input.replace(/[\u20A6,\s]/g, '').trim()
  if (!cleaned) return null
  if (!/^\d+(?:\.\d{0,2})?$/.test(cleaned)) return null

  const parts = cleaned.split('.')
  const wholePart = parts[0] || '0'
  const fracPart = (parts[1] || '').padEnd(2, '0')
  const whole = parseInt(wholePart, 10)
  const kobo = parseInt(fracPart, 10)

  if (!Number.isFinite(whole) || !Number.isFinite(kobo)) return null
  return whole * 100 + kobo
}

export function formatKoboInput(kobo: number): string {
  const safe = Math.max(0, Math.round(kobo || 0))
  if (safe === 0) return ''
  const whole = Math.floor(safe / 100)
  const rem = safe % 100
  if (rem === 0) return String(whole)
  return `${whole}.${String(rem).padStart(2, '0')}`
}

export function formatNairaString(kobo: number, showNegativeSign = true): string {
  const abs = Math.abs(Math.round(kobo || 0))
  const naira = abs / 100
  const hasCents = abs % 100 !== 0
  const formatted = naira.toLocaleString('en-NG', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })
  const prefix = kobo < 0 && showNegativeSign ? '-' : ''
  return `${prefix}\u20A6${formatted}`
}

export function getTodayYmd(): string {
  const now = new Date()
  return toYmd(now)
}

export function toYmd(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseYmdLocal(ymd: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null
  const [y, m, d] = ymd.split('-').map((n) => parseInt(n, 10))
  const parsed = new Date(y, m - 1, d)
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null
  }
  return parsed
}

/**
 * True when dueDate is today or up to 3 days in the future.
 */
export function isDueSoon(dueDate?: string | null): boolean {
  if (!dueDate) return false
  const target = parseYmdLocal(dueDate)
  if (!target) return false
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round(
    (target.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24)
  )
  return diffDays >= 0 && diffDays <= 3
}

export function advanceDateByPeriod(
  dateStr: string | null | undefined,
  period: BudgetPeriod
): string | null {
  if (!dateStr) return null
  const base = parseYmdLocal(dateStr)
  if (!base) return null
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  if (period === 'weekly') {
    next.setDate(next.getDate() + 7)
  } else if (period === 'fortnightly') {
    next.setDate(next.getDate() + 14)
  } else if (period === 'monthly') {
    next.setMonth(next.getMonth() + 1)
  } else {
    next.setDate(next.getDate() + 30)
  }
  return toYmd(next)
}

export function formatShortDate(isoOrYmd: string): string {
  const ymd = parseYmdLocal(isoOrYmd.slice(0, 10))
  const d = ymd || new Date(isoOrYmd)
  if (Number.isNaN(d.getTime())) return isoOrYmd
  return d.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
  })
}

export function createSampleBudgetLists(): BudgetList[] {
  const now = new Date()
  const nowIso = now.toISOString()
  const inTwoDays = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const marketListId = createId('list')
  const grainsSubId = createId('sub')
  const produceSubId = createId('sub')
  const billsListId = createId('list')

  return [
    {
      id: marketListId,
      name: 'Weekly Market Run',
      accentColor: 'catGreen',
      budgetCeilingKobo: 5500000,
      rolloverAmountKobo: 0,
      period: 'weekly',
      dueDate: toYmd(inTwoDays),
      isPinned: true,
      isArchived: false,
      archivedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      subLists: [
        {
          id: grainsSubId,
          name: 'Grains & Pantry',
          accentColor: 'catOchre',
          collapsed: false,
        },
        {
          id: produceSubId,
          name: 'Fresh Produce',
          accentColor: 'catGreen',
          collapsed: false,
        },
      ],
      items: [
        {
          id: createId('item'),
          name: 'Ofada Rice (Paint rubber)',
          quantity: 1,
          unitPriceKobo: 1450000,
          checked: true,
          subListId: grainsSubId,
          createdAt: nowIso,
          checkedAt: nowIso,
        },
        {
          id: createId('item'),
          name: 'Kings Cooking Oil (3L)',
          quantity: 1,
          unitPriceKobo: 980000,
          checked: false,
          subListId: grainsSubId,
          createdAt: nowIso,
        },
        {
          id: createId('item'),
          name: 'Tomatoes & Scotch Bonnet Mix',
          quantity: 1,
          unitPriceKobo: 650000,
          checked: true,
          subListId: produceSubId,
          createdAt: nowIso,
          checkedAt: nowIso,
        },
        {
          id: createId('item'),
          name: 'Fresh Titus Fish',
          quantity: 4,
          unitPriceKobo: 220000,
          checked: false,
          subListId: produceSubId,
          createdAt: nowIso,
        },
        {
          id: createId('item'),
          name: 'Market transport & carrier',
          quantity: 1,
          unitPriceKobo: 300000,
          checked: false,
          subListId: null,
          createdAt: nowIso,
        },
      ],
    },
    {
      id: billsListId,
      name: 'Monthly Household Bills',
      accentColor: 'catTeal',
      budgetCeilingKobo: 4800000,
      rolloverAmountKobo: 250000,
      period: 'monthly',
      dueDate: toYmd(monthEnd),
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      subLists: [],
      items: [
        {
          id: createId('item'),
          name: 'Prepaid Electricity Token',
          quantity: 1,
          unitPriceKobo: 2000000,
          checked: true,
          subListId: null,
          createdAt: nowIso,
          checkedAt: nowIso,
        },
        {
          id: createId('item'),
          name: 'Home Fibre Internet',
          quantity: 1,
          unitPriceKobo: 1500000,
          checked: false,
          subListId: null,
          createdAt: nowIso,
        },
        {
          id: createId('item'),
          name: 'Estate Security & LAWMA',
          quantity: 1,
          unitPriceKobo: 650000,
          checked: false,
          subListId: null,
          createdAt: nowIso,
        },
      ],
    },
  ]
}
