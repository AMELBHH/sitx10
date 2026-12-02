<script setup lang="ts">
import { mdiTimerSand } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import VerificationNoticeCard from '~/features/verification/components/VerificationNoticeCard.vue'
import VerificationNoticeFrame from '~/features/verification/components/VerificationNoticeFrame.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { correctionFor, pendingPayment } from '~/features/verification/types/verification.types'
import type { VerificationNotice } from '~/features/verification/types/verification.types'
import { correctionLocation, paymentLocation, VerificationRoutes } from '~/features/verification/verification.routes'

const verification = useVerificationStore()
const { showFailure } = useFailureFeedback()

const notices = computed(() => verification.overview.notices)
const pending = computed(() => pendingPayment(verification.overview))

const pay = (notice: VerificationNotice) =>
  navigateTo(paymentLocation({ context: notice.context, contextId: notice.contextId }))

const joining = computed(() => verification.isLoadingFor('joinCall'))

const join = async (notice: VerificationNotice) => {
  if (notice.meetingId === null) {
    return
  }
  await verification.joinCall(notice.meetingId)
  if (verification.didSucceed('joinCall') && verification.call !== null) {
    await navigateTo(VerificationRoutes.call)
    return
  }
  const failure = verification.failure
  if (failure !== null) {
    showFailure(failure)
  }
}

const correction = (notice: VerificationNotice) => correctionFor(verification.overview, notice)

const edit = (notice: VerificationNotice) => {
  const target = correction(notice)
  if (target) {
    navigateTo(correctionLocation(target))
  }
}
</script>

<template>
  <div v-if="notices.length > 0 || pending" class="d-flex flex-column ga-3 px-5 pt-4">
    <VerificationNoticeCard
      v-for="notice in notices"
      :key="notice.id"
      :notice="notice"
      :editable="correction(notice) !== null"
      :joining="joining"
      @pay="pay(notice)"
      @join="join(notice)"
      @edit="edit(notice)"
    />
    <VerificationNoticeFrame v-if="pending" :icon="mdiTimerSand">
      {{ $t('paymentUnderReview') }}
    </VerificationNoticeFrame>
  </div>
</template>
