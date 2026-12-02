<script setup lang="ts">
const props = withDefaults(defineProps<{ url: string; icon: string; size?: number }>(), { size: 40 })

const failed = ref(false)
const box = computed(() => ({ width: `${props.size}px`, height: `${props.size}px` }))

watch(
  () => props.url,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <div class="x10-external-avatar rounded-md overflow-hidden flex-shrink-0 d-flex align-center justify-center" :style="box">
    <img
      v-if="url !== '' && !failed"
      :src="url"
      alt=""
      referrerpolicy="no-referrer"
      class="x10-external-avatar-img"
      @error="failed = true"
    >
    <v-icon v-else :icon="icon" color="primary" :size="Math.round(size * 0.55)" />
  </div>
</template>

<style scoped>
.x10-external-avatar {
  background-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 12%, transparent);
}

.x10-external-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
