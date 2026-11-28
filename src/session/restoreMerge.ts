/** Merge IndexedDB restore with any pad edits that happened during restore. */

export function mergeRestoredSamples<T>(
  restored: ReadonlyMap<number, T>,
  userEdits: ReadonlyMap<number, T | null> | null,
): Map<number, T> {
  const next = new Map(restored)
  if (!userEdits) return next

  for (const [pad, sample] of userEdits) {
    if (sample === null) next.delete(pad)
    else next.set(pad, sample)
  }
  return next
}
