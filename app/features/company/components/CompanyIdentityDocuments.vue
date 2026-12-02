<script setup lang="ts">
import type { IdentityKind } from '~/core/registration/registration.types'
import { req } from '~/core/utils/text'
import { companyDocumentLabel, identityTypesFor } from '~/features/company/company.documents'
import { companyDocumentList } from '~/features/company/company.labels'
import CompanyDocumentTile from '~/features/company/components/CompanyDocumentTile.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'

withDefaults(defineProps<{ showErrors?: boolean }>(), { showErrors: false })
const kind = defineModel<IdentityKind>({ required: true })

const company = useCompanyStore()
const { t } = useI18n()
const types = computed(() => identityTypesFor(kind.value))
const options = computed(() => [
  { value: 'idCard' as const, label: t('regIdCard') },
  { value: 'passport' as const, label: t('docPassport') },
])
</script>

<template>
  <div class="d-flex flex-column">
    <AppSegmented v-model="kind" :options="options" />
    <div class="d-flex flex-column ga-3 mt-4">
      <CompanyDocumentTile
        v-for="type in types"
        :key="type"
        :type="type"
        :slot-key="type"
        :title="req($t(companyDocumentLabel(type)))"
        :document="company.documentOf(type)"
        :highlight-missing="showErrors && company.documentOf(type) === null"
        @upload="(file, acceptUnreadable) => company.uploadDocument(type, file, { acceptUnreadable })"
      />
    </div>
    <p v-if="showErrors && !company.hasIdentity" class="text-body-small text-error mt-3">
      {{ $t('missingDocumentsWarning', { documents: companyDocumentList($t, types) }) }}
    </p>
  </div>
</template>
