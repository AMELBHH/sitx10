<script setup lang="ts">
import { countryName } from '~/core/catalog/countries'
import { percentText } from '~/core/utils/percent'
import { ageLabel } from '~/features/influencer-registration/registration.labels'
import type { PlatformAudience } from '~/features/influencer-registration/types/registration.types'

const TOP = 5
const GENDER_KEYS: Readonly<Record<string, string>> = {
  female: 'audFemale',
  male: 'audMale',
  unspecified: 'audUnspecified',
}

const props = defineProps<{ audience: PlatformAudience | null }>()

const { t, locale } = useI18n()

const language = computed(() => locale.value.slice(0, 2))
const percent = (value: number) => `${percentText(Math.round(value))}%`

const countries = computed(() =>
  (props.audience?.countries ?? []).slice(0, TOP).map((item) => `${countryName(item.country, language.value)} ${percent(item.percent)}`),
)
const cities = computed(() => (props.audience?.cities ?? []).slice(0, TOP).map((item) => `${item.name} ${percent(item.percent)}`))
const gender = computed(() =>
  (props.audience?.gender ?? [])
    .filter((item) => item.percent > 0)
    .map((item) => ({ key: item.key, label: t(GENDER_KEYS[item.key] ?? 'audUnspecified'), value: item.percent })),
)
const genderSummary = computed(() => gender.value.map((item) => `${item.label} ${percent(item.value)}`).join(t('listSeparator')))
const ages = computed(() =>
  (props.audience?.ages ?? [])
    .filter((item) => item.percent > 0)
    .map((item) => ({ id: item.key, label: ageLabel(t, item.key), value: item.percent })),
)
const isEmpty = computed(() => !countries.value.length && !cities.value.length && !gender.value.length && !ages.value.length)
</script>

<template>
  <p v-if="isEmpty" class="x10-platform-audience__empty ma-0">{{ t('profileAudiencePending') }}</p>
  <template v-else>
    <template v-if="countries.length">
      <p class="x10-platform-audience__label">{{ t('profileAudiencePlaces') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="(place, index) in countries" :key="index">{{ place }}</AppTag>
      </div>
    </template>
    <template v-if="cities.length">
      <p class="x10-platform-audience__label">{{ t('profileAudienceCities') }}</p>
      <div class="d-flex flex-wrap ga-2">
        <AppTag v-for="(city, index) in cities" :key="index">{{ city }}</AppTag>
      </div>
    </template>
    <template v-if="gender.length">
      <p class="x10-platform-audience__label">{{ t('profileAudienceGender') }}</p>
      <div class="x10-platform-audience__split d-flex" role="img" :aria-label="genderSummary">
        <span
          v-for="item in gender"
          :key="item.key"
          :class="`x10-platform-audience__split-${item.key}`"
          :style="{ flexGrow: item.value }"
        />
      </div>
      <div class="x10-platform-audience__legend d-flex flex-wrap justify-space-between ga-2">
        <span v-for="item in gender" :key="item.key" class="d-flex align-center ga-2">
          <span class="x10-platform-audience__key" :class="`x10-platform-audience__split-${item.key}`" />
          {{ item.label }} <bdi dir="ltr">{{ percent(item.value) }}</bdi>
        </span>
      </div>
    </template>
    <template v-if="ages.length">
      <p class="x10-platform-audience__label">{{ t('profileAudienceAges') }}</p>
      <div class="d-flex flex-column ga-2">
        <div v-for="age in ages" :key="age.id" class="x10-platform-audience__bar-row d-flex align-center ga-2">
          <span class="x10-platform-audience__bar-label"><bdi :dir="age.id === 'under18' ? undefined : 'ltr'">{{ age.label }}</bdi></span>
          <span class="x10-platform-audience__bar d-flex">
            <span class="x10-platform-audience__bar-fill" :style="{ width: `${Math.min(age.value, 100)}%` }" />
          </span>
          <span class="x10-platform-audience__bar-value"><bdi dir="ltr">{{ percent(age.value) }}</bdi></span>
        </div>
      </div>
    </template>
  </template>
</template>

<style scoped>
.x10-platform-audience__label {
  color: rgb(var(--v-theme-ink-muted));
  font-size: 0.75rem;
  font-weight: 700;
}

.x10-platform-audience__empty {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.8125rem;
}

.x10-platform-audience__split {
  height: 10px;
  gap: 2px;
  overflow: hidden;
  border-radius: 999px;
}

.x10-platform-audience__split > span {
  flex-basis: 0;
}

.x10-platform-audience__split-female {
  background-color: rgb(var(--v-theme-gold));
}

.x10-platform-audience__split-male {
  background-color: rgb(var(--v-theme-ink-secondary));
}

.x10-platform-audience__split-unspecified {
  background-color: rgb(var(--v-theme-border-strong));
}

.x10-platform-audience__legend {
  font-size: 0.78125rem;
  font-weight: 700;
}

.x10-platform-audience__key {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.x10-platform-audience__bar-row {
  font-size: 0.78125rem;
}

.x10-platform-audience__bar-label {
  flex-shrink: 0;
  width: 64px;
  color: rgb(var(--v-theme-ink-secondary));
}

.x10-platform-audience__bar {
  flex: 1;
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background-color: rgb(var(--v-theme-surface-high));
}

.x10-platform-audience__bar-fill {
  border-radius: 999px;
  background-color: rgb(var(--v-theme-gold));
}

.x10-platform-audience__bar-value {
  flex-shrink: 0;
  width: 44px;
  font-weight: 800;
  text-align: end;
}
</style>
