<script setup lang="ts">
// Label plus a coloured ring when a check or the AI flags the field.
// The slot receives the id to put on the input: <FormField v-slot="{ id }">.
const props = defineProps<{ label: string; unsure?: boolean; flagged?: "error" | "warning" }>();
const id = useId();
const ring = computed(() =>
  props.flagged === "error"
    ? "ring-2 ring-danger/40 rounded-lg"
    : props.flagged === "warning" || props.unsure
      ? "ring-2 ring-warn/40 rounded-lg"
      : "",
);
</script>

<template>
  <div class="space-y-1">
    <label :for="id" class="flex items-center gap-2 text-xs font-medium">
      {{ label }}
      <span
        v-if="unsure && !flagged"
        class="bg-warn-soft text-warn rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase"
      >
        AI unsure
      </span>
    </label>
    <div :class="ring">
      <slot :id="id" />
    </div>
  </div>
</template>
