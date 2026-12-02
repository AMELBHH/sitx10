<script setup lang="ts">
import { mdiMagnify } from '@mdi/js'
import { COUNTRY_CODES, countryName } from '~/core/catalog/countries'

const props = defineProps<{ exclude: readonly string[] }>()
const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ pick: [code: string] }>()

const { locale } = useI18n()
const query = ref('')

const language = computed(() => locale.value.slice(0, 2))
const codes = computed(() => {
  const text = query.value.trim().toLowerCase()
  return COUNTRY_CODES.filter((code) => !props.exclude.includes(code))
    .sort((a, b) => countryName(a, language.value).localeCompare(countryName(b, language.value)))
    .filter((code) => text === '' || countryName(code, language.value).toLowerCase().includes(text))
})

watch(open, (value) => {
  if (value) {
    query.value = ''
  }
})

const pick = (code: string) => {
  open.value = false
  emit('pick', code)
}
</script>

<template>
  <v-bottom-sheet v-model="open" scrollable>
    <v-card rounded="t-xxl" :border="false" class="x10-country-sheet">
      <div class="x10-drag-handle mx-auto my-3 flex-shrink-0" />
      <div class="px-4 pb-2 flex-shrink-0">
        <v-text-field
          v-model="query"
          autofocus
          density="compact"
          :prepend-inner-icon="mdiMagnify"
          :placeholder="$t('audCountryName')"
          hide-details
        />
      </div>
      <v-card-text class="pa-0">
        <v-list bg-color="surface">
          <v-list-item v-for="code in codes" :key="code" :title="countryName(code, language)" @click="pick(code)" />
        </v-list>
      </v-card-text>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.x10-country-sheet {
  height: 75dvh;
}
</style>
