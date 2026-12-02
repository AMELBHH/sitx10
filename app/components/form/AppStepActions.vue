<script setup lang="ts">
withDefaults(
  defineProps<{
    nextLabel?: string
    skipLabel?: string
    loading?: boolean
    showBack?: boolean
    showSkip?: boolean
    nextDisabled?: boolean
  }>(),
  {
    nextLabel: undefined,
    skipLabel: undefined,
    loading: false,
    showBack: false,
    showSkip: false,
    nextDisabled: false,
  },
)
const emit = defineEmits<{ next: []; back: []; skip: [] }>()
</script>

<template>
  <div class="d-flex flex-column">
    <v-btn
      v-if="showSkip"
      variant="text"
      color="primary"
      height="40"
      class="text-label-medium font-weight-bold"
      :disabled="loading"
      @click="emit('skip')"
    >
      {{ skipLabel ?? $t('next') }}
    </v-btn>
    <div class="d-flex ga-3">
      <v-btn
        v-if="showBack"
        class="x10-step-back"
        variant="outlined"
        color="primary"
        :disabled="loading"
        @click="emit('back')"
      >
        {{ $t('back') }}
      </v-btn>
      <div class="x10-step-next">
        <AppPrimaryButton
          :label="nextLabel ?? $t('saveAndContinue')"
          :loading="loading"
          :disabled="nextDisabled"
          @click="emit('next')"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-step-back {
  flex: 2 1 0;
}

.x10-step-next {
  flex: 3 1 0;
  min-width: 0;
}
</style>
