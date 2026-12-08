<script setup lang="ts">
import { Download, Search } from "@lucide/vue";
import { receiptsToCsv } from "#shared/utils/csv";
import { formatDate, formatMoney, monthKey, monthLabel } from "#shared/utils/format";
import { CATEGORIES } from "#shared/utils/receipt";
import { summarize } from "#shared/utils/stats";

useHead({ title: "Receipts · Bonnetjes" });

const INPUT = "border-line bg-paper focus:border-accent w-full rounded-lg border px-3 py-2 text-sm outline-none";

const receipts = useReceipts();
const q = ref("");
const status = ref("all");
const category = ref("all");
const month = ref("all");

const months = computed(() =>
  [...new Set((receipts.value ?? []).map((r) => monthKey(r.date)).filter((m): m is string => !!m))].sort().reverse(),
);

const shown = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return (receipts.value ?? []).filter(
    (r) =>
      (status.value === "all" || r.status === status.value) &&
      (category.value === "all" || r.category === category.value) &&
      (month.value === "all" || monthKey(r.date) === month.value) &&
      (!needle ||
        [r.merchant, r.fileName, r.notes, r.merchantVat, ...r.lineItems.map((l) => l.description)].some((s) =>
          s?.toLowerCase().includes(needle),
        )),
  );
});

const sum = computed(() => summarize(shown.value));
const vatOf = (lines: { vat: number }[]) => (lines.length ? formatMoney(lines.reduce((s, l) => s + l.vat, 0)) : "–");

function exportCsv(): void {
  // BOM so Excel opens accents (é, ë) correctly.
  const blob = new Blob(["﻿", receiptsToCsv(shown.value)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `receipts-${month.value}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold tracking-tight">Receipts</h1>
        <p class="text-muted mt-1 text-sm">
          {{ shown.length }} shown · {{ formatMoney(sum.total) }} total · {{ formatMoney(sum.vat) }} VAT
        </p>
      </div>
      <button
        type="button"
        :disabled="shown.length === 0"
        class="bg-accent inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        @click="exportCsv"
      >
        <Download class="size-4" aria-hidden="true" /> Export CSV
      </button>
    </div>

    <div class="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
      <div class="relative">
        <Search class="text-muted pointer-events-none absolute top-2.5 left-3 size-4" aria-hidden="true" />
        <input
          v-model="q"
          aria-label="Search receipts"
          placeholder="Search merchant, item, note…"
          :class="[INPUT, 'pl-9']"
        />
      </div>
      <select v-model="status" aria-label="Filter by status" :class="INPUT">
        <option value="all">All statuses</option>
        <option value="needs_review">To review</option>
        <option value="approved">Approved</option>
      </select>
      <select v-model="category" aria-label="Filter by category" :class="INPUT">
        <option value="all">All categories</option>
        <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
      </select>
      <select v-model="month" aria-label="Filter by month" :class="INPUT">
        <option value="all">All months</option>
        <option v-for="m in months" :key="m" :value="m">{{ monthLabel(m) }}</option>
      </select>
    </div>

    <div v-if="receipts === null" class="bg-card border-line h-64 animate-pulse rounded-xl border" />
    <div v-else-if="receipts.length === 0" class="border-line rounded-xl border border-dashed px-4 py-16 text-center">
      <p class="font-medium">No receipts yet</p>
      <NuxtLink to="/" class="text-accent mt-1 inline-block text-sm hover:underline">Scan your first one →</NuxtLink>
    </div>
    <div v-else class="border-line bg-card overflow-x-auto rounded-xl border">
      <table class="w-full text-sm">
        <thead class="text-muted border-line border-b text-left text-xs uppercase">
          <tr>
            <th class="px-4 py-3 font-medium">Date</th>
            <th class="px-4 py-3 font-medium">Merchant</th>
            <th class="hidden px-4 py-3 font-medium md:table-cell">Category</th>
            <th class="px-4 py-3 font-medium">Status</th>
            <th class="px-4 py-3 text-right font-medium">VAT</th>
            <th class="px-4 py-3 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody class="divide-line divide-y">
          <tr v-for="r in shown" :key="r.id" class="hover:bg-paper">
            <td class="text-muted px-4 py-3 whitespace-nowrap">{{ formatDate(r.date) }}</td>
            <td class="px-4 py-3">
              <NuxtLink :to="`/receipts/${r.id}`" class="font-medium hover:underline">
                {{ r.merchant ?? r.fileName }}
              </NuxtLink>
            </td>
            <td class="text-muted hidden px-4 py-3 md:table-cell">{{ r.category }}</td>
            <td class="px-4 py-3"><StatusBadge :r="r" :all="receipts" /></td>
            <td class="text-muted px-4 py-3 text-right font-mono tabular-nums">{{ vatOf(r.vatLines) }}</td>
            <td class="px-4 py-3 text-right font-mono tabular-nums">{{ formatMoney(r.total, r.currency ?? "EUR") }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="shown.length === 0" class="text-muted px-4 py-8 text-center text-sm">No receipts match.</p>
    </div>
  </div>
</template>
