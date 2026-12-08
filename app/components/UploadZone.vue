<script setup lang="ts">
import { Camera, CheckCircle2, CircleAlert, Loader2, Upload } from "@lucide/vue";
import { scanFile, scanSample } from "~/utils/upload";

interface Job {
  key: string;
  name: string;
  state: "scanning" | "done" | "error";
  receiptId?: string;
  error?: string;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,application/pdf";
const SAMPLES = [
  { file: "bakkerij-zonnebloem.png", label: "Bakery" },
  { file: "tankstation-de-ring.png", label: "Fuel station" },
  { file: "brasserie-het-anker.png", label: "Restaurant" },
];

const jobs = ref<Job[]>([]);
const dragging = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const cameraInput = ref<HTMLInputElement | null>(null);

function update(key: string, patch: Partial<Job>): void {
  jobs.value = jobs.value.map((j) => (j.key === key ? { ...j, ...patch } : j));
}

function run(name: string, task: () => Promise<{ id: string }>): void {
  const key = crypto.randomUUID();
  jobs.value = [{ key, name, state: "scanning" }, ...jobs.value];
  task()
    .then((r) => update(key, { state: "done", receiptId: r.id }))
    .catch((err: unknown) => update(key, { state: "error", error: err instanceof Error ? err.message : "Upload failed." }));
}

function handleFiles(list: FileList | null | undefined): void {
  if (!list) return;
  for (const file of Array.from(list)) run(file.name, () => scanFile(file));
}

function onPick(e: Event): void {
  const input = e.target as HTMLInputElement;
  handleFiles(input.files);
  input.value = "";
}

function onDrop(e: DragEvent): void {
  dragging.value = false;
  handleFiles(e.dataTransfer?.files);
}
</script>

<template>
  <div class="space-y-4">
    <div
      :class="[
        'flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors',
        dragging ? 'border-accent bg-accent-soft' : 'border-line bg-card',
      ]"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="onDrop"
    >
      <div class="bg-accent-soft text-accent flex size-12 items-center justify-center rounded-full">
        <Upload class="size-6" aria-hidden="true" />
      </div>
      <div>
        <p class="text-lg font-semibold">Drop receipts here</p>
        <p class="text-muted mt-1 text-sm">
          Photos or PDFs, several at once. AI reads merchant, date, total and VAT per rate.
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          class="bg-accent rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          @click="fileInput?.click()"
        >
          Choose files
        </button>
        <button
          type="button"
          class="border-line hover:bg-paper inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium sm:hidden"
          @click="cameraInput?.click()"
        >
          <Camera class="size-4" aria-hidden="true" /> Take photo
        </button>
      </div>
      <input
        ref="fileInput"
        type="file"
        :accept="ACCEPT"
        multiple
        class="sr-only"
        aria-label="Choose receipt files"
        @change="onPick"
      />
      <input
        ref="cameraInput"
        type="file"
        accept="image/*"
        capture="environment"
        class="sr-only"
        aria-label="Take a photo of a receipt"
        @change="onPick"
      />
    </div>

    <div class="text-muted flex flex-wrap items-center gap-2 text-sm">
      <span>No receipt at hand? Try a sample:</span>
      <button
        v-for="s in SAMPLES"
        :key="s.file"
        type="button"
        class="border-line bg-card hover:border-accent hover:text-accent rounded-full border px-3 py-1"
        @click="run(s.file, () => scanSample(s.file))"
      >
        {{ s.label }}
      </button>
    </div>

    <ul v-if="jobs.length > 0" class="border-line bg-card divide-line divide-y rounded-xl border" aria-live="polite">
      <li v-for="j in jobs" :key="j.key" class="flex items-center gap-3 px-4 py-3 text-sm">
        <Loader2 v-if="j.state === 'scanning'" class="text-muted size-4 animate-spin" aria-hidden="true" />
        <CheckCircle2 v-else-if="j.state === 'done'" class="text-accent size-4" aria-hidden="true" />
        <CircleAlert v-else class="text-danger size-4" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate">{{ j.name }}</span>
        <span v-if="j.state === 'scanning'" class="text-muted">Reading…</span>
        <span v-if="j.state === 'error'" class="text-danger">{{ j.error }}</span>
        <NuxtLink
          v-if="j.state === 'done' && j.receiptId"
          :to="`/receipts/${j.receiptId}`"
          class="text-accent font-medium hover:underline"
        >
          Review →
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
