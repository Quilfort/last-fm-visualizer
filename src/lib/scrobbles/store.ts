import type { Scrobble } from "./types";

/** An export the visitor uploaded, as kept in their browser. */
export interface StoredUpload {
  fileName: string;
  uploadedAt: Date;
  scrobbles: Scrobble[];
}

const DB_NAME = "last-fm-visualizer";
const STORE = "uploads";
const KEY = "current";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Runs one request in a transaction and resolves with its result once the transaction is done. */
async function run<T>(mode: IDBTransactionMode, makeRequest: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = makeRequest(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

/** The upload kept in this browser, or null when there is none. */
export async function loadUpload(): Promise<StoredUpload | null> {
  return ((await run("readonly", (store) => store.get(KEY))) as StoredUpload | undefined) ?? null;
}

/** Keeps an upload in this browser (IndexedDB keeps the Dates and the nulls of undated plays). */
export async function saveUpload(upload: StoredUpload): Promise<void> {
  await run("readwrite", (store) => store.put(upload, KEY));
}

/** Forgets the upload, so the demo data shows again. */
export async function clearUpload(): Promise<void> {
  await run("readwrite", (store) => store.delete(KEY));
}
