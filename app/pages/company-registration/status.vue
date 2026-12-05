<script setup lang="ts">
import { mdiCancel, mdiRefresh } from '@mdi/js'
import LogoutButton from '~/features/auth/components/LogoutButton.vue'
import { CompanyRoutes, companyDestinationFor } from '~/features/company/company.routes'
import { useCompanyGateGuard } from '~/features/company/composables/use-company-gate-guard'

const company = useCompanyGateGuard()
const refreshing = computed(() => company.isLoadingFor('load'))

watch(
  () => company.status,
  (current, previous) => {
    if (current !== previous && company.didSucceed('load')) {
      const destination = companyDestinationFor(company.profile)
      if (destination !== CompanyRoutes.status) {
        navigateTo(destination, { replace: true })
      }
    }
  },
)
</script>

<template>
  <div v-if="!company.loaded" class="x10-screen">
    <AppSkeletonStatus :title="$t('companyTitle')" />
  </div>
  <div v-else class="x10-screen">
    <AppTopBar :title="$t('companyTitle')">
      <template #actions>
        <LogoutButton />
      </template>
    </AppTopBar>
    <div class="px-6 py-5 x10-content mx-auto">
      <div class="d-flex justify-center mt-8">
        <div class="x10-status-icon rounded-circle d-flex align-center justify-center">
          <v-icon :icon="mdiCancel" color="error" size="48" />
        </div>
      </div>
      <h1 class="text-headline-small text-center mt-6">{{ $t('companyRejectedTitle') }}</h1>
      <p class="text-body-medium text-ink-secondary text-center mt-3">{{ $t('companyRejectedBody') }}</p>
      <v-btn
        block
        variant="outlined"
        color="primary"
        class="mt-8"
        :disabled="refreshing"
        @click="company.load()"
      >
        <template #prepend>
          <AppLoader v-if="refreshing" small />
          <v-icon v-else :icon="mdiRefresh" />
        </template>
        {{ $t('refreshStatus') }}
      </v-btn>
    </div>
  </div>
</template>

<style scoped>
.x10-status-icon {
  width: 96px;
  height: 96px;
  background-color: color-mix(in srgb, rgb(var(--v-theme-error)) 12%, transparent);
}
</style>
