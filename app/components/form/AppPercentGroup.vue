<script setup lang="ts">
import { isFullPercent, percentOf } from '~/core/utils/percent'

const props = withDefaults(
  defineProps<{
    title: string
    keys: readonly string[]
    labelOf: (id: string) => string
    subtitle?: string
    columns?: number
    showError?: boolean
  }>(),
  { subtitle: undefined, columns: 3, showError: false },
)
const values = defineModel<Record<string, string>>({ required: true })

const total = computed(() => props.keys.reduce((sum, key) => sum + percentOf(values.value[key] ?? ''), 0))
const balanced = computed(() => total.value === 0 || isFullPercent(total.value))
const grid = computed(() => ({ gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))` }))

const update = (key: string, value: string) => {
  values.value = { ...values.value, [key]: value }
}
</script>

<template>
  <div class="d-flex flex-column">
    <div v-if="title === ''" class="d-flex justify-end pb-3">
      <AppTotalBadge :total="total" />
    </div>
    <AppSectionTitle v-else :title="title" :subtitle="subtitle">
      <template #trailing>
        <AppTotalBadge :total="total" />
      </template>
    </AppSectionTitle>
    <div class="x10-percent-grid" :style="grid">
      <AppPercentField
        v-for="key in keys"
        :key="key"
        :model-value="values[key] ?? ''"
        :label="labelOf(key)"
        @update:model-value="(value) => update(key, value)"
      />
    </div>
    <p v-if="showError && !balanced" class="text-body-small text-error mt-2 mb-0">{{ $t('audienceMustTotal') }}</p>
  </div>
</template>

<style scoped>
.x10-percent-grid {
  display: grid;
  column-gap: 8px;
  row-gap: 12px;
}
</style>
