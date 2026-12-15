/**
 * Scaffold for a future default factory kit.
 *
 * Matt will supply original/licensed samples later. Until then this module
 * stays empty so visual work is not blocked on assets.
 *
 * Hard rules:
 * - Never publish personal/record samples to the public repo.
 * - Factory samples must never overwrite an existing saved user session.
 * - No full kit management UI here — load-only hook for a future empty session.
 */

export type FactoryKitPad = {
  pad: number
  filename: string
  /** Public URL under /public once licensed assets land. */
  url: string
}

/** Empty until licensed samples are provided. */
export const FACTORY_KIT: readonly FactoryKitPad[] = []

export type FactoryKitLoadResult =
  | { status: 'skipped'; reason: 'has-saved-session' | 'empty-kit' }
  | { status: 'loaded'; count: number }
  | { status: 'error'; message: string }

/**
 * Optionally hydrate pads from the factory kit when the session is empty.
 * Callers pass `hasSavedSession=true` when IndexedDB already has samples.
 */
export async function maybeApplyFactoryKit(
  hasSavedSession: boolean,
  loadPad: (
    pad: number,
    data: ArrayBuffer,
    filename: string,
  ) => Promise<void>,
): Promise<FactoryKitLoadResult> {
  if (hasSavedSession) {
    return { status: 'skipped', reason: 'has-saved-session' }
  }
  if (FACTORY_KIT.length === 0) {
    return { status: 'skipped', reason: 'empty-kit' }
  }

  try {
    let count = 0
    for (const entry of FACTORY_KIT) {
      const response = await fetch(entry.url)
      if (!response.ok) {
        throw new Error(`Factory sample fetch failed: ${entry.filename}`)
      }
      const data = await response.arrayBuffer()
      await loadPad(entry.pad, data, entry.filename)
      count += 1
    }
    return { status: 'loaded', count }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Could not load factory kit'
    return { status: 'error', message }
  }
}
