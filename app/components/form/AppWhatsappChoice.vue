<script setup lang="ts">
withDefaults(defineProps<{ showError?: boolean }>(), { showError: false })
const model = defineModel<boolean | null>({ required: true })
const { t } = useI18n()

const options = computed(() => [
  { value: 'yes', label: t('yes') },
  { value: 'no', label: t('no') },
])

const choice = computed({
  get: () => (model.value === null ? '' : model.value ? 'yes' : 'no'),
  set: (value: string) => {
    model.value = value === 'yes'
  },
})
</script>

<template>
  <div class="x10-whatsapp-choice">
    <p class="text-label-medium mb-1">{{ $t('whatsappQuestion') }}</p>
    <AppSegmented v-model="choice" :options="options" :aria-label="$t('whatsappQuestion')" />
    <p v-if="showError && model === null" class="text-body-small text-error mt-1">{{ $t('whatsappChoiceRequired') }}</p>
  </div>
</template>

<style scoped>
.x10-whatsapp-choice {
  flex: 0 0 136px;
}
</style>
