<script setup lang="ts">
import { req } from '~/core/utils/text'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

withDefaults(defineProps<{ showError?: boolean }>(), { showError: false })

const registration = useRegistrationStore()
const url = computed(() => registration.registration?.profileImageUrl ?? null)
const cacheKey = computed(() =>
  url.value === null ? undefined : `${url.value}#${registration.registration?.updatedAt?.getTime() ?? ''}`,
)
</script>

<template>
  <AppPhotoPicker
    :url="url"
    :cache-key="cacheKey"
    :busy="registration.isLoadingFor('uploadPhoto') || registration.isLoadingFor('deletePhoto')"
    :show-error="showError"
    :subtitle="req($t('regPhotoSubtitle'))"
    @picked="(file: File) => registration.uploadPhoto(file)"
    @remove="registration.deletePhoto()"
  />
</template>
