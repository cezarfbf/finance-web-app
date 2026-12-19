import type { PersonalDataset } from "./types";

/**
 * Personal data lives only in this browser (IndexedDB). Nothing is sent to a
 * server and nothing is bundled in the build.
 */
const DB_NAME = "finance-personal";
const STORE = "datasets";
const KEY = "current";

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

export const loadDataset = () => tx<PersonalDataset | undefined>("readonly", (s) => s.get(KEY));
export const saveDataset = (d: PersonalDataset) => tx("readwrite", (s) => s.put(d, KEY));
export const clearDataset = () => tx("readwrite", (s) => s.delete(KEY));
