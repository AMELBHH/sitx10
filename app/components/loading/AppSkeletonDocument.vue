<script setup lang="ts">
withDefaults(defineProps<{ sections?: number }>(), { sections: 2 })

const LINE_WIDTHS = ['96%', '100%', '88%', '93%', '71%', '97%', '84%', '52%'] as const
</script>

<template>
  <div class="x10-content d-flex flex-column ga-6 px-5 py-5" role="status" aria-busy="true" :aria-label="$t('loading')">
    <section v-for="section in sections" :key="section" class="d-flex flex-column ga-2">
      <AppSkeletonLine :width="section % 2 === 0 ? '52%' : '64%'" :height="18" />
      <AppSkeletonLine :width="140" :height="10" />
      <div class="d-flex flex-column ga-2 mt-3">
        <AppSkeletonLine v-for="(width, index) in LINE_WIDTHS" :key="index" :width="width" :height="11" />
      </div>
    </section>
  </div>
</template>
