<script setup lang="ts">
const props = withDefaults(defineProps<{ small?: boolean; color?: string }>(), {
  small: false,
  color: 'primary',
})

const size = computed(() => (props.small ? 18 : 28))
const width = computed(() => (props.small ? 2 : 3))
</script>

<template>
  <v-progress-circular v-if="small" :size="size" :width="width" :color="color" indeterminate />
  <div v-else class="d-flex align-center justify-center fill-height w-100">
    <v-progress-circular :size="size" :width="width" :color="color" indeterminate />
  </div>
</template>
