export type StoredDraft = {
  id: string;
  title: string;
  caption: string;
  hashtags: string;
  location: string;
  platforms: string[];
  date: string;
  fileName: string;
  updatedAt: string;
  media?: Blob;
};

const DB_NAME = "all-social-media-hub";
const STORE_NAME = "drafts";
const DB_VERSION = 1;

function openDraftDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("This browser does not support local draft storage."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open draft storage."));
  });
}

export async function getAllDrafts(): Promise<StoredDraft[]> {
  const db = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result as StoredDraft[]).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    request.onerror = () => reject(request.error ?? new Error("Could not load drafts."));
    tx.oncomplete = () => db.close();
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Could not load drafts.")); };
  });
}

export async function putDraft(draft: StoredDraft): Promise<void> {
  const db = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(draft);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Could not save draft.")); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Draft save was cancelled.")); };
  });
}

export async function removeDraft(id: string): Promise<void> {
  const db = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Could not delete draft.")); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Draft deletion was cancelled.")); };
  });
}
