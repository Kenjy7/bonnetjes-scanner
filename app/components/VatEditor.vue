<script setup lang="ts">
import { Plus, Trash2, Wand2 } from "@lucide/vue";
import { splitGross } from "#shared/utils/amount";
import { formatMoney } from "#shared/utils/format";
import { VAT_RATES, type VatLine } from "#shared/utils/receipt";
import { vatTotals } from "#shared/utils/validation";

const props = defineProps<{ total: number | null; flagged?: "error" | "warning" }>();
const lines = defineModel<VatLine[]>({ required: true });

const t = computed(() => vatTotals(lines.value));
const firstRate = computed(() => lines.value[0]?.rate ?? 21);
const rateOptions = (rate: number) => [...new Set([...VAT_RATES, rate])];

function update(i: number, patch: Partial<VatLine>): void {
  lines.value = lines.value.map((l, j) => (j === i ? { ...l, ...patch } : l));
}

function splitTotal(): void {
  if (props.total != null) lines.value = [splitGross(props.total, firstRate.value)];
}
</script>

<template>
  <fieldset
    :class="[
      'border-line space-y-2 rounded-xl border p-3',
      flagged === 'error' ? 'ring-danger/40 ring-2' : flagged ? 'ring-warn/40 ring-2' : '',
    ]"
  >
    <legend class="px-1 text-xs font-medium">VAT per rate</legend>
    <div
      v-if="lines.length > 0"
      class="text-muted grid grid-cols-[5.5rem_1fr_1fr_2rem] gap-2 px-0.5 text-[11px] font-medium uppercase"
    >
      <span>Rate</span>
      <span class="text-right">Excl. VAT</span>
      <span class="text-right">VAT</span>
      <span />
    </div>
    <div v-for="(l, i) in lines" :key="i" class="grid grid-cols-[5.5rem_1fr_1fr_2rem] items-center gap-2">
      <select
        :aria-label="`Rate of VAT line ${i + 1}`"
        :value="l.rate"
        class="border-line bg-paper focus:border-accent w-full rounded-lg border px-3 py-2 text-sm outline-none"
        @change="update(i, { rate: Number(($event.target as HTMLSelectElement).value) })"
      >
        <option v-for="r in rateOptions(l.rate)" :key="r" :value="r">{{ r }}%</option>
      </select>
      <AmountInput
        :aria-label="`Base of VAT line ${i + 1}`"
        :model-value="l.base"
        @update:model-value="(n) => update(i, { base: n ?? 0 })"
      />
      <AmountInput
        :aria-label="`VAT of VAT line ${i + 1}`"
        :model-value="l.vat"
        @update:model-value="(n) => update(i, { vat: n ?? 0 })"
      />
      <button
        type="button"
        class="text-muted hover:text-danger flex justify-center"
        :aria-label="`Remove VAT line ${i + 1}`"
        @click="lines = lines.filter((_, j) => j !== i)"
      >
        <Trash2 class="size-4" />
      </button>
    </div>
    <div class="flex flex-wrap items-center gap-2 pt-1">
      <button
        type="button"
        class="text-accent inline-flex items-center gap-1 text-xs font-medium hover:underline"
        @click="lines = [...lines, { rate: 21, base: 0, vat: 0 }]"
      >
        <Plus class="size-3.5" aria-hidden="true" /> Add rate
      </button>
      <button
        v-if="total != null && total > 0"
        type="button"
        class="text-muted hover:text-ink inline-flex items-center gap-1 text-xs"
        title="Replace the lines with one line that splits the total at the first rate"
        @click="splitTotal"
      >
        <Wand2 class="size-3.5" aria-hidden="true" /> Split total at {{ firstRate }}%
      </button>
      <span v-if="lines.length > 0" class="text-muted ml-auto font-mono text-xs tabular-nums">
        {{ formatMoney(t.base) }} + {{ formatMoney(t.vat) }} = {{ formatMoney(t.gross) }}
      </span>
    </div>
  </fieldset>
</template>
