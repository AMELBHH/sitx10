<script setup lang="ts">
import { mdiEyeOffOutline, mdiEyeOutline, mdiLockOutline } from '@mdi/js'
import type { Rule } from '~/core/validation/rules'

withDefaults(
  defineProps<{
    label: string
    hint?: string
    rules?: Rule[]
    errorMessages?: string | null
    disabled?: boolean
    autocomplete?: string
  }>(),
  { hint: undefined, rules: () => [], errorMessages: null, disabled: false, autocomplete: 'current-password' },
)
const model = defineModel<string>({ required: true })
const field = useTemplateRef('field')
const hidden = ref(true)

defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <v-text-field
    ref="field"
    v-model="model"
    :type="hidden ? 'password' : 'text'"
    :label="label"
    :placeholder="hint"
    :rules="rules"
    :error-messages="errorMessages ?? undefined"
    :disabled="disabled"
    :autocomplete="autocomplete"
    :prepend-inner-icon="mdiLockOutline"
    autocapitalize="off"
    spellcheck="false"
  >
    <template #append-inner>
      <v-btn
        :icon="hidden ? mdiEyeOffOutline : mdiEyeOutline"
        :aria-label="hidden ? $t('showPassword') : $t('hidePassword')"
        :title="hidden ? $t('showPassword') : $t('hidePassword')"
        variant="text"
        color="ink-muted"
        size="small"
        height="32"
        @click="hidden = !hidden"
      />
    </template>
  </v-text-field>
</template>
