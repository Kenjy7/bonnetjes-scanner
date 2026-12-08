<script setup lang="ts">
import { parseAmount, showAmount } from "#shared/utils/amount";

// Text input for euro amounts: accepts a comma and keeps what the user types.
const model = defineModel<number | null>({ required: true });
const text = ref(showAmount(model.value));

// Sync when the value changes from outside (e.g. "split total"), not while typing.
watch(model, (value) => {
  if (parseAmount(text.value) !== value) text.value = showAmount(value);
});

function onInput(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  model.value = parseAmount(text.value);
}
</script>

<template>
  <input
    :value="text"
    inputmode="decimal"
    class="border-line bg-paper focus:border-accent w-full rounded-lg border px-3 py-2 text-right font-mono text-sm tabular-nums outline-none"
    @input="onInput"
  />
</template>
