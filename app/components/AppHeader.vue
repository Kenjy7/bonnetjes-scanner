<script setup lang="ts">
import { ReceiptText } from "@lucide/vue";

const LINKS = [
  { to: "/", label: "Scan" },
  { to: "/receipts", label: "Receipts" },
  { to: "/overview", label: "Overview" },
];

const route = useRoute();
const isActive = (to: string) => (to === "/" ? route.path === "/" : route.path.startsWith(to));
</script>

<template>
  <header class="border-line bg-card/80 sticky top-0 z-10 border-b backdrop-blur">
    <div class="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
      <NuxtLink to="/" class="flex items-center gap-2 font-semibold tracking-tight">
        <span class="bg-accent flex size-7 items-center justify-center rounded-md text-white">
          <ReceiptText class="size-4" aria-hidden="true" />
        </span>
        <span class="hidden sm:inline">Bonnetjes</span>
      </NuxtLink>
      <nav aria-label="Main" class="flex gap-1 text-sm">
        <NuxtLink
          v-for="l in LINKS"
          :key="l.to"
          :to="l.to"
          :aria-current="isActive(l.to) ? 'page' : undefined"
          :class="[
            'rounded-md px-2.5 py-1.5 transition-colors sm:px-3',
            isActive(l.to) ? 'bg-accent-soft text-accent font-medium' : 'text-muted hover:text-ink',
          ]"
        >
          {{ l.label }}
        </NuxtLink>
      </nav>
      <div class="ml-auto">
        <AiStatus />
      </div>
    </div>
  </header>
</template>
