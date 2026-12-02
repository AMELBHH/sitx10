<script setup lang="ts">
import type { IdentityKind } from '~/core/registration/registration.types'
import { documentList } from '~/features/influencer-registration/registration.labels'
import RegistrationDocumentTile from '~/features/influencer-registration/components/RegistrationDocumentTile.vue'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { DocumentType } from '~/features/influencer-registration/types/registration.types'

withDefaults(defineProps<{ showErrors?: boolean }>(), { showErrors: false })
const kind = defineModel<IdentityKind>({ required: true })

const registration = useRegistrationStore()
const { t } = useI18n()
const types = computed<readonly DocumentType[]>(() => (kind.value === 'idCard' ? ['identityFront'] : ['passport']))
const options = computed(() => [
  { value: 'idCard' as const, label: t('regIdCard') },
  { value: 'passport' as const, label: t('docPassport') },
])
</script>

<template>
  <div class="d-flex flex-column">
    <AppSegmented v-model="kind" :options="options" />
    <div class="d-flex flex-column ga-3 mt-4">
      <RegistrationDocumentTile
        v-for="type in types"
        :key="type"
        :type="type"
        :slot-key="type"
        required
        :document="registration.documentOf(type)"
        :busy="registration.isLoadingFor('uploadDocument', type) || registration.isLoadingFor('deleteDocument', type)"
        :enabled="!registration.isLoading"
        :highlight-missing="showErrors && registration.documentOf(type) === null"
        @upload="(file, acceptUnreadable) => registration.uploadDocument(type, file, { acceptUnreadable })"
        @delete="(document) => registration.deleteDocument(document)"
      />
    </div>
    <p v-if="showErrors && !registration.hasIdentity" class="text-body-small text-error mt-3 mb-0">
      {{ $t('missingDocumentsWarning', { documents: documentList($t, types) }) }}
    </p>
  </div>
</template>
