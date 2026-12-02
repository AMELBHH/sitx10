<script setup lang="ts">
import { mdiChevronDown, mdiChevronUp, mdiClose, mdiPlus } from '@mdi/js'

const props = withDefaults(
  defineProps<{
    options: readonly string[]
    labelOf: (id: string) => string
    max?: number
    errorText?: string | null
  }>(),
  { max: undefined, errorText: null },
)
const selected = defineModel<string[]>({ required: true })

const full = computed(() => props.max !== undefined && selected.value.length >= props.max)
const remaining = computed(() => props.options.filter((id) => !selected.value.includes(id)))

const move = (from: number, to: number) => {
  const next = [...selected.value]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item!)
  selected.value = next
}

const remove = (id: string) => {
  selected.value = selected.value.filter((item) => item !== id)
}

const add = (id: string) => {
  if (!full.value) {
    selected.value = [...selected.value, id]
  }
}
</script>

<template>
  <div class="d-flex flex-column">
    <div v-for="(id, index) in selected" :key="id" class="x10-ranked d-flex align-center ps-2 mb-2 rounded-md">
      <span class="x10-ranked-badge d-flex align-center justify-center rounded-circle text-label-medium flex-shrink-0">
        {{ index + 1 }}
      </span>
      <span class="flex-grow-1 text-body-medium ms-3">{{ labelOf(id) }}</span>
      <v-btn
        :icon="mdiChevronUp"
        :aria-label="$t('moveUp')"
        :title="$t('moveUp')"
        :disabled="index === 0"
        variant="text"
        color="on-surface"
        size="small"
        height="40"
        @click="move(index, index - 1)"
      />
      <v-btn
        :icon="mdiChevronDown"
        :aria-label="$t('moveDown')"
        :title="$t('moveDown')"
        :disabled="index === selected.length - 1"
        variant="text"
        color="on-surface"
        size="small"
        height="40"
        @click="move(index, index + 1)"
      />
      <v-btn
        :icon="mdiClose"
        :aria-label="$t('delete')"
        :title="$t('delete')"
        variant="text"
        color="on-surface"
        size="small"
        height="40"
        @click="remove(id)"
      />
    </div>
    <div v-if="remaining.length > 0" class="d-flex flex-wrap ga-2">
      <v-chip
        v-for="id in remaining"
        :key="id"
        :text="labelOf(id)"
        :prepend-icon="mdiPlus"
        :disabled="full"
        color="surface-high"
        variant="flat"
        class="text-label-medium x10-chip"
        @click="add(id)"
      />
    </div>
    <p v-if="errorText" class="text-body-small text-error pt-2 ma-0">{{ errorText }}</p>
  </div>
</template>

<style scoped>
.x10-ranked {
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-primary)) 35%, transparent);
}

.x10-ranked-badge {
  width: 26px;
  height: 26px;
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.x10-chip {
  border: 1px solid rgb(var(--v-theme-border));
}
</style>
