<script setup lang="ts">
import { mdiArrowLeft, mdiArrowRight, mdiEmailOutline } from '@mdi/js'
import { useLocale } from 'vuetify'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { useRules } from '~/core/validation/rules'
import { AuthRoutes, homeFor } from '~/features/auth/auth.routes'
import AuthFooterLink from '~/features/auth/components/AuthFooterLink.vue'
import AuthHeader from '~/features/auth/components/AuthHeader.vue'
import AuthScaffold from '~/features/auth/components/AuthScaffold.vue'
import PasswordField from '~/features/auth/components/PasswordField.vue'
import { useAuthListener } from '~/features/auth/composables/use-auth-listener'
import { useAuthStore } from '~/features/auth/stores/auth.store'

definePageMeta({ public: true })

const auth = useAuthStore()
const rules = useRules()
const { t } = useI18n()
const { isRtl } = useLocale()
const snackbar = useSnackbar()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const form = useTemplateRef('form')
const passwordField = useTemplateRef('passwordField')
const email = ref('')
const password = ref('')
const isLoading = computed(() => auth.isLoadingFor('login'))

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid) {
    return
  }
  await auth.login({ email: email.value, password: password.value })
}

useAuthListener(['login'], () => {
  if (auth.status === 'success' && auth.role !== null) {
    navigateTo(homeFor(auth.role), { replace: true })
    return
  }
  if (auth.status === 'failure' && auth.failure) {
    if (auth.failure.kind === 'permission') {
      snackbar.showError(t('loginUnsupportedAccount'))
      return
    }
    handleFailure(auth.failure, ['email', 'password'])
  }
})
</script>

<template>
  <AuthScaffold :with-app-bar="false">
    <v-form ref="form" validate-on="submit" @submit.prevent="submit">
      <AuthHeader :title="$t('welcomeBack')" :subtitle="$t('loginSubtitle')" />
      <v-text-field
        v-model="email"
        class="mt-10 x10-ltr"
        type="email"
        :label="$t('email')"
        placeholder="email@example.com"
        :prepend-inner-icon="mdiEmailOutline"
        :rules="[rules.email]"
        :error-messages="serverError('email') ?? undefined"
        :disabled="isLoading"
        autocomplete="username"
        autocapitalize="off"
        spellcheck="false"
        @update:model-value="clearServerError('email')"
        @keydown.enter.prevent="passwordField?.focus()"
      />
      <PasswordField
        ref="passwordField"
        v-model="password"
        class="mt-5"
        :label="$t('password')"
        :hint="$t('passwordHint')"
        :rules="[rules.password]"
        :error-messages="serverError('password')"
        :disabled="isLoading"
        @update:model-value="clearServerError('password')"
      />
      <div class="d-flex justify-start">
        <v-btn
          variant="text"
          color="primary"
          height="40"
          class="text-label-medium font-weight-bold"
          :disabled="isLoading"
          :to="AuthRoutes.forgotPassword"
        >
          {{ $t('forgotPassword') }}
        </v-btn>
      </div>
      <AppPrimaryButton
        class="mt-4"
        type="submit"
        :label="$t('login')"
        :icon="isRtl ? mdiArrowLeft : mdiArrowRight"
        :loading="isLoading"
      />
      <AuthFooterLink
        class="mt-8"
        :question="$t('dontHaveAccount')"
        :action="$t('createAccount')"
        :disabled="isLoading"
        @tap="navigateTo(AuthRoutes.signup)"
      />
    </v-form>
  </AuthScaffold>
</template>
