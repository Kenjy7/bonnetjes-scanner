import { getFile, listReceipts, subscribe } from "~/utils/db";
import type { Receipt } from "#shared/utils/receipt";

// One shared list for the whole app, refreshed after every write to IndexedDB.
const receipts = ref<Receipt[] | null>(null);
let started = false;

function reload(): void {
  listReceipts().then((r) => (receipts.value = r));
}

/** All receipts, newest first. `null` while loading. */
export function useReceipts(): Ref<Receipt[] | null> {
  if (!started && import.meta.client) {
    started = true;
    reload();
    subscribe(reload);
  }
  return receipts;
}

/** Object URL for a stored file, revoked when the id changes or the component unmounts. */
export function useFileUrl(id: Ref<string>): { url: Ref<string | null>; type: Ref<string | null> } {
  const url = ref<string | null>(null);
  const type = ref<string | null>(null);
  watch(
    id,
    (current, _old, onCleanup) => {
      let made: string | null = null;
      let alive = true;
      url.value = null;
      getFile(current).then((blob) => {
        if (!alive || !blob) return;
        made = URL.createObjectURL(blob);
        url.value = made;
        type.value = blob.type;
      });
      onCleanup(() => {
        alive = false;
        if (made) URL.revokeObjectURL(made);
      });
    },
    { immediate: true },
  );
  return { url, type };
}
