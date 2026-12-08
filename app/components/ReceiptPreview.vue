<script setup lang="ts">
import { ZoomIn, ZoomOut } from "@lucide/vue";

const props = defineProps<{ id: string; name: string }>();
const { url, type } = useFileUrl(toRef(props, "id"));
const zoom = ref(false);
</script>

<template>
  <div v-if="!url" class="bg-card border-line aspect-[3/4] animate-pulse rounded-xl border" />
  <iframe
    v-else-if="type === 'application/pdf'"
    :src="url"
    :title="`Receipt ${name}`"
    class="border-line bg-card h-[70vh] w-full rounded-xl border"
  />
  <div v-else class="border-line bg-card relative overflow-hidden rounded-xl border">
    <button
      type="button"
      class="bg-card/90 border-line absolute top-2 right-2 z-10 rounded-md border p-1.5"
      :aria-label="zoom ? 'Zoom out' : 'Zoom in'"
      @click="zoom = !zoom"
    >
      <ZoomOut v-if="zoom" class="size-4" />
      <ZoomIn v-else class="size-4" />
    </button>
    <div :class="zoom && 'max-h-[75vh] overflow-auto'">
      <img :src="url" :alt="`Receipt ${name}`" :class="zoom ? 'w-[180%] max-w-none' : 'mx-auto max-h-[75vh] w-auto'" />
    </div>
  </div>
</template>
