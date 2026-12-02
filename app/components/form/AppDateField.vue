<script setup lang="ts">
import { mdiCalendarMonthOutline } from '@mdi/js'

const props = withDefaults(
  defineProps<{ label: string; min: Date; max: Date; errorMessages?: string | null; fallback?: Date }>(),
  { errorMessages: null, fallback: undefined },
)
const model = defineModel<Date | null>({ required: true })
const { locale } = useI18n()
const open = ref(false)

const text = computed(() =>
  model.value
    ? new Intl.DateTimeFormat(locale.value, { year: 'numeric', month: 'short', day: 'numeric' }).format(model.value)
    : '—',
)

const initial = computed(() => {
  const value = model.value ?? props.fallback ?? props.max
  return value > props.max ? props.max : value < props.min ? props.min : value
})

const picked = ref<Date>(initial.value)

watch(open, (value) => {
  if (value) {
    picked.value = initial.value
  }
})

const confirm = () => {
  model.value = picked.value
  open.value = false
}
</script>

<template>
  <div>
    <v-text-field
    :model-value="text"
    :label="label"
    :append-inner-icon="mdiCalendarMonthOutline"
    :error-messages="errorMessages ?? undefined"
    readonly
    class="x10-date-field"
    @click="open = true"
    @keydown.enter.prevent="open = true"
  />
  <v-dialog v-model="open" max-width="360">
    <v-card rounded="xxl">
      <v-date-picker v-model="picked" :min="min" :max="max" color="primary" show-adjacent-months width="100%" />
      <v-card-actions class="justify-end ga-2">
        <v-btn variant="text" color="primary" height="40" class="text-label-medium font-weight-bold" @click="open = false">
          {{ $t('cancel') }}
        </v-btn>
        <v-btn height="40" class="px-4" @click="confirm">{{ $t('confirm') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  </div>
</template>

<style scoped>
.x10-date-field :deep(input) {
  cursor: pointer;
}
</style>
