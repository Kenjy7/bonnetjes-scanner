<script setup lang="ts">
withDefaults(defineProps<{ label: string; value: string; hint?: string; tone?: "default" | "warn" }>(), {
  tone: "default",
});
</script>

<template>
  <div class="border-line bg-card rounded-xl border px-4 py-4">
    <div class="text-muted text-xs font-medium tracking-wide uppercase">{{ label }}</div>
    <div :class="['mt-1 font-mono text-2xl font-semibold tabular-nums', tone === 'warn' && 'text-warn']">
      {{ value }}
    </div>
    <div v-if="hint" class="text-muted mt-1 text-xs">{{ hint }}</div>
  </div>
</template>
