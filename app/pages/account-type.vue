<script setup lang="ts">
import { mdiBriefcase, mdiCreation, mdiLaptop, mdiTimerOffOutline } from '@mdi/js'
import type { Role } from '~/core/enums/role'
import { fieldError } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { AuthRoutes, onboardingFor } from '~/features/auth/auth.routes'
import AuthHeader from '~/features/auth/components/AuthHeader.vue'
import AuthScaffold from '~/features/auth/components/AuthScaffold.vue'
import { useAuthListener } from '~/features/auth/composables/use-auth-listener'
import { useAuthStore } from '~/features/auth/stores/auth.store'
import { SELECTABLE_ROLES } from '~/features/auth/usecases/select-role.usecase'

definePageMeta({ public: true })

const OPTIONS: Readonly<Record<string, { title: string; description: string; icon: string; color: string }>> = {
  brand: { title: 'brandOrCompany', description: 'brandOrCompanyDesc', icon: mdiBriefcase, color: 'accent' },
  contentCreator: { title: 'contentCreator', description: 'contentCreatorDesc', icon: mdiCreation, color: 'primary' },
}

const auth = useAuthStore()
const { t } = useI18n()
const snackbar = useSnackbar()
const { showFailure } = useFailureFeedback()

const selected = ref<Role | null>(null)
const isLoading = computed(() => auth.isLoadingFor('selectRole'))
const expired = computed(() => auth.registrationToken === null && !auth.didSucceed('selectRole'))
const options = SELECTABLE_ROLES.map((role) => ({ role, ...(OPTIONS[role] ?? OPTIONS.contentCreator!) }))

const select = (role: Role) => {
  if (!isLoading.value) {
    selected.value = role
  }
}

const next = () => {
  if (selected.value !== null) {
    auth.selectRole(selected.value)
  }
}

useAuthListener(['selectRole'], () => {
  if (auth.status === 'success' && auth.role !== null) {
    navigateTo(onboardingFor(auth.role), { replace: true })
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
  showFailure(failure)
})
</script>

<template>
  <div v-if="expired" class="x10-screen">
    <AppEmptyView :icon="mdiTimerOffOutline" :title="$t('registrationExpired')">
      <template #action>
        <v-btn class="px-6" @click="navigateTo(AuthRoutes.signup, { replace: true })">{{ $t('startOver') }}</v-btn>
      </template>
    </AppEmptyView>
  </div>
  <AuthScaffold v-else :with-app-bar="false">
    <AuthHeader :title="$t('accountTypeTitle')" :subtitle="$t('accountTypeSubtitle')" />
    <div class="d-flex flex-column ga-4 mt-8">
      <AppChoiceCard
        v-for="option in options"
        :key="option.role"
        :title="$t(option.title)"
        :description="$t(option.description)"
        :icon="option.icon"
        :color="option.color"
        :selected="selected === option.role"
        :disabled="isLoading"
        @select="select(option.role)"
      />
      <AppChoiceCard
        :title="$t('freelancer')"
        :description="$t('freelancerDesc')"
        :icon="mdiLaptop"
        color="info"
        :badge="$t('comingSoon')"
        :selected="false"
        disabled
      />
    </div>
    <template #bottom>
      <AppPrimaryButton
        :label="$t('continueText')"
        :loading="isLoading"
        :disabled="selected === null"
        @click="next"
      />
    </template>
  </AuthScaffold>
</template>
