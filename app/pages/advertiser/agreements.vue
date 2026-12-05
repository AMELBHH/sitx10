<script setup lang="ts">
import AgreementsView from '~/features/campaigns/components/AgreementsView.vue'
import { useCompanyIdentity } from '~/features/company/composables/use-company-identity'
import HomeShell from '~/features/home/components/HomeShell.vue'

const { name, photo } = useCompanyIdentity()
</script>

<template>
  <HomeShell role="client" tab="agreements" :name="name" :photo="photo" :title="$t('homeNavAgreements')">
    <AgreementsView live />
  </HomeShell>
</template>
