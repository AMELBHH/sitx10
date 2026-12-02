<script setup lang="ts">
import { mdiAccountLockOutline, mdiCheckDecagramOutline, mdiTimerOffOutline } from '@mdi/js'
import { fieldError } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { isOtp } from '~/core/utils/validators'
import { ltr } from '~/core/utils/text'
import { AuthRoutes } from '~/features/auth/auth.routes'
import AuthHeader from '~/features/auth/components/AuthHeader.vue'
import AuthScaffold from '~/features/auth/components/AuthScaffold.vue'
import OtpInput from '~/features/auth/components/OtpInput.vue'
import ResendCodeButton from '~/features/auth/components/ResendCodeButton.vue'
import { useAuthListener } from '~/features/auth/composables/use-auth-listener'
import { useAuthStore } from '~/features/auth/stores/auth.store'

definePageMeta({ public: true })

const auth = useAuthStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showFailure } = useFailureFeedback()

const otp = ref('')
const otpError = ref<string | null>(null)
const isVerifying = computed(() => auth.isLoadingFor('verifyPhone'))

watch(otp, () => {
  otpError.value = null
})

const verify = () => {
  if (!isOtp(otp.value)) {
    otpError.value = t('otpInvalid')
    return
  }
  auth.verifyPhone(otp.value)
}

useAuthListener(['verifyPhone', 'resendOtp'], () => {
  if (auth.didSucceed('verifyPhone')) {
    navigateTo(AuthRoutes.accountType, { replace: true })
    return
  }
  if (auth.didSucceed('resendOtp')) {
    otp.value = ''
    snackbar.showSuccess(t('codeResent'))
    return
  }
  const failure = auth.failure
  if (auth.status !== 'failure' || !failure) {
    return
  }
  if (fieldError(failure, 'registrationToken') !== null) {
    snackbar.showError(t('registrationExpired'))
    navigateTo(AuthRoutes.signup, { replace: true })
    return
  }
  const otpMessage = fieldError(failure, 'otp')
  if (otpMessage !== null) {
    otpError.value = otpMessage
    return
  }
  showFailure(failure)
})
</script>

<template>
  <div v-if="auth.registrationToken === null" class="x10-screen">
    <AppTopBar />
    <AppEmptyView :icon="mdiTimerOffOutline" :title="$t('registrationExpired')">
      <template #action>
        <v-btn class="px-6" @click="navigateTo(AuthRoutes.signup, { replace: true })">{{ $t('startOver') }}</v-btn>
      </template>
    </AppEmptyView>
  </div>
  <AuthScaffold v-else>
    <AuthHeader
      :icon="mdiAccountLockOutline"
      :title="$t('otpTitle')"
      :subtitle="$t('otpSentTo', { phone: ltr(auth.registrationPhone ?? '') })"
    />
    <OtpInput v-model="otp" class="mt-8" :disabled="isVerifying" :error-text="otpError" @completed="verify" />
    <ResendCodeButton
      class="mt-4"
      :round="auth.otpRound"
      :seconds="auth.resendAfter"
      :enabled="!auth.isLoading"
      @resend="auth.resendOtp()"
    />
    <AppPrimaryButton
      class="mt-6"
      :label="$t('verify')"
      :icon="mdiCheckDecagramOutline"
      :loading="isVerifying"
      @click="verify"
    />
  </AuthScaffold>
</template>
