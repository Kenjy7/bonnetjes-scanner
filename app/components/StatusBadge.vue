<script setup lang="ts">
import { CheckCircle2, Clock, TriangleAlert } from "@lucide/vue";
import type { Receipt } from "#shared/utils/receipt";
import { receiptFlags } from "#shared/utils/validation";

const props = defineProps<{ r: Receipt; all: Receipt[] }>();
const issues = computed(() => (props.r.status === "approved" ? 0 : receiptFlags(props.r, props.all).length));
</script>

<template>
  <span
    v-if="r.status === 'approved'"
    class="bg-accent-soft text-accent inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
  >
    <CheckCircle2 class="size-3" aria-hidden="true" /> Approved
  </span>
  <span
    v-else-if="issues > 0"
    class="bg-warn-soft text-warn inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
  >
    <TriangleAlert class="size-3" aria-hidden="true" /> {{ issues }} to check
  </span>
  <span
    v-else
    class="bg-paper text-muted border-line inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium"
  >
    <Clock class="size-3" aria-hidden="true" /> To review
  </span>
</template>
