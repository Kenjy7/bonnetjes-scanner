"use client";

import { useEffect, useState } from "react";
import { getFile, listReceipts, subscribe } from "./db";
import type { Receipt } from "./receipt";

/** All receipts, newest first. `null` while loading. */
export function useReceipts(): Receipt[] | null {
  const [receipts, setReceipts] = useState<Receipt[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => {
      listReceipts().then((r) => alive && setReceipts(r));
    };
    load();
    const unsub = subscribe(load);
    return () => {
      alive = false;
      unsub();
    };
  }, []);
  return receipts;
}

/** Object URL for a stored file, revoked on unmount. */
export function useFileUrl(id: string | undefined): { url: string | null; type: string | null } {
  const [state, setState] = useState<{ url: string | null; type: string | null }>({
    url: null,
    type: null,
  });
  useEffect(() => {
    if (!id) return;
    let url: string | null = null;
    let alive = true;
    getFile(id).then((blob) => {
      if (!alive || !blob) return;
      url = URL.createObjectURL(blob);
      setState({ url, type: blob.type });
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  return state;
}
