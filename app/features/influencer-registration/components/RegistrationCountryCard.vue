<script setup lang="ts">
import { mdiClose, mdiEarth } from '@mdi/js'
import { countryName } from '~/core/catalog/countries'
import { AUDIENCE_REGIONS } from '~/features/influencer-registration/registration.catalog'
import { regionLabel } from '~/features/influencer-registration/registration.labels'

defineProps<{ country: string; showErrors: boolean; removable: boolean }>()
const percent = defineModel<string>('percent', { required: true })
const regions = defineModel<Record<string, string>>('regions', { required: true })
const emit = defineEmits<{ remove: [] }>()

const { t, locale } = useI18n()
const language = computed(() => locale.value.slice(0, 2))
const labelOf = (id: string) => regionLabel(t, id)
</script>

<template>
  <div class="x10-country pa-4 mb-4 rounded-lg">
    <div class="d-flex align-center ga-3">
      <v-icon :icon="mdiEarth" color="accent" />
      <p class="flex-grow-1 text-title-small ma-0">{{ countryName(country, language) }}</p>
      <div class="x10-country-percent">
        <AppPercentField v-model="percent" label="" />
      </div>
      <v-btn
        :icon="mdiClose"
        :aria-label="$t('delete')"
        :title="$t('delete')"
        :disabled="!removable"
        variant="text"
        color="on-surface"
        height="40"
        @click="emit('remove')"
      />
    </div>
    <AppPercentGroup
      v-model="regions"
      :title="$t('audRegionsIn', { country: countryName(country, language) })"
      :subtitle="$t('audRegionsHint')"
      :keys="AUDIENCE_REGIONS"
      :label-of="labelOf"
      :show-error="showErrors"
    />
  </div>
</template>

<style scoped>
.x10-country {
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-accent)) 30%, transparent);
}

.x10-country-percent {
  width: 96px;
}
</style>
