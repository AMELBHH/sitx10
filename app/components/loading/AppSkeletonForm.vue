<script setup lang="ts">
withDefaults(
  defineProps<{ title?: string; steps?: number; fields?: number; textarea?: boolean; actions?: boolean }>(),
  { title: undefined, steps: 0, fields: 4, textarea: false, actions: true },
)
</script>

<template>
  <div class="x10-skeleton-form d-flex flex-column" role="status" aria-busy="true" :aria-label="$t('loading')">
    <AppTopBar v-if="title" :title="title" />
    <div v-if="steps" class="px-5 pb-3">
      <div class="d-flex align-center ga-2 py-1">
        <AppSkeletonLine :width="64" :height="12" />
        <AppSkeletonLine :width="132" :height="14" />
      </div>
      <div class="d-flex ga-1 mt-3 py-2">
        <div v-for="index in steps" :key="index" class="x10-skeleton-form__segment">
          <AppSkeletonLine :height="6" />
        </div>
      </div>
    </div>
    <div class="flex-grow-1 px-6 py-5">
      <div class="x10-content mx-auto d-flex flex-column ga-5">
        <div class="d-flex flex-column ga-2">
          <AppSkeletonLine width="48%" :height="16" />
          <AppSkeletonLine width="72%" :height="11" />
        </div>
        <AppSkeletonBox v-for="index in fields" :key="index" :height="48" :radius="16" />
        <AppSkeletonBox v-if="textarea" :height="112" :radius="16" />
      </div>
    </div>
    <div v-if="actions" class="px-5 pt-2 pb-4">
      <div class="x10-content mx-auto d-flex ga-3">
        <div class="x10-skeleton-form__back">
          <AppSkeletonBox :height="56" :radius="16" />
        </div>
        <div class="x10-skeleton-form__next">
          <AppSkeletonBox :height="56" :radius="16" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-skeleton-form {
  min-height: 100%;
  flex: 1 1 auto;
}

.x10-skeleton-form__segment {
  flex: 1 1 0;
  min-width: 0;
}

.x10-skeleton-form__back {
  flex: 2 1 0;
  min-width: 0;
}

.x10-skeleton-form__next {
  flex: 3 1 0;
  min-width: 0;
}
</style>
