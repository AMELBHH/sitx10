<script setup lang="ts">
import { mdiChevronDown } from '@mdi/js'
import { activityAreaKey } from '~/features/company/company.labels'

const props = defineProps<{ title: string; areas: readonly string[]; max: number }>()
const selected = defineModel<string[]>({ required: true })

const { t } = useI18n()
const open = ref(false)
const count = computed(() => props.areas.filter((area) => selected.value.includes(area)).length)
const labelOf = (id: string) => t(activityAreaKey(id))
</script>

<template>
  <div class="x10-sector" :class="{ 'x10-sector--open': open }">
    <button type="button" class="x10-sector-head d-flex align-center ga-4 w-100 text-start" :aria-expanded="open" @click="open = !open">
      <span class="flex-grow-1 text-body-medium">{{ title }}</span>
      <span v-if="count > 0" class="x10-sector-badge d-flex align-center justify-center rounded-circle text-label-small">
        {{ count }}
      </span>
      <v-icon :icon="mdiChevronDown" class="x10-sector-chevron" size="24" />
    </button>
    <v-expand-transition>
      <div v-show="open" class="pb-2">
        <AppChoiceWrap v-model="selected" :options="areas" :label-of="labelOf" :max="max" />
      </div>
    </v-expand-transition>
  </div>
</template>

<style scoped>
.x10-sector {
  border-top: 1px solid transparent;
  border-bottom: 1px solid transparent;
}

.x10-sector--open {
  border-color: rgb(var(--v-theme-border));
}

.x10-sector-head {
  min-height: 56px;
  background: none;
  border: 0;
  color: inherit;
  cursor: pointer;
}

.x10-sector-badge {
  width: 24px;
  height: 24px;
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.x10-sector-chevron {
  transition: transform 0.2s ease;
}

.x10-sector--open .x10-sector-chevron {
  transform: rotate(180deg);
}
</style>
