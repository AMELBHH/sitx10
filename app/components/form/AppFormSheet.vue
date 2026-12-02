<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
</script>

<template>
  <v-bottom-sheet v-model="open" scrollable>
    <v-card rounded="t-xxl" :border="false">
      <div class="x10-drag-handle mx-auto my-3 flex-shrink-0" />
      <v-card-text class="px-5 pt-0 pb-5">
        <slot />
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
</template>
