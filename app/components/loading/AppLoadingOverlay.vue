<script setup lang="ts">
defineProps<{ loading: boolean }>()
</script>

<template>
  <div class="position-relative fill-height">
    <slot />
    <v-overlay
      :model-value="loading"
      contained
      persistent
      scrim="black"
      opacity="0.26"
      class="align-center justify-center"
    >
      <AppLoader />
    </v-overlay>
  </div>
</template>
