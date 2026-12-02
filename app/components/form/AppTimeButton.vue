<script setup lang="ts">
import { mdiClockOutline } from '@mdi/js'
import { ltr } from '~/core/utils/text'

const props = withDefaults(defineProps<{ prefix: string; fallback?: string }>(), { fallback: '18:00' })
const model = defineModel<string>({ required: true })

const open = ref(false)
const picked = ref(props.fallback)

watch(open, (value) => {
  if (value) {
    picked.value = /^\d{2}:\d{2}$/.test(model.value) ? model.value : props.fallback
  }
})

const confirm = () => {
  model.value = picked.value
  open.value = false
}
</script>

<template>
  <div>
    <v-btn block variant="outlined" color="primary" :prepend-icon="mdiClockOutline" @click="open = true">
      {{ `${prefix} ${model === '' ? '—' : ltr(model)}` }}
    </v-btn>
    <v-dialog v-model="open" max-width="360">
      <v-card rounded="xxl">
        <v-time-picker v-model="picked" format="24hr" color="primary" width="100%" />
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
