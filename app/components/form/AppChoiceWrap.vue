<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    options: readonly string[]
    labelOf: (id: string) => string
    max?: number
    errorText?: string
  }>(),
  { max: undefined, errorText: undefined },
)
const selected = defineModel<string[]>({ required: true })

const full = computed(() => props.max !== undefined && selected.value.length >= props.max)
const isSelected = (id: string) => selected.value.includes(id)

const toggle = (id: string) => {
  if (isSelected(id)) {
    selected.value = selected.value.filter((item) => item !== id)
    return
  }
  if (!full.value) {
    selected.value = [...selected.value, id]
  }
}
</script>

<template>
  <div>
    <div class="d-flex flex-wrap ga-2">
      <v-chip
        v-for="id in options"
        :key="id"
        :text="labelOf(id)"
        :color="isSelected(id) ? 'primary-container' : 'surface-high'"
        :disabled="!isSelected(id) && full"
        :aria-pressed="isSelected(id)"
        variant="flat"
        class="text-label-medium x10-chip"
        @click="toggle(id)"
      />
    </div>
    <p v-if="errorText" class="text-body-small text-error pt-2">{{ errorText }}</p>
  </div>
</template>

<style scoped>
.x10-chip {
  border: 1px solid rgb(var(--v-theme-border));
}
</style>
