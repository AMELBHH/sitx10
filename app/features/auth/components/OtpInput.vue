<script setup lang="ts">
import { APP_CONSTANTS } from '~/core/constants/app-constants'

withDefaults(defineProps<{ errorText?: string | null; disabled?: boolean }>(), {
  errorText: null,
  disabled: false,
})
const emit = defineEmits<{ completed: [value: string] }>()
const model = defineModel<string>({ required: true })

const input = useTemplateRef('input')
const focused = ref(false)
const length = APP_CONSTANTS.otpLength

const onInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, length)
  ;(event.target as HTMLInputElement).value = value
  model.value = value
  if (value.length === length) {
    emit('completed', value)
  }
}

onMounted(() => input.value?.focus())
</script>

<template>
  <div class="d-flex flex-column align-center">
    <div class="x10-otp position-relative d-flex ga-2" :class="{ 'x10-otp--error': errorText }" dir="ltr">
      <div
        v-for="index in length"
        :key="index"
        class="x10-otp-box d-flex align-center justify-center rounded-md text-title-large text-primary"
        :class="{
          'x10-otp-box--focused': focused && !errorText && Math.min(model.length, length - 1) === index - 1,
          'x10-otp-box--caret': focused && !errorText && model.length === index - 1,
          'x10-otp-box--filled': Boolean(model[index - 1]),
          'x10-otp-box--error': errorText,
        }"
      >
        {{ model[index - 1] ?? '' }}
      </div>
      <input
        ref="input"
        :value="model"
        :disabled="disabled"
        :maxlength="length"
        class="x10-otp-input"
        inputmode="numeric"
        autocomplete="one-time-code"
        :aria-invalid="Boolean(errorText)"
        @input="onInput"
        @focus="focused = true"
        @blur="focused = false"
      >
    </div>
    <p v-if="errorText" class="text-body-small text-error mt-2">{{ errorText }}</p>
  </div>
</template>

<style scoped>
.x10-otp-box {
  position: relative;
  width: 48px;
  height: 56px;
  background-color: rgb(var(--v-theme-surface-high));
  border: 1px solid rgb(var(--v-theme-border));
  transition:
    transform var(--x10-motion-fast) var(--x10-ease-enter),
    box-shadow var(--x10-motion-fast) var(--x10-ease-enter);
}

.x10-otp-box--focused {
  border: 1.5px solid rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 4px rgba(var(--v-theme-primary), 0.14);
  transform: translateY(-2px);
}

.x10-otp-box--filled {
  animation: x10-otp-pop 280ms var(--x10-ease-spring);
}

.x10-otp-box--caret::after {
  content: '';
  position: absolute;
  width: 2px;
  height: 24px;
  border-radius: 1px;
  background-color: rgb(var(--v-theme-primary));
  animation: x10-otp-caret 1s steps(1) infinite;
}

.x10-otp--error {
  animation: x10-field-shake 440ms ease-in-out;
}

.x10-otp-box--error {
  border-color: rgb(var(--v-theme-error));
}

.x10-otp-input {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  font-size: 16px;
  letter-spacing: 40px;
  caret-color: transparent;
}

@keyframes x10-otp-pop {
  0% {
    transform: scale(0.9);
  }

  60% {
    transform: scale(1.08);
  }

  100% {
    transform: scale(1);
  }
}

@keyframes x10-otp-caret {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0;
  }
}
</style>
