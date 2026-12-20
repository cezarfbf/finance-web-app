/**
 * Financial data lives only in this browser (IndexedDB). Nothing is sent to a
 * server and nothing is bundled in the build.
 * Keys: "current" = personal dataset (kept for backward compatibility), "empresa".
 */
const DB_NAME = "finance-personal";
const STORE = "datasets";
export type DatasetKey = "current" | "empresa";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const req = run(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).finally(() => db.close());
}

export const load = <T>(key: DatasetKey) => tx<T | undefined>("readonly", (s) => s.get(key));
export const save = (key: DatasetKey, value: unknown) => tx("readwrite", (s) => s.put(value, key));
export const remove = (key: DatasetKey) => tx("readwrite", (s) => s.delete(key));
