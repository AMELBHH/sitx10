<script setup lang="ts">
defineProps<{ label: string }>()
const model = defineModel<string>({ required: true })

const onInput = (value: string) => {
  model.value = value.replace(/\D/g, '').slice(0, 3)
}
</script>

<template>
  <v-text-field
    :model-value="model"
    :label="label"
    suffix="%"
    inputmode="numeric"
    density="compact"
    class="x10-percent"
    @update:model-value="onInput"
  />
</template>

<style scoped>
.x10-percent :deep(input) {
  text-align: center;
  direction: ltr;
}
</style>
