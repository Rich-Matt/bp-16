/** IndexedDB persistence for pad sample bytes (client-only; never committed). */

const DB_NAME = 'bp16-session'
const DB_VERSION = 1
const STORE_SAMPLES = 'samples'

export type StoredSample = {
  pad: number
  filename: string
  mimeType: string
  data: ArrayBuffer
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onerror = () =>
      reject(request.error ?? new Error('Could not open session database'))
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_SAMPLES)) {
        db.createObjectStore(STORE_SAMPLES, { keyPath: 'pad' })
      }
    }
  })
}

function reqToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB request failed'))
  })
}

export async function putStoredSample(sample: StoredSample): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_SAMPLES, 'readwrite')
    await reqToPromise(tx.objectStore(STORE_SAMPLES).put(sample))
  } finally {
    db.close()
  }
}

export async function deleteStoredSample(pad: number): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_SAMPLES, 'readwrite')
    await reqToPromise(tx.objectStore(STORE_SAMPLES).delete(pad))
  } finally {
    db.close()
  }
}

export async function getAllStoredSamples(): Promise<StoredSample[]> {
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_SAMPLES, 'readonly')
    const rows = await reqToPromise(tx.objectStore(STORE_SAMPLES).getAll())
    return Array.isArray(rows) ? rows : []
  } finally {
    db.close()
  }
}
