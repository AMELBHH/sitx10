<script setup lang="ts">
import { failureMessage } from '~/core/errors/failure-message'
import type { Failure } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'

defineProps<{ ready: boolean; failure: Failure | null }>()
const emit = defineEmits<{ retry: [] }>()

const { translate } = useFailureFeedback()
</script>

<template>
  <slot v-if="ready" />
  <AppErrorView
    v-else-if="failure"
    :message="failureMessage(translate, failure)"
    :retry-label="$t('retry')"
    @retry="emit('retry')"
  />
  <slot v-else name="skeleton">
    <div class="d-flex flex-column ga-3" role="status" aria-busy="true" :aria-label="$t('loading')">
      <AppSkeletonBox :height="200" :radius="22" />
      <AppSkeletonBox :height="140" :radius="20" />
    </div>
  </slot>
</template>
