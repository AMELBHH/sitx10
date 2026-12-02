<script setup lang="ts">
import { mdiFormTextboxPassword, mdiLockReset, mdiPhoneOutline } from '@mdi/js'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { ltr, req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { AuthRoutes } from '~/features/auth/auth.routes'
import AuthHeader from '~/features/auth/components/AuthHeader.vue'
import AuthScaffold from '~/features/auth/components/AuthScaffold.vue'
import OtpInput from '~/features/auth/components/OtpInput.vue'
import PasswordField from '~/features/auth/components/PasswordField.vue'
import ResendCodeButton from '~/features/auth/components/ResendCodeButton.vue'
import { useAuthListener } from '~/features/auth/composables/use-auth-listener'
import { useAuthStore } from '~/features/auth/stores/auth.store'

definePageMeta({ public: true })

const auth = useAuthStore()
const rules = useRules()
const { t } = useI18n()
const snackbar = useSnackbar()
const { serverError, clearServerError, clearServerErrors, handleFailure } = useServerFieldErrors()

const phoneForm = useTemplateRef('phoneForm')
const resetForm = useTemplateRef('resetForm')
const phone = ref('')
const otp = ref('')
const password = ref('')
const confirm = ref('')
let resending = false

const requesting = computed(() => auth.isLoadingFor('requestPasswordReset'))
const confirming = computed(() => auth.isLoadingFor('confirmPasswordReset'))

auth.cancelPasswordReset()

const requestCode = async () => {
  const result = await phoneForm.value?.validate()
  if (result?.valid) {
    await auth.requestPasswordReset(phone.value)
  }
}

const resendCode = () => {
  resending = true
  auth.requestPasswordReset(phone.value)
}

const confirmReset = async () => {
  const result = await resetForm.value?.validate()
  if (result?.valid) {
    await auth.confirmPasswordReset({ otp: otp.value, newPassword: password.value })
  }
}

const changePhone = () => {
  otp.value = ''
  password.value = ''
  confirm.value = ''
  clearServerErrors()
  auth.cancelPasswordReset()
}

useAuthListener(['requestPasswordReset', 'confirmPasswordReset'], () => {
  if (auth.didSucceed('confirmPasswordReset')) {
    snackbar.showSuccess(t('passwordResetSuccess'))
    navigateTo(AuthRoutes.login, { replace: true })
    return
  }
  if (auth.didSucceed('requestPasswordReset')) {
    if (resending) {
      snackbar.showSuccess(t('codeResent'))
    }
    resending = false
    return
  }
  if (auth.status === 'failure' && auth.failure) {
    resending = false
    handleFailure(auth.failure, ['phone', 'otp', 'newPassword'])
  }
})
</script>

<template>
  <AuthScaffold>
    <v-fade-transition mode="out-in">
      <v-form
        v-if="auth.resetPhone === null"
        key="phone-step"
        ref="phoneForm"
        validate-on="submit"
        @submit.prevent="requestCode"
      >
        <AuthHeader :icon="mdiLockReset" :title="$t('forgotPasswordTitle')" :subtitle="$t('forgotPasswordSubtitle')" />
        <v-text-field
          v-model="phone"
          class="mt-8 x10-ltr"
          type="tel"
          :label="req($t('phone'))"
          placeholder="05XXXXXXXX"
          :prepend-inner-icon="mdiPhoneOutline"
          :rules="[rules.phone]"
          :error-messages="serverError('phone') ?? undefined"
          :disabled="requesting"
          autocomplete="tel"
          @update:model-value="clearServerError('phone')"
        />
        <AppPrimaryButton class="mt-8" type="submit" :label="$t('sendCode')" :loading="requesting" />
        <AppRequiredFieldsNote />
      </v-form>
      <v-form v-else key="reset-step" ref="resetForm" validate-on="submit" @submit.prevent="confirmReset">
        <AuthHeader
          :icon="mdiFormTextboxPassword"
          :title="$t('resetPassword')"
          :subtitle="$t('resetCodeSubtitle', { phone: ltr(auth.resetPhone) })"
        />
        <OtpInput
          v-model="otp"
          class="mt-8"
          :disabled="confirming"
          :error-text="serverError('otp')"
          @update:model-value="clearServerError('otp')"
        />
        <ResendCodeButton :round="auth.otpRound" :seconds="auth.resendAfter" :enabled="!auth.isLoading" @resend="resendCode" />
        <PasswordField
          v-model="password"
          class="mt-4"
          :label="req($t('newPassword'))"
          :rules="[rules.strongPassword]"
          :error-messages="serverError('newPassword')"
          :disabled="confirming"
          autocomplete="new-password"
          @update:model-value="clearServerError('newPassword')"
        />
        <PasswordField
          v-model="confirm"
          class="mt-5"
          :label="req($t('confirmPassword'))"
          :rules="[rules.sameAs(() => password)]"
          :disabled="confirming"
          autocomplete="new-password"
        />
        <AppPrimaryButton class="mt-8" type="submit" :label="$t('resetPassword')" :loading="confirming" />
        <div class="d-flex justify-center mt-3">
          <v-btn
            variant="text"
            color="primary"
            height="40"
            class="text-label-medium font-weight-bold"
            :disabled="confirming"
            @click="changePhone"
          >
            {{ $t('changePhone') }}
          </v-btn>
        </div>
        <AppRequiredFieldsNote />
      </v-form>
    </v-fade-transition>
  </AuthScaffold>
</template>
