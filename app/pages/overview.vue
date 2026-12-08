<script setup lang="ts">
import { clearAll } from "~/utils/db";
import { formatMoney, monthKey, monthLabel } from "#shared/utils/format";
import { byCategory, byMonth, inMonth, summarize, vatByRate } from "#shared/utils/stats";

useHead({ title: "Overview · Bonnetjes" });

const INPUT = "border-line bg-paper focus:border-accent w-full rounded-lg border px-3 py-2 text-sm outline-none";

const receipts = useReceipts();
const today = useCurrentMonth();
const scope = ref("approved");
const month = ref(today);
const confirmClear = ref(false);

const pool = computed(() => (receipts.value ?? []).filter((r) => scope.value === "all" || r.status === "approved"));
const months = computed(() => {
  const set = new Set(pool.value.map((r) => monthKey(r.date)).filter((m): m is string => !!m));
  set.add(today);
  return [...set].sort().reverse();
});

const monthReceipts = computed(() => inMonth(pool.value, month.value));
const sum = computed(() => summarize(monthReceipts.value));
const trend = computed(() => byMonth(pool.value, 6, new Date(`${today}-15T12:00:00`)));
const maxTrend = computed(() => Math.max(1, ...trend.value.map((t) => t.total)));
const cats = computed(() => byCategory(monthReceipts.value));
const maxCat = computed(() => Math.max(1, ...cats.value.map((c) => c.total)));
const vat = computed(() => vatByRate(monthReceipts.value));

const shortMonth = (key: string) => monthLabel(key).split(" ")[0]!.slice(0, 3);

async function clear(): Promise<void> {
  await clearAll();
  confirmClear.value = false;
}
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold tracking-tight">Overview</h1>
        <p class="text-muted mt-1 text-sm">Spending per month and category, and the VAT you can reclaim.</p>
      </div>
      <div class="flex gap-2">
        <select v-model="scope" aria-label="Which receipts" :class="INPUT">
          <option value="approved">Approved only</option>
          <option value="all">Include to review</option>
        </select>
        <select v-model="month" aria-label="Month" :class="INPUT">
          <option v-for="m in months" :key="m" :value="m">{{ monthLabel(m) }}</option>
        </select>
      </div>
    </div>

    <section class="grid gap-3 sm:grid-cols-3">
      <StatCard label="Total spent" :value="formatMoney(sum.total)" :hint="`${sum.count} receipts`" />
      <StatCard label="Excl. VAT" :value="formatMoney(sum.total - sum.vat)" hint="What it cost the business" />
      <StatCard label="VAT paid" :value="formatMoney(sum.vat)" hint="Possibly reclaimable" />
    </section>

    <section class="border-line bg-card rounded-xl border p-5">
      <h2 class="mb-4 text-sm font-semibold">Last 6 months</h2>
      <div class="flex h-44 items-end gap-3" role="img" aria-label="Bar chart of spending per month">
        <div v-for="t in trend" :key="t.key" class="flex flex-1 flex-col items-center gap-2">
          <span class="text-muted font-mono text-[11px] tabular-nums">{{ t.total ? formatMoney(t.total) : "" }}</span>
          <div
            :class="['w-full max-w-14 rounded-t-md', t.key === month ? 'bg-accent' : 'bg-accent/30']"
            :style="{ height: `${Math.max(2, (t.total / maxTrend) * 120)}px` }"
          />
          <span class="text-muted text-xs">{{ shortMonth(t.key) }}</span>
        </div>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-2">
      <section class="border-line bg-card rounded-xl border p-5">
        <h2 class="mb-4 text-sm font-semibold">By category</h2>
        <p v-if="cats.length === 0" class="text-muted text-sm">No receipts in {{ monthLabel(month) }}.</p>
        <ul v-else class="space-y-3">
          <li v-for="c in cats" :key="c.category" class="space-y-1">
            <div class="flex justify-between text-sm">
              <span>{{ c.category }} <span class="text-muted">· {{ c.count }}</span></span>
              <span class="font-mono tabular-nums">{{ formatMoney(c.total) }}</span>
            </div>
            <div class="bg-paper h-2 overflow-hidden rounded-full">
              <div class="bg-accent h-full rounded-full" :style="{ width: `${(c.total / maxCat) * 100}%` }" />
            </div>
          </li>
        </ul>
      </section>

      <section class="border-line bg-card rounded-xl border p-5">
        <h2 class="mb-4 text-sm font-semibold">VAT per rate</h2>
        <p v-if="vat.length === 0" class="text-muted text-sm">No VAT lines in {{ monthLabel(month) }}.</p>
        <table v-else class="w-full text-sm">
          <thead class="text-muted text-left text-xs uppercase">
            <tr>
              <th class="pb-2 font-medium">Rate</th>
              <th class="pb-2 text-right font-medium">Excl. VAT</th>
              <th class="pb-2 text-right font-medium">VAT</th>
            </tr>
          </thead>
          <tbody class="divide-line divide-y font-mono tabular-nums">
            <tr v-for="v in vat" :key="v.rate">
              <td class="py-2 font-sans">{{ v.rate }}%</td>
              <td class="py-2 text-right">{{ formatMoney(v.base) }}</td>
              <td class="py-2 text-right">{{ formatMoney(v.vat) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="text-muted mt-4 text-xs">
          Whether VAT is deductible depends on your situation (e.g. restaurant costs are not). Check with your
          accountant.
        </p>
      </section>
    </div>

    <section class="border-line rounded-xl border border-dashed p-5 text-sm">
      <h2 class="font-semibold">Your data</h2>
      <p class="text-muted mt-1">
        Receipts and photos are stored only in this browser (IndexedDB). Nothing is saved on a server; a scan is sent to
        the AI once to read it.
      </p>
      <div class="mt-3">
        <span v-if="confirmClear" class="flex items-center gap-2">
          Delete all {{ receipts?.length ?? 0 }} receipts and photos?
          <button type="button" class="bg-danger rounded-md px-3 py-1.5 text-white" @click="clear">Delete everything</button>
          <button type="button" class="text-muted" @click="confirmClear = false">Cancel</button>
        </span>
        <button
          v-else
          type="button"
          :disabled="!receipts?.length"
          class="text-danger hover:underline disabled:opacity-40"
          @click="confirmClear = true"
        >
          Delete all data
        </button>
      </div>
    </section>
  </div>
</template>
