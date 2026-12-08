<script setup lang="ts">
import { formatMoney, monthLabel } from "#shared/utils/format";
import { inMonth, summarize } from "#shared/utils/stats";

const receipts = useReceipts();
const month = useCurrentMonth();
const thisMonth = computed(() => summarize(inMonth(receipts.value ?? [], month)));
const toReview = computed(() => (receipts.value ?? []).filter((r) => r.status === "needs_review"));
</script>

<template>
  <div class="space-y-10">
    <section class="space-y-2">
      <h1 class="text-3xl font-semibold tracking-tight">Scan a receipt</h1>
      <p class="text-muted max-w-2xl">
        Upload a photo or PDF. The AI fills in the fields, you check them, and everything is ready to export for your
        accountant.
      </p>
    </section>

    <UploadZone />

    <section class="grid gap-3 sm:grid-cols-3">
      <StatCard :label="`Spent in ${monthLabel(month)}`" :value="formatMoney(thisMonth.total)" />
      <StatCard label="VAT paid this month" :value="formatMoney(thisMonth.vat)" />
      <StatCard
        label="Waiting for review"
        :value="String(toReview.length)"
        :tone="toReview.length > 0 ? 'warn' : 'default'"
      />
    </section>

    <section class="space-y-3">
      <div class="flex items-baseline justify-between">
        <h2 class="text-lg font-semibold">To review</h2>
        <NuxtLink to="/receipts" class="text-accent text-sm hover:underline">All receipts →</NuxtLink>
      </div>
      <div v-if="receipts === null" class="bg-card border-line h-24 animate-pulse rounded-xl border" />
      <p
        v-else-if="toReview.length === 0"
        class="text-muted border-line rounded-xl border border-dashed px-4 py-6 text-center text-sm"
      >
        Nothing to review. New scans show up here first.
      </p>
      <ReceiptList v-else :receipts="toReview.slice(0, 6)" :all="receipts" />
    </section>
  </div>
</template>
