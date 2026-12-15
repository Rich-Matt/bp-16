/**
 * Landscape-first helpers for Classic — Unified Performance Layout.
 * No CSS rotation hacks. Failures are silent — portrait remains usable.
 */

const ROTATE_HINT_KEY = 'bp16.rotateHintDismissed'

export function isRotateHintDismissed(): boolean {
  try {
    return localStorage.getItem(ROTATE_HINT_KEY) === '1'
  } catch {
    return false
  }
}

export function dismissRotateHint(): void {
  try {
    localStorage.setItem(ROTATE_HINT_KEY, '1')
  } catch {
    // ignore quota / private mode
  }
}

export function canRequestFullscreen(): boolean {
  if (typeof document === 'undefined') return false
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void
  }
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen)
}

export async function requestAppFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined') return false
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void
  }
  try {
    if (el.requestFullscreen) {
      await el.requestFullscreen()
      return true
    }
    if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen()
      return true
    }
  } catch {
    return false
  }
  return false
}

export function canLockLandscape(): boolean {
  if (typeof screen === 'undefined') return false
  const orientation = screen.orientation as ScreenOrientation | undefined
  return typeof orientation?.lock === 'function'
}

/** Prefer landscape when the UA allows (often only while fullscreen). */
export async function tryLockLandscape(): Promise<boolean> {
  if (!canLockLandscape()) return false
  try {
    await screen.orientation.lock('landscape')
    return true
  } catch {
    try {
      await screen.orientation.lock('landscape-primary')
      return true
    } catch {
      return false
    }
  }
}

/** Enter fullscreen then attempt landscape lock — best-effort on phones. */
export async function enterPerformancePresentation(): Promise<{
  fullscreen: boolean
  locked: boolean
}> {
  const fullscreen = await requestAppFullscreen()
  const locked = await tryLockLandscape()
  return { fullscreen, locked }
}
