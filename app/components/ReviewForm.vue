<script setup lang="ts">
import { CheckCircle2, CircleAlert, Sparkles, Trash2, TriangleAlert } from "@lucide/vue";
import { deleteReceipt, saveReceipt } from "~/utils/db";
import { CATEGORIES, PAYMENT_METHODS, type Receipt } from "#shared/utils/receipt";
import { receiptFlags, type Flag } from "#shared/utils/validation";

const UNSURE = 0.8;
const INPUT = "border-line bg-paper focus:border-accent w-full rounded-lg border px-3 py-2 text-sm outline-none";

const props = defineProps<{ initial: Receipt; all: Receipt[] }>();

// A working copy: nothing is stored until Save or Approve.
const r = ref<Receipt>(structuredClone(toRaw(props.initial)));
const saving = ref(false);
const confirmDelete = ref(false);
const savedAt = ref<number | null>(null);

const flags = computed(() => receiptFlags(r.value, props.all));
const errors = computed(() => flags.value.filter((f) => f.level === "error"));
const flagFor = (field: Flag["field"]) =>
  flags.value.find((f) => f.field === field && f.level === "error")?.level ??
  flags.value.find((f) => f.field === field)?.level;
const unsure = (n: number) => r.value.source === "ai" && n < UNSURE;
const vatFlag = computed(() => flagFor("vat") ?? (unsure(r.value.confidence.vat) ? "warning" : undefined));

// Empty text fields are stored as null, like the extractor does.
const text = (key: "merchant" | "merchantVat" | "date" | "notes") =>
  computed({
    get: () => r.value[key] ?? "",
    set: (v: string) => (r.value[key] = v || null),
  });
const merchant = text("merchant");
const merchantVat = text("merchantVat");
const date = text("date");
const notes = text("notes");

const label = (m: string) => m.charAt(0).toUpperCase() + m.slice(1);

async function save(status: Receipt["status"]): Promise<void> {
  saving.value = true;
  await saveReceipt({ ...toRaw(r.value), status });
  saving.value = false;
  savedAt.value = Date.now();
  if (status === "approved") {
    const next = props.all.find((o) => o.id !== r.value.id && o.status === "needs_review");
    await navigateTo(next ? `/receipts/${next.id}` : "/receipts");
  }
}

async function remove(): Promise<void> {
  await deleteReceipt(r.value.id);
  await navigateTo("/receipts");
}
</script>

<template>
  <form class="space-y-5" @submit.prevent="save('approved')">
    <p v-if="r.source === 'ai'" class="text-muted flex items-center gap-2 text-xs">
      <Sparkles class="text-accent size-3.5" aria-hidden="true" /> Filled in by AI. Fields marked "AI unsure" deserve a
      second look.
    </p>
    <p v-if="r.source === 'demo'" class="text-muted flex items-center gap-2 text-xs">
      <Sparkles class="text-accent size-3.5" aria-hidden="true" /> Sample receipt: these values are bundled with the
      demo.
    </p>

    <ul v-if="flags.length > 0" class="space-y-1.5" aria-label="Checks">
      <li
        v-for="(f, i) in flags"
        :key="i"
        :class="[
          'flex items-start gap-2 rounded-lg px-3 py-2 text-sm',
          f.level === 'error' ? 'bg-danger-soft text-danger' : 'bg-warn-soft text-warn',
        ]"
      >
        <CircleAlert v-if="f.level === 'error'" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <TriangleAlert v-else class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {{ f.message }}
      </li>
    </ul>

    <div class="grid gap-4 sm:grid-cols-2">
      <FormField v-slot="{ id }" label="Merchant" :unsure="unsure(r.confidence.merchant)" :flagged="flagFor('merchant')">
        <input :id="id" v-model="merchant" :class="INPUT" />
      </FormField>
      <FormField v-slot="{ id }" label="Merchant VAT number" :flagged="flagFor('merchantVat')">
        <input :id="id" v-model="merchantVat" placeholder="BE0123.456.789" :class="INPUT" />
      </FormField>
      <FormField v-slot="{ id }" label="Date" :unsure="unsure(r.confidence.date)" :flagged="flagFor('date')">
        <input :id="id" v-model="date" type="date" :class="INPUT" />
      </FormField>
      <FormField v-slot="{ id }" label="Total incl. VAT" :unsure="unsure(r.confidence.total)" :flagged="flagFor('total')">
        <AmountInput :id="id" v-model="r.total" />
      </FormField>
      <FormField v-slot="{ id }" label="Category">
        <select :id="id" v-model="r.category" :class="INPUT">
          <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
        </select>
      </FormField>
      <FormField v-slot="{ id }" label="Paid with">
        <select :id="id" v-model="r.paymentMethod" :class="INPUT">
          <option v-for="m in PAYMENT_METHODS" :key="m" :value="m">{{ label(m) }}</option>
        </select>
      </FormField>
    </div>

    <VatEditor v-model="r.vatLines" :total="r.total" :flagged="vatFlag" />

    <details v-if="r.lineItems.length > 0" class="border-line rounded-xl border px-3 py-2 text-sm">
      <summary class="cursor-pointer text-xs font-medium">
        {{ r.lineItems.length }} line item{{ r.lineItems.length === 1 ? "" : "s" }} read
      </summary>
      <ul class="divide-line mt-2 divide-y">
        <li v-for="(li, i) in r.lineItems" :key="i" class="flex justify-between gap-4 py-1.5">
          <span>{{ li.quantity && li.quantity > 1 ? `${li.quantity} × ` : "" }}{{ li.description }}</span>
          <span class="font-mono tabular-nums">{{ li.total?.toFixed(2).replace(".", ",") ?? "–" }}</span>
        </li>
      </ul>
    </details>

    <FormField v-slot="{ id }" label="Notes">
      <textarea :id="id" v-model="notes" rows="2" :class="INPUT" />
    </FormField>

    <div class="border-line flex flex-wrap items-center gap-2 border-t pt-4">
      <button
        type="submit"
        :disabled="saving || errors.length > 0"
        :title="errors.length ? 'Fix the red checks first' : undefined"
        class="bg-accent inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <CheckCircle2 class="size-4" aria-hidden="true" />
        {{ r.status === "approved" ? "Save" : "Approve" }}
      </button>
      <button
        type="button"
        :disabled="saving"
        class="border-line hover:bg-paper rounded-lg border px-4 py-2 text-sm font-medium"
        @click="save(r.status === 'approved' ? 'approved' : 'needs_review')"
      >
        Save draft
      </button>
      <span v-if="savedAt" class="text-muted text-xs">Saved</span>
      <div class="ml-auto">
        <span v-if="confirmDelete" class="flex items-center gap-2 text-sm">
          Delete for good?
          <button type="button" class="bg-danger rounded-md px-3 py-1.5 text-white" @click="remove">Delete</button>
          <button type="button" class="text-muted" @click="confirmDelete = false">Cancel</button>
        </span>
        <button
          v-else
          type="button"
          class="text-muted hover:text-danger inline-flex items-center gap-1 text-sm"
          @click="confirmDelete = true"
        >
          <Trash2 class="size-4" aria-hidden="true" /> Delete
        </button>
      </div>
    </div>
  </form>
</template>
