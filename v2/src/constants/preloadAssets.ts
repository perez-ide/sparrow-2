import { Asset } from 'expo-asset'
import { MASCOT } from './mascot'
import { BANK_LOGOS } from './bankLogos'

let corePreloaded = false

/**
 * Eagerly prefetch all mascot & bank logo assets into memory/browser cache
 * so onboarding slides, bank pickers, and dashboard transitions render instantly.
 */
export function preloadCoreAssets(): void {
  if (corePreloaded) return
  corePreloaded = true

  const modules = [
    ...Object.values(MASCOT),
    ...Object.values(BANK_LOGOS),
  ]

  Asset.loadAsync(modules).catch(() => {})
}
