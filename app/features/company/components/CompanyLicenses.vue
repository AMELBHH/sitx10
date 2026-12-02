<script setup lang="ts">
import { mdiCheckDecagramOutline, mdiDeleteOutline } from '@mdi/js'
import { companyDocumentColor } from '~/features/company/company.documents'
import { documentReviewLabel } from '~/features/company/company.labels'
import CompanyDocumentTile from '~/features/company/components/CompanyDocumentTile.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'

const company = useCompanyStore()
</script>

<template>
  <div class="d-flex flex-column ga-3">
    <AppItemCard
      v-for="license in company.documentsOf('license')"
      :key="license.id"
      :icon="mdiCheckDecagramOutline"
      :highlight="companyDocumentColor(license)"
      :title="license.description === '' ? $t('docLicense') : license.description"
      :subtitle="license.review === 'pending' ? $t('docReviewPending') : documentReviewLabel($t, license)"
    >
      <template #trailing>
        <AppLoader v-if="company.isLoadingFor('deleteDocument', license.id)" small class="ma-3" />
        <v-btn
          v-else
          :icon="mdiDeleteOutline"
          :aria-label="$t('delete')"
          :title="$t('delete')"
          :disabled="company.isLoading"
          variant="text"
          color="on-surface"
          height="40"
          @click="company.deleteDocument(license)"
        />
      </template>
    </AppItemCard>
    <CompanyDocumentTile
      type="license"
      slot-key="license"
      :title="$t('companyAddLicense')"
      :document="null"
      @upload="(file, acceptUnreadable) => company.uploadDocument('license', file, { acceptUnreadable })"
    />
  </div>
</template>
