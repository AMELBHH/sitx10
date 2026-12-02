<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { ltr, req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { useCategoryCatalog } from '~/features/catalog/category-catalog.store'
import RegistrationPhotoPicker from '~/features/influencer-registration/components/RegistrationPhotoPicker.vue'
import {
  LANGUAGES,
  LEVEL_PERCENT,
  MAX_ADDRESS_LANGUAGES,
  MAX_PRIMARY_CATEGORIES,
  MAX_SECONDARY_CATEGORIES,
  OTHER_LANGUAGE,
} from '~/features/influencer-registration/registration.catalog'
import { languageKey, LEVEL_LABELS } from '~/features/influencer-registration/registration.labels'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import { LANGUAGE_LEVELS } from '~/features/influencer-registration/types/registration.types'
import type { LanguageLevel } from '~/features/influencer-registration/types/registration.types'

const FIELDS = ['displayName', 'primaryCategories', 'secondaryCategories', 'contentLanguages', 'addressLanguages'] as const

const registration = useRegistrationStore()
const catalog = useCategoryCatalog()
onMounted(() => {
  catalog.load()
})
const rules = useRules()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const profile = registration.registration?.profile
const form = useTemplateRef('form')
const displayName = ref(profile?.displayName ?? '')
const primary = ref<string[]>([...(profile?.primaryCategories ?? [])])
const secondary = ref<string[]>([...(profile?.secondaryCategories ?? [])])
const levels = ref<Record<string, LanguageLevel | null>>(
  Object.fromEntries((profile?.contentLanguages ?? []).map((language) => [language.code, language.level])),
)
const otherLanguage = ref(profile?.contentLanguages.find((language) => language.code === OTHER_LANGUAGE)?.name ?? '')
const address = ref<string[]>([...(profile?.addressLanguages ?? [])])
const showErrors = ref(false)

const isChosen = (code: string) => code in levels.value
const otherNameMissing = computed(() => isChosen(OTHER_LANGUAGE) && otherLanguage.value.trim() === '')
const levelsChosen = computed(
  () => Object.keys(levels.value).length > 0 && Object.values(levels.value).every((level) => level !== null),
)
const withChosen = (chosen: string[]) => [...catalog.codes, ...chosen.filter((code) => !catalog.codes.includes(code))]
const primaryOptions = computed(() => withChosen(primary.value))
const secondaryOptions = computed(() => withChosen(secondary.value).filter((category) => !primary.value.includes(category)))
const addressOptions = computed(() => LANGUAGES.filter((code) => code !== OTHER_LANGUAGE || isChosen(code)))
const primaryError = computed(() =>
  showErrors.value && primary.value.length === 0 ? t('selectAtLeastOne') : serverError('primaryCategories'),
)
const addressError = computed(() =>
  showErrors.value && address.value.length === 0 ? t('selectAtLeastOne') : serverError('addressLanguages'),
)

const categoryLabel = (id: string) => catalog.label(id)
const languageName = (code: string) => {
  const other = otherLanguage.value.trim()
  return code === OTHER_LANGUAGE && other !== '' ? other : t(languageKey(code))
}
const levelText = (level: LanguageLevel) => `${t(LEVEL_LABELS[level])} ${ltr(`${LEVEL_PERCENT[level]}%`)}`

const setPrimary = (value: string[]) => {
  primary.value = value
  secondary.value = secondary.value.filter((item) => !value.includes(item))
  clearServerError('primaryCategories')
}

const toggleLanguage = (code: string, on: boolean | null) => {
  if (on) {
    levels.value = { ...levels.value, [code]: null }
    return
  }
  const { [code]: _removed, ...rest } = levels.value
  levels.value = rest
  if (code === OTHER_LANGUAGE) {
    address.value = address.value.filter((item) => item !== code)
  }
}

const setLevel = (code: string, level: LanguageLevel) => {
  levels.value = { ...levels.value, [code]: level }
}

watch(
  () => [registration.action, registration.status] as const,
  () => {
    const failure = registration.failure
    if (!registration.didFail('saveSection') || !failure) {
      return
    }
    if (failure.kind === 'validation' && Object.keys(failure.details).some((key) => (FIELDS as readonly string[]).includes(key))) {
      showErrors.value = true
    }
    handleFailure(failure, FIELDS)
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  const hasPhoto = (registration.registration?.profileImageUrl ?? null) !== null
  if (
    !result?.valid
    || !hasPhoto
    || primary.value.length === 0
    || !levelsChosen.value
    || otherNameMissing.value
    || address.value.length === 0
  ) {
    showErrors.value = true
    return
  }
  registration.saveSection({
    kind: 'profile',
    displayName: displayName.value,
    primaryCategories: primary.value,
    secondaryCategories: secondary.value,
    contentLanguages: LANGUAGES.flatMap((code) => {
      const level = levels.value[code]
      return level ? [{ code, level, name: code === OTHER_LANGUAGE ? otherLanguage.value : '' }] : []
    }),
    addressLanguages: address.value,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <RegistrationPhotoPicker :show-error="showErrors" />
      <v-text-field
        v-model="displayName"
        class="mt-4"
        :label="req($t('regDisplayName'))"
        :rules="[rules.required]"
        :error-messages="serverError('displayName') ?? undefined"
        @update:model-value="clearServerError('displayName')"
      />
      <AppSectionTitle :title="req($t('regPrimaryCategories'))" :subtitle="$t('chooseUpTo', { count: MAX_PRIMARY_CATEGORIES })" />
      <AppUpgradeLink class="ma-0" />
      <AppChoiceWrap
        class="mt-2"
        :model-value="primary"
        :options="primaryOptions"
        :label-of="categoryLabel"
        :max="MAX_PRIMARY_CATEGORIES"
        :error-text="primaryError ?? undefined"
        @update:model-value="setPrimary"
      />
      <AppSectionTitle
        :title="$t('regSecondaryCategories')"
        :subtitle="$t('optionalChooseUpTo', { count: MAX_SECONDARY_CATEGORIES })"
      />
      <AppUpgradeLink class="ma-0" />
      <AppChoiceWrap
        v-model="secondary"
        class="mt-2"
        :options="secondaryOptions"
        :label-of="categoryLabel"
        :max="MAX_SECONDARY_CATEGORIES"
      />
      <AppSectionTitle :title="req($t('regContentLanguages'))" :subtitle="$t('regContentLanguagesHint')" />
      <template v-for="code in LANGUAGES" :key="code">
        <v-checkbox
          :model-value="isChosen(code)"
          hide-details
          density="compact"
          @update:model-value="(value) => toggleLanguage(code, value)"
        >
          <template #label>
            <span class="text-body-medium">{{ $t(languageKey(code)) }}</span>
          </template>
        </v-checkbox>
        <template v-if="isChosen(code)">
          <v-text-field
            v-if="code === OTHER_LANGUAGE"
            v-model="otherLanguage"
            class="mb-2"
            :label="req($t('regOtherLanguageName'))"
            :error-messages="showErrors && otherNameMissing ? $t('fieldRequired') : undefined"
          />
          <div class="d-flex flex-wrap ga-2 ps-8 pb-2">
            <v-chip
              v-for="level in LANGUAGE_LEVELS"
              :key="level"
              :text="levelText(level)"
              :color="levels[code] === level ? 'primary-container' : 'surface-high'"
              :aria-pressed="levels[code] === level"
              variant="flat"
              class="text-label-medium x10-chip"
              @click="setLevel(code, level)"
            />
          </div>
          <p v-if="showErrors && levels[code] === null" class="text-body-small text-error ps-8 pb-2 ma-0">
            {{ $t('regChooseLevel') }}
          </p>
        </template>
      </template>
      <p v-if="showErrors && Object.keys(levels).length === 0" class="text-body-small text-error ma-0">
        {{ $t('selectAtLeastOne') }}
      </p>
      <AppSectionTitle
        :title="req($t('regAddressLanguages'))"
        :subtitle="$t('regAddressLanguagesHint', { count: MAX_ADDRESS_LANGUAGES })"
      />
      <AppRankedPicker
        v-model="address"
        :options="addressOptions"
        :label-of="languageName"
        :max="MAX_ADDRESS_LANGUAGES"
        :error-text="addressError"
        @update:model-value="clearServerError('addressLanguages')"
      />
      <div class="mt-6" />
      <template #actions>
        <AppStepActions
          show-back
          :loading="registration.isLoadingFor('saveSection')"
          @back="registration.back()"
          @next="submit"
        />
      </template>
    </AppStepBody>
  </v-form>
</template>

<style scoped>
.x10-chip {
  border: 1px solid rgb(var(--v-theme-border));
}
</style>
