<script setup lang="ts">
import { mdiArrowLeft, mdiArrowRight } from '@mdi/js'
import { useLocale } from 'vuetify'
import { useCanGoBack } from '~/core/navigation/use-can-go-back'

withDefaults(defineProps<{ title?: string }>(), { title: undefined })

const router = useRouter()
const canGoBack = useCanGoBack()
const { isRtl } = useLocale()
const showBack = ref(false)

onMounted(() => {
  showBack.value = canGoBack()
})
</script>

<template>
  <v-toolbar color="background" density="comfortable" class="flex-grow-0 position-relative">
    <template #prepend>
      <v-btn
        v-if="showBack"
        :icon="isRtl ? mdiArrowRight : mdiArrowLeft"
        :aria-label="$t('back')"
        variant="text"
        color="on-surface"
        height="40"
        @click="router.back()"
      />
    </template>
    <h1 v-if="title" class="x10-topbar-title text-title-medium text-truncate d-flex align-center ga-2">
      {{ title }}
      <slot name="title-suffix" />
    </h1>
    <template #append>
      <slot name="actions" />
    </template>
  </v-toolbar>
</template>

<style scoped>
.x10-topbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: 60%;
  pointer-events: none;
}
</style>
