<script setup lang="ts">
const { data } = useFetch("/api/status", { server: false });
const ai = computed(() => data.value?.ai ?? null);
</script>

<template>
  <span
    v-if="ai !== null"
    :title="
      ai
        ? 'Receipts are read by Claude.'
        : 'No ANTHROPIC_API_KEY set. Sample receipts still work; other files are filled in by hand.'
    "
    :class="[
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
      ai ? 'bg-accent-soft text-accent' : 'bg-warn-soft text-warn',
    ]"
  >
    <span :class="['size-1.5 rounded-full', ai ? 'bg-accent' : 'bg-warn']" aria-hidden="true" />
    {{ ai ? "AI on" : "Demo" }}<span v-if="!ai" class="hidden sm:inline"> mode</span>
  </span>
</template>
