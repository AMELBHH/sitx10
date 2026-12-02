<script setup lang="ts">
import { mdiCameraOutline, mdiFilePdfBox, mdiImageMultipleOutline } from '@mdi/js'
import { pickDocumentFile, pickPhoto } from '~/core/files/pickers'
import { useDocumentPicker } from '~/core/files/use-document-picker'

const { open, finish } = useDocumentPicker()

const visible = computed({
  get: () => open.value,
  set: (value) => {
    if (!value) {
      finish(null)
    }
  },
})

const choose = async (source: 'camera' | 'gallery' | 'file') => {
  const picking = source === 'file' ? pickDocumentFile() : pickPhoto(source)
  open.value = false
  finish(await picking)
}
</script>

<template>
  <v-bottom-sheet v-model="visible">
    <v-card rounded="t-xxl" :border="false">
      <div class="x10-drag-handle mx-auto mt-3" />
      <v-list bg-color="surface" class="pt-2 pb-4">
        <v-list-item :prepend-icon="mdiCameraOutline" :title="$t('fromCamera')" @click="choose('camera')" />
        <v-list-item :prepend-icon="mdiImageMultipleOutline" :title="$t('fromGallery')" @click="choose('gallery')" />
        <v-list-item :prepend-icon="mdiFilePdfBox" :title="$t('regFromFiles')" @click="choose('file')" />
      </v-list>
    </v-card>
  </v-bottom-sheet>
</template>
