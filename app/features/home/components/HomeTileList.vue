<script setup lang="ts">
import HomeTile from '~/features/home/components/HomeTile.vue'
import type { HomeTile as Tile } from '~/features/home/types/home.types'

defineProps<{ tiles: readonly Tile[] }>()
</script>

<template>
  <section class="d-flex flex-column ga-3">
    <HomeTile v-for="tile in tiles" :key="tile.key" :tile="tile" />
  </section>
</template>
