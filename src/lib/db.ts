"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Receipt } from "./receipt";

interface BonnetjesDB extends DBSchema {
  receipts: { key: string; value: Receipt; indexes: { byCreated: number } };
  files: { key: string; value: Blob };
}

let dbPromise: Promise<IDBPDatabase<BonnetjesDB>> | null = null;

function db(): Promise<IDBPDatabase<BonnetjesDB>> {
  dbPromise ??= openDB<BonnetjesDB>("bonnetjes", 1, {
    upgrade(d) {
      const store = d.createObjectStore("receipts", { keyPath: "id" });
      store.createIndex("byCreated", "createdAt");
      d.createObjectStore("files");
    },
  });
  return dbPromise;
}

// Tiny pub/sub so every component sees writes right away.
const listeners = new Set<() => void>();
export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify(): void {
  listeners.forEach((fn) => fn());
}

export async function listReceipts(): Promise<Receipt[]> {
  const all = await (await db()).getAll("receipts");
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getReceipt(id: string): Promise<Receipt | undefined> {
  return (await db()).get("receipts", id);
}

export async function saveReceipt(r: Receipt, file?: Blob): Promise<void> {
  const d = await db();
  const tx = d.transaction(["receipts", "files"], "readwrite");
  await tx.objectStore("receipts").put({ ...r, updatedAt: Date.now() });
  if (file) await tx.objectStore("files").put(file, r.id);
  await tx.done;
  notify();
}

export async function getFile(id: string): Promise<Blob | undefined> {
  return (await db()).get("files", id);
}

export async function deleteReceipt(id: string): Promise<void> {
  const d = await db();
  const tx = d.transaction(["receipts", "files"], "readwrite");
  await tx.objectStore("receipts").delete(id);
  await tx.objectStore("files").delete(id);
  await tx.done;
  notify();
}

export async function clearAll(): Promise<void> {
  const d = await db();
  const tx = d.transaction(["receipts", "files"], "readwrite");
  await tx.objectStore("receipts").clear();
  await tx.objectStore("files").clear();
  await tx.done;
  notify();
}
