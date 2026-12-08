<script setup lang="ts">
import { formatDate, formatMoney } from "#shared/utils/format";
import type { Receipt } from "#shared/utils/receipt";

defineProps<{ receipts: Receipt[]; all: Receipt[] }>();
</script>

<template>
  <ul class="border-line bg-card divide-line divide-y overflow-hidden rounded-xl border">
    <li v-for="r in receipts" :key="r.id">
      <NuxtLink :to="`/receipts/${r.id}`" class="hover:bg-paper flex items-center gap-4 px-4 py-3 transition-colors">
        <div class="min-w-0 flex-1">
          <div class="truncate font-medium">{{ r.merchant ?? r.fileName }}</div>
          <div class="text-muted text-xs">{{ formatDate(r.date) }} · {{ r.category }}</div>
        </div>
        <StatusBadge :r="r" :all="all" />
        <div class="w-24 text-right font-mono text-sm tabular-nums">{{ formatMoney(r.total, r.currency ?? "EUR") }}</div>
      </NuxtLink>
    </li>
  </ul>
</template>
