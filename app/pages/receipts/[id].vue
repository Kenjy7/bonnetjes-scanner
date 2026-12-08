<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";

const route = useRoute();
const id = computed(() => String(route.params.id));
const receipts = useReceipts();
const receipt = computed(() => receipts.value?.find((r) => r.id === id.value));
const queue = computed(() => receipts.value?.filter((r) => r.status === "needs_review") ?? []);
const position = computed(() => queue.value.findIndex((r) => r.id === id.value));

useHead(() => ({ title: `${receipt.value?.merchant ?? "Receipt"} · Bonnetjes` }));
</script>

<template>
  <div v-if="receipts === null" class="bg-card border-line h-96 animate-pulse rounded-xl border" />
  <div v-else-if="!receipt" class="space-y-3 py-16 text-center">
    <p class="text-lg font-semibold">Receipt not found</p>
    <p class="text-muted text-sm">It may have been deleted, or it was scanned in another browser.</p>
    <NuxtLink to="/receipts" class="text-accent text-sm hover:underline">Back to receipts</NuxtLink>
  </div>
  <div v-else class="space-y-6">
    <div class="flex flex-wrap items-center gap-3">
      <NuxtLink to="/receipts" class="text-muted hover:text-ink inline-flex items-center gap-1 text-sm">
        <ArrowLeft class="size-4" aria-hidden="true" /> Receipts
      </NuxtLink>
      <h1 class="text-2xl font-semibold tracking-tight">{{ receipt.merchant ?? receipt.fileName }}</h1>
      <span v-if="position >= 0" class="text-muted text-sm">{{ position + 1 }} of {{ queue.length }} to review</span>
    </div>
    <div class="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div class="lg:sticky lg:top-20 lg:self-start">
        <ReceiptPreview :id="receipt.id" :name="receipt.fileName" />
      </div>
      <!-- key: a fresh form for every receipt, so moving to the next one resets it -->
      <ReviewForm :key="receipt.id" :initial="receipt" :all="receipts" />
    </div>
  </div>
</template>
