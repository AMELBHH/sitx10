<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    icon: string
    title: string
    subtitle?: string
    highlight?: string
    clickable?: boolean
  }>(),
  { subtitle: undefined, highlight: undefined, clickable: false },
)
const emit = defineEmits<{ click: [] }>()

const accent = computed(() => props.highlight ?? 'primary')
const style = computed(() => ({
  '--x10-accent': `var(--v-theme-${accent.value})`,
  '--v-border-color': props.highlight ? `var(--v-theme-${props.highlight})` : 'var(--v-theme-border)',
  '--v-border-opacity': props.highlight ? 0.6 : 1,
}))
const listeners = computed(() => (props.clickable ? { onClick: () => emit('click') } : {}))
</script>

<template>
  <v-card rounded="lg" :style="style" v-bind="listeners">
    <div class="d-flex align-center ga-4 ps-4 pe-2 py-3">
      <div class="x10-item-icon d-flex align-center justify-center rounded-md flex-shrink-0">
        <v-icon :icon="icon" size="22" :color="accent" />
      </div>
      <div class="flex-grow-1 x10-item-text">
        <p class="text-title-small text-truncate">{{ title }}</p>
        <p v-if="subtitle" class="text-body-small x10-item-subtitle">{{ subtitle }}</p>
      </div>
      <slot name="trailing" />
    </div>
  </v-card>
</template>

<style scoped>
.x10-item-icon {
  width: 40px;
  height: 40px;
  background-color: color-mix(in srgb, rgb(var(--x10-accent)) 12%, transparent);
}

.x10-item-text {
  min-width: 0;
}

.x10-item-subtitle {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
