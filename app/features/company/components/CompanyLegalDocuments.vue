<script setup lang="ts">
import { BUSINESS_DOCUMENTS } from '~/features/company/company.catalog'
import CompanyDocumentTile from '~/features/company/components/CompanyDocumentTile.vue'
import { useCompanyStore } from '~/features/company/stores/company.store'

const company = useCompanyStore()
</script>

<template>
  <div class="d-flex flex-column ga-3">
    <CompanyDocumentTile
      v-for="type in BUSINESS_DOCUMENTS"
      :key="type"
      :type="type"
      :slot-key="type"
      :document="company.documentOf(type)"
      @upload="(file, acceptUnreadable) => company.uploadDocument(type, file, { acceptUnreadable })"
    />
  </div>
</template>
