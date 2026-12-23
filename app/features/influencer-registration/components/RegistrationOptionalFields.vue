<script setup lang="ts">
import RegistrationOptionalHeader from '~/features/influencer-registration/components/RegistrationOptionalHeader.vue'
import RegistrationPortfolio from '~/features/influencer-registration/components/RegistrationPortfolio.vue'
import { AD_CONTENT_TYPES, MAX_AD_CONTENT_TYPES } from '~/features/influencer-registration/registration.catalog'
import { adContentTypeLabel } from '~/features/influencer-registration/registration.labels'

const bio = defineModel<string>('bio', { required: true })
const contentTypes = defineModel<string[]>('contentTypes', { required: true })

const { t } = useI18n()

const adContentLabel = (id: string) => adContentTypeLabel(t, id)
</script>

<template>
  <RegistrationOptionalHeader :title="$t('regBioOptional')" />
  <v-textarea
    v-model="bio"
    class="mt-3"
    :label="$t('regBio')"
    :placeholder="$t('bioHint')"
    rows="3"
    max-rows="5"
    auto-grow
  />
  <RegistrationOptionalHeader :title="$t('regContentTypesTitle')" />
  <p class="text-body-small mt-2 mb-0">{{ $t('chooseUpTo', { count: MAX_AD_CONTENT_TYPES }) }}</p>
  <AppUpgradeLink class="ma-0" />
  <AppRankedPicker
    v-model="contentTypes"
    class="mt-3"
    :options="AD_CONTENT_TYPES"
    :max="MAX_AD_CONTENT_TYPES"
    :label-of="adContentLabel"
  />
  <RegistrationOptionalHeader :title="$t('regPortfolioTitle')" />
  <RegistrationPortfolio />
</template>
