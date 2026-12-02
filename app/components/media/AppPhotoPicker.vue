<script setup lang="ts">
import { mdiCameraOutline, mdiCameraPlusOutline, mdiDeleteOutline, mdiImageMultipleOutline, mdiImageOutline } from '@mdi/js'
import { pickPhoto } from '~/core/files/pickers'
import type { PhotoSource } from '~/core/files/pickers'

const props = withDefaults(
  defineProps<{
    url: string | null
    busy: boolean
    subtitle: string
    cacheKey?: string
    showError?: boolean
  }>(),
  { cacheKey: undefined, showError: false },
)
const emit = defineEmits<{ picked: [file: File]; remove: [] }>()

const sheet = ref(false)
const missing = computed(() => props.showError && props.url === null)

const choose = async (source: PhotoSource) => {
  sheet.value = false
  const file = await pickPhoto(source)
  if (file) {
    emit('picked', file)
  }
}

const open = () => {
  if (!props.busy) {
    sheet.value = true
  }
}
</script>

<template>
  <div class="d-flex flex-column align-center">
    <button
      type="button"
      class="x10-photo rounded-circle pa-1"
      :class="missing ? 'x10-photo--error' : 'x10-photo--primary'"
      :disabled="busy"
      :aria-label="url === null ? $t('choosePhoto') : $t('changePhoto')"
      @click="open"
    >
      <div class="rounded-circle overflow-hidden bg-surface-high fill-height">
        <AppLoader v-if="busy" />
        <AppAuthImage v-else :url="url" :width="104" :height="104" :cache-key="cacheKey">
          <template #fallback>
            <div class="d-flex align-center justify-center fill-height">
              <v-icon :icon="mdiCameraPlusOutline" size="32" color="ink-muted" />
            </div>
          </template>
        </AppAuthImage>
      </div>
    </button>
    <p class="text-body-small text-center mt-2">{{ subtitle }}</p>
    <div class="d-flex flex-wrap justify-center ga-2">
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold"
        :prepend-icon="mdiImageOutline"
        :disabled="busy"
        @click="open"
      >
        {{ url === null ? $t('choosePhoto') : $t('changePhoto') }}
      </v-btn>
      <v-btn
        v-if="url !== null"
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold"
        :prepend-icon="mdiDeleteOutline"
        :disabled="busy"
        @click="emit('remove')"
      >
        {{ $t('removePhoto') }}
      </v-btn>
    </div>
    <p v-if="missing" class="text-body-small text-error">{{ $t('fieldRequired') }}</p>

    <v-bottom-sheet v-model="sheet">
      <v-card rounded="t-xxl" :border="false">
        <div class="x10-drag-handle mx-auto mt-3" />
        <v-list bg-color="surface" class="pt-2 pb-4">
          <v-list-item :prepend-icon="mdiImageMultipleOutline" :title="$t('fromGallery')" @click="choose('gallery')" />
          <v-list-item :prepend-icon="mdiCameraOutline" :title="$t('fromCamera')" @click="choose('camera')" />
        </v-list>
      </v-card>
    </v-bottom-sheet>
  </div>
</template>

<style scoped>
.x10-photo {
  width: 112px;
  height: 112px;
  border: 2px solid;
  cursor: pointer;
}

.x10-photo:disabled {
  cursor: default;
}

.x10-photo--primary {
  border-color: rgb(var(--v-theme-primary));
}

.x10-photo--error {
  border-color: rgb(var(--v-theme-error));
}
</style>
