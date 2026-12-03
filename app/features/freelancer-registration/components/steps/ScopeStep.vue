<script setup lang="ts">
import { mdiPlus } from '@mdi/js'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { percentOf, percentText } from '~/core/utils/percent'
import { req } from '~/core/utils/text'
import { countriesBalanced } from '~/features/freelancer-registration/freelancer.access'
import { BIO_MAX_LENGTH } from '~/features/freelancer-registration/freelancer.catalog'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import RegistrationCountryCard from '~/features/influencer-registration/components/RegistrationCountryCard.vue'
import RegistrationCountryPicker from '~/features/influencer-registration/components/RegistrationCountryPicker.vue'
import { AUDIENCE_REGIONS, DEFAULT_COUNTRY } from '~/features/influencer-registration/registration.catalog'
import type { CountryShare, Shares } from '~/features/influencer-registration/types/registration.types'

type CountryRow = { readonly id: number; readonly country: string; percent: string; regions: Record<string, string> }

const freelancer = useFreelancerStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const toTexts = (values: Shares): Record<string, string> =>
  Object.fromEntries(AUDIENCE_REGIONS.map((key) => [key, (values[key] ?? 0) > 0 ? percentText(values[key]!) : '']))

const toValues = (texts: Record<string, string>): Shares =>
  Object.fromEntries(Object.entries(texts).flatMap(([key, text]) => (percentOf(text) > 0 ? [[key, percentOf(text)]] : [])))

let nextId = 0
const rowOf = (country: string, percent: number, regions: Shares): CountryRow => ({
  id: nextId++,
  country,
  percent: percent > 0 ? percentText(percent) : '',
  regions: toTexts(regions),
})

const saved = freelancer.registration?.scope
const initialRows = () => {
  if (saved && saved.countries.length > 0) {
    return saved.countries.map((share) => rowOf(share.country, share.percent, share.regions))
  }
  return saved?.remote ? [] : [rowOf(freelancer.registration?.country || DEFAULT_COUNTRY, 100, {})]
}

const countries = ref<CountryRow[]>(initialRows())
const remote = ref(saved?.remote ?? false)
const bio = ref(saved?.bio ?? '')
const countryPicker = ref(false)
const showErrors = ref(false)

const shares = computed<CountryShare[]>(() =>
  countries.value
    .filter((row) => percentOf(row.percent) > 0)
    .map((row) => ({ country: row.country, percent: percentOf(row.percent), regions: toValues(row.regions) })),
)
const total = computed(() => countries.value.reduce((sum, row) => sum + percentOf(row.percent), 0))
const balanced = computed(() => countriesBalanced({ countries: shares.value }))
const empty = computed(() => !remote.value && shares.value.length === 0)
const areaError = computed(() => {
  if (serverError('serviceArea') !== null) {
    return serverError('serviceArea')
  }
  if (!showErrors.value) {
    return null
  }
  if (empty.value) {
    return t('flScopeRequired')
  }
  return balanced.value ? null : t('flScopeMustTotal')
})

const addCountry = (code: string) => {
  countries.value = [...countries.value, rowOf(code, 0, {})]
  clearServerError('serviceArea')
}

const removeCountry = (id: number) => {
  countries.value = countries.value.filter((row) => row.id !== id)
  clearServerError('serviceArea')
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    if (freelancer.didFail('saveSection') && freelancer.failure) {
      handleFailure(freelancer.failure, ['serviceArea', 'bio'])
    }
  },
)

const submit = () => {
  if (empty.value || !balanced.value || bio.value.trim() === '') {
    showErrors.value = true
    return
  }
  freelancer.saveSection({ kind: 'scope', countries: shares.value, remote: remote.value, bio: bio.value })
}
</script>

<template>
  <AppStepBody required-note>
    <AppSectionTitle :title="req($t('flScopeTitle'))" :subtitle="$t('flScopeHint')" />
    <AppSectionTitle :title="$t('flScopeCountries')" :subtitle="$t('flScopeCountriesHint')">
      <template #trailing>
        <AppTotalBadge :total="total" />
      </template>
    </AppSectionTitle>
    <div class="d-flex flex-column ga-3">
      <RegistrationCountryCard
        v-for="row in countries"
        :key="row.id"
        v-model:percent="row.percent"
        v-model:regions="row.regions"
        :country="row.country"
        :show-errors="showErrors"
        :removable="countries.length > 1 || remote"
        @remove="removeCountry(row.id)"
      />
    </div>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold"
        :prepend-icon="mdiPlus"
        @click="countryPicker = true"
      >
        {{ $t('audAddCountry') }}
      </v-btn>
    </div>
    <v-checkbox v-model="remote" class="mt-2" hide-details density="compact" @update:model-value="clearServerError('serviceArea')">
      <template #label>
        <span class="text-body-medium">{{ $t('flRemote') }}</span>
      </template>
    </v-checkbox>
    <p v-if="areaError" class="text-body-small text-error mt-2 mb-0">{{ areaError }}</p>
    <AppSectionTitle :title="req($t('flBioTitle'))" />
    <v-textarea
      v-model="bio"
      :placeholder="$t('flBioHint')"
      persistent-placeholder
      rows="4"
      auto-grow
      :counter="BIO_MAX_LENGTH"
      :maxlength="BIO_MAX_LENGTH"
      :error-messages="serverError('bio') ?? (showErrors && bio.trim() === '' ? $t('fieldRequired') : undefined)"
      @update:model-value="clearServerError('bio')"
    />
    <RegistrationCountryPicker v-model="countryPicker" :exclude="countries.map((row) => row.country)" @pick="addCountry" />
    <template #actions>
      <AppStepActions
        show-back
        :loading="freelancer.isLoadingFor('saveSection')"
        @back="freelancer.back()"
        @next="submit"
      />
    </template>
  </AppStepBody>
</template>
