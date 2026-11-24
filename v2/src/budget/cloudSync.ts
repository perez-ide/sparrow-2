import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { BudgetList, BudgetState } from './types'
import { EMPTY_BUDGET_STATE } from './storage'

const TOKEN_STORAGE_KEY = 'sparrow_budget_session_token'

export interface CloudUser {
  id: string
  email: string
}

export class CloudAuthError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function getStoredToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY)
    }
    return await AsyncStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

async function setStoredToken(token: string | null): Promise<void> {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY)
      }
      return
    }
    if (token) {
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function getApiUrl(path: string): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return path
  }
  return `https://sparrow-budget.vercel.app${path}`
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT'
    body?: unknown
  } = {}
): Promise<T> {
  const token = await getStoredToken()
  const headers: Record<string, string> = {}

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(getApiUrl(path), {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  let data: Record<string, unknown> = {}
  try {
    data = (await response.json()) as Record<string, unknown>
  } catch {
    data = {}
  }

  if (!response.ok) {
    if (response.status === 401) {
      await setStoredToken(null)
    }
    const msg =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Request failed (${response.status})`
    throw new CloudAuthError(msg, response.status)
  }

  return data as T
}

function normalizeBudgetState(raw: unknown): BudgetState {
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
      rolloverAmountKobo:
        typeof l.rolloverAmountKobo === 'number' ? l.rolloverAmountKobo : 0,
      budgetCeilingKobo:
        typeof l.budgetCeilingKobo === 'number' ? l.budgetCeilingKobo : 0,
      isPinned: Boolean(l.isPinned),
      isArchived: Boolean(l.isArchived),
      subLists: Array.isArray(l.subLists) ? l.subLists : [],
      items: Array.isArray(l.items) ? l.items : [],
    })),
    history,
  }
}

export async function checkCloudSession(): Promise<{
  authenticated: boolean
  configured: boolean
  user: CloudUser | null
}> {
  const res = await apiRequest<{
    authenticated: boolean
    configured: boolean
    user: CloudUser | null
  }>('/api/budget/auth')

  if (!res.authenticated) {
    await setStoredToken(null)
  }

  return {
    authenticated: Boolean(res.authenticated),
    configured: Boolean(res.configured),
    user: res.user || null,
  }
}

export async function signUpCloud(
  email: string,
  password: string,
  initialState?: BudgetState
): Promise<{ user: CloudUser }> {
  const res = await apiRequest<{ user: CloudUser; token?: string }>(
    '/api/budget/auth',
    {
      method: 'POST',
      body: {
        action: 'signup',
        email,
        password,
        initialState,
      },
    }
  )

  if (res.token) {
    await setStoredToken(res.token)
  }
  return { user: res.user }
}

export async function signInCloud(
  email: string,
  password: string
): Promise<{ user: CloudUser }> {
  const res = await apiRequest<{ user: CloudUser; token?: string }>(
    '/api/budget/auth',
    {
      method: 'POST',
      body: {
        action: 'signin',
        email,
        password,
      },
    }
  )

  if (res.token) {
    await setStoredToken(res.token)
  }
  return { user: res.user }
}

export async function signOutCloud(): Promise<void> {
  try {
    await apiRequest('/api/budget/auth', {
      method: 'POST',
      body: { action: 'signout' },
    })
  } finally {
    await setStoredToken(null)
  }
}

export async function fetchCloudState(): Promise<{
  state: BudgetState
  revision: number
  updatedAt: string | null
}> {
  const res = await apiRequest<{
    state: unknown
    revision: number
    updatedAt: string | null
  }>('/api/budget/state')

  return {
    state: normalizeBudgetState(res.state),
    revision: typeof res.revision === 'number' ? res.revision : 0,
    updatedAt: res.updatedAt || null,
  }
}

export async function pushCloudState(
  state: BudgetState
): Promise<{ revision: number; updatedAt: string }> {
  const res = await apiRequest<{ revision: number; updatedAt: string }>(
    '/api/budget/state',
    {
      method: 'PUT',
      body: { state },
    }
  )
  return res
}
