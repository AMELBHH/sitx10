<script setup lang="ts">
import { mdiAccountOutline, mdiEmailOutline, mdiPhoneOutline } from '@mdi/js'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { useCanGoBack } from '~/core/navigation/use-can-go-back'
import { useRules } from '~/core/validation/rules'
import { AuthRoutes } from '~/features/auth/auth.routes'
import AuthFooterLink from '~/features/auth/components/AuthFooterLink.vue'
import AuthHeader from '~/features/auth/components/AuthHeader.vue'
import AuthScaffold from '~/features/auth/components/AuthScaffold.vue'
import PasswordField from '~/features/auth/components/PasswordField.vue'
import { useAuthListener } from '~/features/auth/composables/use-auth-listener'
import { useAuthStore } from '~/features/auth/stores/auth.store'

definePageMeta({ public: true })

const FIELDS = ['fullName', 'email', 'phone', 'password'] as const

const auth = useAuthStore()
const rules = useRules()
const router = useRouter()
const canGoBack = useCanGoBack()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const form = useTemplateRef('form')
const fullName = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const isLoading = computed(() => auth.isLoadingFor('register'))

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid) {
    return
  }
  await auth.register({ fullName: fullName.value, email: email.value, phone: phone.value, password: password.value })
}

const goToLogin = () => {
  if (canGoBack()) {
    router.back()
    return
  }
  navigateTo(AuthRoutes.login, { replace: true })
}

useAuthListener(['register'], () => {
  if (auth.status === 'success') {
    navigateTo(AuthRoutes.verifyOtp)
    return
  }
  if (auth.status === 'failure' && auth.failure) {
    handleFailure(auth.failure, FIELDS)
  }
})
</script>

<template>
  <AuthScaffold>
    <v-form ref="form" class="x10-form-motion" validate-on="submit" @submit.prevent="submit">
      <AuthHeader :title="$t('signupTitle')" :subtitle="$t('signupSubtitle')" />
      <v-text-field
        v-model="fullName"
        class="mt-8"
        :label="$t('username')"
        :placeholder="$t('fullNameHint')"
        :prepend-inner-icon="mdiAccountOutline"
        :rules="[rules.fullName]"
        :error-messages="serverError('fullName') ?? undefined"
        :disabled="isLoading"
        autocomplete="name"
        autocapitalize="words"
        @update:model-value="clearServerError('fullName')"
      />
      <v-text-field
        v-model="email"
        class="mt-5 x10-ltr"
        type="email"
        :label="$t('email')"
        placeholder="email@example.com"
        :hint="$t('signupEmailNote')"
        persistent-hint
        :prepend-inner-icon="mdiEmailOutline"
        :rules="[rules.email]"
        :error-messages="serverError('email') ?? undefined"
        :disabled="isLoading"
        autocomplete="email"
        autocapitalize="off"
        spellcheck="false"
        @update:model-value="clearServerError('email')"
      />
      <v-text-field
        v-model="phone"
        class="mt-5 x10-ltr"
        type="tel"
        :label="$t('phone')"
        placeholder="05XXXXXXXX"
        :prepend-inner-icon="mdiPhoneOutline"
        :rules="[rules.phone]"
        :error-messages="serverError('phone') ?? undefined"
        :disabled="isLoading"
        autocomplete="tel"
        @update:model-value="clearServerError('phone')"
      />
      <PasswordField
        v-model="password"
        class="mt-5"
        :label="$t('password')"
        :hint="$t('passwordHint')"
        :rules="[rules.strongPassword]"
        :error-messages="serverError('password')"
        :disabled="isLoading"
        autocomplete="new-password"
        @update:model-value="clearServerError('password')"
      />
      <AppPrimaryButton class="mt-8" type="submit" :label="$t('createAccount')" :loading="isLoading" />
      <AuthFooterLink
        class="mt-6"
        :question="$t('alreadyHaveAccount')"
        :action="$t('login')"
        :disabled="isLoading"
        @tap="goToLogin"
      />
    </v-form>
  </AuthScaffold>
</template>
